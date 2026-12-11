import { memo } from "react";
import type { OrderView } from "../../../shared/types/order.type";
import { formatDate } from "../../../shared/utils/formatDate";
import { PriceDisplay } from "../../../shared/components/ui/PriceDisplay";

export const OrderMeta = memo(function OrderMeta({
  order,
}: {
  order: OrderView;
}) {
  return (
    <dl className="mt-5 grid gap-3 border-t border-secondary pt-4 text-sm sm:grid-cols-3">
      <div>
        <dt className="text-muted">تاريخ الطلب</dt>
        <dd className="mt-1 font-medium text-foreground">
          {formatDate(order.sentAt)}
        </dd>
      </div>
      <div>
        <dt className="text-muted">السعر الإجمالي</dt>
        <dd className="mt-1">
          <PriceDisplay amount={order.price.total} />
        </dd>
      </div>
      <div>
        <dt className="text-muted">الصفحات</dt>
        <dd className="mt-1 font-medium text-foreground">
          {order.price.pageCount} صفحة
        </dd>
      </div>
    </dl>
  );
});
