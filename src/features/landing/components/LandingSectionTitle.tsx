import type { LucideIcon } from "lucide-react";
import { Heading } from "../../../shared/components/ui/Heading";
import { Text } from "../../../shared/components/ui/Text";
import { cn } from "../../../lib/cn";

interface LandingSectionTitleProps {
  Icon: LucideIcon;
  title: string;
  subtitle?: string;
  className?: string;
}

/** Section header aligned with the app's PageTitle visual conventions. */
export function LandingSectionTitle({
  Icon,
  title,
  subtitle,
  className,
}: LandingSectionTitleProps) {
  return (
    <div className={cn("mb-8 space-y-2", className)} dir="rtl">
      <div className="flex w-fit items-center gap-3 border-b-2 border-accent/80 pb-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
          <Icon size={21} aria-hidden="true" />
        </span>
        <Heading level={2}>{title}</Heading>
      </div>
      {subtitle && <Text className="max-w-2xl">{subtitle}</Text>}
    </div>
  );
}
