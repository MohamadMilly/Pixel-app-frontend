import { type ApiInstance, apiInstance } from "../../../lib/axios";
import type {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from "../../types/response.types";

export interface PlanView {
  readonly id: number;
  readonly name: string;
  readonly description: string | null;
  readonly durationDays: number;
  readonly price: number;
  readonly isActive: boolean;
  readonly createdAt: Date | string;
}

export interface ListPlansParams {
  cursor?: number;
  limit?: number;
  sortBy?: "id" | "name" | "price" | "durationDays" | "createdAt";
  sortOrder?: "asc" | "desc";
  isActive?: "true" | "false";
  name?: string;
  minPrice?: number;
  maxPrice?: number;
}

export interface CreatePlanDto {
  name: string;
  description?: string | null;
  durationDays: number;
  price: number;
  isActive?: boolean;
}

export interface UpdatePlanDto {
  name?: string;
  description?: string | null;
  durationDays?: number;
  price?: number;
  isActive?: boolean;
}

export class PlansApi {
  private readonly api: ApiInstance;

  constructor(api: ApiInstance) {
    this.api = api;
  }

  async list(params?: ListPlansParams) {
    const response = await this.api.get<ApiPaginatedResponse<PlanView>>(
      "/plans",
      { params },
    );
    return response.data;
  }

  async getById(planId: number) {
    const response = await this.api.get<ApiSuccessResponse<PlanView>>(
      `/plans/${planId}`,
    );
    return response.data;
  }

  async create(data: CreatePlanDto) {
    const response = await this.api.post<ApiSuccessResponse<PlanView>>(
      "/plans",
      data,
    );
    return response.data;
  }

  async update(planId: number, data: UpdatePlanDto) {
    const response = await this.api.patch<ApiSuccessResponse<PlanView>>(
      `/plans/${planId}`,
      data,
    );
    return response.data;
  }

  async delete(planId: number) {
    await this.api.delete(`/plans/${planId}`);
  }
}

export const plansApi = new PlansApi(apiInstance);
