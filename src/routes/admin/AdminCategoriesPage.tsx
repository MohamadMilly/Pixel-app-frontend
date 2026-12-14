import { useCallback } from "react";
import { useForm } from "react-hook-form";
import {
  useActionData,
  useLoaderData,
  useNavigation,
  useSubmit,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from "react-router";
import { FolderOpen, Trash2 } from "lucide-react";
import {
  categoriesApi,
  type CategoryView,
} from "../../api/modules/categories/categoriesApi";
import type { PageInfo } from "../../api/types/response.types";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { PageTitle } from "../../shared/components/layout/PageTitle";
import { Button } from "../../shared/components/ui/Button";
import { ConfirmDialog } from "../../shared/components/ui/ConfirmDialog";
import { Input } from "../../shared/components/ui/Input";
import { Spinner } from "../../shared/components/ui/Spinner";
import { Text } from "../../shared/components/ui/Text";
import { useInfiniteScroll } from "../../shared/hooks/useInfiniteScroll";
import type { UnifiedError } from "../../shared/types/error.types";
import { to } from "../../shared/utils/errors/to";

interface AdminCategoriesLoaderData {
  categories: CategoryView[];
  pageInfo: PageInfo<number>;
}

export async function adminCategoriesLoader({
  request,
}: LoaderFunctionArgs): Promise<AdminCategoriesLoaderData> {
  const url = new URL(request.url);
  const cursor = url.searchParams.get("cursor");
  const limit = url.searchParams.get("limit");

  const [error, response] = await to(
    categoriesApi.list({
      cursor: cursor ? Number(cursor) : undefined,
      limit: limit ? Number(limit) : 30,
    }),
  );

  if (error || !response) throw error;
  return { categories: response.data, pageInfo: response.pageInfo };
}

export async function adminCategoriesAction({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "");

  if (intent === "create") {
    const name = String(formData.get("name") ?? "").trim();
    const [err] = await to<unknown, UnifiedError>(categoriesApi.create({ name }));
    return err ? { error: err.message } : { success: "تمت إضافة التصنيف." };
  }

  if (intent === "delete") {
    const categoryId = Number(formData.get("categoryId"));
    const [err] = await to<unknown, UnifiedError>(
      categoriesApi.delete(categoryId),
    );
    return err ? { error: err.message } : { success: "تم حذف التصنيف." };
  }

  return null;
}

export function AdminCategoriesPage() {
  const { categories: initialCategories, pageInfo } =
    useLoaderData<AdminCategoriesLoaderData>();
  const actionData = useActionData<
    { error?: string; success?: string } | undefined
  >();
  const submit = useSubmit();
  const navigation = useNavigation();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<{ name: string }>();

  const extractPage = useCallback(
    (data: AdminCategoriesLoaderData) => ({
      items: data.categories,
      pageInfo: data.pageInfo,
    }),
    [],
  );
  const getKey = useCallback((cat: CategoryView) => cat.id, []);

  const { items: categories, hasNextPage, isLoadingMore, sentinelRef } =
    useInfiniteScroll<CategoryView, AdminCategoriesLoaderData>({
      initialItems: initialCategories,
      initialPageInfo: pageInfo,
      extractPage,
      getKey,
    });

  const onCreate = (data: { name: string }) => {
    submit({ intent: "create", name: data.name }, { method: "post" });
    reset();
  };

  return (
    <PageContainer>
      <header className="mb-8 space-y-2">
        <PageTitle Icon={FolderOpen} title="إدارة التصنيفات" />
        <Text>إضافة تصنيفات الكتب أو حذفها.</Text>
      </header>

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

      <form
        onSubmit={handleSubmit(onCreate)}
        className="mb-8 flex flex-wrap items-start gap-3 rounded-2xl border border-slate-200/90 bg-secondary p-3.5 shadow-xs sm:p-4"
        noValidate
      >
        <div className="min-w-60 flex-1 space-y-1">
          <Input
            placeholder="اسم التصنيف الجديد..."
            aria-label="اسم التصنيف الجديد"
            {...register("name", {
              required: "اسم التصنيف مطلوب",
              minLength: { value: 2, message: "الحد الأدنى حرفان" },
              maxLength: { value: 100, message: "الحد الأقصى 100 حرف" },
            })}
          />
          {errors.name && (
            <p className="text-xs text-danger">{errors.name.message}</p>
          )}
        </div>
        <Button type="submit" disabled={navigation.state === "submitting"}>
          إضافة تصنيف
        </Button>
      </form>

      {categories.length > 0 ? (
        <>
          <ul className="space-y-3">
            {categories.map((cat) => (
              <li
                key={cat.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-slate-200/90 bg-secondary p-3.5 shadow-xs sm:p-4"
              >
                <span className="font-medium text-foreground">
                  {cat.name} (#{cat.id})
                </span>
                <ConfirmDialog
                  triggerLabel={
                    <span className="inline-flex items-center gap-1.5">
                      <Trash2 size={14} aria-hidden="true" />
                      حذف
                    </span>
                  }
                  triggerVariant="danger"
                  triggerClassName="px-3 py-1.5 text-xs"
                  confirmVariant="danger"
                  title="تأكيد حذف التصنيف"
                  description={`هل أنت متأكد من حذف التصنيف "${cat.name}"؟ لا يمكن التراجع عن الحذف.`}
                  confirmLabel="نعم، حذف التصنيف"
                  formFields={{ intent: "delete", categoryId: cat.id }}
                />
              </li>
            ))}
          </ul>

          <div ref={sentinelRef} className="py-6 text-center">
            {isLoadingMore && <Spinner label="جارٍ تحميل المزيد..." />}
            {!hasNextPage && (
              <Text className="text-xs text-muted">
                تم عرض جميع التصنيفات.
              </Text>
            )}
          </div>
        </>
      ) : (
        <Text className="rounded-2xl border border-dashed border-slate-300 bg-secondary px-4 py-12 text-center text-muted">
          لا توجد تصنيفات.
        </Text>
      )}
    </PageContainer>
  );
}
