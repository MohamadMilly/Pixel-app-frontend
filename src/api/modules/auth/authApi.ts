import { type ApiInstance, apiInstance } from "../../../lib/axios";
import type { AccountView } from "../../../shared/types/account.types";
import type { ApiSuccessResponse } from "../../types/response.types";
import type { LogoutRequestDto } from "./dtos/logoutDtos";
import type {
  RefreshedResponseDto,
  RefreshRequestDto,
} from "./dtos/refreshDtos";
import type { AuthTokenView, LoginRequestDto } from "./dtos/shared.types";
import type { SignupLibraryRequestDto } from "./dtos/signupLibraryDtos";
import type { SignUpUserRequestDto } from "./dtos/signupUserDtos";

export class AuthApi {
  private readonly api: ApiInstance;

  constructor(api: ApiInstance) {
    this.api = api;
  }

  async signupUser(data: SignUpUserRequestDto) {
    const response = await this.api.post<ApiSuccessResponse<AuthTokenView>>(
      "/auth/signup/user",
      data,
    );
    return response.data;
  }

  async loginUser({ username, password }: LoginRequestDto) {
    const response = await this.api.post<ApiSuccessResponse<AuthTokenView>>(
      "/auth/login/user",
      { username, password },
    );
    return response.data;
  }

  async signupLibrary(data: SignupLibraryRequestDto) {
    const response = await this.api.post<ApiSuccessResponse<AuthTokenView>>(
      "/auth/signup/library",
      data,
    );
    return response.data;
  }

  async loginLibrary({ username, password }: LoginRequestDto) {
    const response = await this.api.post<ApiSuccessResponse<AuthTokenView>>(
      "/auth/login/library",
      { username, password },
    );
    return response.data;
  }

  async loginAdmin({ username, password }: LoginRequestDto) {
    const response = await this.api.post<ApiSuccessResponse<AuthTokenView>>(
      "/auth/login/admin",
      { username, password },
    );
    return response.data;
  }

  async refreshToken({ refreshToken }: RefreshRequestDto) {
    const response = await this.api.post<
      ApiSuccessResponse<RefreshedResponseDto>
    >("/auth/refresh", { refreshToken });
    return response.data;
  }

  async logout({ refreshToken, allSessions = false }: LogoutRequestDto) {
    await this.api.post("/auth/logout", { refreshToken, allSessions });
  }

  async me() {
    const response = await this.api.get<ApiSuccessResponse<AccountView>>(
      "/auth/me",
    );
    return response.data;
  }
}

export const authApi = new AuthApi(apiInstance);
