import { useCallback, useState } from "react";
import {
  Form,
  redirect,
  useActionData,
  useLoaderData,
  useNavigate,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from "react-router";
import { Library as LibraryIcon } from "lucide-react";
import { booksApi, type BookPublicView } from "../../api/modules/books/booksApi";
import {
  librariesApi,
  type LibraryPublicView,
} from "../../api/modules/libraries/librariesApi";
import { ordersApi } from "../../api/modules/orders/ordersApi";
import { LibrariesMap } from "../../features/library/components/LibrariesMap";
import { SelectLibraryList } from "../../features/library/components/SelectLibraryList";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { PageTitle } from "../../shared/components/layout/PageTitle";
import { Button } from "../../shared/components/ui/Button";
import { Text } from "../../shared/components/ui/Text";
import type { UnifiedError } from "../../shared/types/error.types";
import { to } from "../../shared/utils/errors/to";

interface PlaceOrderLoaderData {
  book: BookPublicView;
  libraries: LibraryPublicView[];
}

export async function placeOrderLoader({
  params,
}: LoaderFunctionArgs): Promise<PlaceOrderLoaderData> {
  const bookId = Number(params.bookId);
  const [bookErr, bookRes] = await to(booksApi.getById(bookId));
  if (bookErr || !bookRes) throw bookErr;

  const [libErr, libRes] = await to(
    librariesApi.list({ bookId, limit: 50 }),
  );
  if (libErr || !libRes) throw libErr;

  return {
    book: bookRes.data,
    libraries: libRes.data,
  };
}

export async function placeOrderAction({
  params,
  request,
}: ActionFunctionArgs) {
  const bookId = Number(params.bookId);
  const formData = await request.formData();
  const libraryId = Number(formData.get("libraryId"));

  if (!Number.isInteger(libraryId) || libraryId <= 0) {
    return { error: "يرجى اختيار مكتبة أولاً." };
  }

  const [error, response] = await to<
    Awaited<ReturnType<typeof ordersApi.create>>,
    UnifiedError
  >(ordersApi.create(libraryId, bookId));

  if (error || !response) {
    return { error: error?.message || "تعذر إرسال الطلب." };
  }

  return redirect(`/user/orders/${response.data.id}`);
}

export function PlaceOrderPage() {
  const { book, libraries } = useLoaderData<PlaceOrderLoaderData>();
  const actionData = useActionData<{ error?: string } | undefined>();
  const navigate = useNavigate();
  const [selectedLibraryId, setSelectedLibraryId] = useState<number | null>(
    null,
  );

  const handleSelect = useCallback((libraryId: number) => {
    setSelectedLibraryId(libraryId);
  }, []);

  return (
    <PageContainer>
      <header className="mb-8 space-y-2">
        <PageTitle Icon={LibraryIcon} title="اختر المكتبة" />
        <Text>
          الكتاب المختار:{" "}
          <span className="font-medium text-foreground">{book.title}</span> (
          {book.pages} صفحة)
        </Text>
      </header>

      {actionData?.error && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-danger bg-danger-surface p-3 text-sm text-danger"
        >
          {actionData.error}
        </div>
      )}

      {libraries.length > 0 ? (
        <>
          <section aria-label="مواقع المكتبات" className="mb-8">
            <LibrariesMap
              handleSelect={handleSelect}
              selectedId={selectedLibraryId}
              libraries={libraries}
            />
          </section>

          <section aria-label="المكتبات المتاحة">
            <Form method="post" className="space-y-6">
              <SelectLibraryList
                book={book}
                libraries={libraries}
                selectedLibraryId={selectedLibraryId}
                handleSelect={handleSelect}
              />
              <div className="flex flex-col gap-3 border-t border-secondary pt-5 sm:flex-row">
                <Button
                  disabled={selectedLibraryId === null}
                  type="submit"
                  className="w-full sm:w-auto"
                >
                  تأكيد الطلب
                </Button>
                <Button
                  type="button"
                  className="w-full border border-secondary bg-background text-foreground hover:bg-secondary/50 sm:w-auto"
                  onClick={() => navigate(-1)}
                >
                  إلغاء
                </Button>
              </div>
            </Form>
          </section>
        </>
      ) : (
        <Text className="rounded-2xl border border-dashed border-secondary bg-surface-disabled px-4 py-12 text-center text-muted">
          لا توجد مكتبات نشطة متاحة حالياً.
        </Text>
      )}
    </PageContainer>
  );
}
