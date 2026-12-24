export type OrderStatus =
  | "PENDING"
  | "ACCEPTED"
  | "FULFILLED"
  | "CANCELLED"
  | "REJECTED"
  | "RECEIVED";

export type OrderView = {
  id: number;
  status: OrderStatus;
  reason: string;
  book: { id: number; title: string; pages: number };
  library: { id: number; title: string };
  senderId: number;
  price: {
    pageCount: number;
    pagePrice: number;
    extraFees: number;
    total: number;
  };
  sentAt: Date | string;
};
