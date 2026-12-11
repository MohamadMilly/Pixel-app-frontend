import type { ComponentPropsWithRef } from "react";
import { cn } from "../../../lib/cn";

type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
type HeadingProps = ComponentPropsWithRef<"h1"> & {
  level?: HeadingLevel;
};

const headingSizes: Record<HeadingLevel, string> = {
  1: "text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight",
  2: "text-[clamp(1.25rem,1.9vw,1.65rem)] leading-snug",
  3: "text-lg sm:text-xl leading-snug",
  4: "text-base sm:text-lg leading-snug",
  5: "text-base font-medium",
  6: "text-sm font-medium",
};

export function Heading({ level = 1, className, ...props }: HeadingProps) {
  const Tag = `h${level}` as const;

  return (
    <Tag
      {...props}
      className={cn(
        "font-bold tracking-tight text-foreground",
        headingSizes[level],
        className,
      )}
    />
  );
}
