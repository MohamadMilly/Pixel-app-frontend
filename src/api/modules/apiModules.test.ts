import axios, {
  AxiosHeaders,
  type AxiosAdapter,
  type InternalAxiosRequestConfig,
} from "axios";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiInstance } from "../../lib/axios";
import { ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY } from "../authSession";
import { AccountsApi } from "./accounts/accountsApi";
import { AuditApi } from "./audit/auditApi";
import { AuthApi } from "./auth/authApi";
import { BooksApi } from "./books/booksApi";
import { CategoriesApi } from "./categories/categoriesApi";
import { FilesApi } from "./files/filesApi";
import { LibrariesApi } from "./libraries/librariesApi";
import { NotificationsApi } from "./notifications/notificationsApi";
import { OrdersApi } from "./orders/ordersApi";
import { PlansApi } from "./plans/plansApi";
import { RatingsApi } from "./ratings/ratingsApi";
import { SubscriptionsApi } from "./subscriptions/subscriptionsApi";

// Justification (Case B-implementation-detail rewrite):
// Previously this test mocked a fake `apiInstance` object and spied on its `.get`/`.post` methods.
// Observable behavior per the HTTP/API contract is tested at the Axios transport boundary (`adapter`),
// verifying real endpoints, HTTP methods, request payloads, Bearer auth headers, 401 token refresh & retry,
// and parsed response envelopes through the actual `apiInstance` interceptors.
interface RecordedRequest {
  method: string;
  url: string;
  params?: unknown;
  data?: unknown;
  authHeader?: string;
}

function makeResponse(
  config: InternalAxiosRequestConfig,
  status: number,
  data: unknown,
) {
  return {
    status,
    statusText: status === 200 ? "OK" : "Error",
    headers: new AxiosHeaders(),
    config,
    data,
  };
}

