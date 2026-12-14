import { isRouteErrorResponse } from "react-router";
import type { UnifiedError } from "../../types/error.types";

export function getRouteErrorMessage(error: unknown) {
  let title = "حدث خطأ غير معروف";
  let content: string | null = null;
  
  if (isRouteErrorResponse(error)) {
    title = `${error.status} ${error.statusText}`;
    content =
      typeof error.data === "string" ? error.data : JSON.stringify(error.data);
  } else if (error instanceof Error) {
    title = "حدث خطأ غير متوقع";
    content = error.message;
  } else if (
    typeof error === "object" &&
    error !== null &&
    "message" in error
  ) {
    const unified = error as UnifiedError;
    title = unified.code ? `خطأ (${unified.code})` : "حدث خطأ";
    content = unified.message;
  }

  return { title, content };
}
