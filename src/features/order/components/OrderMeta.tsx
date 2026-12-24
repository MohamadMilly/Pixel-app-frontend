import { memo } from "react";
import type { OrderView } from "../../../shared/types/order.type";
import { formatDate } from "../../../shared/utils/formatDate";
import { PriceDisplay } from "../../../shared/components/ui/PriceDisplay";

export const OrderMeta = memo(function OrderMeta({
  order,
}: {
  order: OrderView;
}) {
  const rejectionReason =
    order.status === "REJECTED" ? order.reason.trim() : "";

  return (
    <>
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

      {rejectionReason.length > 0 && (
        <div className="mt-4 rounded-xl border border-danger/30 bg-danger-surface p-3 text-sm text-danger">
          <span className="font-semibold">سبب الرفض: </span>
          <span>{rejectionReason}</span>
        </div>
      )}
    </>
  );
});
