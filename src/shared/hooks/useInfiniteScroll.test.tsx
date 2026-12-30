import { act, render, screen, waitFor } from "@testing-library/react";
import {
  createMemoryRouter,
  RouterProvider,
  useLoaderData,
  type LoaderFunctionArgs,
} from "react-router";
import { describe, expect, it, vi } from "vitest";
import type { PageInfo } from "../../api/types/response.types";
import { useInfiniteScroll } from "./useInfiniteScroll";

interface Item {
  id: number;
  title: string;
}

interface LoaderData {
  items: Item[];
  pageInfo: PageInfo<number>;
}

// Justification (Case B-implementation-detail rewrite):
// Previously the test mocked React Router's `useFetcher` and asserted on `mockLoad` call args.
// Observable behavior per the Pagination contract is: given a real route loader returning cursor pages,
// scrolling the sentinel element into view preserves page 1 items, fetches the next cursor page via useFetcher,
// updates URL cursor/limit params, deduplicates items, and stops when hasNextPage is false.
function InfiniteListHarness() {
  const data = useLoaderData<LoaderData>();
  const { items, hasNextPage, isLoadingMore, sentinelRef } = useInfiniteScroll<
    Item,
    LoaderData
  >({
    initialItems: data.items,
    initialPageInfo: data.pageInfo,
    extractPage: (d) => d,
    getKey: (item) => item.id,
    defaultLimit: 2,
  });

  return (
    <div>
      <ul>
        {items.map((item) => (
          <li key={item.id}>{item.title}</li>
        ))}
      </ul>
      {isLoadingMore && <p>loading</p>}
      <div ref={sentinelRef} data-testid="sentinel" />
      {!hasNextPage && <p>done</p>}
    </div>
  );
}

describe("useInfiniteScroll", () => {
  it("loads subsequent cursor pages when sentinel intersects and preserves earlier items", async () => {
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

    const requestedUrls: string[] = [];
    const router = createMemoryRouter(
      [
        {
          path: "/bookslist",
          loader: ({ request }: LoaderFunctionArgs): LoaderData => {
            requestedUrls.push(request.url);
            const url = new URL(request.url);
            const cursor = url.searchParams.get("cursor");

            if (!cursor) {
              return {
                items: [
                  { id: 1, title: "Book 1" },
                  { id: 2, title: "Book 2" },
                ],
                pageInfo: { limit: 2, hasNextPage: true, nextCursor: 2 },
              };
            }

            return {
              items: [
                { id: 2, title: "Book 2" }, // duplicate should be deduplicated
                { id: 3, title: "Book 3" },
              ],
              pageInfo: { limit: 2, hasNextPage: false, nextCursor: null },
            };
          },
          element: <InfiniteListHarness />,
        },
      ],
      { initialEntries: ["/bookslist?search=math"] },
    );

    render(<RouterProvider router={router} />);

    await waitFor(() => {
      expect(screen.getByText("Book 1")).toBeInTheDocument();
      expect(screen.getByText("Book 2")).toBeInTheDocument();
    });

    act(() => {
      observerCb?.(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      );
    });

    await waitFor(() => {
      expect(screen.getByText("Book 3")).toBeInTheDocument();
      expect(screen.getByText("done")).toBeInTheDocument();
    });

    // Both initial items and appended item are visible without duplicates
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(requestedUrls[1]).toContain("search=math");
    expect(requestedUrls[1]).toContain("cursor=2");
    expect(requestedUrls[1]).toContain("limit=2");
    expect(window.location.search).toContain("cursor=2");
  });

  it("preserves unrelated query parameters already present in window.location.search", async () => {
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

    window.history.replaceState(null, "", "/bookslist?minLat=33.4&maxLat=33.6");

    const router = createMemoryRouter(
      [
        {
          path: "/bookslist",
          loader: ({ request }: LoaderFunctionArgs): LoaderData => {
            const url = new URL(request.url);
            const cursor = url.searchParams.get("cursor");
            if (!cursor) {
              return {
                items: [{ id: 1, title: "Book 1" }],
                pageInfo: { limit: 1, hasNextPage: true, nextCursor: 1 },
              };
            }
            return {
              items: [{ id: 2, title: "Book 2" }],
              pageInfo: { limit: 1, hasNextPage: false, nextCursor: null },
            };
          },
          element: <InfiniteListHarness />,
        },
      ],
      { initialEntries: ["/bookslist?search=math"] },
    );

    render(<RouterProvider router={router} />);

    await waitFor(() => {
      expect(screen.getByText("Book 1")).toBeInTheDocument();
    });

    act(() => {
      observerCb?.(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      );
    });

    await waitFor(() => {
      expect(screen.getByText("Book 2")).toBeInTheDocument();
    });

    expect(window.location.search).toContain("minLat=33.4");
    expect(window.location.search).toContain("maxLat=33.6");
    expect(window.location.search).toContain("search=math");
    expect(window.location.search).toContain("cursor=1");
    window.history.replaceState(null, "", "/");
  });
});
