import {
  Form,
  redirect,
  useActionData,
  useLoaderData,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from "react-router";
import { ArrowRight, LayoutList } from "lucide-react";
import { plansApi, type PlanView } from "../../api/modules/plans/plansApi";
import { subscriptionsApi } from "../../api/modules/subscriptions/subscriptionsApi";
import { PlanCard } from "../../features/plan";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { PageTitle } from "../../shared/components/layout/PageTitle";
import { Button } from "../../shared/components/ui/Button";
import { TextLink } from "../../shared/components/ui/TextLink";
import type { UnifiedError } from "../../shared/types/error.types";
import { to } from "../../shared/utils/errors/to";

export async function libraryPlanDetailLoader({ params }: LoaderFunctionArgs) {
  const planId = Number(params.planId);
  const [error, response] = await to(plansApi.getById(planId));
  if (error || !response) throw error;
  return { plan: response.data };
}

export async function libraryPlanDetailAction({
  params,
}: ActionFunctionArgs) {
  const planId = Number(params.planId);
  const [error, res] = await to<
    Awaited<ReturnType<typeof subscriptionsApi.request>>,
    UnifiedError
  >(subscriptionsApi.request(planId));

  if (error || !res) {
    return { error: error?.message || "تعذر طلب الاشتراك." };
  }
  return redirect(`/library/subscriptions/${res.data.id}`);
}

export function LibraryPlanDetailPage() {
  const { plan } = useLoaderData<{ plan: PlanView }>();
  const actionData = useActionData<{ error?: string } | undefined>();

  return (
    <PageContainer>
      <div className="mb-6">
        <TextLink to="/library/plans">
          <ArrowRight aria-hidden="true" size={18} />
          العودة إلى الخطط
        </TextLink>
      </div>

      <header className="mb-6">
        <PageTitle Icon={LayoutList} title={`تفاصيل الخطة: ${plan.name}`} />
      </header>

      {actionData?.error && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-danger bg-danger-surface p-3 text-sm text-danger"
        >
          {actionData.error}
        </div>
      )}

      <PlanCard
        plan={plan}
        actions={
          <Form method="post">
            <Button type="submit">طلب الاشتراك بهذه الخطة</Button>
          </Form>
        }
      />
    </PageContainer>
  );
}
