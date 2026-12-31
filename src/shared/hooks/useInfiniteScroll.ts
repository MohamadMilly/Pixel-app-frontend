import { useCallback, useEffect, useRef, useState } from "react";
import { useFetcher, useLocation, useSearchParams } from "react-router";
import type { PageInfo } from "../../api/types/response.types";

export interface InfinitePageData<T> {
  items: T[];
  pageInfo: PageInfo<number>;
}

interface UseInfiniteScrollOptions<T, TLoaderData> {
  initialItems: T[];
  initialPageInfo: PageInfo<number>;
  extractPage: (data: TLoaderData) => InfinitePageData<T> | null;
  getKey: (item: T) => string | number;
  defaultLimit?: number;
}

export function useInfiniteScroll<T, TLoaderData = InfinitePageData<T>>({
  initialItems,
  initialPageInfo,
  extractPage,
  getKey,
  defaultLimit = 20,
}: UseInfiniteScrollOptions<T, TLoaderData>) {
  const fetcher = useFetcher<TLoaderData>();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const filterKey = (() => {
    const clone = new URLSearchParams(searchParams);
    clone.delete("cursor");
    clone.delete("limit");
    return `${location.pathname}?${clone.toString()}`;
  })();
  
  const [state, setState] = useState<{
    filterKey: string;
    lastFetcherData: TLoaderData | undefined;
    appended: T[];
    pageInfo: PageInfo<number> | null;
  }>({
    filterKey,
    lastFetcherData: undefined,
    appended: [],
    pageInfo: null,
  });

  if (state.filterKey !== filterKey) {
    setState({
      filterKey,
      lastFetcherData: fetcher.data as TLoaderData | undefined,
      appended: [],
      pageInfo: null,
    });
  } else if (
    fetcher.state === "idle" &&
    fetcher.data &&
    fetcher.data !== state.lastFetcherData
  ) {
    const next = extractPage(fetcher.data as TLoaderData);
    const existingKeys = new Set(
      [...initialItems, ...state.appended].map(getKey),
    );
    const fresh = next
      ? next.items.filter((item) => !existingKeys.has(getKey(item)))
      : [];
    setState({
      filterKey,
      lastFetcherData: fetcher.data as TLoaderData,
      appended: [...state.appended, ...fresh],
      pageInfo: next ? next.pageInfo : state.pageInfo,
    });
  }

  const items =
    state.filterKey === filterKey
      ? [...initialItems, ...state.appended]
      : initialItems;

  const pageInfo =
    state.filterKey === filterKey && state.pageInfo
      ? state.pageInfo
      : initialPageInfo;

  const lastRequestedCursorRef = useRef<{ filterKey: string; cursor: number } | null>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const loadMore = useCallback(() => {
    if (
      !pageInfo.hasNextPage ||
      pageInfo.nextCursor === null ||
      fetcher.state !== "idle"
    ) {
      return;
    }

    if (
      lastRequestedCursorRef.current?.filterKey === filterKey &&
      lastRequestedCursorRef.current.cursor === pageInfo.nextCursor
    ) {
      return;
    }

    lastRequestedCursorRef.current = {
      filterKey,
      cursor: pageInfo.nextCursor,
    };

    const limitValue =
      Number(searchParams.get("limit")) || pageInfo.limit || defaultLimit;
    const nextParams = new URLSearchParams(
      typeof window !== "undefined" ? window.location.search : undefined,
    );
    for (const key of new Set(searchParams.keys())) {
      nextParams.delete(key);
    }
    for (const [key, value] of searchParams.entries()) {
      nextParams.append(key, value);
    }
    nextParams.set("cursor", String(pageInfo.nextCursor));
    nextParams.set("limit", String(limitValue));

    const nextUrl = `${location.pathname}?${nextParams.toString()}`;
    if (typeof window !== "undefined") {
      window.history.replaceState(window.history.state, "", nextUrl);
    }
    fetcher.load(nextUrl);
  }, [
    pageInfo,
    fetcher,
    filterKey,
    searchParams,
    defaultLimit,
    location.pathname,
  ]);

  const handleIntersect = useCallback<IntersectionObserverCallback>(
    (entries) => {
      const [entry] = entries;
      if (entry?.isIntersecting) {
        loadMore();
      }
    },
    [loadMore],
  );

  const sentinelRef = useCallback(
    (node: HTMLElement | null) => {
      if (observerRef.current) {
        observerRef.current.disconnect();
        observerRef.current = null;
      }
      
      if (!node || typeof IntersectionObserver === "undefined") return;

      const observer = new IntersectionObserver(handleIntersect, {
        rootMargin: "200px",
      });
      observer.observe(node);
      observerRef.current = observer;
    },
    [handleIntersect],
  );

  useEffect(() => {
    return () => {
      observerRef.current?.disconnect();
    };
  }, []);

  return {
    items,
    pageInfo,
    hasNextPage: pageInfo.hasNextPage,
    isLoadingMore: fetcher.state !== "idle",
    loadMore,
    sentinelRef,
    handleIntersect,
  };
}
