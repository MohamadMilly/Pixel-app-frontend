import type { LoaderFunctionArgs } from "react-router";
import {
  librariesApi,
  type BoundingBox,
  type LibraryMapResponse,
} from "../../../api/modules/libraries/librariesApi";
import type { UnifiedError } from "../../../shared/types/error.types";
import { to } from "../../../shared/utils/errors/to";

export interface LibrariesMapLoaderData {
  mapData?: LibraryMapResponse;
  error?: string;
}

function parseBoundsFromSearchParams(
  searchParams: URLSearchParams,
): BoundingBox | undefined {
  const rawMinLat = searchParams.get("minLat");
  const rawMaxLat = searchParams.get("maxLat");
  const rawMinLng = searchParams.get("minLng");
  const rawMaxLng = searchParams.get("maxLng");

  if (
    rawMinLat === null ||
    rawMaxLat === null ||
    rawMinLng === null ||
    rawMaxLng === null ||
    rawMinLat === "" ||
    rawMaxLat === "" ||
    rawMinLng === "" ||
    rawMaxLng === ""
  ) {
    return undefined;
  }

  const minLat = Number(rawMinLat);
  const maxLat = Number(rawMaxLat);
  const minLng = Number(rawMinLng);
  const maxLng = Number(rawMaxLng);

  if (
    !Number.isFinite(minLat) ||
    !Number.isFinite(maxLat) ||
    !Number.isFinite(minLng) ||
    !Number.isFinite(maxLng) ||
    minLat < -90 ||
    maxLat > 90 ||
    minLat > maxLat ||
    minLng < -180 ||
    maxLng > 180 ||
    minLng > maxLng
  ) {
    return undefined;
  }

  return { minLat, maxLat, minLng, maxLng };
}

export async function librariesMapLoader({
  request,
}: LoaderFunctionArgs): Promise<LibrariesMapLoaderData> {
  const url = new URL(request.url);
  const bounds = parseBoundsFromSearchParams(url.searchParams);
  if (!bounds) {
    return { error: "نطاق الخريطة غير صالح." };
  }

  const rawBookId = url.searchParams.get("bookId");
  const bookId = rawBookId ? Number(rawBookId) : undefined;

  const [error, response] = await to<
    Awaited<ReturnType<typeof librariesApi.getMap>>,
    UnifiedError
  >(
    librariesApi.getMap({
      ...bounds,
      ...(bookId !== undefined && Number.isInteger(bookId) && bookId > 0
        ? { bookId }
        : {}),
    }),
  );

  if (error || !response) {
    return { error: error?.message || "تعذر تحميل المكتبات على الخريطة." };
  }

  return { mapData: response.data };
}
