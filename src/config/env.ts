const baseUrl = import.meta.env.VITE_API_URL ?? "";

export const env = {
  baseUrl,
  apiBaseUrl: `${baseUrl}/api/v1`,
} as const;
