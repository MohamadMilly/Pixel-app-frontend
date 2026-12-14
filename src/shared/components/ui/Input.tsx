import type { ComponentPropsWithRef } from "react";
import { cn } from "../../../lib/cn";

type InputProps = ComponentPropsWithRef<"input">;

export function Input({ className, ...props }: InputProps) {
  return (
    <input
      {...props}
      className={cn(
        "w-full rounded-xl border border-slate-300/90 bg-background px-3.5 py-2.5 text-sm text-foreground shadow-2xs transition-[border-color,box-shadow] duration-150 placeholder:text-placeholder focus-visible:border-accent focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-accent/15 disabled:cursor-not-allowed disabled:bg-surface-disabled disabled:opacity-70",
        className,
      )}
    />
  );
}
