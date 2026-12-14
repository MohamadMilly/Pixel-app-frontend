import axios from "axios";
import type { UnifiedError } from "../../types/error.types";

export function formatAxiosError(error: unknown): UnifiedError {
  const fallback = "حدث خطأ غير متوقع.";

  if (!error) { 
    return { message: fallback };
  }

  if (axios.isAxiosError(error)) {
    const errorData = error.response?.data;
    if (errorData && typeof errorData === "object") {
      const apiError = (errorData as { error?: { message?: string; code?: string; details?: UnifiedError["details"] } }).error;
      return {
        message: apiError?.message || fallback,
        code: apiError?.code,
        details: apiError?.details,
        raw: errorData,
      };
    }
    if (error.response?.data) {
      return { message: String(error.response.data), raw: error.response.data };
    }

    if (error.request) {
      return {
        message: "خطأ في الاتصال بالشبكة. يرجى التحقق من اتصال الإنترنت.",
        code: "NETWORK_ERROR",
        raw: error,
      };
    }
  }

  if (typeof error === "object" && error !== null && "message" in error) {
    const errObj = error as UnifiedError;
    return {
      message: String(errObj.message || fallback),
      code: errObj.code,
      details: errObj.details,
      raw: errObj.raw ?? error,
    };
  }

  if (error instanceof Error) {
    return { message: error.message, raw: error };
  }

  return { message: fallback, raw: error };
}
