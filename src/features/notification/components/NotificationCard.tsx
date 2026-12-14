import { memo, useEffect, useRef } from "react";
import { useFetcher } from "react-router";
import { Bell, Check } from "lucide-react";
import type { NotificationView } from "../../../api/modules/notifications/notificationsApi";
import type { UserRole } from "../../../shared/types/account.types";
import { Badge } from "../../../shared/components/ui/Badge";
import { Button } from "../../../shared/components/ui/Button";
import { Text } from "../../../shared/components/ui/Text";
import { TextLink } from "../../../shared/components/ui/TextLink";
import { formatDate } from "../../../shared/utils/formatDate";

interface NotificationCardProps {
  notification: NotificationView;
  role: UserRole;
  onMarkedRead?: (id: number) => void;
}

function getOrderLink(role: UserRole, orderId: number): string {
  if (role === "LIBRARY") return `/library/orders/${orderId}`;
  if (role === "ADMIN") return `/admin/orders/${orderId}`;
  return `/user/orders/${orderId}`;
}

export const NotificationCard = memo(function NotificationCard({
  notification,
  role,
  onMarkedRead,
}: NotificationCardProps) {
  const fetcher = useFetcher();
  const cardRef = useRef<HTMLLIElement | null>(null);
  const triggeredRef = useRef(false);

  const isRead = notification.read || triggeredRef.current;

  useEffect(() => {
    if (notification.read || triggeredRef.current) return;
    const node = cardRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry?.isIntersecting && !triggeredRef.current) {
          triggeredRef.current = true;
          observer.disconnect();
          fetcher.submit(
            { intent: "markRead", notificationId: String(notification.id) },
            { method: "post" },
          );
          onMarkedRead?.(notification.id);
        }
      },
      { threshold: 0.6 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [notification.id, notification.read, fetcher, onMarkedRead]);

  return (
    <li
      ref={cardRef}
      className={`rounded-2xl border p-3.5 shadow-xs transition-colors sm:p-5 ${
        isRead
          ? "border-slate-200/90 bg-secondary"
          : "border-accent/40 bg-neutral-surface"
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full border border-slate-200/80 bg-background text-accent">
            <Bell size={18} aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <Text className="font-medium text-foreground">
              {notification.content}
            </Text>
            <p className="text-xs text-muted">
              {formatDate(notification.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={isRead ? "muted" : "default"}>
            {isRead ? "مقروء" : "جديد"}
          </Badge>
          {!isRead && (
            <Button
              type="button"
              onClick={() => {
                if (triggeredRef.current) return;
                triggeredRef.current = true;
                fetcher.submit(
                  {
                    intent: "markRead",
                    notificationId: String(notification.id),
                  },
                  { method: "post" },
                );
                onMarkedRead?.(notification.id);
              }}
              className="gap-1.5 border border-secondary bg-background px-3 py-1 text-xs text-foreground hover:bg-secondary/50"
            >
              <Check size={14} aria-hidden="true" />
              تحديد كمقروء
            </Button>
          )}
        </div>
      </div>

      {notification.orderId !== null && (
        <div className="mt-3 border-t border-secondary/50 pt-3">
          <TextLink
            to={getOrderLink(role, notification.orderId)}
            className="px-0 text-sm"
          >
            عرض الطلب #{notification.orderId}
          </TextLink>
        </div>
      )}
    </li>
  );
});
