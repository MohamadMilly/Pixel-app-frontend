import { memo } from "react";
import { BookCard } from "./BookCard";
import type { Book, BookCategory } from "../../../shared/types/book.type";
import { Heading } from "../../../shared/components/ui/Heading";
import { TextLink } from "../../../shared/components/ui/TextLink";

type BookCategorySectionProps = {
  category: BookCategory;
  books: Book[];
};

export const BookCategorySection = memo(function BookCategorySection({
  category,
  books,
}: BookCategorySectionProps) {
  const headingId = `category-${category.id}`;

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-2xl border border-slate-200/90 bg-secondary p-3.5 shadow-sm sm:p-5"
      dir="rtl"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 sm:mb-5">
        <Heading id={headingId} level={2}>
          {category.name}
        </Heading>

        <TextLink to={`/bookslist?category=${category.id}`}>عرض الكل ←</TextLink>
      </div>

      {books.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {books.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-slate-300 bg-background px-4 py-8 text-center text-sm text-muted sm:py-10">
          لا توجد كتب في هذا التصنيف حاليًا.
        </p>
      )}
    </section>
  );
});
