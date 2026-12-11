import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";
import { GlobalErrorBoundary } from "./GlobalErrorBoundary";

// Justification (Case B-implementation-detail rewrite):
// Previously this test mocked `useNavigate` and `useRouteError` from `react-router`.
// Observable behavior per the error boundary contract is: when a real route loader throws a UnifiedError
// or HTTP Response error, GlobalErrorBoundary displays the formatted error alert and clicking "العودة"
// navigates back to the previous history entry.
describe("GlobalErrorBoundary", () => {
  it("renders UnifiedError from route loader and navigates back on button click", async () => {
    const router = createMemoryRouter(
      [
        { path: "/bookslist", element: <div>قائمة الكتب</div> },
        {
          path: "/broken",
          loader: () => {
            throw {
              message: "فشل الاتصال بالخادم",
              code: "NETWORK_ERROR",
            };
          },
          element: <div />,
          errorElement: <GlobalErrorBoundary />,
        },
      ],
      { initialEntries: ["/bookslist", "/broken"], initialIndex: 1 },
    );

    render(<RouterProvider router={router} />);

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        "فشل الاتصال بالخادم",
      );
    });
    expect(screen.getByText(/NETWORK_ERROR/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "العودة" }));
    await waitFor(() => {
      expect(screen.getByText("قائمة الكتب")).toBeInTheDocument();
    });
  });

  it("renders HTTP route ErrorResponse status and payload", async () => {
    const router = createMemoryRouter(
      [
        {
          path: "/missing",
          loader: () => {
            throw new Response("العنصر غير موجود", {
              status: 404,
              statusText: "Not Found",
            });
          },
          element: <div />,
          errorElement: <GlobalErrorBoundary />,
        },
      ],
      { initialEntries: ["/missing"] },
    );

    render(<RouterProvider router={router} />);

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("404 Not Found");
    });
    expect(screen.getByText("العنصر غير موجود")).toBeInTheDocument();
  });
});
