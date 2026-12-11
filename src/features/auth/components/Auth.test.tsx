import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import {
  createMemoryRouter,
  RouterProvider,
  type ActionFunctionArgs,
} from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { authApi } from "../../../api/modules/auth/authApi";
import type { AccountView } from "../../../shared/types/account.types";
import { protectedLoader } from "../loaders/protectedLoader";
import { LoginForm } from "./LoginForm";
import { ProtectedRoute } from "./ProtectedRoute";

// Justification (Case B test type/setup fix):
// Previously the test passed `unstable_pattern` and a plain string `url` to `protectedLoader`,
// but React Router v7.18 `LoaderFunctionArgs` requires `url: URL` and `pattern: string` per its API contract,
// therefore the test arguments were updated and extra failure/redirect edge cases were added.
vi.mock("../../../api/modules/auth/authApi", () => ({
  authApi: {
    me: vi.fn(),
  },
}));

describe("Auth feature", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("protectedLoader redirects to role-specific login when no token exists", async () => {
    const res = await protectedLoader({
      request: new Request("http://localhost/library/orders"),
      params: {},
      context: {},
      url: new URL("http://localhost/library/orders"),
      pattern: "/library/orders",
    });
    expect(res).toBeInstanceOf(Response);
    expect((res as Response).headers.get("Location")).toBe(
      "/auth/login/library?returnTo=%2Flibrary%2Forders",
    );
  });

  it("protectedLoader clears invalid tokens and redirects to admin login when authApi.me fails", async () => {
    localStorage.setItem("accessToken", "expired-jwt");
    localStorage.setItem("refreshToken", "expired-ref");
    vi.mocked(authApi.me).mockRejectedValueOnce(new Error("Unauthorized"));

    const res = await protectedLoader({
      request: new Request("http://localhost/admin/accounts"),
      params: {},
      context: {},
      url: new URL("http://localhost/admin/accounts"),
      pattern: "/admin/accounts",
    });

    expect(localStorage.getItem("accessToken")).toBeNull();
    expect(localStorage.getItem("refreshToken")).toBeNull();
    expect(res).toBeInstanceOf(Response);
    expect((res as Response).headers.get("Location")).toBe(
      "/auth/login/admin?returnTo=%2Fadmin%2Faccounts",
    );
  });

  it("protectedLoader fetches and returns account via authApi.me when token exists", async () => {
    localStorage.setItem("accessToken", "valid-jwt");
    const mockAccount: AccountView = {
      accountId: 1,
      profileId: 5,
      username: "user1",
      firstname: null,
      lastname: null,
      role: "USER",
      status: "ACTIVE",
      createdAt: new Date(),
    };
    vi.mocked(authApi.me).mockResolvedValueOnce({
      success: true,
      data: mockAccount,
    });

    const data = await protectedLoader({
      request: new Request("http://localhost/user/orders"),
      params: {},
      context: {},
      url: new URL("http://localhost/user/orders"),
      pattern: "/user/orders",
    });

    expect(data).toEqual(mockAccount);
  });

  it("ProtectedRoute allows matching role and blocks disallowed role", async () => {
    const account: AccountView = {
      accountId: 1,
      profileId: 5,
      username: "user1",
      firstname: null,
      lastname: null,
      role: "USER",
      status: "ACTIVE",
      createdAt: new Date(),
    };

    const allowedRouter = createMemoryRouter(
      [
        {
          path: "/",
          element: <ProtectedRoute allowedRoles={["USER"]} />,
          loader: () => account,
          children: [{ index: true, element: <p>محتوى محمي</p> }],
        },
      ],
      { initialEntries: ["/"] },
    );
    render(<RouterProvider router={allowedRouter} />);
    await waitFor(() => {
      expect(screen.getByText("محتوى محمي")).toBeInTheDocument();
    });

    const deniedRouter = createMemoryRouter(
      [
        {
          path: "/",
          element: <ProtectedRoute allowedRoles={["ADMIN"]} />,
          loader: () => account,
          children: [{ index: true, element: <p>محتوى محمي</p> }],
        },
      ],
      { initialEntries: ["/"] },
    );
    render(<RouterProvider router={deniedRouter} />);
    await waitFor(() => {
      expect(screen.getByText("غير مصرح")).toBeInTheDocument();
    });
  });

  it("LoginForm validates required fields, submits valid credentials, and displays action errors", async () => {
    const submitted: Array<{ username: string; password: string }> = [];
    const router = createMemoryRouter(
      [
        {
          path: "/",
          element: (
            <LoginForm title="تسجيل الدخول" subtitle="مرحباً بك" />
          ),
          action: async ({ request }: ActionFunctionArgs) => {
            const fd = await request.formData();
            submitted.push({
              username: String(fd.get("username") ?? ""),
              password: String(fd.get("password") ?? ""),
            });
            return { error: "بيانات الدخول غير صحيحة" };
          },
        },
      ],
      { initialEntries: ["/"] },
    );

    render(<RouterProvider router={router} />);
    fireEvent.click(screen.getByRole("button", { name: "تسجيل الدخول" }));

    await waitFor(() => {
      expect(screen.getByText("اسم المستخدم مطلوب")).toBeInTheDocument();
      expect(screen.getByText("كلمة المرور مطلوبة")).toBeInTheDocument();
    });
    expect(submitted).toHaveLength(0);

    fireEvent.change(screen.getByLabelText("اسم المستخدم"), {
      target: { value: "marwan" },
    });
    fireEvent.change(screen.getByLabelText("كلمة المرور"), {
      target: { value: "secret123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "تسجيل الدخول" }));

    await waitFor(() => {
      expect(submitted).toEqual([
        { username: "marwan", password: "secret123" },
      ]);
      expect(screen.getByRole("alert")).toHaveTextContent(
        "بيانات الدخول غير صحيحة",
      );
    });
  });
});
