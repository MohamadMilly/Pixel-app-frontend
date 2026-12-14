import { memo, type ReactNode } from "react";
import type { PlanView } from "../../../api/modules/plans/plansApi";
import { Badge } from "../../../shared/components/ui/Badge";
import { Heading } from "../../../shared/components/ui/Heading";
import { PriceDisplay } from "../../../shared/components/ui/PriceDisplay";
import { Text } from "../../../shared/components/ui/Text";
import { TextLink } from "../../../shared/components/ui/TextLink";

interface PlanCardProps {
  plan: PlanView;
  detailTo?: string;
  actions?: ReactNode;
}

export const PlanCard = memo(function PlanCard({
  plan,
  detailTo,
  actions,
}: PlanCardProps) {
  return (
    <article
      className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/90 bg-secondary p-4 shadow-xs sm:p-5"
      dir="rtl"
    >
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <Heading level={2} className="text-xl">
            {plan.name}
          </Heading>
          <Badge variant={plan.isActive ? "success" : "muted"}>
            {plan.isActive ? "فعالة" : "معطلة"}
          </Badge>
        </div>

        {plan.description && (
          <Text className="text-sm">{plan.description}</Text>
        )}

        <dl className="grid grid-cols-2 gap-3 border-t border-slate-200/80 pt-3 text-sm">
          <div>
            <dt className="text-muted">المدة</dt>
            <dd className="font-semibold text-foreground">
              {plan.durationDays} يوم
            </dd>
          </div>
          <div>
            <dt className="text-muted">السعر</dt>
            <dd className="font-bold text-accent">
              <PriceDisplay amount={plan.price} />
            </dd>
          </div>
        </dl>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-3">
        {detailTo && (
          <TextLink to={detailTo} className="px-0 text-sm">
            تفاصيل الخطة
          </TextLink>
        )}
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </article>
  );
});
