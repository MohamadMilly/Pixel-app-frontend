import {
  redirect,
  useLoaderData,
  type ActionFunctionArgs,
} from "react-router";
import { ArrowRight, Plus } from "lucide-react";
import { booksApi } from "../../api/modules/books/booksApi";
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

export async function adminCreateBookLoader() {
  const [err, res] = await to(categoriesApi.list({ limit: 100 }));
  return { categories: !err && res ? res.data : [] };
}

export async function adminCreateBookAction({ request }: ActionFunctionArgs) {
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
    booksApi.create({
      title,
      pages,
      ...(hasUploadedThumb
        ? { thumbnailFileId, thumbnailUrl: null }
        : { thumbnailUrl: thumbnailUrl || null }),
      fileId,
      categoryIds,
    }),
  );

  if (error) {
    return { error: error.message || "تعذر إنشاء الكتاب." };
  }

  return redirect("/admin/books");
}

export function AdminCreateBookPage() {
  const { categories } = useLoaderData<{ categories: CategoryView[] }>();

  return (
    <PageContainer>
      <div className="mb-6">
        <TextLink to="/admin/books">
          <ArrowRight aria-hidden="true" size={18} />
          العودة إلى الكتب
        </TextLink>
      </div>

      <header className="mb-6">
        <PageTitle Icon={Plus} title="إضافة كتاب جديد" />
      </header>

      <BookForm categories={categories} submitLabel="إنشاء الكتاب" />
    </PageContainer>
  );
}
