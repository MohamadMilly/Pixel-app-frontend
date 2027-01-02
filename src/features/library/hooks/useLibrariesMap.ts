import { useCallback, useMemo } from "react";
import { useFetcher } from "react-router";
import type { BoundingBox } from "../../../api/modules/libraries/librariesApi";
import { useDebouncedCallback } from "../../../shared/hooks/useDebounce";
import type { LibrariesMapLoaderData } from "../loaders/librariesMapLoader";

const DEFAULT_MAP_BOUNDS_DEBOUNCE_MS = 500;
const DEFAULT_MAP_ROUTE = "/user/libraries/map";

export interface UseLibrariesMapOptions {
  bookId?: number;
  debounceMs?: number;
  mapRoute?: string;
}

/**
 * Coordinates debounced map-bounds fetching via React Router's `useFetcher`
 * against the libraries map resource loader without triggering page navigation.
 */
export function useLibrariesMap({
  bookId,
  debounceMs = DEFAULT_MAP_BOUNDS_DEBOUNCE_MS,
  mapRoute = DEFAULT_MAP_ROUTE,
}: UseLibrariesMapOptions = {}) {
  const mapFetcher = useFetcher<LibrariesMapLoaderData>();
  const loadMapRoute = mapFetcher.load;

  const loadMapForBounds = useCallback(
    (bounds: BoundingBox) => {
      const fetchParams = new URLSearchParams({
        minLat: String(bounds.minLat),
        maxLat: String(bounds.maxLat),
        minLng: String(bounds.minLng),
        maxLng: String(bounds.maxLng),
      });
      if (bookId !== undefined) {
        fetchParams.set("bookId", String(bookId));
      }
      loadMapRoute(`${mapRoute}?${fetchParams.toString()}`);
    },
    [bookId, loadMapRoute, mapRoute],
  );

  const { debounced: onBoundsChange } = useDebouncedCallback(
    loadMapForBounds,
    debounceMs,
  );

  const markers = useMemo(
    () => mapFetcher.data?.mapData?.markers ?? [],
    [mapFetcher.data],
  );

  return {
    markers,
    isLoading: mapFetcher.state !== "idle",
    error: mapFetcher.data?.error,
    truncated: mapFetcher.data?.mapData?.truncated ?? false,
    onBoundsChange,
  };
}
