import { useCallback, useMemo, useState, type FormEvent } from "react";
import {
  Form,
  redirect,
  useActionData,
  useFetcher,
  useLoaderData,
  useNavigate,
  useSearchParams,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from "react-router";
import { Info, Library as LibraryIcon, Search } from "lucide-react";
import { booksApi, type BookPublicView } from "../../api/modules/books/booksApi";
import {
  librariesApi,
  type BoundingBox,
  type LibraryPublicView,
} from "../../api/modules/libraries/librariesApi";
import { ordersApi } from "../../api/modules/orders/ordersApi";
import type { PageInfo } from "../../api/types/response.types";
import { LibrariesMap } from "../../features/library/components/LibrariesMap";
import { SelectLibraryList } from "../../features/library/components/SelectLibraryList";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { PageTitle } from "../../shared/components/layout/PageTitle";
import { Button } from "../../shared/components/ui/Button";
import { Heading } from "../../shared/components/ui/Heading";
import { Input } from "../../shared/components/ui/Input";
import { Spinner } from "../../shared/components/ui/Spinner";
import { Text } from "../../shared/components/ui/Text";
import { useDebouncedCallback } from "../../shared/hooks/useDebounce";
import { useInfiniteScroll } from "../../shared/hooks/useInfiniteScroll";
import type { UnifiedError } from "../../shared/types/error.types";
import type { LibraryMarker } from "../../shared/types/library.type";
import { to } from "../../shared/utils/errors/to";
import type { LibrariesMapLoaderData } from "./librariesMapResource";

const MAP_BOUNDS_DEBOUNCE_MS = 500;

interface PlaceOrderLoaderData {
  book: BookPublicView;
  libraries: LibraryPublicView[];
  pageInfo: PageInfo<number>;
}

export async function placeOrderLoader({
  params,
  request,
}: LoaderFunctionArgs): Promise<PlaceOrderLoaderData> {
  const bookId = Number(params.bookId);
  const url = new URL(request.url);
  const cursor = url.searchParams.get("cursor");
  const limit = url.searchParams.get("limit");
  const search = url.searchParams.get("search")?.trim() || undefined;
  const maxPagePriceParam = url.searchParams.get("maxPagePrice");

  const [bookErr, bookRes] = await to(booksApi.getById(bookId));
  if (bookErr || !bookRes) throw bookErr;

  const [libErr, libRes] = await to(
    librariesApi.list({
      bookId,
      cursor: cursor ? Number(cursor) : undefined,
      limit: limit ? Number(limit) : 20,
      search,
      maxPagePrice: maxPagePriceParam ? Number(maxPagePriceParam) : undefined,
    }),
  );
  if (libErr || !libRes) throw libErr;

  return {
    book: bookRes.data,
    libraries: libRes.data,
    pageInfo: libRes.pageInfo,
  };
}

export async function placeOrderAction({
  params,
  request,
}: ActionFunctionArgs) {
  const bookId = Number(params.bookId);
  const formData = await request.formData();
  const libraryId = Number(formData.get("libraryId"));

  if (!Number.isInteger(libraryId) || libraryId <= 0) {
    return { error: "يرجى اختيار مكتبة أولاً." };
  }

  const [error, response] = await to<
    Awaited<ReturnType<typeof ordersApi.create>>,
    UnifiedError
  >(ordersApi.create(libraryId, bookId));

  if (error || !response) {
    return { error: error?.message || "تعذر إرسال الطلب." };
  }

  return redirect(`/user/orders/${response.data.id}`);
}

export function PlaceOrderPage() {
  const { book, libraries: initialLibraries, pageInfo } =
    useLoaderData<PlaceOrderLoaderData>();
  const actionData = useActionData<{ error?: string } | undefined>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const mapFetcher = useFetcher<LibrariesMapLoaderData>();

  const [selectedLibrary, setSelectedLibrary] = useState<LibraryMarker | null>(
    null,
  );

  const extractPage = useCallback(
    (data: PlaceOrderLoaderData) => ({
      items: data.libraries,
      pageInfo: data.pageInfo,
    }),
    [],
  );

  const getKey = useCallback((lib: LibraryPublicView) => lib.id, []);

  const {
    items: libraries,
    hasNextPage,
    isLoadingMore,
    sentinelRef,
  } = useInfiniteScroll<LibraryPublicView, PlaceOrderLoaderData>({
    initialItems: initialLibraries,
    initialPageInfo: pageInfo,
    extractPage,
    getKey,
  });

  const handleSelect = useCallback((library: LibraryMarker) => {
    setSelectedLibrary(library);
  }, []);

  const loadMapRoute = mapFetcher.load;

  const loadMapForBounds = useCallback(
    (bounds: BoundingBox) => {
      const fetchParams = new URLSearchParams({
        bookId: String(book.id),
        minLat: String(bounds.minLat),
        maxLat: String(bounds.maxLat),
        minLng: String(bounds.minLng),
        maxLng: String(bounds.maxLng),
      });
      loadMapRoute(`/user/libraries/map?${fetchParams.toString()}`);
    },
    [book.id, loadMapRoute],
  );

  const { debounced: debouncedBoundsChange } = useDebouncedCallback(
    loadMapForBounds,
    MAP_BOUNDS_DEBOUNCE_MS,
  );

  const handleSearchSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const formData = new FormData(event.currentTarget);
      const search = String(formData.get("search") ?? "").trim();
      const maxPagePrice = String(formData.get("maxPagePrice") ?? "").trim();

      const next = new URLSearchParams(searchParams);
      if (search) next.set("search", search);
      else next.delete("search");

      if (maxPagePrice) next.set("maxPagePrice", maxPagePrice);
      else next.delete("maxPagePrice");
      
      next.delete("cursor");
      setSearchParams(next);
    },
    [searchParams, setSearchParams],
  );

  const mapMarkers = useMemo(
    () => mapFetcher.data?.mapData?.markers ?? [],
    [mapFetcher.data],
  );

  const mapTruncated = mapFetcher.data?.mapData?.truncated ?? false;
  const mapError = mapFetcher.data?.error;
  const isMapLoading = mapFetcher.state !== "idle";

  const hasSearchFilter = Boolean(
    searchParams.get("search") || searchParams.get("maxPagePrice"),
  );

  return (
    <PageContainer>
      <header className="mb-6 space-y-2">
        <PageTitle Icon={LibraryIcon} title="اختر المكتبة" />
        <Text>
          الكتاب المختار:{" "}
          <span className="font-medium text-foreground">{book.title}</span> (
          {book.pages} صفحة)
        </Text>
      </header>

      <div
        role="note"
        className="mb-6 flex items-start gap-2.5 rounded-2xl border border-slate-200/90 bg-secondary px-4 py-3 text-sm text-muted"
      >
        <Info
          size={18}
          aria-hidden="true"
          className="mt-0.5 shrink-0 text-accent"
        />
        <p>
          يمكنك العثور على المكتبات عبر استكشاف الخريطة أو البحث والتصفية في
          القائمة أدناه بشكل مستقل.
        </p>
      </div>

      {actionData?.error && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-danger bg-danger-surface p-3 text-sm text-danger"
        >
          {actionData.error}
        </div>
      )}

      <section aria-label="مواقع المكتبات" className="mb-8 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Heading level={2} className="text-lg">
            الخريطة التفاعلية للمكتبات
          </Heading>
          {isMapLoading && <Spinner label="جارٍ تحديث الخريطة..." />}
        </div>

        <LibrariesMap
          handleSelect={handleSelect}
          selectedId={selectedLibrary?.id ?? null}
          libraries={mapMarkers}
          autoLocate={true}
          showLocateButton={true}
          onBoundsChange={debouncedBoundsChange}
        />

        {mapError && (
          <div
            role="alert"
            className="rounded-xl border border-danger bg-danger-surface p-3 text-sm text-danger"
          >
            {mapError}
          </div>
        )}
        {mapTruncated && (
          <Text className="text-xs text-muted">
            يتم عرض جزء من المكتبات في هذا النطاق، قرّب الخريطة لعرض المزيد.
          </Text>
        )}
      </section>

      <section aria-label="المكتبات المتاحة" className="space-y-5">
        <div className="space-y-3">
          <Heading level={2} className="text-lg">
            قائمة المكتبات
          </Heading>

          <Form
            method="get"
            onSubmit={handleSearchSubmit}
            className="grid gap-3 rounded-2xl border border-slate-200/90 bg-secondary p-3.5 shadow-xs sm:grid-cols-[1fr_200px_auto] sm:p-4"
          >
            <Input
             
              name="search"
              defaultValue={searchParams.get("search") ?? ""}
              placeholder="ابحث باسم المكتبة أو الموقع..."
              aria-label="بحث عن مكتبة"
            />
            <Input
             
              name="maxPagePrice"
              type="number"
              min={0}
              defaultValue={searchParams.get("maxPagePrice") ?? ""}
              placeholder="أقصى سعر للصفحة"
              aria-label="أقصى سعر للصفحة"
            />
            <Button type="submit" className="gap-2">
              <Search size={16} aria-hidden="true" />
              بحث
            </Button>
          </Form>
        </div>

        <Form method="post" className="space-y-6">
          <input
            type="hidden"
            name="libraryId"
            value={selectedLibrary?.id ?? ""}
          />

          {libraries.length > 0 ? (
            <>
              <SelectLibraryList
                book={book}
                libraries={libraries}
                selectedLibraryId={selectedLibrary?.id ?? null}
                handleSelect={handleSelect}
              />

              <div ref={sentinelRef} className="py-4 text-center">
                {isLoadingMore && <Spinner label="جارٍ تحميل المزيد..." />}
                {!hasNextPage && (
                  <Text className="text-xs text-muted">
                    تم عرض جميع المكتبات.
                  </Text>
                )}
              </div>
            </>
          ) : (
            <Text className="rounded-2xl border border-dashed border-slate-300 bg-secondary px-4 py-12 text-center text-muted">
              {hasSearchFilter
                ? "لا توجد مكتبات مطابقة لخيارات البحث الحالية."
                : "لا توجد مكتبات نشطة متاحة حالياً."}
            </Text>
          )}

          {selectedLibrary && (
            <Text className="text-sm font-medium text-foreground">
              المكتبة المختارة:{" "}
              <span className="text-accent">{selectedLibrary.title}</span>
              {selectedLibrary.location && (
                <span className="text-muted"> — {selectedLibrary.location}</span>
              )}
            </Text>
          )}

          <div className="flex flex-col gap-3 border-t border-slate-200/80 pt-5 sm:flex-row">
            <Button
              disabled={selectedLibrary === null}
              type="submit"
              className="w-full sm:w-auto"
            >
              تأكيد الطلب
            </Button>
            <Button
              type="button"
              className="w-full border border-slate-200 bg-secondary text-foreground hover:bg-neutral-surface sm:w-auto"
              onClick={() => navigate(-1)}
            >
              إلغاء
            </Button>
          </div>
        </Form>
      </section>
    </PageContainer>
  );
}
