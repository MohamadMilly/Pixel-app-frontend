import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { RatingControl } from "./RatingControl";
import { RatingsList } from "./RatingsList";

describe("Rating feature components", () => {
  it("submits rating via RatingControl and renders RatingsList", async () => {
    const action = vi.fn().mockResolvedValue({
      outcome: { rating: 5, avgRating: 4.8, ratingCount: 5 },
    });

    const router = createMemoryRouter(
      [
        {
          path: "/",
          element: (
            <div>
              <RatingControl
                intent="rateBook"
                targetId={1}
                label="تقييم الكتاب"
              />
              <RatingsList
                ratings={[
                  {
                    userId: 7,
                    username: "sara",
                    rating: 5,
                    ratedAt: "2026-02-01T12:00:00Z",
                  },
                ]}
              />
            </div>
          ),
          action,
        },
      ],
      { initialEntries: ["/"] },
    );

    render(<RouterProvider router={router} />);
    expect(screen.getByText("sara")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "إرسال التقييم" }));
    await waitFor(() => {
      expect(action).toHaveBeenCalledTimes(1);
    });
  });

  it("shows empty message when RatingsList has no items", () => {
    render(<RatingsList ratings={[]} />);
    expect(screen.getByText("لا توجد تقييمات بعد.")).toBeInTheDocument();
  });
});
