import { act, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import {
  createMemoryRouter,
  RouterProvider,
  type ActionFunctionArgs,
} from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NotificationCard } from "./components/NotificationCard";
import { useNotificationsSocket } from "./hooks/useNotificationsSocket";

const listeners = new Map<string, (payload: unknown) => void>();
const mockSocket = {
  connected: true,
  auth: {},
  on: vi.fn((event: string, cb: (payload: unknown) => void) => {
    listeners.set(event, cb);
  }),
  off: vi.fn((event: string) => {
    listeners.delete(event);
  }),
  connect: vi.fn(),
  disconnect: vi.fn(),
};

vi.mock("../../lib/socket", () => ({
  getSocket: () => mockSocket,
  reconnectSocketWithToken: vi.fn(),
  disconnectSocket: vi.fn(),
}));

// Justification (Case B-implementation-detail rewrite):
// Previously `NotificationCard` mocked `react-router`'s `useFetcher` and asserted on `mockSubmit`.
// Observable behavior per the Notifications contract is: rendering NotificationCard inside a real data router
// submits `{ intent: "markRead", notificationId }` to the route action when entering the viewport (or clicked)
// only if unread, and updates the badge from "جديد" to "مقروء".
describe("Notification feature", () => {
  beforeEach(() => {
    listeners.clear();
  });

  it("useNotificationsSocket increments unreadCount only for unread realtime events", () => {
    const { result } = renderHook(() => useNotificationsSocket(true, 2));
    expect(result.current.unreadCount).toBe(2);

    const handler = listeners.get("notification");
    expect(handler).toBeDefined();

    act(() => {
      handler?.({
        id: 10,
        accountId: 1,
        content: "تم قبول طلبك",
        type: "ORDER_STATUS",
        orderId: 55,
        createdAt: new Date().toISOString(),
        readAt: null,
      });
    });
    expect(result.current.unreadCount).toBe(3);

    // Already-read notification event should not increment unreadCount
    act(() => {
      handler?.({
        id: 11,
        accountId: 1,
        content: "مقروء مسبقاً",
        type: "ORDER_STATUS",
        orderId: 56,
        createdAt: new Date().toISOString(),
        readAt: new Date().toISOString(),
      });
    });
    expect(result.current.unreadCount).toBe(3);
  });

  it("NotificationCard submits markRead on viewport intersection and updates badge", async () => {
    let observerCb: IntersectionObserverCallback | null = null;
    class TestIntersectionObserver {
      constructor(cb: IntersectionObserverCallback) {
        observerCb = cb;
      }
      observe = vi.fn();
      disconnect = vi.fn();
      unobserve = vi.fn();
      takeRecords = vi.fn(() => []);
      root = null;
      rootMargin = "";
      scrollMargin = "";
      thresholds = [];
    }
    vi.stubGlobal("IntersectionObserver", TestIntersectionObserver);

    const submittedPayloads: Array<{ intent: string | null; id: string | null }> = [];
    const router = createMemoryRouter(
      [
        {
          path: "/user/notifications",
          action: async ({ request }: ActionFunctionArgs) => {
            const fd = await request.formData();
            submittedPayloads.push({
              intent: fd.get("intent") as string | null,
              id: fd.get("notificationId") as string | null,
            });
            return { ok: true };
          },
          element: (
            <ul>
              <NotificationCard
                role="USER"
                notification={{
                  id: 42,
                  content: "الطلب جاهز للاستلام",
                  type: "ORDER_STATUS",
                  orderId: 12,
                  read: false,
                  createdAt: "2026-02-01T10:00:00Z",
                }}
              />
            </ul>
          ),
        },
      ],
      { initialEntries: ["/user/notifications"] },
    );

    render(<RouterProvider router={router} />);

    await waitFor(() => {
      expect(screen.getByText("الطلب جاهز للاستلام")).toBeInTheDocument();
    });
    expect(screen.getByText("جديد")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /عرض الطلب #12/ })).toHaveAttribute(
      "href",
      "/user/orders/12",
    );

    act(() => {
      observerCb?.(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      );
    });

    await waitFor(() => {
      expect(submittedPayloads).toEqual([{ intent: "markRead", id: "42" }]);
      expect(screen.getByText("مقروء")).toBeInTheDocument();
    });
  });

  it("NotificationCard supports manual mark-read button and skips action when already read", async () => {
    const submittedPayloads: Array<string | null> = [];
    const router = createMemoryRouter(
      [
        {
          path: "/library/notifications",
          action: async ({ request }: ActionFunctionArgs) => {
            const fd = await request.formData();
            submittedPayloads.push(fd.get("notificationId") as string | null);
            return { ok: true };
          },
          element: (
            <ul>
              <NotificationCard
                role="LIBRARY"
                notification={{
                  id: 7,
                  content: "طلب جديد",
                  type: "ORDER_STATUS",
                  orderId: 99,
                  read: false,
                  createdAt: "2026-02-01T10:00:00Z",
                }}
              />
              <NotificationCard
                role="LIBRARY"
                notification={{
                  id: 8,
                  content: "إشعار قديم",
                  type: null,
                  orderId: null,
                  read: true,
                  createdAt: "2026-01-01T10:00:00Z",
                }}
              />
            </ul>
          ),
        },
      ],
      { initialEntries: ["/library/notifications"] },
    );

    render(<RouterProvider router={router} />);

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /تحديد كمقروء/ }),
      ).toBeInTheDocument();
    });
    expect(screen.getByRole("link", { name: /عرض الطلب #99/ })).toHaveAttribute(
      "href",
      "/library/orders/99",
    );

    fireEvent.click(screen.getByRole("button", { name: /تحديد كمقروء/ }));
    await waitFor(() => {
      expect(submittedPayloads).toEqual(["7"]);
    });
  });
});
