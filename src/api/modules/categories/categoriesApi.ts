import { type ApiInstance, apiInstance } from "../../../lib/axios";
import type {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from "../../types/response.types";

export interface CategoryView {
  readonly id: number;
  readonly name: string;
}

export interface ListCategoriesParams {
  cursor?: number;
  limit?: number;
  sortBy?: "id" | "name";
  sortOrder?: "asc" | "desc";
  name?: string;
}

export class CategoriesApi {
  private readonly api: ApiInstance;

  constructor(api: ApiInstance) {
    this.api = api;
  }

  async list(params?: ListCategoriesParams) {
    const response = await this.api.get<ApiPaginatedResponse<CategoryView>>(
      "/categories",
      { params },
    );
    return response.data;
  }

  async create(data: { name: string }) {
    const response = await this.api.post<ApiSuccessResponse<CategoryView>>(
      "/categories",
      data,
    );
    return response.data;
  }

  async delete(categoryId: number) {
    await this.api.delete(`/categories/${categoryId}`);
  }
}

export const categoriesApi = new CategoriesApi(apiInstance);
