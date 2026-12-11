import { useCallback } from "react";
import {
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
import { Spinner } from "../../shared/components/ui/Spinner";
import { Text } from "../../shared/components/ui/Text";
import { TextLink } from "../../shared/components/ui/TextLink";
import { useInfiniteScroll } from "../../shared/hooks/useInfiniteScroll";
import type { UnifiedError } from "../../shared/types/error.types";
import { to } from "../../shared/utils/errors/to";

interface LibrarySubscriptionsLoaderData {
  subscriptions: AdminSubscriptionView[];
  pageInfo: PageInfo<number>;
}

export async function librarySubscriptionsLoader({
  request,
}: LoaderFunctionArgs): Promise<LibrarySubscriptionsLoaderData> {
  const url = new URL(request.url);
  const cursor = url.searchParams.get("cursor");
  const limit = url.searchParams.get("limit");
  const status = url.searchParams.get("status") as SubscriptionStatus | null;

  const [error, response] = await to(
    subscriptionsApi.list({
      cursor: cursor ? Number(cursor) : undefined,
      limit: limit ? Number(limit) : 20,
      sortBy: "requestedAt",
      sortOrder: "desc",
      status: status || undefined,
    }),
  );

  if (error || !response) throw error;
  return { subscriptions: response.data, pageInfo: response.pageInfo };
}

export async function librarySubscriptionsAction({
  request,
}: ActionFunctionArgs) {
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "");
  const subscriptionId = Number(formData.get("subscriptionId"));

  if (intent === "cancel" && Number.isInteger(subscriptionId)) {
    const [err] = await to<unknown, UnifiedError>(
      subscriptionsApi.cancel(subscriptionId),
    );
    return err ? { error: err.message } : { success: "تم إلغاء الطلب." };
  }
  return null;
}

export function LibrarySubscriptionsPage() {
  const { subscriptions: initialSubs, pageInfo } =
    useLoaderData<LibrarySubscriptionsLoaderData>();
  const actionData = useActionData<
    { error?: string; success?: string } | undefined
  >();
  const [searchParams, setSearchParams] = useSearchParams();

  const extractPage = useCallback(
    (data: LibrarySubscriptionsLoaderData) => ({
      items: data.subscriptions,
      pageInfo: data.pageInfo,
    }),
    [],
  );
  const getKey = useCallback((sub: AdminSubscriptionView) => sub.id, []);

  const { items: subscriptions, hasNextPage, isLoadingMore, sentinelRef } =
    useInfiniteScroll<AdminSubscriptionView, LibrarySubscriptionsLoaderData>({
      initialItems: initialSubs,
      initialPageInfo: pageInfo,
      extractPage,
      getKey,
    });

  return (
    <PageContainer>
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <PageTitle Icon={CreditCard} title="اشتراكاتي" />
          <Text>متابعة حالة اشتراكات المكتبة أو طلب اشتراك جديد.</Text>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="تصفية الاشتراكات"
            value={searchParams.get("status") ?? ""}
            onChange={(e) => {
              const next = new URLSearchParams(searchParams);
              if (e.target.value) next.set("status", e.target.value);
              else next.delete("status");
              next.delete("cursor");
              setSearchParams(next);
            }}
            className="rounded-lg border border-secondary bg-background px-3 py-2 text-sm text-foreground"
          >
            <option value="">كل الحالات</option>
            <option value="PENDING">قيد الانتظار</option>
            <option value="ACTIVE">نشط</option>
            <option value="SCHEDULED">مجدول</option>
            <option value="EXPIRED">منتهي</option>
          </select>

          <TextLink to="/library/plans">
            <Button type="button">طلب اشتراك جديد</Button>
          </TextLink>
        </div>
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
                detailTo={`/library/subscriptions/${sub.id}`}
                actions={
                  sub.status === "PENDING" ? (
                    <ConfirmDialog
                      triggerLabel="إلغاء الطلب"
                      triggerVariant="danger"
                      confirmVariant="danger"
                      title="تأكيد إلغاء طلب الاشتراك"
                      description={`هل أنت متأكد من إلغاء طلب الاشتراك #${sub.id}؟ سيتم حذف الطلب نهائياً.`}
                      confirmLabel="نعم، إلغاء الطلب"
                      formFields={{ intent: "cancel", subscriptionId: sub.id }}
                    />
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
        <Text className="rounded-2xl border border-dashed border-secondary bg-surface-disabled px-4 py-12 text-center text-muted">
          لا توجد اشتراكات مسجلة.
        </Text>
      )}
    </PageContainer>
  );
}
