import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
  type ComponentPropsWithRef,
  type MouseEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "../../../lib/cn";
import { Button } from "./Button";

interface DialogContextValue {
  open: boolean;
  setOpen: (next: boolean) => void;
  titleId: string;
  descriptionId: string;
}

const DialogContext = createContext<DialogContextValue | null>(null);

function useDialogContext(componentName: string): DialogContextValue {
  const ctx = useContext(DialogContext);
  if (!ctx) {
    throw new Error(`${componentName} must be used inside <Dialog.Root>`);
  }
  return ctx;
}

interface DialogRootProps {
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

function DialogRoot({
  children,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
}: DialogRootProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const titleId = useId();
  const descriptionId = useId();

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) {
        setUncontrolledOpen(next);
      }
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );

  const value = useMemo(
    () => ({ open, setOpen, titleId, descriptionId }),
    [open, setOpen, titleId, descriptionId],
  );

  return (
    <DialogContext.Provider value={value}>{children}</DialogContext.Provider>
  );
}

type DialogTriggerProps = ComponentPropsWithRef<typeof Button>;

function DialogTrigger({ onClick, ...props }: DialogTriggerProps) {
  const { open, setOpen } = useDialogContext("Dialog.Trigger");

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    onClick?.(e);
    if (!e.defaultPrevented) {
      setOpen(true);
    }
  };

  return (
    <Button
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={handleClick}
      {...props}
    />
  );
}

interface DialogContentProps {
  children: ReactNode;
  className?: string;
}

function DialogContent({ children, className }: DialogContentProps) {
  const { open, setOpen, titleId, descriptionId } =
    useDialogContext("Dialog.Content");

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, setOpen]);

  if (!open) return null;

  const modal = (
    <div
      dir="rtl"
      className="fixed inset-0 z-10000 flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        onClick={() => setOpen(false)}
        className="animate-backdrop-in fixed inset-0 bg-slate-950/45 backdrop-blur-xs"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className={cn(
          "animate-dialog-in relative z-10 w-full max-w-md rounded-2xl border border-slate-200/90 bg-background p-4 shadow-2xl ring-1 ring-black/5 sm:p-6",
          className,
        )}
      >
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="إغلاق النافذة"
          className="absolute top-4 left-4 rounded-lg p-1.5 text-muted transition-colors hover:bg-secondary/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
        >
          <X size={18} aria-hidden="true" />
        </button>
        {children}
      </div>
    </div>
  );

  if (typeof document !== "undefined") {
    return createPortal(modal, document.body);
  }
  return modal;
}

function DialogHeader({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("space-y-2 pl-8", className)}>{children}</div>;
}

function DialogTitle({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const { titleId } = useDialogContext("Dialog.Title");
  return (
    <h2
      id={titleId}
      className={cn("text-xl font-bold tracking-tight text-foreground", className)}
    >
      {children}
    </h2>
  );
}

function DialogDescription({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const { descriptionId } = useDialogContext("Dialog.Description");
  return (
    <p id={descriptionId} className={cn("text-sm leading-6 text-muted", className)}>
      {children}
    </p>
  );
}

function DialogFooter({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t border-secondary/60 pt-4",
        className,
      )}
    >
      {children}
    </div>
  );
}

type DialogCloseProps = ComponentPropsWithRef<typeof Button>;

function DialogClose({
  onClick,
  className,
  children = "إلغاء",
  ...props
}: DialogCloseProps) {
  const { setOpen } = useDialogContext("Dialog.Close");

  return (
    <Button
      type="button"
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) {
          setOpen(false);
        }
      }}
      className={cn(
        "border border-secondary bg-background text-foreground hover:bg-secondary/40",
        className,
      )}
      {...props}
    >
      {children}
    </Button>
  );
}

export const Dialog = {
  Root: DialogRoot,
  Trigger: DialogTrigger,
  Content: DialogContent,
  Header: DialogHeader,
  Title: DialogTitle,
  Description: DialogDescription,
  Footer: DialogFooter,
  Close: DialogClose,
};
