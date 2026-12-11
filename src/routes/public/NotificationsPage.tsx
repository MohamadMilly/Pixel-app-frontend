import { useCallback, useState } from "react";
import {
  Form,
  useLoaderData,
  useSearchParams,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from "react-router";
import { Bell, CheckCheck } from "lucide-react";
import {
  notificationsApi,
  type NotificationSocketRecord,
  type NotificationView,
} from "../../api/modules/notifications/notificationsApi";
import type { PageInfo } from "../../api/types/response.types";
import { useAccount } from "../../features/auth";
import {
  NotificationCard,
  useNotificationsSocket,
} from "../../features/notification";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { PageTitle } from "../../shared/components/layout/PageTitle";
import { Button } from "../../shared/components/ui/Button";
import { Spinner } from "../../shared/components/ui/Spinner";
import { Text } from "../../shared/components/ui/Text";
import { useInfiniteScroll } from "../../shared/hooks/useInfiniteScroll";
import { to } from "../../shared/utils/errors/to";

interface NotificationsLoaderData {
  notifications: NotificationView[];
  pageInfo: PageInfo<number>;
}

export async function notificationsLoader({
  request,
}: LoaderFunctionArgs): Promise<NotificationsLoaderData> {
  const url = new URL(request.url);
  const cursor = url.searchParams.get("cursor");
  const limit = url.searchParams.get("limit");
  const unreadOnly = url.searchParams.get("unreadOnly");

  const [error, response] = await to(
    notificationsApi.list({
      cursor: cursor ? Number(cursor) : undefined,
      limit: limit ? Number(limit) : 20,
      sortOrder: "desc",
      unreadOnly: unreadOnly === "true" ? "true" : undefined,
    }),
  );

  if (error || !response) {
    throw error;
  }

  return {
    notifications: response.data,
    pageInfo: response.pageInfo,
  };
}

export async function notificationsAction({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "");

  if (intent === "markRead") {
    const id = Number(formData.get("notificationId"));
    if (Number.isInteger(id) && id > 0) {
      await to(notificationsApi.markRead(id));
    }
    return { ok: true };
  }

  if (intent === "markAllRead") {
    const [error] = await to(notificationsApi.markAllRead());
    if (error) throw error;
    return { markedAll: true };
  }

  return null;
}

export function NotificationsPage() {
  const { notifications: initialNotifications, pageInfo } =
    useLoaderData<NotificationsLoaderData>();
  const account = useAccount();
  const [searchParams, setSearchParams] = useSearchParams();
  const [realtimeState, setRealtimeState] = useState<{
    batch: NotificationView[];
    items: NotificationView[];
  }>({ batch: initialNotifications, items: [] });

  const realtimeItems =
    realtimeState.batch === initialNotifications ? realtimeState.items : [];

  const handleIncoming = useCallback(
    (record: NotificationSocketRecord) => {
      const item: NotificationView = {
        id: record.id,
        content: record.content,
        type: record.type,
        orderId: record.orderId,
        read: record.readAt !== null,
        createdAt: record.createdAt,
      };
      setRealtimeState((prev) => {
        const currentItems =
          prev.batch === initialNotifications ? prev.items : [];
        if (currentItems.some((n) => n.id === item.id)) return prev;
        return { batch: initialNotifications, items: [item, ...currentItems] };
      });
    },
    [initialNotifications],
  );

  useNotificationsSocket(true, 0, handleIncoming);

  const extractPage = useCallback(
    (data: NotificationsLoaderData) => ({
      items: data.notifications,
      pageInfo: data.pageInfo,
    }),
    [],
  );
  const getKey = useCallback((item: NotificationView) => item.id, []);

  const { items, hasNextPage, isLoadingMore, sentinelRef } = useInfiniteScroll<
    NotificationView,
    NotificationsLoaderData
  >({
    initialItems: initialNotifications,
    initialPageInfo: pageInfo,
    extractPage,
    getKey,
  });

  const mergedNotifications = (() => {
    const seen = new Set(realtimeItems.map((n) => n.id));
    return [...realtimeItems, ...items.filter((n) => !seen.has(n.id))];
  })();

  const unreadOnly = searchParams.get("unreadOnly") === "true";

  return (
    <PageContainer>
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <PageTitle Icon={Bell} title="الإشعارات" />
          <Text>
            تُحدّث الإشعارات لحظياً وتُعلّم كمقروءة تلقائياً عند ظهورها على
            الشاشة.
          </Text>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            onClick={() => {
              const next = new URLSearchParams(searchParams);
              if (unreadOnly) {
                next.delete("unreadOnly");
              } else {
                next.set("unreadOnly", "true");
              }
              next.delete("cursor");
              setSearchParams(next);
            }}
            className={
              unreadOnly
                ? ""
                : "border border-secondary bg-background text-foreground hover:bg-secondary/50"
            }
          >
            {unreadOnly ? "عرض الكل" : "غير المقروءة فقط"}
          </Button>

          <Form method="post">
            <input type="hidden" name="intent" value="markAllRead" />
            <Button type="submit" className="gap-1.5">
              <CheckCheck size={16} aria-hidden="true" />
              تحديد الكل كمقروء
            </Button>
          </Form>
        </div>
      </header>

      {mergedNotifications.length > 0 ? (
        <>
          <ul className="space-y-3" dir="rtl">
            {mergedNotifications.map((notification) => (
              <NotificationCard
                key={notification.id}
                notification={notification}
                role={account.role}
              />
            ))}
          </ul>

          <div ref={sentinelRef} className="py-6 text-center">
            {isLoadingMore && <Spinner label="جارٍ تحميل المزيد..." />}
            {!hasNextPage && (
              <Text className="text-xs text-muted">
                تم عرض جميع الإشعارات.
              </Text>
            )}
          </div>
        </>
      ) : (
        <Text className="rounded-2xl border border-dashed border-secondary bg-surface-disabled px-4 py-12 text-center text-muted">
          لا توجد إشعارات لعرضها حالياً.
        </Text>
      )}
    </PageContainer>
  );
}
