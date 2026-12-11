import { type ApiInstance, apiInstance } from "../../../lib/axios";
import type {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from "../../types/response.types";

export interface BookCategoryView {
  readonly id: number;
  readonly name: string;
}

export interface BookPriceView {
  readonly libraryId: number;
  readonly pageCount: number;
  readonly pagePrice: number;
  readonly extraFees: number;
  readonly total: number;
}

export interface BookPublicView {
  readonly id: number;
  readonly title: string;
  readonly pages: number;
  readonly thumbnailUrl: string | null;
  readonly avgRating: number;
  readonly ratingCount: number;
  readonly categories: BookCategoryView[];
  readonly hasFile: boolean;
  readonly price?: BookPriceView;
}

export interface BookPrivilegedView extends BookPublicView {
  readonly file: {
    readonly id: number;
    readonly status: string;
    readonly mimeType: string | null;
    readonly size: number | null;
    readonly signedUrl: string | null;
  } | null;
}

export interface ListBooksParams {
  cursor?: number;
  limit?: number;
  orderBy?: string;
  category?: number;
  search?: string;
}

export interface CreateBookDto {
  title: string;
  pages: number;
  thumbnailUrl?: string | null;
  thumbnailFileId?: number | null;
  fileId: number;
  categoryIds?: number[];
}

export interface UpdateBookDto {
  title?: string;
  pages?: number;
  thumbnailUrl?: string | null;
  thumbnailFileId?: number | null;
  categoryIds?: number[];
  fileId?: number;
}

export class BooksApi {
  private readonly api: ApiInstance;

  constructor(api: ApiInstance) {
    this.api = api;
  }

  async list(params?: ListBooksParams) {
    const response = await this.api.get<ApiPaginatedResponse<BookPublicView>>(
      "/books",
      { params },
    );
    return response.data;
  }

  async getById(bookId: number, libraryId?: number) {
    const response = await this.api.get<
      ApiSuccessResponse<BookPublicView | BookPrivilegedView>
    >(`/books/${bookId}`, {
      params: libraryId !== undefined ? { libraryId } : undefined,
    });
    return response.data;
  }

  async create(data: CreateBookDto) {
    const response = await this.api.post<
      ApiSuccessResponse<BookPrivilegedView>
    >("/books", data);
    return response.data;
  }

  async update(bookId: number, data: UpdateBookDto) {
    const response = await this.api.put<ApiSuccessResponse<BookPrivilegedView>>(
      `/books/${bookId}`,
      data,
    );
    return response.data;
  }

  async delete(bookId: number) {
    await this.api.delete(`/books/${bookId}`);
  }
}

export const booksApi = new BooksApi(apiInstance);
