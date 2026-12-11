import {
  useLoaderData,
  useNavigate,
  useRouteLoaderData,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from "react-router";
import { ArrowRight, Star } from "lucide-react";
import {
  booksApi,
  type BookPrivilegedView,
  type BookPublicView,
} from "../../api/modules/books/booksApi";
import { ratingsApi } from "../../api/modules/ratings/ratingsApi";
import { BookDetails } from "../../features/book/components/BookDetails";
import { NotFoundBook } from "../../features/book/components/NotFoundBook";
import { RatingControl } from "../../features/rating";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { Button } from "../../shared/components/ui/Button";
import { TextLink } from "../../shared/components/ui/TextLink";
import type { AccountView } from "../../shared/types/account.types";
import type { UnifiedError } from "../../shared/types/error.types";
import { to } from "../../shared/utils/errors/to";

export async function bookDetailsLoader({
  params,
  request,
}: LoaderFunctionArgs) {
  const bookId = Number(params.bookId);
  if (!Number.isInteger(bookId) || bookId <= 0) {
    return { book: null };
  }

  const url = new URL(request.url);
  const libraryIdParam = url.searchParams.get("libraryId");
  const libraryId = libraryIdParam ? Number(libraryIdParam) : undefined;

  const [error, response] = await to(booksApi.getById(bookId, libraryId));
  if (error || !response) {
    return { book: null };
  }

  return { book: response.data };
}

export async function bookDetailsAction({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "");
  const bookId = Number(formData.get("targetId"));
  const rating = Number(formData.get("rating"));

  if (intent !== "rateBook") {
    return { error: "عملية غير صالحة." };
  }

  const [error, response] = await to<
    Awaited<ReturnType<typeof ratingsApi.rateBook>>,
    UnifiedError
  >(ratingsApi.rateBook(bookId, rating));

  if (error || !response) {
    return {
      error:
        error?.message ||
        "تعذر إرسال التقييم. يجب استلام طلب لهذا الكتاب قبل تقييمه.",
    };
  }

  return { outcome: response.data };
}

export function BookDetailsPage() {
  const { book } = useLoaderData<{
    book: (BookPublicView | BookPrivilegedView) | null;
  }>();
  const rootData = useRouteLoaderData("root") as
    | { account: AccountView | null }
    | undefined;
  const account = rootData?.account ?? null;
  const navigate = useNavigate();

  if (!book) {
    return (
      <PageContainer>
        <NotFoundBook />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <TextLink to="/bookslist">
          <ArrowRight aria-hidden="true" size={18} />
          العودة إلى قائمة الكتب
        </TextLink>

        {account && (
          <TextLink to={`/bookslist/${book.id}/ratings`} className="gap-1.5">
            <Star size={16} aria-hidden="true" />
            عرض تقييمات القراء ({book.ratingCount})
          </TextLink>
        )}
      </div>

      <BookDetails book={book} />

      <div className="my-6 flex flex-col items-center gap-4">
        {(!account || account.role === "USER") && (
          <Button
            className="w-full py-2.5 sm:w-1/2"
            onClick={() =>
              navigate(`/user/bookslist/${book.id}/order`, {
                viewTransition: true,
              })
            }
          >
            طلب طباعة من المكتبة
          </Button>
        )}

        {account?.role === "USER" && (
          <div className="w-full max-w-xl">
            <RatingControl
              intent="rateBook"
              targetId={book.id}
              label="قيّم هذا الكتاب (متاح بعد استلام الطلب)"
            />
          </div>
        )}
      </div>
    </PageContainer>
  );
}