describe("API modules & Axios interceptor contract", () => {
  const originalAdapter = apiInstance.defaults.adapter;
  const originalGlobalAdapter = axios.defaults.adapter;
  let recorded: RecordedRequest[];

  beforeEach(() => {
    localStorage.clear();
    recorded = [];
  });

  afterEach(() => {
    apiInstance.defaults.adapter = originalAdapter;
    axios.defaults.adapter = originalGlobalAdapter;
  });

  function installTransport(
    handler: (
      config: InternalAxiosRequestConfig,
    ) => ReturnType<typeof makeResponse> | Promise<ReturnType<typeof makeResponse>>,
  ) {
    const adapter: AxiosAdapter = async (config) => {
      recorded.push({
        method: (config.method ?? "get").toUpperCase(),
        url: config.url ?? "",
        params: config.params,
        data:
          typeof config.data === "string"
            ? JSON.parse(config.data)
            : config.data,
        authHeader: config.headers?.Authorization as string | undefined,
      });
      const res = await handler(config);
      if (res.status >= 400) {
        throw new axios.AxiosError(
          `Request failed with status code ${res.status}`,
          String(res.status),
          config,
          undefined,
          res,
        );
      }
      return res;
    };
    apiInstance.defaults.adapter = adapter;
    axios.defaults.adapter = adapter;
  }

  it("attaches Bearer token and hits exact documented endpoints across all 12 API modules", async () => {
    localStorage.setItem(ACCESS_TOKEN_KEY, "jwt-123");

    installTransport((config) => {
      if (config.url === "/notifications/unread-count") {
        return makeResponse(config, 200, { success: true, data: { count: 4 } });
      }
      if (config.url === "/auth/logout") {
        return makeResponse(config, 204, null);
      }
      return makeResponse(config, 200, {
        success: true,
        data: {},
        pageInfo: { limit: 20, hasNextPage: false, nextCursor: null },
      });
    });

    const auth = new AuthApi(apiInstance);
    await auth.loginUser({ username: "u", password: "p" });
    await auth.loginLibrary({ username: "l", password: "p" });
    await auth.loginAdmin({ username: "a", password: "p" });
    await auth.me();
    await auth.logout({ refreshToken: "r" });

    await new BooksApi(apiInstance).list({ search: "clean" });
    await new CategoriesApi(apiInstance).create({ name: "Science" });
    await new LibrariesApi(apiInstance).list({ bookId: 3 });
    await new LibrariesApi(apiInstance).getOwn();
    await new LibrariesApi(apiInstance).updateOwn({ pagePrice: 50 });
    await new LibrariesApi(apiInstance).getMap({
      minLat: 30,
      maxLat: 35,
      minLng: 35,
      maxLng: 38,
    });
    await new OrdersApi(apiInstance).receive(12);
    await new RatingsApi(apiInstance).rateBook(5, 4);
    await new PlansApi(apiInstance).update(2, { price: 1500 });
    await new SubscriptionsApi(apiInstance).activate(8);
    await new AccountsApi(apiInstance).ban(9);
    const unread = await new NotificationsApi(apiInstance).unreadCount();
    await new AuditApi(apiInstance).list({ action: "auth.login" });
    await new FilesApi(apiInstance).createUploadUrl({
      purpose: "IMAGE",
      mimeType: "image/png",
    });
    await new FilesApi(apiInstance).verify(4);

    expect(unread.data.count).toBe(4);
    expect(recorded.map((r) => `${r.method} ${r.url}`)).toEqual([
      "POST /auth/login/user",
      "POST /auth/login/library",
      "POST /auth/login/admin",
      "GET /auth/me",
      "POST /auth/logout",
      "GET /books",
      "POST /categories",
      "GET /libraries/list",
      "GET /libraries/me",
      "PATCH /libraries/me",
      "GET /libraries/map",
      "PATCH /orders/12/receive",
      "POST /books/5/ratings",
      "PATCH /plans/2",
      "PATCH /subscriptions/8/activate",
      "PATCH /accounts/9/ban",
      "GET /notifications/unread-count",
      "GET /audit-logs",
      "POST /files/upload-url",
      "POST /files/4/verify",
    ]);
    expect(recorded[3].authHeader).toBe("Bearer jwt-123");
    expect(recorded[18].data).toEqual({
      purpose: "IMAGE",
      mimeType: "image/png",
    });
  });

  it("refreshes access token once on 401 for protected routes and retries with rotated token", async () => {
    localStorage.setItem(ACCESS_TOKEN_KEY, "stale-jwt");
    localStorage.setItem(REFRESH_TOKEN_KEY, "valid-refresh");
    let ordersAttempt = 0;

    installTransport((config) => {
      if (config.url === "/orders") {
        ordersAttempt += 1;
        if (ordersAttempt === 1) {
          return makeResponse(config, 401, {
            success: false,
            error: { code: "TOKEN_EXPIRED", message: "Expired" },
          });
        }
        return makeResponse(config, 200, {
          success: true,
          data: [{ id: 1 }],
          pageInfo: { limit: 20, hasNextPage: false, nextCursor: null },
        });
      }
      if (config.url?.endsWith("/auth/refresh")) {
        return makeResponse(config, 200, {
          success: true,
          data: {
            accessToken: "fresh-jwt",
            tokenType: "Bearer",
            expiresIn: 900,
            refreshToken: "fresh-refresh",
            refreshExpiresIn: 3600,
          },
        });
      }
      return makeResponse(config, 200, { success: true, data: {} });
    });

    const result = await new OrdersApi(apiInstance).list();

    expect(result.data).toEqual([{ id: 1 }]);
    expect(localStorage.getItem(ACCESS_TOKEN_KEY)).toBe("fresh-jwt");
    expect(localStorage.getItem(REFRESH_TOKEN_KEY)).toBe("fresh-refresh");
    expect(recorded[2].authHeader).toBe("Bearer fresh-jwt");
  });

  it("does NOT refresh on 401 from /auth/login/user and rejects with formatted UnifiedError", async () => {
    localStorage.setItem(REFRESH_TOKEN_KEY, "existing-refresh");
    const refreshSpy = vi.fn();

    installTransport((config) => {
      if (config.url?.includes("/auth/refresh")) {
        refreshSpy();
      }
      return makeResponse(config, 401, {
        success: false,
        error: {
          code: "INVALID_CREDENTIALS",
          message: "Invalid username or password",
        },
      });
    });

    await expect(
      new AuthApi(apiInstance).loginUser({ username: "bad", password: "bad" }),
    ).rejects.toMatchObject({
      code: "INVALID_CREDENTIALS",
      message: "Invalid username or password",
    });
    expect(refreshSpy).not.toHaveBeenCalled();
  });

  it("sends optional trimmed reason in OrdersApi.reject when provided and omits body when empty", async () => {
    installTransport((config) =>
      makeResponse(config, 200, { success: true, data: { id: 1 } }),
    );

    await new OrdersApi(apiInstance).reject(15, "  Out of paper  ");
    await new OrdersApi(apiInstance).reject(16, "   ");
    await new OrdersApi(apiInstance).reject(17);

    expect(recorded[0].method).toBe("PATCH");
    expect(recorded[0].url).toBe("/orders/15/reject");
    expect(recorded[0].data).toEqual({ reason: "Out of paper" });

    expect(recorded[1].url).toBe("/orders/16/reject");
    expect(recorded[1].data).toBeUndefined();

    expect(recorded[2].url).toBe("/orders/17/reject");
    expect(recorded[2].data).toBeUndefined();
  });
});
