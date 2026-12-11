import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { PlanCard } from "./PlanCard";

describe("PlanCard", () => {
  it("renders plan details and actions", () => {
    render(
      <MemoryRouter>
        <PlanCard
          plan={{
            id: 1,
            name: "Monthly",
            description: "خطة شهرية",
            durationDays: 30,
            price: 10000,
            isActive: true,
            createdAt: "2026-01-01T00:00:00Z",
          }}
          detailTo="/library/plans/1"
          actions={<button type="button">طلب</button>}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText("Monthly")).toBeInTheDocument();
    expect(screen.getByText("30 يوم")).toBeInTheDocument();
    expect(screen.getByText("فعالة")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "تفاصيل الخطة" })).toHaveAttribute(
      "href",
      "/library/plans/1",
    );
  });
});
