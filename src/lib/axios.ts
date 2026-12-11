import axios, { type InternalAxiosRequestConfig } from "axios";
import { env } from "../config/env";
import {
  ACCESS_TOKEN_KEY,
  expireSession,
  refreshAccessToken,
} from "../api/authSession";
import { formatAxiosError } from "../shared/utils/errors/formatAxiosError";

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const PUBLIC_AUTH_PATHS = ["/auth/login", "/auth/signup", "/auth/refresh"];

export const apiInstance = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

apiInstance.interceptors.request.use((config) => {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem(ACCESS_TOKEN_KEY)
      : null;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config as RetryableRequestConfig | undefined;
    const isPublicAuthRequest = PUBLIC_AUTH_PATHS.some((path) =>
      original?.url?.includes(path),
    );

    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !isPublicAuthRequest
    ) {
      original._retry = true;
      try {
        const newToken = await refreshAccessToken();
        original.headers.Authorization = `Bearer ${newToken}`;
        return apiInstance(original);
      } catch {
        expireSession();
        return Promise.reject(formatAxiosError(error));
      }
    }

    return Promise.reject(formatAxiosError(error));
  },
);

export type ApiInstance = typeof apiInstance;
