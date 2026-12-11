import { useEffect, useState } from "react";
import {
  ACCESS_TOKEN_KEY,
  AUTH_TOKENS_UPDATED_EVENT,
} from "../../../api/authSession";
import type { NotificationSocketRecord } from "../../../api/modules/notifications/notificationsApi";
import {
  disconnectSocket,
  getSocket,
  reconnectSocketWithToken,
} from "../../../lib/socket";

export function useNotificationsSocket(
  enabled: boolean,
  initialUnreadCount: number,
  onNotification?: (record: NotificationSocketRecord) => void,
) {
  const [deltaState, setDeltaState] = useState({
    base: initialUnreadCount,
    delta: 0,
  });

  const unreadCount =
    deltaState.base === initialUnreadCount
      ? initialUnreadCount + deltaState.delta
      : initialUnreadCount;

  useEffect(() => {
    if (!enabled) {
      disconnectSocket();
      return;
    }

    const socket = getSocket();
    if (!socket) return;

    const handleNotification = (payload: NotificationSocketRecord) => {
      if (!payload.readAt) {
        setDeltaState((prev) => ({
          base: initialUnreadCount,
          delta: (prev.base === initialUnreadCount ? prev.delta : 0) + 1,
        }));
      }
      onNotification?.(payload);
    };

    const handleTokensUpdated = () => {
      const token = localStorage.getItem(ACCESS_TOKEN_KEY);
      if (token) {
        reconnectSocketWithToken();
      } else {
        disconnectSocket();
      }
    };

    socket.on("notification", handleNotification);
    window.addEventListener(AUTH_TOKENS_UPDATED_EVENT, handleTokensUpdated);

    return () => {
      socket.off("notification", handleNotification);
      window.removeEventListener(
        AUTH_TOKENS_UPDATED_EVENT,
        handleTokensUpdated,
      );
    };
  }, [enabled, initialUnreadCount, onNotification]);

  return { unreadCount };
}
