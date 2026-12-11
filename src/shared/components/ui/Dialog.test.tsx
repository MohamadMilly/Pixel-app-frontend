import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import {
  createMemoryRouter,
  RouterProvider,
  type ActionFunctionArgs,
} from "react-router";
import { describe, expect, it, vi } from "vitest";
import { ConfirmDialog } from "./ConfirmDialog";
import { Dialog } from "./Dialog";

describe("Compound Dialog & ConfirmDialog", () => {
  it("opens Dialog via Trigger, closes via Close button and Escape key", () => {
    render(
      <Dialog.Root>
        <Dialog.Trigger>فتح النافذة</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>عنوان الحوار</Dialog.Title>
            <Dialog.Description>وصف الحوار</Dialog.Description>
          </Dialog.Header>
          <Dialog.Footer>
            <Dialog.Close>إغلاق</Dialog.Close>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>,
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "فتح النافذة" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("عنوان الحوار")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "فتح النافذة" }));
    fireEvent.click(screen.getByRole("button", { name: "إغلاق" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("ConfirmDialog submits formFields only after explicit confirmation", async () => {
    const submissions: Array<{ intent: string | null; id: string | null }> = [];
    const router = createMemoryRouter(
      [
        {
          path: "/",
          action: async ({ request }: ActionFunctionArgs) => {
            const fd = await request.formData();
            submissions.push({
              intent: fd.get("intent") as string | null,
              id: fd.get("bookId") as string | null,
            });
            return { ok: true };
          },
          element: (
            <ConfirmDialog
              triggerLabel="حذف الكتاب"
              title="تأكيد الحذف"
              description="لا يمكن التراجع عن حذف الكتاب."
              confirmLabel="نعم، احذف"
              cancelLabel="تراجع"
              formFields={{ intent: "delete", bookId: 9 }}
            />
          ),
        },
      ],
      { initialEntries: ["/"] },
    );

    render(<RouterProvider router={router} />);

    // Trigger opens confirmation dialog without submitting immediately
    fireEvent.click(screen.getByRole("button", { name: "حذف الكتاب" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(submissions).toHaveLength(0);

    // Cancel closes without submitting
    fireEvent.click(screen.getByRole("button", { name: "تراجع" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(submissions).toHaveLength(0);

    // Confirm submits formFields and closes dialog
    fireEvent.click(screen.getByRole("button", { name: "حذف الكتاب" }));
    fireEvent.click(screen.getByRole("button", { name: "نعم، احذف" }));

    await waitFor(() => {
      expect(submissions).toEqual([{ intent: "delete", id: "9" }]);
    });
  });

  it("ConfirmDialog supports imperative onConfirm callbacks", async () => {
    const onConfirm = vi.fn();
    render(
      <ConfirmDialog
        triggerLabel="تنفيذ"
        title="تأكيد"
        description="تأكيد العملية"
        confirmLabel="موافق"
        onConfirm={onConfirm}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "تنفيذ" }));
    fireEvent.click(screen.getByRole("button", { name: "موافق" }));

    await waitFor(() => {
      expect(onConfirm).toHaveBeenCalledTimes(1);
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });
});
