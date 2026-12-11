import { useCallback } from "react";
import {
  Form,
  redirect,
  useActionData,
  useLoaderData,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from "react-router";
import { LayoutList } from "lucide-react";
import { plansApi, type PlanView } from "../../api/modules/plans/plansApi";
import { subscriptionsApi } from "../../api/modules/subscriptions/subscriptionsApi";
import type { PageInfo } from "../../api/types/response.types";
import { PlanCard } from "../../features/plan";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { PageTitle } from "../../shared/components/layout/PageTitle";
import { Button } from "../../shared/components/ui/Button";
import { Spinner } from "../../shared/components/ui/Spinner";
import { Text } from "../../shared/components/ui/Text";
import { useInfiniteScroll } from "../../shared/hooks/useInfiniteScroll";
import type { UnifiedError } from "../../shared/types/error.types";
import { to } from "../../shared/utils/errors/to";

interface LibraryPlansLoaderData {
  plans: PlanView[];
  pageInfo: PageInfo<number>;
}

export async function libraryPlansLoader({
  request,
}: LoaderFunctionArgs): Promise<LibraryPlansLoaderData> {
  const url = new URL(request.url);
  const cursor = url.searchParams.get("cursor");
  const limit = url.searchParams.get("limit");

  const [error, response] = await to(
    plansApi.list({
      cursor: cursor ? Number(cursor) : undefined,
      limit: limit ? Number(limit) : 20,
      isActive: "true",
    }),
  );

  if (error || !response) throw error;
  return { plans: response.data, pageInfo: response.pageInfo };
}

export async function libraryPlansAction({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const planId = Number(formData.get("planId"));
  if (!Number.isInteger(planId) || planId <= 0) {
    return { error: "خطة غير صالحة." };
  }

  const [error, res] = await to<
    Awaited<ReturnType<typeof subscriptionsApi.request>>,
    UnifiedError
  >(subscriptionsApi.request(planId));

  if (error || !res) {
    return { error: error?.message || "تعذر إرسال طلب الاشتراك." };
  }

  return redirect(`/library/subscriptions/${res.data.id}`);
}

export function LibraryPlansPage() {
  const { plans: initialPlans, pageInfo } =
    useLoaderData<LibraryPlansLoaderData>();
  const actionData = useActionData<{ error?: string } | undefined>();

  const extractPage = useCallback(
    (data: LibraryPlansLoaderData) => ({
      items: data.plans,
      pageInfo: data.pageInfo,
    }),
    [],
  );
  const getKey = useCallback((plan: PlanView) => plan.id, []);

  const { items: plans, hasNextPage, isLoadingMore, sentinelRef } =
    useInfiniteScroll<PlanView, LibraryPlansLoaderData>({
      initialItems: initialPlans,
      initialPageInfo: pageInfo,
      extractPage,
      getKey,
    });

  return (
    <PageContainer>
      <header className="mb-8 space-y-2">
        <PageTitle Icon={LayoutList} title="خطط الاشتراك المتاحة" />
        <Text>اختر الخطة المناسبة واطلب الاشتراك ليتم تفعيله من الإدارة.</Text>
      </header>

      {actionData?.error && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-danger bg-danger-surface p-3 text-sm text-danger"
        >
          {actionData.error}
        </div>
      )}

      {plans.length > 0 ? (
        <>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {plans.map((plan) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                detailTo={`/library/plans/${plan.id}`}
                actions={
                  <Form method="post">
                    <input type="hidden" name="planId" value={plan.id} />
                    <Button type="submit">طلب اشتراك</Button>
                  </Form>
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
        <Text className="rounded-2xl border border-dashed border-secondary bg-surface-disabled px-4 py-12 text-center text-muted">
          لا توجد خطط متاحة حالياً.
        </Text>
      )}
    </PageContainer>
  );
}
