import { useCallback } from "react";
import {
  useLoaderData,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from "react-router";
import { BookUser } from "lucide-react";
import {
  ordersApi,
  type ReceivedBookView,
} from "../../api/modules/orders/ordersApi";
import { ratingsApi } from "../../api/modules/ratings/ratingsApi";
import type { PageInfo } from "../../api/types/response.types";
import { RatingControl } from "../../features/rating";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { PageTitle } from "../../shared/components/layout/PageTitle";
import { Heading } from "../../shared/components/ui/Heading";
import { Image } from "../../shared/components/ui/Image";
import { ImagePlaceholder } from "../../shared/components/ui/ImagePlaceholder";
import { Rating } from "../../shared/components/ui/Rating";
import { Spinner } from "../../shared/components/ui/Spinner";
import { Text } from "../../shared/components/ui/Text";
import { TextLink } from "../../shared/components/ui/TextLink";
import { useInfiniteScroll } from "../../shared/hooks/useInfiniteScroll";
import type { UnifiedError } from "../../shared/types/error.types";
import { to } from "../../shared/utils/errors/to";

interface ReceivedBooksLoaderData {
  books: ReceivedBookView[];
  pageInfo: PageInfo<number>;
}

export async function receivedBooksLoader({
  request,
}: LoaderFunctionArgs): Promise<ReceivedBooksLoaderData> {
  const url = new URL(request.url);
  const cursor = url.searchParams.get("cursor");
  const limit = url.searchParams.get("limit");

  const [error, response] = await to(
    ordersApi.listReceivedBooks({
      cursor: cursor ? Number(cursor) : undefined,
      limit: limit ? Number(limit) : 12,
      sortOrder: "desc",
    }),
  );

  if (error || !response) throw error;
  return { books: response.data, pageInfo: response.pageInfo };
}

export async function receivedBooksAction({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const bookId = Number(formData.get("targetId"));
  const rating = Number(formData.get("rating"));

  const [error, res] = await to<
    Awaited<ReturnType<typeof ratingsApi.rateBook>>,
    UnifiedError
  >(ratingsApi.rateBook(bookId, rating));

  if (error || !res) {
    return { error: error?.message || "تعذر إرسال التقييم." };
  }
  return { outcome: res.data };
}

export function ReceivedBooksPage() {
  const { books: initialBooks, pageInfo } =
    useLoaderData<ReceivedBooksLoaderData>();

  const extractPage = useCallback(
    (data: ReceivedBooksLoaderData) => ({
      items: data.books,
      pageInfo: data.pageInfo,
    }),
    [],
  );
  const getKey = useCallback((book: ReceivedBookView) => book.id, []);

  const { items: books, hasNextPage, isLoadingMore, sentinelRef } =
    useInfiniteScroll<ReceivedBookView, ReceivedBooksLoaderData>({
      initialItems: initialBooks,
      initialPageInfo: pageInfo,
      extractPage,
      getKey,
      defaultLimit: 12,
    });

  return (
    <PageContainer>
      <header className="mb-8 space-y-2">
        <PageTitle Icon={BookUser} title="كتبي المستلمة" />
        <Text>
          جميع الكتب التي قمت بطلبها واستلامها بنجاح. يمكنك تقييم كل كتاب هنا.
        </Text>
      </header>

      {books.length > 0 ? (
        <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {books.map((book) => (
              <article
                key={book.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-secondary bg-background shadow-sm"
              >
                <div className="h-44 w-full bg-surface-disabled">
                  {book.thumbnailUrl ? (
                    <Image
                      src={book.thumbnailUrl}
                      alt={`غلاف ${book.title}`}
                      className="h-full w-full rounded-none border-0 object-cover"
                    />
                  ) : (
                    <ImagePlaceholder />
                  )}
                </div>
                <div className="flex grow flex-col gap-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <Heading level={2} className="text-lg">
                      {book.title}
                    </Heading>
                    <Rating rating={Number(book.avgRating.toFixed(1))} />
                  </div>
                  <Text className="text-sm">
                    {book.pages} صفحة · ({book.ratingCount} تقييم)
                  </Text>
                  <TextLink
                    to={`/bookslist/${book.id}/details`}
                    className="w-fit px-0 text-sm"
                  >
                    عرض تفاصيل الكتاب
                  </TextLink>
                  <div className="mt-auto pt-2">
                    <RatingControl
                      intent="rateBook"
                      targetId={book.id}
                      label="تقييم الكتاب"
                    />
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div ref={sentinelRef} className="py-6 text-center">
            {isLoadingMore && <Spinner label="جارٍ تحميل المزيد..." />}
            {!hasNextPage && (
              <Text className="text-xs text-muted">تم عرض جميع الكتب.</Text>
            )}
          </div>
        </>
      ) : (
        <Text className="rounded-2xl border border-dashed border-secondary bg-surface-disabled px-4 py-12 text-center text-muted">
          لم تستلم أي كتب بعد.
        </Text>
      )}
    </PageContainer>
  );
}
