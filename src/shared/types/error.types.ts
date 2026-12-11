export type ErrorDetail = {
  path: string;
  message: string;
};

export type UnifiedError = {
  message: string;
  code?: string;
  details?: readonly ErrorDetail[];
  raw?: unknown;
};
