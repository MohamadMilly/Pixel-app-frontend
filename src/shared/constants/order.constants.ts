import type { OrderStatus } from "../types/order.type";

export const statusLabels: Record<OrderStatus, string> = {
  PENDING: "قيد الانتظار، بانتظار موافقة المكتبة",
  ACCEPTED: "مقبول، جاري التجهيز",
  FULFILLED: "جاهز للاستلام من المكتبة",
  CANCELLED: "ملغي",
  REJECTED: "مرفوض",
  RECEIVED: "تم الاستلام",
};

export const statusVariants: Record<
  OrderStatus,
  "default" | "success" | "danger" | "muted"
> = {
  PENDING: "default",
  ACCEPTED: "success",
  FULFILLED: "success",
  CANCELLED: "danger",
  REJECTED: "danger",
  RECEIVED: "muted",
};
