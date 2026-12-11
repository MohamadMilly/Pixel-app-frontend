import { redirect, type LoaderFunctionArgs } from "react-router";
import { ACCESS_TOKEN_KEY, clearTokens } from "../../../api/authSession";
import { authApi } from "../../../api/modules/auth/authApi";
import { to } from "../../../shared/utils/errors/to";

function getLoginPathForUrl(pathname: string): string {
  if (pathname.startsWith("/library")) return "/auth/login/library";
  if (pathname.startsWith("/admin")) return "/auth/login/admin";
  return "/auth/login/user";
}

export async function protectedLoader({ request }: LoaderFunctionArgs) {
  const token = localStorage.getItem(ACCESS_TOKEN_KEY);
  const url = new URL(request.url);
  const returnTo = `${url.pathname}${url.search}`;
  const loginPath = getLoginPathForUrl(url.pathname);

  if (!token) {
    return redirect(`${loginPath}?returnTo=${encodeURIComponent(returnTo)}`);
  }

  const [error, response] = await to(authApi.me());
  if (error || !response) {
    clearTokens();
    return redirect(`${loginPath}?returnTo=${encodeURIComponent(returnTo)}`);
  }

  return response.data;
}
