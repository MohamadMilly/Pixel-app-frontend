import { memo } from "react";
import { Image } from "../../../shared/components/ui/Image";
import { ImagePlaceholder } from "../../../shared/components/ui/ImagePlaceholder";
import { Heading } from "../../../shared/components/ui/Heading";
import { TextLink } from "../../../shared/components/ui/TextLink";
import { Rating } from "../../../shared/components/ui/Rating";
import { Badge } from "../../../shared/components/ui/Badge";
import type { Book } from "../../../shared/types/book.type";

type BookCardProps = {
  book: Book;
  detailsBasePath?: string;
};

export const BookCard = memo(function BookCard({
  book,
  detailsBasePath = "/bookslist",
}: BookCardProps) {
  return (
    <article className="flex h-full w-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-secondary shadow-xs transition-[box-shadow,transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-accent/30 hover:shadow-md">
      <div
        style={{
          viewTransitionName: `book-${book.id}`,
        }}
        className="h-44 w-full shrink-0 overflow-hidden bg-background"
      >
        {book.thumbnailUrl ? (
          <Image
            src={book.thumbnailUrl}
            alt={`غلاف كتاب ${book.title}`}
            className="h-full w-full rounded-none border-0 object-cover"
          />
        ) : (
          <ImagePlaceholder />
        )}
      </div>

      <div className="flex grow flex-col gap-2.5 p-3.5" dir="rtl">
        <div className="flex items-start justify-between gap-3">
          <Heading
            className="line-clamp-2 text-right text-lg leading-6 sm:text-xl"
            level={3}
          >
            {book.title}
          </Heading>
          <Rating rating={Number(book.avgRating.toFixed(1))} />
        </div>

        {book.categories.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {book.categories.slice(0, 3).map((cat) => (
              <Badge key={cat.id} variant="muted" className="px-2 py-0.5 text-xs">
                {cat.name}
              </Badge>
            ))}
          </div>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-2.5 text-sm text-muted">
          <span>
            {book.pages} صفحة · ({book.ratingCount} تقييم)
          </span>
          <TextLink
            viewTransition
            className="w-fit px-0 py-0.5"
            to={`${detailsBasePath}/${book.id}/details`}
          >
            عرض التفاصيل ←
          </TextLink>
        </div>
      </div>
    </article>
  );
});
