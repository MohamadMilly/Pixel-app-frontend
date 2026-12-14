import { memo, type ReactNode } from "react";
import { Badge } from "../../../shared/components/ui/Badge";
import { ConfirmDialog } from "../../../shared/components/ui/ConfirmDialog";
import { Heading } from "../../../shared/components/ui/Heading";
import { Text } from "../../../shared/components/ui/Text";
import { TextLink } from "../../../shared/components/ui/TextLink";
import {
  statusLabels,
  statusVariants,
} from "../../../shared/constants/order.constants";
import type { OrderView } from "../../../shared/types/order.type";
import { OrderMeta } from "./OrderMeta";

type OrderItemProps = {
  order: OrderView;
  detailBasePath?: string;
  canCancel?: boolean;
  canReceive?: boolean;
  extraActions?: ReactNode;
};

export const OrderItem = memo(function OrderItem({
  order,
  detailBasePath = "/user/orders",
  canCancel = true,
  canReceive = true,
  extraActions,
}: OrderItemProps) {
  const showCancel =
    canCancel && (order.status === "PENDING" || order.status === "ACCEPTED");
  const showReceive = canReceive && order.status === "FULFILLED";

  return (
    <article className="rounded-2xl border border-slate-200/90 bg-secondary p-3.5 shadow-xs transition-shadow hover:shadow-sm sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1.5">
          <Heading level={2} className="text-xl sm:text-2xl">
            {order.book.title}
          </Heading>
          <Text className="text-sm">
            طلب #{order.id} · مكتبة {order.library.title}
          </Text>
        </div>
        <Badge variant={statusVariants[order.status]}>
          {statusLabels[order.status]}
        </Badge>
      </div>
      <OrderMeta order={order} />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-3.5 sm:mt-5 sm:pt-4">
        <div className="flex flex-wrap items-center gap-4">
          <TextLink to={`${detailBasePath}/${order.id}`} className="px-0 text-sm">
            تفاصيل الطلب
          </TextLink>
          <TextLink
            to={`/bookslist/${order.book.id}/details`}
            className="px-0 text-sm"
          >
            عرض تفاصيل الكتاب
          </TextLink>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {showReceive && (
            <ConfirmDialog
              triggerLabel="تأكيد الاستلام"
              triggerVariant="default"
              confirmVariant="default"
              title="تأكيد استلام الطلب"
              description={`هل تؤكد استلامك للكتاب "${order.book.title}"؟ لا يمكن التراجع عن هذه الخطوة بعد تأكيدها.`}
              confirmLabel="نعم، تم الاستلام"
              formFields={{ intent: "receive", orderId: order.id }}
            />
          )}
          {showCancel && (
            <ConfirmDialog
              triggerLabel="إلغاء الطلب"
              triggerVariant="danger"
              confirmVariant="danger"
              title="تأكيد إلغاء الطلب"
              description={`هل أنت متأكد من إلغاء الطلب #${order.id}؟ لا يمكن التراجع عن الإلغاء بعد تنفيذه.`}
              confirmLabel="نعم، إلغاء الطلب"
              formFields={{ intent: "cancel", orderId: order.id }}
            />
          )}
          {extraActions}
        </div>
      </div>
    </article>
  );
});
