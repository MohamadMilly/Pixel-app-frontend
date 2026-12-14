import { useCallback } from "react";
import {
  Form,
  useActionData,
  useLoaderData,
  useSearchParams,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from "react-router";
import { BookOpenText, Plus } from "lucide-react";
import { booksApi, type BookPublicView } from "../../api/modules/books/booksApi";
import type { PageInfo } from "../../api/types/response.types";
import { BookCard } from "../../features/book/components/BookCard";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { PageTitle } from "../../shared/components/layout/PageTitle";
import { Button } from "../../shared/components/ui/Button";
import { ConfirmDialog } from "../../shared/components/ui/ConfirmDialog";
import { Input } from "../../shared/components/ui/Input";
import { Spinner } from "../../shared/components/ui/Spinner";
import { Text } from "../../shared/components/ui/Text";
import { TextLink } from "../../shared/components/ui/TextLink";
import { useInfiniteScroll } from "../../shared/hooks/useInfiniteScroll";
import type { UnifiedError } from "../../shared/types/error.types";
import { to } from "../../shared/utils/errors/to";

interface AdminBooksLoaderData {
  books: BookPublicView[];
  pageInfo: PageInfo<number>;
}

export async function adminBooksLoader({
  request,
}: LoaderFunctionArgs): Promise<AdminBooksLoaderData> {
  const url = new URL(request.url);
  const cursor = url.searchParams.get("cursor");
  const limit = url.searchParams.get("limit");
  const search = url.searchParams.get("search")?.trim() || undefined;

  const [error, response] = await to(
    booksApi.list({
      cursor: cursor ? Number(cursor) : undefined,
      limit: limit ? Number(limit) : 12,
      search,
      orderBy: "-createdAt",
    }),
  );

  if (error || !response) throw error;
  return { books: response.data, pageInfo: response.pageInfo };
}

export async function adminBooksAction({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "");
  const bookId = Number(formData.get("bookId"));

  if (intent === "delete" && Number.isInteger(bookId)) {
    const [err] = await to<unknown, UnifiedError>(booksApi.delete(bookId));
    return err ? { error: err.message } : { success: "تم حذف الكتاب." };
  }
  return null;
}

export function AdminBooksPage() {
  const { books: initialBooks, pageInfo } =
    useLoaderData<AdminBooksLoaderData>();
  const actionData = useActionData<
    { error?: string; success?: string } | undefined
  >();
  const [searchParams] = useSearchParams();

  const extractPage = useCallback(
    (data: AdminBooksLoaderData) => ({
      items: data.books,
      pageInfo: data.pageInfo,
    }),
    [],
  );
  const getKey = useCallback((book: BookPublicView) => book.id, []);

  const { items: books, hasNextPage, isLoadingMore, sentinelRef } =
    useInfiniteScroll<BookPublicView, AdminBooksLoaderData>({
      initialItems: initialBooks,
      initialPageInfo: pageInfo,
      extractPage,
      getKey,
      defaultLimit: 12,
    });

  return (
    <PageContainer>
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <PageTitle Icon={BookOpenText} title="إدارة الكتب" />
          <Text>إضافة كتب جديدة، تعديل بياناتها، أو حذفها.</Text>
        </div>

        <TextLink to="/admin/books/new">
          <Button type="button" className="gap-1.5">
            <Plus size={18} aria-hidden="true" />
            إضافة كتاب جديد
          </Button>
        </TextLink>
      </header>

      <Form
        method="get"
        className="mb-6 flex flex-wrap gap-3 rounded-2xl border border-slate-200/90 bg-secondary p-3.5 shadow-xs sm:p-4"
      >
        <Input
          name="search"
          defaultValue={searchParams.get("search") ?? ""}
          placeholder="ابحث عن كتاب..."
          className="max-w-sm"
        />
        <Button type="submit">بحث</Button>
      </Form>

      {actionData?.error && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-danger bg-danger-surface p-3 text-sm text-danger"
        >
          {actionData.error}
        </div>
      )}
      {actionData?.success && (
        <div className="mb-4 rounded-xl border border-success bg-success-surface p-3 text-sm text-success">
          {actionData.success}
        </div>
      )}

      {books.length > 0 ? (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {books.map((book) => (
              <div key={book.id} className="flex flex-col gap-2">
                <BookCard book={book} />
                <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/90 bg-secondary px-3 py-2">
                  <TextLink
                    to={`/admin/books/${book.id}/edit`}
                    className="px-1 text-sm"
                  >
                    تعديل
                  </TextLink>
                  <ConfirmDialog
                    triggerLabel="حذف"
                    triggerVariant="danger"
                    triggerClassName="px-3 py-1 text-xs"
                    confirmVariant="danger"
                    title="تأكيد حذف الكتاب"
                    description={`هل أنت متأكد من حذف كتاب "${book.title}"؟ لا يمكن التراجع عن الحذف.`}
                    confirmLabel="نعم، حذف الكتاب"
                    formFields={{ intent: "delete", bookId: book.id }}
                  />
                </div>
              </div>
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
        <Text className="rounded-2xl border border-dashed border-slate-300 bg-secondary px-4 py-12 text-center text-muted">
          لا توجد كتب مسجلة.
        </Text>
      )}
    </PageContainer>
  );
}
