import { memo } from "react";
import type { OrderView } from "../../../shared/types/order.type";
import { OrderItem } from "./OrderItem";

type OrdersListProps = {
  orders: OrderView[];
  detailBasePath?: string;
  canCancel?: boolean;
  canReceive?: boolean;
};

export const OrdersList = memo(function OrdersList({
  orders,
  detailBasePath,
  canCancel,
  canReceive,
}: OrdersListProps) {
  return (
    <ul className="space-y-4">
      {orders.map((order) => (
        <li key={order.id}>
          <OrderItem
            order={order}
            detailBasePath={detailBasePath}
            canCancel={canCancel}
            canReceive={canReceive}
          />
        </li>
      ))}
    </ul>
  );
});
