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
import { LayoutList, Trash2 } from "lucide-react";
import { plansApi, type PlanView } from "../../api/modules/plans/plansApi";
import type { PageInfo } from "../../api/types/response.types";
import { PlanCard } from "../../features/plan";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { PageTitle } from "../../shared/components/layout/PageTitle";
import { Button } from "../../shared/components/ui/Button";
import { ConfirmDialog } from "../../shared/components/ui/ConfirmDialog";
import { Heading } from "../../shared/components/ui/Heading";
import { Input } from "../../shared/components/ui/Input";
import { Spinner } from "../../shared/components/ui/Spinner";
import { Text } from "../../shared/components/ui/Text";
import { useInfiniteScroll } from "../../shared/hooks/useInfiniteScroll";
import type { UnifiedError } from "../../shared/types/error.types";
import { to } from "../../shared/utils/errors/to";

interface AdminPlansLoaderData {
  plans: PlanView[];
  pageInfo: PageInfo<number>;
}

interface CreatePlanFormValues {
  name: string;
  description: string;
  durationDays: number;
  price: number;
  isActive: boolean;
}

export async function adminPlansLoader({
  request,
}: LoaderFunctionArgs): Promise<AdminPlansLoaderData> {
  const url = new URL(request.url);
  const cursor = url.searchParams.get("cursor");
  const limit = url.searchParams.get("limit");

  const [error, response] = await to(
    plansApi.list({
      cursor: cursor ? Number(cursor) : undefined,
      limit: limit ? Number(limit) : 20,
    }),
  );

  if (error || !response) throw error;
  return { plans: response.data, pageInfo: response.pageInfo };
}

export async function adminPlansAction({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "");

  if (intent === "create") {
    const description = String(formData.get("description") ?? "").trim();
    const [err] = await to<unknown, UnifiedError>(
      plansApi.create({
        name: String(formData.get("name") ?? "").trim(),
        description: description || null,
        durationDays: Number(formData.get("durationDays")),
        price: Number(formData.get("price")),
        isActive: formData.get("isActive") === "true",
      }),
    );
    return err ? { error: err.message } : { success: "تم إنشاء الخطة بنجاح." };
  }

  if (intent === "delete") {
    const planId = Number(formData.get("planId"));
    const [err] = await to<unknown, UnifiedError>(plansApi.delete(planId));
    return err ? { error: err.message } : { success: "تم حذف الخطة." };
  }

  return null;
}

export function AdminPlansPage() {
  const { plans: initialPlans, pageInfo } =
    useLoaderData<AdminPlansLoaderData>();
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
  } = useForm<CreatePlanFormValues>({
    defaultValues: {
      name: "",
      description: "",
      durationDays: 30,
      price: 10000,
      isActive: true,
    },
  });

  const extractPage = useCallback(
    (data: AdminPlansLoaderData) => ({
      items: data.plans,
      pageInfo: data.pageInfo,
    }),
    [],
  );
  const getKey = useCallback((plan: PlanView) => plan.id, []);

  const { items: plans, hasNextPage, isLoadingMore, sentinelRef } =
    useInfiniteScroll<PlanView, AdminPlansLoaderData>({
      initialItems: initialPlans,
      initialPageInfo: pageInfo,
      extractPage,
      getKey,
    });

  const onCreate = (data: CreatePlanFormValues) => {
    submit(
      {
        intent: "create",
        name: data.name,
        description: data.description,
        durationDays: String(data.durationDays),
        price: String(data.price),
        isActive: String(data.isActive),
      },
      { method: "post" },
    );
    reset();
  };

  return (
    <PageContainer>
      <header className="mb-8 space-y-2">
        <PageTitle Icon={LayoutList} title="إدارة خطط الاشتراك" />
        <Text>إنشاء خطط الاشتراك الخاصة بالمكتبات وتعديلها أو حذفها.</Text>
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
        className="mb-8 space-y-4 rounded-2xl border border-slate-200/90 bg-secondary p-3.5 shadow-xs sm:p-5"
        noValidate
      >
        <Heading level={2} className="text-lg">
          إضافة خطة جديدة
        </Heading>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1">
            <Input
              placeholder="اسم الخطة"
              aria-label="اسم الخطة"
              {...register("name", {
                required: "الاسم مطلوب",
                minLength: { value: 2, message: "الحد الأدنى حرفان" },
                maxLength: { value: 100, message: "الحد الأقصى 100 حرف" },
              })}
            />
            {errors.name && (
              <p className="text-xs text-danger">{errors.name.message}</p>
            )}
          </div>
          <div className="space-y-1">
            <Input
              type="number"
              placeholder="المدة بالأيام"
              aria-label="المدة بالأيام"
              {...register("durationDays", {
                required: "المدة مطلوبة",
                valueAsNumber: true,
                min: { value: 1, message: "يوم واحد على الأقل" },
                max: { value: 3650, message: "الحد الأقصى 3650 يوم" },
              })}
            />
            {errors.durationDays && (
              <p className="text-xs text-danger">
                {errors.durationDays.message}
              </p>
            )}
          </div>
          <div className="space-y-1">
            <Input
              type="number"
              placeholder="السعر (ل.س)"
              aria-label="السعر"
              {...register("price", {
                required: "السعر مطلوب",
                valueAsNumber: true,
                min: { value: 0, message: "لا يمكن أن يكون سالباً" },
              })}
            />
            {errors.price && (
              <p className="text-xs text-danger">{errors.price.message}</p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-[1fr_auto_auto] sm:items-center">
          <Input
            placeholder="وصف الخطة (اختياري)"
            aria-label="وصف الخطة"
            {...register("description", {
              maxLength: { value: 1000, message: "الحد الأقصى 1000 حرف" },
            })}
          />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" {...register("isActive")} />
            خطة فعالة
          </label>
          <Button type="submit" disabled={navigation.state === "submitting"}>
            إنشاء الخطة
          </Button>
        </div>
      </form>

      {plans.length > 0 ? (
        <>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {plans.map((plan) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                detailTo={`/admin/plans/${plan.id}`}
                actions={
                  <ConfirmDialog
                    triggerLabel={
                      <span className="inline-flex items-center gap-1">
                        <Trash2 size={14} aria-hidden="true" />
                        حذف
                      </span>
                    }
                    triggerVariant="danger"
                    triggerClassName="px-3 py-1 text-xs"
                    confirmVariant="danger"
                    title="تأكيد حذف الخطة"
                    description={`هل أنت متأكد من حذف خطة "${plan.name}"؟ لا يمكن التراجع عن الحذف.`}
                    confirmLabel="نعم، حذف الخطة"
                    formFields={{ intent: "delete", planId: plan.id }}
                  />
                }
              />
            ))}
          </div>

          <div ref={sentinelRef} className="py-6 text-center">
            {isLoadingMore && <Spinner label="جارٍ تحميل المزيد..." />}
            {!hasNextPage && (
              <Text className="text-xs text-muted">تم عرض جميع الخطط.</Text>
            )}
          </div>
        </>
      ) : (
        <Text className="rounded-2xl border border-dashed border-slate-300 bg-secondary px-4 py-12 text-center text-muted">
          لا توجد خطط مسجلة.
        </Text>
      )}
    </PageContainer>
  );
}
