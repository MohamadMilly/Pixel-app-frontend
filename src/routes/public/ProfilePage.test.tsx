import { render, screen, waitFor } from "@testing-library/react";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";
import type { AccountView } from "../../shared/types/account.types";
import { ProfilePage } from "./ProfilePage";

function renderWithAccount(account: AccountView) {
  const router = createMemoryRouter(
    [
      {
        path: "/profile",
        element: <Outlet context={account} />,
        children: [{ index: true, element: <ProfilePage /> }],
      },
    ],
    { initialEntries: ["/profile"] },
  );
  return render(<RouterProvider router={router} />);
}

describe("ProfilePage (/me view)", () => {
  it("renders user profile details and quick links", async () => {
    renderWithAccount({
      accountId: 12,
      profileId: 34,
      username: "marwan",
      firstname: "مروان",
      lastname: "نويلاتي",
      role: "USER",
      status: "ACTIVE",
      createdAt: new Date("2026-01-15T10:00:00Z"),
    });

    await waitFor(() => {
      expect(screen.getByText("مروان نويلاتي")).toBeInTheDocument();
    });
    expect(screen.getByText("@marwan")).toBeInTheDocument();
    expect(screen.getByText("#12")).toBeInTheDocument();
    expect(screen.getByText("#34")).toBeInTheDocument();
    expect(screen.getByText("مستخدم")).toBeInTheDocument();
    expect(screen.getByText("نشط")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /طلباتي/ })).toHaveAttribute(
      "href",
      "/user/orders",
    );
  });

  it("renders library subscription status badge and store links", async () => {
    renderWithAccount({
      accountId: 5,
      profileId: 8,
      username: "alsham_lib",
      firstname: null,
      lastname: null,
      role: "LIBRARY",
      status: "ACTIVE",
      createdAt: new Date("2026-02-01T10:00:00Z"),
      subscriptionActive: false,
    });

    await waitFor(() => {
      expect(screen.getByText("حالة اشتراك المكتبة")).toBeInTheDocument();
    });
    expect(screen.getByText("غير نشط")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /اشتراكات المكتبة/ }),
    ).toHaveAttribute("href", "/library/subscriptions");
  });
});
