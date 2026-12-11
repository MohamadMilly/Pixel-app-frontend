import { type ApiInstance, apiInstance } from "../../../lib/axios";
import type {
  AccountStatus,
  UserRole,
} from "../../../shared/types/account.types";
import type {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from "../../types/response.types";

export interface AccountAdminView {
  readonly id: number;
  readonly username: string | null;
  readonly firstname: string | null;
  readonly lastname: string | null;
  readonly role: UserRole;
  readonly status: AccountStatus;
  readonly createdAt: Date | string;
  readonly profileId: number | null;
  readonly library: { readonly id: number; readonly title: string } | null;
}

export interface ListAccountsParams {
  cursor?: number;
  limit?: number;
  sortBy?: "id" | "createdAt" | "username";
  sortOrder?: "asc" | "desc";
  role?: UserRole;
  status?: AccountStatus;
  username?: string;
}

export class AccountsApi {
  private readonly api: ApiInstance;

  constructor(api: ApiInstance) {
    this.api = api;
  }

  async list(params?: ListAccountsParams) {
    const response = await this.api.get<
      ApiPaginatedResponse<AccountAdminView>
    >("/accounts", { params });
    return response.data;
  }

  async getById(accountId: number) {
    const response = await this.api.get<ApiSuccessResponse<AccountAdminView>>(
      `/accounts/${accountId}`,
    );
    return response.data;
  }

  async ban(accountId: number) {
    const response = await this.api.patch<ApiSuccessResponse<AccountAdminView>>(
      `/accounts/${accountId}/ban`,
    );
    return response.data;
  }

  async unban(accountId: number) {
    const response = await this.api.patch<ApiSuccessResponse<AccountAdminView>>(
      `/accounts/${accountId}/unban`,
    );
    return response.data;
  }
}

export const accountsApi = new AccountsApi(apiInstance);
