import { type ApiInstance, apiInstance } from "../../../lib/axios";
import type {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from "../../types/response.types";

export interface NotificationView {
  readonly id: number;
  readonly content: string;
  readonly type: string | null;
  readonly orderId: number | null;
  readonly read: boolean;
  readonly createdAt: Date | string;
}

export interface NotificationSocketRecord {
  readonly id: number;
  readonly accountId: number;
  readonly content: string;
  readonly type: string | null;
  readonly orderId: number | null;
  readonly createdAt: Date | string;
  readonly readAt: Date | string | null;
}

export interface ListNotificationsParams {
  cursor?: number;
  limit?: number;
  sortOrder?: "asc" | "desc";
  unreadOnly?: "true" | "false";
}

export class NotificationsApi {
  private readonly api: ApiInstance;

  constructor(api: ApiInstance) {
    this.api = api;
  }

  async list(params?: ListNotificationsParams) {
    const response = await this.api.get<
      ApiPaginatedResponse<NotificationView>
    >("/notifications", { params });
    return response.data;
  }

  async unreadCount() {
    const response = await this.api.get<ApiSuccessResponse<{ count: number }>>(
      "/notifications/unread-count",
    );
    return response.data;
  }

  async markRead(notificationId: number) {
    await this.api.patch(`/notifications/${notificationId}/read`);
  }

  async markAllRead() {
    const response = await this.api.post<ApiSuccessResponse<{ count: number }>>(
      "/notifications/read-all",
    );
    return response.data;
  }
}

export const notificationsApi = new NotificationsApi(apiInstance);
