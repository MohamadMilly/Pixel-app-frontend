import { memo, useId, useState, type ReactNode } from "react";
import { Form } from "react-router";
import { AlertTriangle } from "lucide-react";
import { Button } from "../../../shared/components/ui/Button";
import { Dialog } from "../../../shared/components/ui/Dialog";

const MAX_REJECTION_REASON_LENGTH = 500;

interface RejectOrderDialogProps {
  orderId: number;
  triggerLabel?: ReactNode;
}

export const RejectOrderDialog = memo(function RejectOrderDialog({
  orderId,
  triggerLabel = "رفض الطلب",
}: RejectOrderDialogProps) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const textareaId = useId();

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      setReason("");
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Trigger variant="danger">{triggerLabel}</Dialog.Trigger>

      <Dialog.Content>
        <Dialog.Header>
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-danger-surface text-danger">
              <AlertTriangle size={18} aria-hidden="true" />
            </span>
            <Dialog.Title>تأكيد رفض الطلب</Dialog.Title>
          </div>
          <Dialog.Description>
            {`هل أنت متأكد من رفض الطلب #${orderId}؟ لا يمكن التراجع عن الرفض.`}
          </Dialog.Description>
        </Dialog.Header>

        <Form
          method="post"
          onSubmit={() => {
            setOpen(false);
          }}
        >
          <input type="hidden" name="intent" value="reject" />
          <input type="hidden" name="orderId" value={orderId} />

          <div className="mt-4 space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <label
                htmlFor={textareaId}
                className="font-medium text-foreground"
              >
                سبب الرفض (اختياري)
              </label>
              <span className="text-xs text-muted">
                {reason.length}/{MAX_REJECTION_REASON_LENGTH}
              </span>
            </div>
            <textarea
              id={textareaId}
              name="reason"
              rows={3}
              maxLength={MAX_REJECTION_REASON_LENGTH}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="مثال: نفاد الأوراق ..."
              className="w-full rounded-xl border border-slate-300/90 bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted focus-visible:border-accent focus-visible:outline-none"
            />
          </div>

          <Dialog.Footer>
            <Dialog.Close>تراجع</Dialog.Close>
            <Button type="submit" variant="danger">
              نعم، رفض الطلب
            </Button>
          </Dialog.Footer>
        </Form>
      </Dialog.Content>
    </Dialog.Root>
  );
});
