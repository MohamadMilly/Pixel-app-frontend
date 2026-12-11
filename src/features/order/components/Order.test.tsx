import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import {
  createMemoryRouter,
  RouterProvider,
  type ActionFunctionArgs,
} from "react-router";
import { describe, expect, it } from "vitest";
import type { OrderView } from "../../../shared/types/order.type";
import { OrdersList } from "./OrdersList";

// Justification (Case B test update for confirmation dialog & data router):
// OrderItem uses ConfirmDialog (which renders a React Router <Form> inside Dialog.Content after clicking
// the trigger), so tests render via createMemoryRouter and verify the two-step confirmation flow.
const makeOrder = (status: OrderView["status"], id = 1): OrderView => ({
  id,
  status,
  book: { id: 3, title: "تصميم البرمجيات", pages: 200 },
  library: { id: 5, title: "مكتبة الشام" },
  senderId: 9,
  price: {
    pageCount: 200,
    pagePrice: 100,
    extraFees: 500,
    total: 20500,
  },
  sentAt: "2026-01-10T10:00:00.000Z",
});

describe("Order feature components", () => {
  it("shows cancel/receive triggers for eligible statuses and confirms before submitting", async () => {
    const submitted: Array<{ intent: string | null; orderId: string | null }> = [];
    const router = createMemoryRouter(
      [
        {
          path: "/",
          action: async ({ request }: ActionFunctionArgs) => {
            const fd = await request.formData();
            submitted.push({
              intent: fd.get("intent") as string | null,
              orderId: fd.get("orderId") as string | null,
            });
            return { ok: true };
          },
          element: (
            <OrdersList
              orders={[
                makeOrder("PENDING", 1),
                makeOrder("ACCEPTED", 2),
                makeOrder("FULFILLED", 3),
                makeOrder("RECEIVED", 4),
                makeOrder("CANCELLED", 5),
                makeOrder("REJECTED", 6),
              ]}
            />
          ),
        },
      ],
      { initialEntries: ["/"] },
    );

    render(<RouterProvider router={router} />);

    await waitFor(() => {
      expect(
        screen.getAllByRole("button", { name: "إلغاء الطلب" }),
      ).toHaveLength(2);
    });
    expect(
      screen.getByRole("button", { name: "تأكيد الاستلام" }),
    ).toBeInTheDocument();
    expect(screen.getByText("تم الاستلام")).toBeInTheDocument();
    expect(screen.getByText("ملغي")).toBeInTheDocument();
    expect(screen.getByText("مرفوض")).toBeInTheDocument();

    // Clicking trigger opens confirmation dialog before submitting
    fireEvent.click(screen.getAllByRole("button", { name: "إلغاء الطلب" })[0]);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(submitted).toHaveLength(0);

    fireEvent.click(screen.getByRole("button", { name: "نعم، إلغاء الطلب" }));
    await waitFor(() => {
      expect(submitted).toEqual([{ intent: "cancel", orderId: "1" }]);
    });
  });

  it("respects canCancel=false, canReceive=false, and custom detailBasePath for library/admin views", async () => {
    const router = createMemoryRouter(
      [
        {
          path: "/",
          element: (
            <OrdersList
              orders={[makeOrder("PENDING", 42), makeOrder("FULFILLED", 43)]}
              detailBasePath="/library/orders"
              canCancel={false}
              canReceive={false}
            />
          ),
        },
      ],
      { initialEntries: ["/"] },
    );

    render(<RouterProvider router={router} />);

    await waitFor(() => {
      expect(
        screen.getAllByRole("link", { name: "تفاصيل الطلب" })[0],
      ).toHaveAttribute("href", "/library/orders/42");
    });
    expect(
      screen.queryByRole("button", { name: "إلغاء الطلب" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "تأكيد الاستلام" }),
    ).not.toBeInTheDocument();
  });
});
