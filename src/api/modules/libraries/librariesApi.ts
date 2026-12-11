import { type ApiInstance, apiInstance } from "../../../lib/axios";
import type {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from "../../types/response.types";

export interface LibraryBookPrice {
  readonly bookId: number;
  readonly pageCount: number;
  readonly pagePrice: number;
  readonly extraFees: number;
  readonly total: number;
}

export interface LibraryPublicView {
  readonly id: number;
  readonly title: string;
  readonly location: string;
  readonly latitude: number;
  readonly longitude: number;
  readonly pagePrice: number;
  readonly extraFees: number;
  readonly price?: LibraryBookPrice;
}

export interface LibraryMapMarker {
  readonly id: number;
  readonly title: string;
  readonly latitude: number;
  readonly longitude: number;
  readonly price?: LibraryBookPrice;
}

export interface BoundingBox {
  readonly minLat: number;
  readonly maxLat: number;
  readonly minLng: number;
  readonly maxLng: number;
}

export interface LibraryMapResponse {
  readonly markers: LibraryMapMarker[];
  readonly count: number;
  readonly truncated: boolean;
  readonly boundingBoxClamped: boolean;
  readonly effectiveBoundingBox: BoundingBox;
}

export interface ListLibrariesParams {
  cursor?: number;
  limit?: number;
  sortBy?: "id" | "title" | "pagePrice" | "extraFees";
  sortOrder?: "asc" | "desc";
  title?: string;
  maxPagePrice?: number;
  search?: string;
  bookId?: number;
  includeHidden?: boolean;
}

export interface MapLibrariesParams extends BoundingBox {
  bookId?: number;
}

export interface UpdateLibraryDto {
  title?: string;
  location?: string;
  latitude?: number;
  longitude?: number;
  pagePrice?: number;
  extraFees?: number;
}

export class LibrariesApi {
  private readonly api: ApiInstance;

  constructor(api: ApiInstance) {
    this.api = api;
  }

  async list(params?: ListLibrariesParams) {
    const response = await this.api.get<
      ApiPaginatedResponse<LibraryPublicView>
    >("/libraries/list", { params });
    return response.data;
  }

  async getMap(params: MapLibrariesParams) {
    const response = await this.api.get<
      ApiSuccessResponse<LibraryMapResponse>
    >("/libraries/map", { params });
    return response.data;
  }

  async getById(libraryId: number, bookId?: number) {
    const response = await this.api.get<ApiSuccessResponse<LibraryPublicView>>(
      `/libraries/${libraryId}`,
      { params: bookId !== undefined ? { bookId } : undefined },
    );
    return response.data;
  }

  async getOwn() {
    const response = await this.api.get<ApiSuccessResponse<LibraryPublicView>>(
      "/libraries/me",
    );
    return response.data;
  }

  async updateOwn(data: UpdateLibraryDto) {
    const response = await this.api.patch<
      ApiSuccessResponse<LibraryPublicView>
    >("/libraries/me", data);
    return response.data;
  }
}

export const librariesApi = new LibrariesApi(apiInstance);
