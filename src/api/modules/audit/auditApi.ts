import { type ApiInstance, apiInstance } from "../../../lib/axios";
import type { ApiPaginatedResponse } from "../../types/response.types";

export interface AuditLogView {
  readonly id: number;
  readonly action: string;
  readonly actorAccountId: number | null;
  readonly actorRole: string | null;
  readonly targetType: string | null;
  readonly targetId: string | null;
  readonly metadata: unknown;
  readonly ip: string | null;
  readonly createdAt: Date | string;
}

export interface ListAuditLogsParams {
  cursor?: number;
  limit?: number;
  sortOrder?: "asc" | "desc";
  action?: string;
  actorAccountId?: number;
  targetType?: string;
  targetId?: string;
  from?: string;
  to?: string;
}

export class AuditApi {
  private readonly api: ApiInstance;

  constructor(api: ApiInstance) {
    this.api = api;
  }

  async list(params?: ListAuditLogsParams) {
    const response = await this.api.get<ApiPaginatedResponse<AuditLogView>>(
      "/audit-logs",
      { params },
    );
    return response.data;
  }
}

export const auditApi = new AuditApi(apiInstance);
