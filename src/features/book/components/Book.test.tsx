import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import type { Book } from "../../../shared/types/book.type";
import { BookCard } from "./BookCard";
import { BookCategorySection } from "./BookCategorySection";
import { BookDetails } from "./BookDetails";
import { NotFoundBook } from "./NotFoundBook";

const sampleBook: Book = {
  id: 1,
  title: "مقدمة في الخوارزميات",
  pages: 320,
  thumbnailUrl: null,
  avgRating: 4.7,
  ratingCount: 18,
  categories: [{ id: 2, name: "برمجة" }],
  hasFile: true,
};

describe("Book feature components", () => {
  it("renders BookCard with categories, rating, and details link", () => {
    render(
      <MemoryRouter>
        <BookCard book={sampleBook} />
      </MemoryRouter>,
    );
    expect(screen.getByText("مقدمة في الخوارزميات")).toBeInTheDocument();
    expect(screen.getByText("برمجة")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /عرض التفاصيل/ })).toHaveAttribute(
      "href",
      "/bookslist/1/details",
    );
  });

  it("renders BookCategorySection with books and empty fallback", () => {
    render(
      <MemoryRouter>
        <BookCategorySection
          category={{ id: 2, name: "برمجة" }}
          books={[sampleBook]}
        />
        <BookCategorySection
          category={{ id: 3, name: "تاريخ" }}
          books={[]}
        />
      </MemoryRouter>,
    );
    expect(
      screen.getByText("لا توجد كتب في هذا التصنيف حاليًا."),
    ).toBeInTheDocument();
  });

  it("renders BookDetails with optional library price and signed file link", () => {
    render(
      <BookDetails
        book={{
          ...sampleBook,
          price: {
            libraryId: 5,
            pageCount: 320,
            pagePrice: 100,
            extraFees: 500,
            total: 32500,
          },
          file: {
            id: 9,
            status: "CHECKED",
            mimeType: "application/pdf",
            size: 1024,
            signedUrl: "https://storage.example.com/book.pdf",
          },
        }}
      />,
    );
    expect(screen.getByText("320 صفحة")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /فتح ملف PDF للطباعة/ }),
    ).toHaveAttribute("href", "https://storage.example.com/book.pdf");
  });

  it("renders NotFoundBook matching snapshot", () => {
    const { container } = render(
      <MemoryRouter>
        <NotFoundBook />
      </MemoryRouter>,
    );
    expect(screen.getByText("لم يتم العثور على الكتاب")).toBeInTheDocument();
    expect(container.firstChild).toMatchSnapshot();
  });
});
