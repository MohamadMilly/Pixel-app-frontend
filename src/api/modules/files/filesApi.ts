import axios from "axios";
import { type ApiInstance, apiInstance } from "../../../lib/axios";
import type { ApiSuccessResponse } from "../../types/response.types";

export type FileStatus = "PENDING" | "CHECKED";
export type FilePurpose = "FILE" | "IMAGE";

export interface CreateUploadTargetInput {
  readonly purpose: FilePurpose;
  readonly mimeType: string;
}

export interface UploadTargetView {
  readonly fileId: number;
  readonly purpose: FilePurpose;
  readonly path: string;
  readonly uploadUrl: string;
  readonly token: string | null;
  readonly expiresIn: number;
}

export interface FileView {
  readonly id: number;
  readonly purpose: FilePurpose;
  readonly status: FileStatus;
  readonly mimeType: string | null;
  readonly size: number | null;
  readonly createdAt: Date | string;
}

export class FilesApi {
  private readonly api: ApiInstance;

  constructor(api: ApiInstance) {
    this.api = api;
  }

  async createUploadUrl(input: CreateUploadTargetInput) {
    const response = await this.api.post<ApiSuccessResponse<UploadTargetView>>(
      "/files/upload-url",
      input,
    );
    return response.data;
  }

  async uploadFileToSignedUrl(uploadUrl: string, file: File) {
    await axios.put(uploadUrl, file, {
      headers: {
        "Content-Type": file.type,
      },
    });
  }

  async verify(fileId: number) {
    const response = await this.api.post<ApiSuccessResponse<FileView>>(
      `/files/${fileId}/verify`,
    );
    return response.data;
  }
}

export const filesApi = new FilesApi(apiInstance);
