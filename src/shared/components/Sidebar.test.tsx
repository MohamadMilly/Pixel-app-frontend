import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { authApi } from "../../api/modules/auth/authApi";
import type { AccountView } from "../types/account.types";
import Sidebar from "./Sidebar";

vi.mock("../../api/modules/auth/authApi", () => ({
  authApi: {
    logout: vi.fn(),
  },
}));

function renderSidebar(account: AccountView | null, unreadCount = 0) {
  const router = createMemoryRouter(
    [
      {
        path: "/",
        element: <Sidebar account={account} unreadCount={unreadCount} />,
      },
      {
        path: "/auth/login/user",
        element: <div>صفحة تسجيل دخول المستخدم</div>,
      },
    ],
    { initialEntries: ["/"] },
  );
  return render(<RouterProvider router={router} />);
}

describe("Sidebar", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("shows public links when logged out", async () => {
    renderSidebar(null);
    await waitFor(() => {
      expect(screen.getByText("قائمة الكتب")).toBeInTheDocument();
    });
    expect(screen.getByText("تسجيل الدخول")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "عن فريق بكسل" })).toHaveAttribute(
      "href",
      "/landing",
    );
  });

  it("toggles mobile drawer open and closed via mobile menu button", async () => {
    renderSidebar(null);
    const toggleBtn = await screen.findByRole("button", {
      name: "فتح القائمة",
    });
    expect(toggleBtn).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(toggleBtn);
    expect(
      screen.getByRole("button", { name: "إغلاق القائمة" }),
    ).toHaveAttribute("aria-expanded", "true");

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.getByRole("button", { name: "فتح القائمة" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("shows USER links, profile link, and unread badge only when > 0", async () => {
    const account: AccountView = {
      accountId: 1,
      profileId: 10,
      username: "ahmad",
      firstname: "أحمد",
      lastname: null,
      role: "USER",
      status: "ACTIVE",
      createdAt: new Date(),
    };
    const first = renderSidebar(account, 3);
    await waitFor(() => {
      expect(screen.getByText("طلباتي")).toBeInTheDocument();
    });
    expect(screen.getByText("كتبي المستلمة")).toBeInTheDocument();
    expect(screen.getByText("حسابي")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    first.unmount();

    renderSidebar(account, 0);
    await waitFor(() => {
      expect(screen.getByText("طلباتي")).toBeInTheDocument();
    });
    expect(screen.queryByText("0")).not.toBeInTheDocument();
  });

  it("shows LIBRARY links when role is LIBRARY", async () => {
    const account: AccountView = {
      accountId: 2,
      profileId: 20,
      username: "lib1",
      firstname: null,
      lastname: null,
      role: "LIBRARY",
      status: "ACTIVE",
      createdAt: new Date(),
      subscriptionActive: true,
    };
    renderSidebar(account);
    await waitFor(() => {
      expect(screen.getByText("الطلبات الواردة")).toBeInTheDocument();
    });
    expect(screen.getByText("اشتراكاتي")).toBeInTheDocument();
    expect(screen.getByText("بيانات المكتبة")).toBeInTheDocument();
  });

  it("shows ADMIN links and navigates to login after logout", async () => {
    localStorage.setItem("accessToken", "acc-1");
    localStorage.setItem("refreshToken", "ref-1");
    vi.mocked(authApi.logout).mockResolvedValueOnce(undefined);

    const account: AccountView = {
      accountId: 3,
      profileId: 30,
      username: "admin1",
      firstname: null,
      lastname: null,
      role: "ADMIN",
      status: "ACTIVE",
      createdAt: new Date(),
    };
    renderSidebar(account);
    await waitFor(() => {
      expect(screen.getByText("الحسابات")).toBeInTheDocument();
    });
    expect(screen.getByText("سجل التدقيق")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /تسجيل الخروج/i }));
    await waitFor(() => {
      expect(authApi.logout).toHaveBeenCalledWith({
        refreshToken: "ref-1",
        allSessions: false,
      });
      expect(localStorage.getItem("accessToken")).toBeNull();
      expect(
        screen.getByText("صفحة تسجيل دخول المستخدم"),
      ).toBeInTheDocument();
    });
  });
});
