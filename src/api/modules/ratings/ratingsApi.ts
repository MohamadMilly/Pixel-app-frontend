import { type ApiInstance, apiInstance } from "../../../lib/axios";
import type {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from "../../types/response.types";

export interface RatingItemView {
  readonly userId: number;
  readonly username: string | null;
  readonly rating: number;
  readonly ratedAt: Date | string;
}

export interface RatingOutcomeView {
  readonly rating: number;
  readonly avgRating: number;
  readonly ratingCount: number;
}

export interface ListRatingsParams {
  cursor?: number;
  limit?: number;
  sortOrder?: "asc" | "desc";
}

export class RatingsApi {
  private readonly api: ApiInstance;

  constructor(api: ApiInstance) {
    this.api = api;
  }

  async listBookRatings(bookId: number, params?: ListRatingsParams) {
    const response = await this.api.get<ApiPaginatedResponse<RatingItemView>>(
      `/books/${bookId}/ratings`,
      { params },
    );
    return response.data;
  }

  async rateBook(bookId: number, rating: number) {
    const response = await this.api.post<ApiSuccessResponse<RatingOutcomeView>>(
      `/books/${bookId}/ratings`,
      { rating },
    );
    return response.data;
  }

  async listLibraryRatings(libraryId: number, params?: ListRatingsParams) {
    const response = await this.api.get<ApiPaginatedResponse<RatingItemView>>(
      `/libraries/${libraryId}/ratings`,
      { params },
    );
    return response.data;
  }

  async rateLibrary(libraryId: number, rating: number) {
    const response = await this.api.post<ApiSuccessResponse<RatingOutcomeView>>(
      `/libraries/${libraryId}/ratings`,
      { rating },
    );
    return response.data;
  }
}

export const ratingsApi = new RatingsApi(apiInstance);
