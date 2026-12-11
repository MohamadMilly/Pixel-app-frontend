import { memo, useState, type ReactNode } from "react";
import { Form } from "react-router";
import { AlertTriangle } from "lucide-react";
import { Button } from "./Button";
import { Dialog } from "./Dialog";

interface ConfirmDialogProps {
  triggerLabel: ReactNode;
  triggerVariant?: "default" | "danger";
  triggerClassName?: string;
  triggerDisabled?: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmVariant?: "default" | "danger";
  formFields?: Record<string, string | number>;
  action?: string;
  onConfirm?: () => void | Promise<void>;
}

export const ConfirmDialog = memo(function ConfirmDialog({
  triggerLabel,
  triggerVariant = "danger",
  triggerClassName,
  triggerDisabled = false,
  title,
  description,
  confirmLabel = "تأكيد",
  cancelLabel = "تراجع",
  confirmVariant = "danger",
  formFields,
  action,
  onConfirm,
}: ConfirmDialogProps) {
  const [open, setOpen] = useState(false);

  const handleConfirmClick = async () => {
    await onConfirm?.();
    setOpen(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        variant={triggerVariant}
        className={triggerClassName}
        disabled={triggerDisabled}
      >
        {triggerLabel}
      </Dialog.Trigger>

      <Dialog.Content>
        <Dialog.Header>
          <div className="flex items-center gap-2.5">
            <span
              className={
                confirmVariant === "danger"
                  ? "flex size-9 shrink-0 items-center justify-center rounded-xl bg-danger-surface text-danger"
                  : "flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary/70 text-accent"
              }
            >
              <AlertTriangle size={18} aria-hidden="true" />
            </span>
            <Dialog.Title>{title}</Dialog.Title>
          </div>
          <Dialog.Description>{description}</Dialog.Description>
        </Dialog.Header>

        <Dialog.Footer>
          <Dialog.Close>{cancelLabel}</Dialog.Close>

          {formFields !== undefined ? (
            <Form
              method="post"
              action={action}
              onSubmit={() => setOpen(false)}
            >
              {Object.entries(formFields).map(([key, value]) => (
                <input key={key} type="hidden" name={key} value={value} />
              ))}
              <Button type="submit" variant={confirmVariant}>
                {confirmLabel}
              </Button>
            </Form>
          ) : (
            <Button
              type="button"
              variant={confirmVariant}
              onClick={handleConfirmClick}
            >
              {confirmLabel}
            </Button>
          )}
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  );
});
