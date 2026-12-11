import { AxiosError, AxiosHeaders } from "axios";
import { describe, expect, it } from "vitest";
import { calculateBookPrice } from "./calculateTotalBookPrice";
import { formatAxiosError } from "./errors/formatAxiosError";
import { getRouteErrorMessage } from "./errors/getRouteErrorMessage";
import { to } from "./errors/to";
import { formatCurrency } from "./formatCurrency";
import { formatDate } from "./formatDate";

describe("shared utils", () => {
  it("to() wraps resolved and rejected promises", async () => {
    const [err1, data1] = await to(Promise.resolve("ok"));
    expect(err1).toBeNull();
    expect(data1).toBe("ok");

    const boom = new Error("boom");
    const [err2, data2] = await to(Promise.reject(boom));
    expect(err2).toBe(boom);
    expect(data2).toBeNull();
  });

  it("formatAxiosError extracts API error payload", () => {
    const axiosErr = new AxiosError(
      "Bad Request",
      "400",
      undefined,
      undefined,
      {
        status: 400,
        statusText: "Bad Request",
        headers: {},
        config: { headers: new AxiosHeaders() },
        data: {
          success: false,
          error: { code: "VALIDATION_ERROR", message: "اسم المستخدم مستخدم" },
        },
      },
    );
    const formatted = formatAxiosError(axiosErr);
    expect(formatted.code).toBe("VALIDATION_ERROR");
    expect(formatted.message).toBe("اسم المستخدم مستخدم");
  });

  it("getRouteErrorMessage formats Error and UnifiedError", () => {
    expect(getRouteErrorMessage(new Error("boom")).content).toBe("boom");
    expect(
      getRouteErrorMessage({ code: "FORBIDDEN", message: "ممنوع" }),
    ).toEqual({
      title: "خطأ (FORBIDDEN)",
      content: "ممنوع",
    });
  });

  it("calculateBookPrice computes pages * pagePrice + extraFees", () => {
    const total = calculateBookPrice(
      {
        id: 1,
        title: "Book",
        pages: 100,
        thumbnailUrl: null,
        avgRating: 4,
        ratingCount: 2,
        categories: [],
        hasFile: true,
      },
      {
        id: 2,
        title: "Lib",
        location: "Damascus",
        latitude: 33.5,
        longitude: 36.2,
        pagePrice: 50,
        extraFees: 500,
      },
    );
    expect(total).toBe(5500);
  });

  it("formats dates and currency strings", () => {
    expect(formatCurrency("en-US", "SYP", 1000)).toContain("1,000");
    expect(formatDate("2026-01-01T12:00:00Z", "en-US")).toContain("2026");
  });
});
