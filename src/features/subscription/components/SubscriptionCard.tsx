import { memo, type ReactNode } from "react";
import type {
  AdminSubscriptionView,
  SubscriptionStatus,
} from "../../../api/modules/subscriptions/subscriptionsApi";
import { Badge } from "../../../shared/components/ui/Badge";
import { Heading } from "../../../shared/components/ui/Heading";
import { PriceDisplay } from "../../../shared/components/ui/PriceDisplay";
import { Text } from "../../../shared/components/ui/Text";
import { TextLink } from "../../../shared/components/ui/TextLink";
import { formatDate } from "../../../shared/utils/formatDate";

const SUB_STATUS_LABELS: Record<SubscriptionStatus, string> = {
  PENDING: "قيد الانتظار",
  SCHEDULED: "مجدول",
  ACTIVE: "نشط",
  EXPIRED: "منتهي",
};

const SUB_STATUS_VARIANTS: Record<
  SubscriptionStatus,
  "default" | "success" | "danger" | "muted"
> = {
  PENDING: "default",
  SCHEDULED: "default",
  ACTIVE: "success",
  EXPIRED: "muted",
};

interface SubscriptionCardProps {
  subscription: AdminSubscriptionView;
  detailTo?: string;
  actions?: ReactNode;
}

export const SubscriptionCard = memo(function SubscriptionCard({
  subscription,
  detailTo,
  actions,
}: SubscriptionCardProps) {
  return (
    <article
      className="rounded-2xl border border-slate-200/90 bg-secondary p-4 shadow-xs sm:p-5"
      dir="rtl"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <Heading level={2} className="text-xl">
            {subscription.plan.name} — {subscription.library.title}
          </Heading>
          <Text className="text-sm">
            المدة: {subscription.durationDays} يوم · السعر:{" "}
            <PriceDisplay amount={subscription.plan.price} />
          </Text>
        </div>
        <Badge variant={SUB_STATUS_VARIANTS[subscription.status]}>
          {SUB_STATUS_LABELS[subscription.status]}
        </Badge>
      </div>

      <dl className="mt-4 grid gap-3 border-t border-slate-200/80 pt-4 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-muted">تاريخ الطلب</dt>
          <dd className="mt-0.5 font-medium">
            {formatDate(subscription.requestedAt)}
          </dd>
        </div>
        <div>
          <dt className="text-muted">تاريخ التفعيل</dt>
          <dd className="mt-0.5 font-medium">
            {subscription.activatedAt
              ? formatDate(subscription.activatedAt)
              : "لم يُفعّل بعد"}
          </dd>
        </div>
        <div>
          <dt className="text-muted">تاريخ الانتهاء</dt>
          <dd className="mt-0.5 font-medium">
            {subscription.expiresAt
              ? formatDate(subscription.expiresAt)
              : "—"}
          </dd>
        </div>
      </dl>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-secondary/60 pt-3">
        {detailTo && (
          <TextLink to={detailTo} className="px-0 text-sm">
            تفاصيل الاشتراك #{subscription.id}
          </TextLink>
        )}
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </article>
  );
});
