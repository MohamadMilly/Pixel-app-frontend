import { useCallback } from "react";
import {
  Form,
  useActionData,
  useLoaderData,
  useSearchParams,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from "react-router";
import { CreditCard } from "lucide-react";
import {
  subscriptionsApi,
  type AdminSubscriptionView,
  type SubscriptionStatus,
} from "../../api/modules/subscriptions/subscriptionsApi";
import type { PageInfo } from "../../api/types/response.types";
import { SubscriptionCard } from "../../features/subscription";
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

interface AdminSubscriptionsLoaderData {
  subscriptions: AdminSubscriptionView[];
  pageInfo: PageInfo<number>;
}

export async function adminSubscriptionsLoader({
  request,
}: LoaderFunctionArgs): Promise<AdminSubscriptionsLoaderData> {
  const url = new URL(request.url);
  const cursor = url.searchParams.get("cursor");
  const limit = url.searchParams.get("limit");
  const status = url.searchParams.get("status") as SubscriptionStatus | null;
  const libraryId = url.searchParams.get("libraryId");
  const planId = url.searchParams.get("planId");

  const [error, response] = await to(
    subscriptionsApi.list({
      cursor: cursor ? Number(cursor) : undefined,
      limit: limit ? Number(limit) : 20,
      sortBy: "requestedAt",
      sortOrder: "desc",
      status: status || undefined,
      libraryId: libraryId ? Number(libraryId) : undefined,
      planId: planId ? Number(planId) : undefined,
    }),
  );

  if (error || !response) throw error;
  return { subscriptions: response.data, pageInfo: response.pageInfo };
}

export async function adminSubscriptionsAction({
  request,
}: ActionFunctionArgs) {
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "");
  const subscriptionId = Number(formData.get("subscriptionId"));

  if (!Number.isInteger(subscriptionId) || subscriptionId <= 0) {
    return { error: "معرف الاشتراك غير صالح." };
  }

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
    return err ? { error: err.message } : { success: "تم رفض طلب الاشتراك." };
  }

  return null;
}

export function AdminSubscriptionsPage() {
  const { subscriptions: initialSubs, pageInfo } =
    useLoaderData<AdminSubscriptionsLoaderData>();
  const actionData = useActionData<
    { error?: string; success?: string } | undefined
  >();
  const [searchParams] = useSearchParams();

  const extractPage = useCallback(
    (data: AdminSubscriptionsLoaderData) => ({
      items: data.subscriptions,
      pageInfo: data.pageInfo,
    }),
    [],
  );
  const getKey = useCallback((sub: AdminSubscriptionView) => sub.id, []);

  const { items: subscriptions, hasNextPage, isLoadingMore, sentinelRef } =
    useInfiniteScroll<AdminSubscriptionView, AdminSubscriptionsLoaderData>({
      initialItems: initialSubs,
      initialPageInfo: pageInfo,
      extractPage,
      getKey,
    });

  return (
    <PageContainer>
      <header className="mb-8 space-y-4">
        <div>
          <PageTitle Icon={CreditCard} title="إدارة اشتراكات المكتبات" />
          <Text>مراجعة طلبات الاشتراك المعلّقة وتفعيلها أو رفضها.</Text>
        </div>

        <Form
          method="get"
          className="grid gap-3 rounded-2xl border border-slate-200/90 bg-secondary p-3.5 shadow-xs sm:grid-cols-4 sm:p-4"
        >
          <select
            name="status"
            defaultValue={searchParams.get("status") ?? ""}
            aria-label="حالة الاشتراك"
            className="rounded-xl border border-slate-300/90 bg-background px-3 py-2 text-sm"
          >
            <option value="">كل الحالات</option>
            <option value="PENDING">PENDING</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="SCHEDULED">SCHEDULED</option>
            <option value="EXPIRED">EXPIRED</option>
          </select>
          <Input
            name="libraryId"
            type="number"
            defaultValue={searchParams.get("libraryId") ?? ""}
            placeholder="معرف المكتبة"
          />
          <Input
            name="planId"
            type="number"
            defaultValue={searchParams.get("planId") ?? ""}
            placeholder="معرف الخطة"
          />
          <Button type="submit">تصفية</Button>
        </Form>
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

      {subscriptions.length > 0 ? (
        <>
          <div className="space-y-4">
            {subscriptions.map((sub) => (
              <SubscriptionCard
                key={sub.id}
                subscription={sub}
                detailTo={`/admin/subscriptions/${sub.id}`}
                actions={
                  sub.status === "PENDING" ? (
                    <>
                      <ConfirmDialog
                        triggerLabel="تفعيل"
                        triggerVariant="default"
                        confirmVariant="default"
                        title="تأكيد تفعيل الاشتراك"
                        description={`سيتم تفعيل اشتراك "${sub.library.title}" في خطة "${sub.plan.name}" لمدة ${sub.durationDays} يوم. لا يمكن إلغاء التفعيل يدوياً بعد البدء!`}
                        confirmLabel="نعم، تفعيل الاشتراك"
                        formFields={{ intent: "activate", subscriptionId: sub.id }}
                      />
                      <ConfirmDialog
                        triggerLabel="رفض"
                        triggerVariant="danger"
                        confirmVariant="danger"
                        title="تأكيد رفض طلب الاشتراك"
                        description={`هل أنت متأكد من رفض طلب الاشتراك #${sub.id} لمكتبة "${sub.library.title}"؟`}
                        confirmLabel="نعم، رفض الطلب"
                        formFields={{ intent: "reject", subscriptionId: sub.id }}
                      />
                    </>
                  ) : null
                }
              />
            ))}
          </div>

          <div ref={sentinelRef} className="py-6 text-center">
            {isLoadingMore && <Spinner label="جارٍ تحميل المزيد..." />}
            {!hasNextPage && (
              <Text className="text-xs text-muted">
                تم عرض جميع الاشتراكات.
              </Text>
            )}
          </div>
        </>
      ) : (
        <Text className="rounded-2xl border border-dashed border-slate-300 bg-secondary px-4 py-12 text-center text-muted">
          لا توجد اشتراكات مطابقة.
        </Text>
      )}
    </PageContainer>
  );
}
