import { useCallback } from "react";
import {
  Form,
  useLoaderData,
  useNavigate,
  useSearchParams,
  type LoaderFunctionArgs,
} from "react-router";
import { Info, Library as LibraryIcon, Search } from "lucide-react";
import {
  librariesApi,
  type LibraryPublicView,
} from "../../api/modules/libraries/librariesApi";
import type { PageInfo } from "../../api/types/response.types";
import {
  LibrariesMapSection,
  LibraryListItem,
  useLibrariesMap,
} from "../../features/library";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { PageTitle } from "../../shared/components/layout/PageTitle";
import { Button } from "../../shared/components/ui/Button";
import { Input } from "../../shared/components/ui/Input";
import { PriceDisplay } from "../../shared/components/ui/PriceDisplay";
import { Spinner } from "../../shared/components/ui/Spinner";
import { Text } from "../../shared/components/ui/Text";
import { TextLink } from "../../shared/components/ui/TextLink";
import { useInfiniteScroll } from "../../shared/hooks/useInfiniteScroll";
import type { LibraryMarker } from "../../shared/types/library.type";
import { to } from "../../shared/utils/errors/to";

interface LibrariesLoaderData {
  libraries: LibraryPublicView[];
  pageInfo: PageInfo<number>;
}

export async function librariesListLoader({
  request,
}: LoaderFunctionArgs): Promise<LibrariesLoaderData> {
  const url = new URL(request.url);
  const cursor = url.searchParams.get("cursor");
  const limit = url.searchParams.get("limit");
  const search = url.searchParams.get("search")?.trim() || undefined;
  const maxPagePriceParam = url.searchParams.get("maxPagePrice");

  const [listErr, listRes] = await to(
    librariesApi.list({
      cursor: cursor ? Number(cursor) : undefined,
      limit: limit ? Number(limit) : 20,
      search,
      maxPagePrice: maxPagePriceParam ? Number(maxPagePriceParam) : undefined,
    }),
  );

  if (listErr || !listRes) throw listErr;

  return {
    libraries: listRes.data,
    pageInfo: listRes.pageInfo,
  };
}

export function LibrariesListPage() {
  const { libraries: initialLibraries, pageInfo } =
    useLoaderData<LibrariesLoaderData>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const {
    markers: mapMarkers,
    isLoading: isMapLoading,
    error: mapError,
    truncated: mapTruncated,
    onBoundsChange,
  } = useLibrariesMap();

  const extractPage = useCallback(
    (data: LibrariesLoaderData) => ({
      items: data.libraries,
      pageInfo: data.pageInfo,
    }),
    [],
  );
  const getKey = useCallback((lib: LibraryPublicView) => lib.id, []);

  const { items: libraries, hasNextPage, isLoadingMore, sentinelRef } =
    useInfiniteScroll<LibraryPublicView, LibrariesLoaderData>({
      initialItems: initialLibraries,
      initialPageInfo: pageInfo,
      extractPage,
      getKey,
    });

  const handleSelectOnMap = useCallback(
    (library: LibraryMarker) => {
      navigate(`/user/libraries/${library.id}`);
    },
    [navigate],
  );

  return (
    <PageContainer>
      <header className="mb-6 space-y-4">
        <div>
          <PageTitle Icon={LibraryIcon} title="المكتبات المعتمدة" />
          <Text>
            تصفح المكتبات المتاحة، قارن أسعار الطباعة، واطلع على التقييمات.
          </Text>
        </div>

        <Form
          method="get"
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
            defaultValue={searchParams.get("maxPagePrice") ?? ""}
            placeholder="أقصى سعر للصفحة"
            aria-label="أقصى سعر للصفحة"
          />
          <Button type="submit" className="gap-2">
            <Search size={16} aria-hidden="true" />
            بحث
          </Button>
        </Form>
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

      <LibrariesMapSection
        ariaLabel="خريطة المكتبات"
        markers={mapMarkers}
        isLoading={isMapLoading}
        error={mapError}
        truncated={mapTruncated}
        selectedId={null}
        handleSelect={handleSelectOnMap}
        selectLabel="عرض التفاصيل"
        onBoundsChange={onBoundsChange}
      />

      {libraries.length > 0 ? (
        <>
          <ul className="space-y-3">
            {libraries.map((library) => (
              <LibraryListItem key={library.id} library={library}>
                <div className="text-sm text-muted">
                  سعر الصفحة:{" "}
                  <PriceDisplay
                    amount={library.pagePrice}
                    className="font-semibold text-foreground"
                  />{" "}
                  · رسوم إضافية:{" "}
                  <PriceDisplay
                    amount={library.extraFees}
                    className="font-semibold text-foreground"
                  />
                </div>
                <TextLink to={`/user/libraries/${library.id}`}>
                  تفاصيل وتقييمات
                </TextLink>
              </LibraryListItem>
            ))}
          </ul>

          <div ref={sentinelRef} className="py-6 text-center">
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
          لا توجد مكتبات مطابقة حالياً.
        </Text>
      )}
    </PageContainer>
  );
}
