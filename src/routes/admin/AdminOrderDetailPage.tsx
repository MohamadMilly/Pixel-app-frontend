import { useLoaderData, type LoaderFunctionArgs } from "react-router";
import { ArrowRight, PackageCheck } from "lucide-react";
import { ordersApi } from "../../api/modules/orders/ordersApi";
import { OrderMeta } from "../../features/order/components/OrderMeta";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { PageTitle } from "../../shared/components/layout/PageTitle";
import { Badge } from "../../shared/components/ui/Badge";
import { Heading } from "../../shared/components/ui/Heading";
import { Text } from "../../shared/components/ui/Text";
import { TextLink } from "../../shared/components/ui/TextLink";
import {
  statusLabels,
  statusVariants,
} from "../../shared/constants/order.constants";
import type { OrderView } from "../../shared/types/order.type";
import { to } from "../../shared/utils/errors/to";

export async function adminOrderDetailLoader({ params }: LoaderFunctionArgs) {
  const orderId = Number(params.orderId);
  const [error, response] = await to(ordersApi.getById(orderId));
  if (error || !response) throw error;
  return { order: response.data };
}

export function AdminOrderDetailPage() {
  const { order } = useLoaderData<{ order: OrderView }>();

  return (
    <PageContainer>
      <div className="mb-6">
        <TextLink to="/admin/orders">
          <ArrowRight aria-hidden="true" size={18} />
          العودة إلى الطلبات
        </TextLink>
      </div>

      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <PageTitle Icon={PackageCheck} title={`تفاصيل الطلب #${order.id}`} />
        <Badge variant={statusVariants[order.status]}>
          {statusLabels[order.status]}
        </Badge>
      </header>

      <section className="space-y-4 rounded-2xl border border-slate-200/90 bg-secondary p-4 shadow-xs sm:p-6">
        <Heading level={2}>{order.book.title}</Heading>
        <Text>
          المكتبة: {order.library.title} (#{order.library.id}) · المرسل: #
          {order.senderId}
        </Text>
        <OrderMeta order={order} />
      </section>
    </PageContainer>
  );
}
