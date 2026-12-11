import { useCallback } from "react";
import {
  useLoaderData,
  useParams,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from "react-router";
import { ArrowRight, Star } from "lucide-react";
import { booksApi, type BookPublicView } from "../../api/modules/books/booksApi";
import {
  ratingsApi,
  type RatingItemView,
} from "../../api/modules/ratings/ratingsApi";
import type { PageInfo } from "../../api/types/response.types";
import { useAccount } from "../../features/auth";
import { RatingControl, RatingsList } from "../../features/rating";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { PageTitle } from "../../shared/components/layout/PageTitle";
import { Spinner } from "../../shared/components/ui/Spinner";
import { Text } from "../../shared/components/ui/Text";
import { TextLink } from "../../shared/components/ui/TextLink";
import { useInfiniteScroll } from "../../shared/hooks/useInfiniteScroll";
import type { UnifiedError } from "../../shared/types/error.types";
import { to } from "../../shared/utils/errors/to";

interface BookRatingsLoaderData {
  book: BookPublicView;
  ratings: RatingItemView[];
  pageInfo: PageInfo<number>;
}

export async function bookRatingsLoader({
  params,
  request,
}: LoaderFunctionArgs): Promise<BookRatingsLoaderData> {
  const bookId = Number(params.bookId);
  const url = new URL(request.url);
  const cursor = url.searchParams.get("cursor");
  const limit = url.searchParams.get("limit");

  const [bookErr, bookRes] = await to(booksApi.getById(bookId));
  if (bookErr || !bookRes) throw bookErr;

  const [ratErr, ratRes] = await to(
    ratingsApi.listBookRatings(bookId, {
      cursor: cursor ? Number(cursor) : undefined,
      limit: limit ? Number(limit) : 20,
      sortOrder: "desc",
    }),
  );
  if (ratErr || !ratRes) throw ratErr;

  return {
    book: bookRes.data,
    ratings: ratRes.data,
    pageInfo: ratRes.pageInfo,
  };
}

export async function bookRatingsAction({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const bookId = Number(formData.get("targetId"));
  const rating = Number(formData.get("rating"));

  const [error, response] = await to<
    Awaited<ReturnType<typeof ratingsApi.rateBook>>,
    UnifiedError
  >(ratingsApi.rateBook(bookId, rating));

  if (error || !response) {
    return {
      error:
        error?.message ||
        "تعذر إرسال التقييم. تأكد من استلام الكتاب أولاً.",
    };
  }
  return { outcome: response.data };
}

export function BookRatingsPage() {
  const { book, ratings: initialRatings, pageInfo } =
    useLoaderData<BookRatingsLoaderData>();
  const { bookId } = useParams();
  const account = useAccount();

  const extractPage = useCallback(
    (data: BookRatingsLoaderData) => ({
      items: data.ratings,
      pageInfo: data.pageInfo,
    }),
    [],
  );
  const getKey = useCallback((item: RatingItemView) => item.userId, []);

  const { items: ratings, hasNextPage, isLoadingMore, sentinelRef } =
    useInfiniteScroll<RatingItemView, BookRatingsLoaderData>({
      initialItems: initialRatings,
      initialPageInfo: pageInfo,
      extractPage,
      getKey,
    });

  return (
    <PageContainer>
      <div className="mb-6">
        <TextLink to={`/bookslist/${bookId}/details`}>
          <ArrowRight aria-hidden="true" size={18} />
          العودة إلى تفاصيل الكتاب
        </TextLink>
      </div>

      <header className="mb-8 space-y-2">
        <PageTitle Icon={Star} title={`تقييمات: ${book.title}`} />
        <Text>
          متوسط التقييم {book.avgRating.toFixed(1)} من 5 ({book.ratingCount}{" "}
          تقييم)
        </Text>
      </header>

      <div className="space-y-6">
        {account.role === "USER" && (
          <RatingControl
            intent="rateBook"
            targetId={book.id}
            label="أضف أو حدّث تقييمك لهذا الكتاب"
          />
        )}

        <RatingsList ratings={ratings} />

        <div ref={sentinelRef} className="py-4 text-center">
          {isLoadingMore && <Spinner label="جارٍ تحميل المزيد..." />}
          {!hasNextPage && ratings.length > 0 && (
            <Text className="text-xs text-muted">نهاية قائمة التقييمات.</Text>
          )}
        </div>
      </div>
    </PageContainer>
  );
}
