import {
  redirect,
  useLoaderData,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from "react-router";
import { ArrowRight, BookOpenText } from "lucide-react";
import {
  booksApi,
  type BookPrivilegedView,
} from "../../api/modules/books/booksApi";
import {
  categoriesApi,
  type CategoryView,
} from "../../api/modules/categories/categoriesApi";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { PageTitle } from "../../shared/components/layout/PageTitle";
import { TextLink } from "../../shared/components/ui/TextLink";
import type { UnifiedError } from "../../shared/types/error.types";
import { to } from "../../shared/utils/errors/to";
import { BookForm } from "./BookForm";

interface AdminEditBookLoaderData {
  book: BookPrivilegedView;
  categories: CategoryView[];
}

export async function adminEditBookLoader({
  params,
}: LoaderFunctionArgs): Promise<AdminEditBookLoaderData> {
  const bookId = Number(params.bookId);
  const [bookErr, bookRes] = await to(booksApi.getById(bookId));
  if (bookErr || !bookRes) throw bookErr;

  const [catErr, catRes] = await to(categoriesApi.list({ limit: 100 }));
  return {
    book: bookRes.data as BookPrivilegedView,
    categories: !catErr && catRes ? catRes.data : [],
  };
}

export async function adminEditBookAction({
  params,
  request,
}: ActionFunctionArgs) {
  const bookId = Number(params.bookId);
  const formData = await request.formData();
  const title = String(formData.get("title") ?? "").trim();
  const pages = Number(formData.get("pages"));
  const thumbnailUrl = String(formData.get("thumbnailUrl") ?? "").trim();
  const thumbnailFileId = Number(formData.get("thumbnailFileId"));
  const fileId = Number(formData.get("fileId"));
  const categoryIds = JSON.parse(
    String(formData.get("categoryIds") ?? "[]"),
  ) as number[];

  const hasUploadedThumb =
    Number.isInteger(thumbnailFileId) && thumbnailFileId > 0;

  const [error] = await to<unknown, UnifiedError>(
    booksApi.update(bookId, {
      title,
      pages,
      ...(hasUploadedThumb
        ? { thumbnailFileId, thumbnailUrl: null }
        : thumbnailUrl
          ? { thumbnailUrl }
          : {}),
      categoryIds,
      ...(Number.isInteger(fileId) && fileId > 0 ? { fileId } : {}),
    }),
  );

  if (error) {
    return { error: error.message || "تعذر تعديل الكتاب." };
  }

  return redirect("/admin/books");
}

export function AdminEditBookPage() {
  const { book, categories } = useLoaderData<AdminEditBookLoaderData>();

  return (
    <PageContainer>
      <div className="mb-6">
        <TextLink to="/admin/books">
          <ArrowRight aria-hidden="true" size={18} />
          العودة إلى الكتب
        </TextLink>
      </div>

      <header className="mb-6">
        <PageTitle Icon={BookOpenText} title={`تعديل كتاب: ${book.title}`} />
      </header>

      <BookForm
        categories={categories}
        requireFile={false}
        defaultValues={{
          title: book.title,
          pages: book.pages,
          thumbnailUrl: book.thumbnailUrl ?? "",
          fileId: book.file?.id ?? 0,
          categoryIds: book.categories.map((c) => c.id),
        }}
        submitLabel="حفظ التعديلات"
      />
    </PageContainer>
  );
}
