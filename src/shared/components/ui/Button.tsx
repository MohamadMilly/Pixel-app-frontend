import type { ComponentPropsWithRef } from "react";
import { cn } from "../../../lib/cn";

type ButtonVariant = "default" | "danger";

type ButtonProps = ComponentPropsWithRef<"button"> & {
  variant?: ButtonVariant;
};

const variantStyles: Record<ButtonVariant, string> = {
  default:
    "bg-accent text-on-accent shadow-xs hover:bg-accent-hover active:scale-[0.99]",
  danger:
    "bg-danger text-on-accent shadow-xs hover:bg-danger-hover active:scale-[0.99]",
};

export function Button({
  className,
  type = "button",
  variant = "default",
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center rounded-xl px-4 py-2 text-sm font-medium transition-[background-color,transform,opacity,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
        variantStyles[variant],
        className,
      )}
    />
  );
}
