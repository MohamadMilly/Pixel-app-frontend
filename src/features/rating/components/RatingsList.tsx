import { memo } from "react";
import type { RatingItemView } from "../../../api/modules/ratings/ratingsApi";
import { Rating } from "../../../shared/components/ui/Rating";
import { Text } from "../../../shared/components/ui/Text";
import { formatDate } from "../../../shared/utils/formatDate";

interface RatingsListProps {
  ratings: RatingItemView[];
}

export const RatingsList = memo(function RatingsList({
  ratings,
}: RatingsListProps) {
  if (ratings.length === 0) {
    return (
      <Text className="rounded-xl border border-dashed border-slate-300 bg-secondary px-4 py-8 text-center text-sm text-muted">
        لا توجد تقييمات بعد.
      </Text>
    );
  }

  return (
    <ul className="space-y-3" dir="rtl">
      {ratings.map((item) => (
        <li
          key={item.userId}
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-secondary p-3.5 sm:p-4"
        >
          <div className="space-y-1">
            <p className="font-medium text-foreground">
              {item.username || `مستخدم #${item.userId}`}
            </p>
            <p className="text-xs text-muted">{formatDate(item.ratedAt)}</p>
          </div>
          <Rating rating={item.rating} />
        </li>
      ))}
    </ul>
  );
});
