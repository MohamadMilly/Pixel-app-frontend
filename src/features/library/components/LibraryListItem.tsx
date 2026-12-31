import { memo, type ReactNode } from "react";
import { ExternalLink, MapPin } from "lucide-react";
import type { Library } from "../../../shared/types/library.type";
import { Rating } from "../../../shared/components/ui/Rating";
import { Text } from "../../../shared/components/ui/Text";

type LibraryListItemProps = {
  library: Library;
  children: ReactNode;
};

export const LibraryListItem = memo(function LibraryListItem({
  library,
  children,
}: LibraryListItemProps) {
  return (
    <li className="flex flex-col gap-4 rounded-xl border border-slate-200/90 bg-secondary p-3.5 shadow-xs transition-colors sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="min-w-0 space-y-1">
        <Text className="flex flex-wrap items-center gap-2 font-semibold text-foreground">
          <span>{library.title}</span>
          {library.avgRating !== undefined && (
            <>
              <span>•</span>
              <Rating rating={Number(library.avgRating.toFixed(1))} />
            </>
          )}
        </Text>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5">
            <MapPin
              size={14}
              aria-hidden="true"
              className="shrink-0 text-accent"
            />
            <span>{library.location}</span>
          </span>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${library.latitude},${library.longitude}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded"
          >
            <ExternalLink size={12} aria-hidden="true" />
            خرائط جوجل
          </a>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 sm:justify-end">
        {children}
      </div>
    </li>
  );
});
