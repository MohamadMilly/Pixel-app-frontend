import { useForm } from "react-hook-form";
import {
  redirect,
  useActionData,
  useLoaderData,
  useNavigation,
  useSubmit,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from "react-router";
import { ArrowRight, LayoutList } from "lucide-react";
import { plansApi, type PlanView } from "../../api/modules/plans/plansApi";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { PageTitle } from "../../shared/components/layout/PageTitle";
import { Button } from "../../shared/components/ui/Button";
import { ConfirmDialog } from "../../shared/components/ui/ConfirmDialog";
import { Input } from "../../shared/components/ui/Input";
import { TextLink } from "../../shared/components/ui/TextLink";
import type { UnifiedError } from "../../shared/types/error.types";
import { to } from "../../shared/utils/errors/to";

interface EditPlanFormValues {
  name: string;
  description: string;
  durationDays: number;
  price: number;
  isActive: boolean;
}

export async function adminPlanDetailLoader({ params }: LoaderFunctionArgs) {
  const planId = Number(params.planId);
  const [error, response] = await to(plansApi.getById(planId));
  if (error || !response) throw error;
  return { plan: response.data };
}

export async function adminPlanDetailAction({
  params,
  request,
}: ActionFunctionArgs) {
  const planId = Number(params.planId);
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "update");

  if (intent === "delete") {
    const [err] = await to<unknown, UnifiedError>(plansApi.delete(planId));
    if (err) return { error: err.message };
    return redirect("/admin/plans");
  }

  const description = String(formData.get("description") ?? "").trim();
  const [err] = await to<unknown, UnifiedError>(
    plansApi.update(planId, {
      name: String(formData.get("name") ?? "").trim(),
      description: description || null,
      durationDays: Number(formData.get("durationDays")),
      price: Number(formData.get("price")),
      isActive: formData.get("isActive") === "true",
    }),
  );

  if (err) return { error: err.message };
  return { success: "تم تحديث الخطة بنجاح." };
}

export function AdminPlanDetailPage() {
  const { plan } = useLoaderData<{ plan: PlanView }>();
  const actionData = useActionData<
    { error?: string; success?: string } | undefined
  >();
  const submit = useSubmit();
  const navigation = useNavigation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EditPlanFormValues>({
    defaultValues: {
      name: plan.name,
      description: plan.description ?? "",
      durationDays: plan.durationDays,
      price: plan.price,
      isActive: plan.isActive,
    },
  });

  const onUpdate = (data: EditPlanFormValues) => {
    submit(
      {
        intent: "update",
        name: data.name,
        description: data.description,
        durationDays: String(data.durationDays),
        price: String(data.price),
        isActive: String(data.isActive),
      },
      { method: "post" },
    );
  };

  return (
    <PageContainer>
      <div className="mb-6">
        <TextLink to="/admin/plans">
          <ArrowRight aria-hidden="true" size={18} />
          العودة إلى الخطط
        </TextLink>
      </div>

      <header className="mb-6">
        <PageTitle Icon={LayoutList} title={`تعديل الخطة: ${plan.name}`} />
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
        onSubmit={handleSubmit(onUpdate)}
        className="space-y-4 rounded-2xl border border-slate-200/90 bg-secondary p-4 shadow-xs sm:p-6"
        noValidate
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1">
            <label htmlFor="name" className="block text-sm font-medium">
              اسم الخطة
            </label>
            <Input
              id="name"
              {...register("name", {
                required: "الاسم مطلوب",
                minLength: 2,
                maxLength: 100,
              })}
            />
            {errors.name && (
              <p className="text-xs text-danger">{errors.name.message}</p>
            )}
          </div>
          <div className="space-y-1">
            <label htmlFor="durationDays" className="block text-sm font-medium">
              المدة (أيام)
            </label>
            <Input
              id="durationDays"
              type="number"
              {...register("durationDays", {
                required: true,
                valueAsNumber: true,
                min: 1,
                max: 3650,
              })}
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="price" className="block text-sm font-medium">
              السعر
            </label>
            <Input
              id="price"
              type="number"
              {...register("price", {
                required: true,
                valueAsNumber: true,
                min: 0,
              })}
            />
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="description" className="block text-sm font-medium">
            الوصف
          </label>
          <Input
            id="description"
            {...register("description", { maxLength: 1000 })}
          />
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" {...register("isActive")} />
          خطة فعالة
        </label>

        <div className="flex flex-wrap gap-3 pt-2">
          <Button type="submit" disabled={navigation.state === "submitting"}>
            حفظ التعديلات
          </Button>
        </div>
      </form>

      <div className="mt-4">
        <ConfirmDialog
          triggerLabel="حذف الخطة"
          triggerVariant="danger"
          confirmVariant="danger"
          title="تأكيد حذف الخطة"
          description={`هل أنت متأكد من حذف خطة "${plan.name}"؟ لا يمكن التراجع عن الحذف.`}
          confirmLabel="نعم، حذف الخطة"
          formFields={{ intent: "delete" }}
        />
      </div>
    </PageContainer>
  );
}
