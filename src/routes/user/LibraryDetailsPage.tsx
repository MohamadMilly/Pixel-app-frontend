import { useCallback } from "react";
import {
  useLoaderData,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from "react-router";
import { ArrowRight, ExternalLink, Library as LibraryIcon } from "lucide-react";
import {
  librariesApi,
  type LibraryPublicView,
} from "../../api/modules/libraries/librariesApi";
import {
  ratingsApi,
  type RatingItemView,
} from "../../api/modules/ratings/ratingsApi";
import type { PageInfo } from "../../api/types/response.types";
import { LibrariesMap } from "../../features/library/components/LibrariesMap";
import { RatingControl, RatingsList } from "../../features/rating";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { PageTitle } from "../../shared/components/layout/PageTitle";
import { Heading } from "../../shared/components/ui/Heading";
import { PriceDisplay } from "../../shared/components/ui/PriceDisplay";
import { Spinner } from "../../shared/components/ui/Spinner";
import { Text } from "../../shared/components/ui/Text";
import { TextLink } from "../../shared/components/ui/TextLink";
import { useInfiniteScroll } from "../../shared/hooks/useInfiniteScroll";
import type { UnifiedError } from "../../shared/types/error.types";
import { to } from "../../shared/utils/errors/to";

interface LibraryDetailsLoaderData {
  library: LibraryPublicView;
  ratings: RatingItemView[];
  pageInfo: PageInfo<number>;
}

export async function libraryDetailsLoader({
  params,
  request,
}: LoaderFunctionArgs): Promise<LibraryDetailsLoaderData> {
  const libraryId = Number(params.libraryId);
  const url = new URL(request.url);
  const cursor = url.searchParams.get("cursor");
  const limit = url.searchParams.get("limit");

  const [libErr, libRes] = await to(librariesApi.getById(libraryId));
  if (libErr || !libRes) throw libErr;

  const [ratErr, ratRes] = await to(
    ratingsApi.listLibraryRatings(libraryId, {
      cursor: cursor ? Number(cursor) : undefined,
      limit: limit ? Number(limit) : 20,
      sortOrder: "desc",
    }),
  );
  if (ratErr || !ratRes) throw ratErr;

  return {
    library: libRes.data,
    ratings: ratRes.data,
    pageInfo: ratRes.pageInfo,
  };
}

export async function libraryDetailsAction({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const libraryId = Number(formData.get("targetId"));
  const rating = Number(formData.get("rating"));

  const [error, res] = await to<
    Awaited<ReturnType<typeof ratingsApi.rateLibrary>>,
    UnifiedError
  >(ratingsApi.rateLibrary(libraryId, rating));

  if (error || !res) {
    return {
      error:
        error?.message ||
        "تعذر تقييم المكتبة. يجب استلام طلب من هذه المكتبة أولاً.",
    };
  }
  return { outcome: res.data };
}

export function LibraryDetailsPage() {
  const { library, ratings: initialRatings, pageInfo } =
    useLoaderData<LibraryDetailsLoaderData>();

  const extractPage = useCallback(
    (data: LibraryDetailsLoaderData) => ({
      items: data.ratings,
      pageInfo: data.pageInfo,
    }),
    [],
  );
  const getKey = useCallback((item: RatingItemView) => item.userId, []);

  const { items: ratings, hasNextPage, isLoadingMore, sentinelRef } =
    useInfiniteScroll<RatingItemView, LibraryDetailsLoaderData>({
      initialItems: initialRatings,
      initialPageInfo: pageInfo,
      extractPage,
      getKey,
    });

  return (
    <PageContainer>
      <div className="mb-6">
        <TextLink to="/user/libraries">
          <ArrowRight aria-hidden="true" size={18} />
          العودة إلى قائمة المكتبات
        </TextLink>
      </div>

      <header className="mb-8 space-y-2">
        <PageTitle Icon={LibraryIcon} title={library.title} />
        <Text>{library.location}</Text>
      </header>

      <div className="space-y-8">
        <dl className="grid gap-4 rounded-2xl border border-slate-200/90 bg-secondary p-4 shadow-xs sm:grid-cols-2 sm:p-5">
          <div>
            <dt className="text-sm text-muted">سعر طباعة الصفحة</dt>
            <dd className="mt-1 text-xl font-bold text-accent">
              <PriceDisplay amount={library.pagePrice} />
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted">الرسوم الإضافية الثابتة</dt>
            <dd className="mt-1 text-xl font-bold text-foreground">
              <PriceDisplay amount={library.extraFees} />
            </dd>
          </div>
        </dl>

        <section aria-label="موقع المكتبة على الخريطة" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Heading level={2} className="text-lg">
              الموقع على الخريطة
            </Heading>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${library.latitude},${library.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-secondary px-3.5 py-2 text-sm font-medium text-accent transition-colors hover:border-accent/40 hover:bg-neutral-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
            >
              <ExternalLink size={16} aria-hidden="true" />
              فتح الموقع في خرائط جوجل
            </a>
          </div>
          <LibrariesMap
            libraries={[library]}
            selectedId={library.id}
            handleSelect={() => undefined}
          />
        </section>

        <RatingControl
          intent="rateLibrary"
          targetId={library.id}
          label="قيّم هذه المكتبة (متاح بعد استلام طلب منها)"
        />

        <section className="space-y-4">
          <Heading level={2}>تقييمات المستخدمين</Heading>
          <RatingsList ratings={ratings} />
          <div ref={sentinelRef} className="py-4 text-center">
            {isLoadingMore && <Spinner label="جارٍ تحميل المزيد..." />}
            {!hasNextPage && ratings.length > 0 && (
              <Text className="text-xs text-muted">نهاية التقييمات.</Text>
            )}
          </div>
        </section>
      </div>
    </PageContainer>
  );
}
