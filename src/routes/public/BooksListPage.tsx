import { useCallback } from "react";
import { Form, useLoaderData, useSearchParams } from "react-router";
import { BookOpen, Search } from "lucide-react";
import { ACCESS_TOKEN_KEY } from "../../api/authSession";
import { booksApi, type BookPublicView } from "../../api/modules/books/booksApi";
import {
  categoriesApi,
  type CategoryView,
} from "../../api/modules/categories/categoriesApi";
import type { PageInfo } from "../../api/types/response.types";
import { BookCard } from "../../features/book/components/BookCard";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { PageTitle } from "../../shared/components/layout/PageTitle";
import { Button } from "../../shared/components/ui/Button";
import { Input } from "../../shared/components/ui/Input";
import { Spinner } from "../../shared/components/ui/Spinner";
import { Text } from "../../shared/components/ui/Text";
import { useInfiniteScroll } from "../../shared/hooks/useInfiniteScroll";
import { to } from "../../shared/utils/errors/to";
import type { LoaderFunctionArgs } from "react-router";

interface BooksListLoaderData {
  books: BookPublicView[];
  pageInfo: PageInfo<number>;
  categories: CategoryView[];
}

export async function booksListLoader({
  request,
}: LoaderFunctionArgs): Promise<BooksListLoaderData> {
  const url = new URL(request.url);
  const cursorParam = url.searchParams.get("cursor");
  const limitParam = url.searchParams.get("limit");
  const search = url.searchParams.get("search")?.trim() || undefined;
  const categoryParam = url.searchParams.get("category");
  const orderBy = url.searchParams.get("orderBy")?.trim() || undefined;

  const [booksError, booksResponse] = await to(
    booksApi.list({
      cursor: cursorParam ? Number(cursorParam) : undefined,
      limit: limitParam ? Number(limitParam) : 12,
      search,
      category: categoryParam ? Number(categoryParam) : undefined,
      orderBy,
    }),
  );

  if (booksError || !booksResponse) {
    throw booksError;
  }

  let categories: CategoryView[] = [];
  const hasToken =
    typeof window !== "undefined" &&
    Boolean(localStorage.getItem(ACCESS_TOKEN_KEY));

  if (hasToken) {
    const [catError, catRes] = await to(categoriesApi.list({ limit: 100 }));
    if (!catError && catRes) {
      categories = catRes.data;
    }
  }

  if (categories.length === 0) {
    const catMap = new Map<number, CategoryView>();
    for (const book of booksResponse.data) {
      for (const c of book.categories) {
        catMap.set(c.id, c);
      }
    }
    categories = Array.from(catMap.values());
  }

  return {
    books: booksResponse.data,
    pageInfo: booksResponse.pageInfo,
    categories,
  };
}

export function BooksListPage() {
  const { books: initialBooks, pageInfo, categories } =
    useLoaderData<BooksListLoaderData>();
  const [searchParams] = useSearchParams();

  const extractPage = useCallback((data: BooksListLoaderData) => {
    return { items: data.books, pageInfo: data.pageInfo };
  }, []);

  const getKey = useCallback((book: BookPublicView) => book.id, []);

  const { items: books, hasNextPage, isLoadingMore, sentinelRef } =
    useInfiniteScroll<BookPublicView, BooksListLoaderData>({
      initialItems: initialBooks,
      initialPageInfo: pageInfo,
      extractPage,
      getKey,
      defaultLimit: 12,
    });

  return (
    <PageContainer>
      <header className="mb-8 space-y-4">
        <div>
          <PageTitle Icon={BookOpen} title="قائمة الكتب" />
          <Text>
            استكشف مجموعتنا المتنوعة من الكتب، واختر المكتبة الأنسب لطباعتها.
          </Text>
        </div>

        <Form
          method="get"
          className="grid gap-3 rounded-2xl border border-slate-200/90 bg-secondary p-3.5 shadow-xs sm:grid-cols-[1fr_200px_200px_auto] sm:p-4"
        >
          <div className="relative">
            <Input
              key={searchParams.get("search") ?? ""}
              name="search"
              defaultValue={searchParams.get("search") ?? ""}
              placeholder="ابحث باسم الكتاب..."
              aria-label="بحث عن كتاب"
            />
          </div>

          <select
            name="category"
            defaultValue={searchParams.get("category") ?? ""}
            aria-label="التصنيف"
            className="rounded-xl border border-slate-300/90 bg-background px-3 py-2 text-sm text-foreground focus-visible:border-accent focus-visible:outline-none"
          >
            <option value="">كل التصنيفات</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            name="orderBy"
            defaultValue={searchParams.get("orderBy") ?? "-createdAt"}
            aria-label="الترتيب"
            className="rounded-xl border border-slate-300/90 bg-background px-3 py-2 text-sm text-foreground focus-visible:border-accent focus-visible:outline-none"
          >
            <option value="-createdAt">الأحدث</option>
            <option value="-avgRating">الأعلى تقييماً</option>
            <option value="title">الاسم (أ-ي)</option>
            <option value="pages">عدد الصفحات (الأقل)</option>
            <option value="-pages">عدد الصفحات (الأكثر)</option>
          </select>

          <Button type="submit" className="gap-2">
            <Search size={16} aria-hidden="true" />
            تصفية
          </Button>
        </Form>
      </header>

      {books.length > 0 ? (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {books.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>

          <div ref={sentinelRef} className="py-6 text-center">
            {isLoadingMore && <Spinner label="جارٍ تحميل المزيد من الكتب..." />}
            {!hasNextPage && (
              <Text className="text-xs text-muted">تم عرض جميع الكتب.</Text>
            )}
          </div>
        </>
      ) : (
        <Text
          className="rounded-2xl border border-dashed border-slate-300 bg-secondary px-4 py-10 text-center text-muted sm:py-12"
          dir="rtl"
        >
          لا توجد كتب مطابقة لخيارات البحث الحالية.
        </Text>
      )}
    </PageContainer>
  );
}
