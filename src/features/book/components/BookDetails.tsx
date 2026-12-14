import { memo } from "react";
import { BookOpenText, FileText, Star } from "lucide-react";
import { Image } from "../../../shared/components/ui/Image";
import { ImagePlaceholder } from "../../../shared/components/ui/ImagePlaceholder";
import { Text } from "../../../shared/components/ui/Text";
import { Heading } from "../../../shared/components/ui/Heading";
import { Badge } from "../../../shared/components/ui/Badge";
import { PriceDisplay } from "../../../shared/components/ui/PriceDisplay";
import type { Book } from "../../../shared/types/book.type";

type BookFileInfo = {
  readonly id: number;
  readonly status: string;
  readonly mimeType: string | null;
  readonly size: number | null;
  readonly signedUrl: string | null;
};

type BookDetailsProps = {
  book: Book & { readonly file?: BookFileInfo | null };
};

export const BookDetails = memo(function BookDetails({ book }: BookDetailsProps) {
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200/90 bg-secondary shadow-sm">
      <div className="grid md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <div
          style={{
            viewTransitionName: `book-${book.id}`,
          }}
          className="h-full max-h-120 min-h-72 border-b border-slate-200/80 bg-background md:border-b-0 md:border-l"
        >
          {book.thumbnailUrl ? (
            <Image
              src={book.thumbnailUrl}
              alt={`غلاف كتاب ${book.title}`}
              className="h-full min-h-72 w-full rounded-none border-0 object-contain"
            />
          ) : (
            <ImagePlaceholder />
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-5 p-4 sm:gap-6 sm:p-8 lg:p-10">
          <div className="flex items-start gap-3 text-accent">
            <BookOpenText
              aria-hidden="true"
              className="mt-1 shrink-0"
              size={25}
            />
            <Text className="text-sm font-medium text-accent">
              تفاصيل الكتاب
            </Text>
          </div>

          <div className="w-full min-w-0 space-y-4">
            <Heading className="break-words" level={1}>
              {book.title}
            </Heading>

            {book.categories.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {book.categories.map((cat) => (
                  <Badge key={cat.id} variant="default" className="text-xs">
                    {cat.name}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="min-w-0 rounded-xl border border-slate-200/90 bg-background p-3.5 sm:p-4">
              <Text className="mb-2 text-sm">عدد الصفحات</Text>
              <p className="text-lg font-semibold text-foreground">
                {book.pages} صفحة
              </p>
            </div>
            <div className="min-w-0 rounded-xl border border-slate-200/90 bg-background p-3.5 sm:p-4">
              <Text className="mb-2 text-sm">تقييم القراء</Text>
              <p
                aria-label={`التقييم ${book.avgRating} من 5`}
                className="inline-flex items-center gap-2 text-lg font-semibold text-foreground"
              >
                <Star
                  aria-hidden="true"
                  className="fill-accent text-accent"
                  size={18}
                />
                {Number(book.avgRating.toFixed(1))}{" "}
                <span className="text-sm font-normal text-muted">
                  من 5 ({book.ratingCount})
                </span>
              </p>
            </div>
          </div>

          {book.price && (
            <div className="rounded-xl border border-slate-200/90 bg-background p-4">
              <Text className="text-sm">السعر في المكتبة المختارة</Text>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <Text className="text-sm text-muted">
                  {book.price.pageCount} صفحة × {book.price.pagePrice} + رسوم{" "}
                  {book.price.extraFees}
                </Text>
                <PriceDisplay
                  amount={book.price.total}
                  className="text-xl font-bold text-accent"
                />
              </div>
            </div>
          )}

          {book.file?.signedUrl && (
            <div className="rounded-xl border border-slate-200/90 bg-background p-4">
              <a
                href={book.file.signedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-medium text-accent underline underline-offset-4 hover:text-accent-hover"
              >
                <FileText size={18} aria-hidden="true" />
                فتح ملف PDF للطباعة
              </a>
            </div>
          )}

          <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/80 pt-5">
            <Text className="text-sm text-muted">
              {book.hasFile
                ? "ملف الكتاب جاهز للطباعة لدى المكتبات المعتمدة."
                : "لا يتوفر ملف طباعة مرتبط بهذا الكتاب حالياً."}
            </Text>
          </div>
        </div>
      </div>
    </article>
  );
});
