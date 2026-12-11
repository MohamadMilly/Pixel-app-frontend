import {
  redirect,
  useActionData,
  useLoaderData,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from "react-router";
import { ArrowRight, CreditCard } from "lucide-react";
import {
  subscriptionsApi,
  type AdminSubscriptionView,
} from "../../api/modules/subscriptions/subscriptionsApi";
import { SubscriptionCard } from "../../features/subscription";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { PageTitle } from "../../shared/components/layout/PageTitle";
import { ConfirmDialog } from "../../shared/components/ui/ConfirmDialog";
import { TextLink } from "../../shared/components/ui/TextLink";
import type { UnifiedError } from "../../shared/types/error.types";
import { to } from "../../shared/utils/errors/to";

export async function adminSubscriptionDetailLoader({
  params,
}: LoaderFunctionArgs) {
  const subscriptionId = Number(params.subscriptionId);
  const [error, response] = await to(subscriptionsApi.getById(subscriptionId));
  if (error || !response) throw error;
  return { subscription: response.data };
}

export async function adminSubscriptionDetailAction({
  params,
  request,
}: ActionFunctionArgs) {
  const subscriptionId = Number(params.subscriptionId);
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "");

  if (intent === "activate") {
    const [err] = await to<unknown, UnifiedError>(
      subscriptionsApi.activate(subscriptionId),
    );
    return err ? { error: err.message } : { success: "تم تفعيل الاشتراك." };
  }

  if (intent === "reject") {
    const [err] = await to<unknown, UnifiedError>(
      subscriptionsApi.reject(subscriptionId),
    );
    if (err) return { error: err.message };
    return redirect("/admin/subscriptions");
  }

  return null;
}

export function AdminSubscriptionDetailPage() {
  const { subscription } = useLoaderData<{
    subscription: AdminSubscriptionView;
  }>();
  const actionData = useActionData<
    { error?: string; success?: string } | undefined
  >();

  return (
    <PageContainer>
      <div className="mb-6">
        <TextLink to="/admin/subscriptions">
          <ArrowRight aria-hidden="true" size={18} />
          العودة إلى الاشتراكات
        </TextLink>
      </div>

      <header className="mb-6">
        <PageTitle
          Icon={CreditCard}
          title={`تفاصيل الاشتراك #${subscription.id}`}
        />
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

      <SubscriptionCard
        subscription={subscription}
        actions={
          subscription.status === "PENDING" ? (
            <>
              <ConfirmDialog
                triggerLabel="تفعيل الاشتراك"
                triggerVariant="default"
                confirmVariant="default"
                title="تأكيد تفعيل الاشتراك"
                description={`سيتم تفعيل اشتراك "${subscription.library.title}" لمدة ${subscription.durationDays} يوم. لا يمكن إلغاء تفعيل الاشتراك يدوياً بعد ذلك!`}
                confirmLabel="نعم، تفعيل الاشتراك"
                formFields={{ intent: "activate" }}
              />
              <ConfirmDialog
                triggerLabel="رفض الطلب"
                triggerVariant="danger"
                confirmVariant="danger"
                title="تأكيد رفض طلب الاشتراك"
                description={`هل أنت متأكد من رفض طلب الاشتراك #${subscription.id}؟ لا يمكن التراجع عن الرفض.`}
                confirmLabel="نعم، رفض الطلب"
                formFields={{ intent: "reject" }}
              />
            </>
          ) : null
        }
      />
    </PageContainer>
  );
}
