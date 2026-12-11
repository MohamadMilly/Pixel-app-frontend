import { type LucideIcon } from "lucide-react";
import { Heading } from "../ui/Heading";

type PageTitleProps = {
  Icon: LucideIcon;
  title: string;
};

export function PageTitle({ Icon, title }: PageTitleProps) {
  return (
    <div
      className="mb-3 flex w-fit items-center gap-3 border-b-2 border-accent/80 pb-3 sm:mb-4 sm:pb-4"
      dir="rtl"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary/70 text-accent">
        <Icon size={22} aria-hidden="true" />
      </span>
      <Heading level={1}>{title}</Heading>
    </div>
  );
}
