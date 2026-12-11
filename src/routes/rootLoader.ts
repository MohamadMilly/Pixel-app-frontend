import { ACCESS_TOKEN_KEY } from "../api/authSession";
import { authApi } from "../api/modules/auth/authApi";
import { notificationsApi } from "../api/modules/notifications/notificationsApi";
import type { AccountView } from "../shared/types/account.types";
import { to } from "../shared/utils/errors/to";

export interface RootLoaderData {
  account: AccountView | null;
  unreadCount: number;
}

export async function rootLoader(): Promise<RootLoaderData> {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem(ACCESS_TOKEN_KEY)
      : null;
  if (!token) {
    return { account: null, unreadCount: 0 };
  }

  const [authError, meResponse] = await to(authApi.me());
  if (authError || !meResponse) {
    return { account: null, unreadCount: 0 };
  }

  const account = meResponse.data;
  if (account.role === "LIBRARY" && account.subscriptionActive === false) {
    return { account, unreadCount: 0 };
  }

  const [notifError, unreadResponse] = await to(notificationsApi.unreadCount());
  return {
    account,
    unreadCount: !notifError && unreadResponse ? unreadResponse.data.count : 0,
  };
}
