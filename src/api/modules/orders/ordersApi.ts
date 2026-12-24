import { type ApiInstance, apiInstance } from "../../../lib/axios";
import type { OrderStatus, OrderView } from "../../../shared/types/order.type";
import type {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from "../../types/response.types";

export interface ReceivedBookView {
  readonly id: number;
  readonly title: string;
  readonly pages: number;
  readonly thumbnailUrl: string | null;
  readonly avgRating: number;
  readonly ratingCount: number;
}

export interface ListOrdersParams {
  cursor?: number;
  limit?: number;
  sortBy?: "id" | "sentAt" | "status" | "totalPrice";
  sortOrder?: "asc" | "desc";
  status?: OrderStatus;
  bookId?: number;
  libraryId?: number;
  senderId?: number;
}

export interface ListReceivedBooksParams {
  cursor?: number;
  limit?: number;
  sortOrder?: "asc" | "desc";
}

export class OrdersApi {
  private readonly api: ApiInstance;

  constructor(api: ApiInstance) {
    this.api = api;
  }

  async create(libraryId: number, bookId: number) {
    const response = await this.api.post<ApiSuccessResponse<OrderView>>(
      `/libraries/${libraryId}/orders`,
      { bookId },
    );
    return response.data;
  }

  async list(params?: ListOrdersParams) {
    const response = await this.api.get<ApiPaginatedResponse<OrderView>>(
      "/orders",
      { params },
    );
    return response.data;
  }

  async listReceivedBooks(params?: ListReceivedBooksParams) {
    const response = await this.api.get<ApiPaginatedResponse<ReceivedBookView>>(
      "/orders/received-books",
      { params },
    );
    return response.data;
  }

  async getById(orderId: number) {
    const response = await this.api.get<ApiSuccessResponse<OrderView>>(
      `/orders/${orderId}`,
    );
    return response.data;
  }

  async cancel(orderId: number) {
    const response = await this.api.patch<ApiSuccessResponse<OrderView>>(
      `/orders/${orderId}/cancel`,
    );
    return response.data;
  }

  async receive(orderId: number) {
    const response = await this.api.patch<ApiSuccessResponse<OrderView>>(
      `/orders/${orderId}/receive`,
    );
    return response.data;
  }

  async accept(orderId: number) {
    const response = await this.api.patch<ApiSuccessResponse<OrderView>>(
      `/orders/${orderId}/accept`,
    );
    return response.data;
  }

  async reject(orderId: number, reason?: string) {
    const trimmed = reason?.trim();
    const response = await this.api.patch<ApiSuccessResponse<OrderView>>(
      `/orders/${orderId}/reject`,
      trimmed ? { reason: trimmed } : undefined,
    );
    return response.data;
  }

  async fulfill(orderId: number) {
    const response = await this.api.patch<ApiSuccessResponse<OrderView>>(
      `/orders/${orderId}/fulfill`,
    );
    return response.data;
  }
}

export const ordersApi = new OrdersApi(apiInstance);
