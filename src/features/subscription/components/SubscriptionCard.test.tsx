import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { SubscriptionCard } from "./SubscriptionCard";

describe("SubscriptionCard", () => {
  it("renders subscription status and details", () => {
    render(
      <MemoryRouter>
        <SubscriptionCard
          subscription={{
            id: 12,
            status: "ACTIVE",
            durationDays: 30,
            requestedAt: "2026-01-01T10:00:00Z",
            activatedAt: "2026-01-02T10:00:00Z",
            expiresAt: "2026-02-01T10:00:00Z",
            plan: { id: 1, name: "Monthly", price: 10000 },
            library: { id: 3, title: "مكتبة الهدى" },
            activatedByAdminId: 99,
          }}
          detailTo="/library/subscriptions/12"
        />
      </MemoryRouter>,
    );

    expect(screen.getByText("Monthly — مكتبة الهدى")).toBeInTheDocument();
    expect(screen.getByText("نشط")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /تفاصيل الاشتراك #12/ }),
    ).toHaveAttribute("href", "/library/subscriptions/12");
  });
});
