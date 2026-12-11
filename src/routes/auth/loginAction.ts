import { redirect, type ActionFunctionArgs } from "react-router";
import { saveTokens } from "../../api/authSession";
import type { AuthTokenView, LoginRequestDto } from "../../api/modules/auth/dtos/shared.types";
import type { ApiSuccessResponse } from "../../api/types/response.types";
import type { UnifiedError } from "../../shared/types/error.types";
import { to } from "../../shared/utils/errors/to";

export function createLoginAction(
  loginFn: (dto: LoginRequestDto) => Promise<ApiSuccessResponse<AuthTokenView>>,
  defaultRedirect: string,
) {
  return async function loginAction({ request }: ActionFunctionArgs) {
    const formData = await request.formData();
    const username = String(formData.get("username") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    const [error, response] = await to<
      ApiSuccessResponse<AuthTokenView>,
      UnifiedError
    >(loginFn({ username, password }));

    if (error || !response) {
      return {
        error: error?.message || "فشل تسجيل الدخول، تحقق من البيانات.",
      };
    }

    saveTokens(response.data.accessToken, response.data.refreshToken);
    const url = new URL(request.url);
    const returnTo = url.searchParams.get("returnTo");
    const target =
      returnTo && returnTo.startsWith("/") ? returnTo : defaultRedirect;
    return redirect(target);
  };
}
