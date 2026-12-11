import { io, type Socket } from "socket.io-client";
import { env } from "../config/env";
import { ACCESS_TOKEN_KEY } from "../api/authSession";

let socketInstance: Socket | null = null;

export function getSocket(): Socket | null {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem(ACCESS_TOKEN_KEY)
      : null;

  if (!token) {
    disconnectSocket();
    return null;
  }

  if (!socketInstance) {
    socketInstance = io(env.baseUrl || undefined, {
      auth: { token },
      autoConnect: true,
      transports: ["websocket", "polling"],
    });
  } else {
    socketInstance.auth = { token };
    if (!socketInstance.connected) {
      socketInstance.connect();
    }
  }

  return socketInstance;
}

export function reconnectSocketWithToken(): Socket | null {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem(ACCESS_TOKEN_KEY)
      : null;

  if (!token) {
    disconnectSocket();
    return null;
  }

  if (!socketInstance) {
    return getSocket();
  }

  socketInstance.auth = { token };
  socketInstance.disconnect().connect();
  return socketInstance;
}

export function disconnectSocket(): void {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
}
