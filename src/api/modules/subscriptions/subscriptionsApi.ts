import { type ApiInstance, apiInstance } from "../../../lib/axios";
import type {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from "../../types/response.types";

export type SubscriptionStatus =
  | "PENDING"
  | "SCHEDULED"
  | "ACTIVE"
  | "EXPIRED";

export interface SubscriptionView {
  readonly id: number;
  readonly status: SubscriptionStatus;
  readonly durationDays: number;
  readonly requestedAt: Date | string;
  readonly activatedAt: Date | string | null;
  readonly expiresAt: Date | string | null;
  readonly plan: {
    readonly id: number;
    readonly name: string;
    readonly price: number;
  };
  readonly library: {
    readonly id: number;
    readonly title: string;
  };
}

export interface AdminSubscriptionView extends SubscriptionView {
  readonly activatedByAdminId: number | null;
}

export interface ListSubscriptionsParams {
  cursor?: number;
  limit?: number;
  sortBy?: "id" | "requestedAt" | "activatedAt" | "expiresAt";
  sortOrder?: "asc" | "desc";
  status?: SubscriptionStatus;
  planId?: number;
  libraryId?: number;
}

export class SubscriptionsApi {
  private readonly api: ApiInstance;

  constructor(api: ApiInstance) {
    this.api = api;
  }

  async list(params?: ListSubscriptionsParams) {
    const response = await this.api.get<
      ApiPaginatedResponse<AdminSubscriptionView>
    >("/subscriptions", { params });
    return response.data;
  }

  async getById(subscriptionId: number) {
    const response = await this.api.get<
      ApiSuccessResponse<AdminSubscriptionView>
    >(`/subscriptions/${subscriptionId}`);
    return response.data;
  }

  async request(planId: number) {
    const response = await this.api.post<ApiSuccessResponse<SubscriptionView>>(
      "/subscriptions",
      { planId },
    );
    return response.data;
  }

  async cancel(subscriptionId: number) {
    await this.api.delete(`/subscriptions/${subscriptionId}`);
  }

  async activate(subscriptionId: number) {
    const response = await this.api.patch<
      ApiSuccessResponse<AdminSubscriptionView>
    >(`/subscriptions/${subscriptionId}/activate`);
    return response.data;
  }

  async reject(subscriptionId: number) {
    await this.api.patch(`/subscriptions/${subscriptionId}/reject`);
  }
}

export const subscriptionsApi = new SubscriptionsApi(apiInstance);
