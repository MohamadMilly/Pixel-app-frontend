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

export async function librarySubscriptionDetailLoader({
  params,
}: LoaderFunctionArgs) {
  const subscriptionId = Number(params.subscriptionId);
  const [error, response] = await to(subscriptionsApi.getById(subscriptionId));
  if (error || !response) throw error;
  return { subscription: response.data };
}

export async function librarySubscriptionDetailAction({
  params,
}: ActionFunctionArgs) {
  const subscriptionId = Number(params.subscriptionId);
  const [error] = await to<unknown, UnifiedError>(
    subscriptionsApi.cancel(subscriptionId),
  );
  if (error) {
    return { error: error.message || "تعذر إلغاء طلب الاشتراك." };
  }
  return redirect("/library/subscriptions");
}

export function LibrarySubscriptionDetailPage() {
  const { subscription } = useLoaderData<{
    subscription: AdminSubscriptionView;
  }>();
  const actionData = useActionData<{ error?: string } | undefined>();

  return (
    <PageContainer>
      <div className="mb-6">
        <TextLink to="/library/subscriptions">
          <ArrowRight aria-hidden="true" size={18} />
          العودة إلى اشتراكاتي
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

      <SubscriptionCard
        subscription={subscription}
        actions={
          subscription.status === "PENDING" ? (
            <ConfirmDialog
              triggerLabel="إلغاء طلب الاشتراك"
              triggerVariant="danger"
              confirmVariant="danger"
              title="تأكيد إلغاء طلب الاشتراك"
              description={`هل أنت متأكد من إلغاء طلب الاشتراك #${subscription.id}؟ سيتم حذف الطلب نهائياً.`}
              confirmLabel="نعم، إلغاء الطلب"
              formFields={{ intent: "cancel" }}
            />
          ) : null
        }
      />
    </PageContainer>
  );
}
