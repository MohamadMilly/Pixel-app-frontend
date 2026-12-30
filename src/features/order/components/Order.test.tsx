import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import {
  createMemoryRouter,
  RouterProvider,
  type ActionFunctionArgs,
} from "react-router";
import { describe, expect, it } from "vitest";
import type { OrderView } from "../../../shared/types/order.type";
import { OrdersList } from "./OrdersList";
import { RejectOrderDialog } from "./RejectOrderDialog";

// Justification (Case B test update for confirmation dialog & data router):
// OrderItem uses ConfirmDialog (which renders a React Router <Form> inside Dialog.Content after clicking
// the trigger), so tests render via createMemoryRouter and verify the two-step confirmation flow.
const makeOrder = (
  status: OrderView["status"],
  id = 1,
  reason = "",
): OrderView => ({
  id,
  status,
  reason,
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

    // Clicking "تأكيد الاستلام" opens confirmation dialog before submitting receive intent
    fireEvent.click(screen.getByRole("button", { name: "تأكيد الاستلام" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(submitted).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "نعم، تم الاستلام" }));
    await waitFor(() => {
      expect(submitted).toEqual([
        { intent: "cancel", orderId: "1" },
        { intent: "receive", orderId: "3" },
      ]);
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

  it("displays rejection reason only when status is REJECTED and reason is non-empty", async () => {
    const router = createMemoryRouter(
      [
        {
          path: "/",
          element: (
            <OrdersList
              orders={[
                makeOrder("REJECTED", 10, "نفاد الورق المناسب"),
                makeOrder("REJECTED", 11, ""),
                makeOrder("PENDING", 12, "سبب متجاهل"),
              ]}
            />
          ),
        },
      ],
      { initialEntries: ["/"] },
    );

    render(<RouterProvider router={router} />);

    await waitFor(() => {
      expect(screen.getByText("نفاد الورق المناسب")).toBeInTheDocument();
    });
    expect(screen.getAllByText(/سبب الرفض:/)).toHaveLength(1);
    expect(screen.queryByText("سبب متجاهل")).not.toBeInTheDocument();
  });

  it("submits reject intent with optional reason from RejectOrderDialog", async () => {
    const submitted: Array<{
      intent: string | null;
      orderId: string | null;
      reason: string | null;
    }> = [];
    const router = createMemoryRouter(
      [
        {
          path: "/",
          action: async ({ request }: ActionFunctionArgs) => {
            const fd = await request.formData();
            submitted.push({
              intent: fd.get("intent") as string | null,
              orderId: fd.get("orderId") as string | null,
              reason: fd.get("reason") as string | null,
            });
            return { ok: true };
          },
          element: <RejectOrderDialog orderId={77} triggerLabel="رفض" />,
        },
      ],
      { initialEntries: ["/"] },
    );

    render(<RouterProvider router={router} />);

    fireEvent.click(screen.getByRole("button", { name: "رفض" }));
    const textarea = screen.getByLabelText("سبب الرفض (اختياري)");
    expect(textarea).toHaveAttribute("maxLength", "500");

    fireEvent.change(textarea, {
      target: { value: "Out of paper for this book size" },
    });
    expect(screen.getByText("31/500")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "نعم، رفض الطلب" }));
    await waitFor(() => {
      expect(submitted).toEqual([
        {
          intent: "reject",
          orderId: "77",
          reason: "Out of paper for this book size",
        },
      ]);
    });
  });
});
