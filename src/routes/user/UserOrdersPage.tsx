import { useCallback } from "react";
import {
  useActionData,
  useLoaderData,
  useSearchParams,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from "react-router";
import { ShoppingCartMinus } from "lucide-react";
import { ordersApi } from "../../api/modules/orders/ordersApi";
import type { PageInfo } from "../../api/types/response.types";
import { OrdersList } from "../../features/order/components/OrdersList";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { PageTitle } from "../../shared/components/layout/PageTitle";
import { Button } from "../../shared/components/ui/Button";
import { Heading } from "../../shared/components/ui/Heading";
import { Spinner } from "../../shared/components/ui/Spinner";
import { Text } from "../../shared/components/ui/Text";
import { TextLink } from "../../shared/components/ui/TextLink";
import { useInfiniteScroll } from "../../shared/hooks/useInfiniteScroll";
import type { UnifiedError } from "../../shared/types/error.types";
import type { OrderStatus, OrderView } from "../../shared/types/order.type";
import { to } from "../../shared/utils/errors/to";

interface UserOrdersLoaderData {
  orders: OrderView[];
  pageInfo: PageInfo<number>;
}

export async function userOrdersLoader({
  request,
}: LoaderFunctionArgs): Promise<UserOrdersLoaderData> {
  const url = new URL(request.url);
  const cursor = url.searchParams.get("cursor");
  const limit = url.searchParams.get("limit");
  const status = url.searchParams.get("status") as OrderStatus | null;

  const [error, response] = await to(
    ordersApi.list({
      cursor: cursor ? Number(cursor) : undefined,
      limit: limit ? Number(limit) : 20,
      sortBy: "sentAt",
      sortOrder: "desc",
      status: status || undefined,
    }),
  );

  if (error || !response) throw error;

  return {
    orders: response.data,
    pageInfo: response.pageInfo,
  };
}

export async function userOrdersAction({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "");
  const orderId = Number(formData.get("orderId"));

  if (!Number.isInteger(orderId) || orderId <= 0) {
    return { error: "معرف الطلب غير صالح." };
  }

  if (intent === "cancel") {
    const [error] = await to<unknown, UnifiedError>(ordersApi.cancel(orderId));
    if (error) return { error: error.message || "تعذر إلغاء الطلب." };
    return { success: true };
  }

  if (intent === "receive") {
    const [error] = await to<unknown, UnifiedError>(ordersApi.receive(orderId));
    if (error) return { error: error.message || "تعذر تأكيد الاستلام." };
    return { success: true };
  }

  return null;
}

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: "", label: "كل الحالات" },
  { value: "PENDING", label: "قيد الانتظار" },
  { value: "ACCEPTED", label: "مقبول" },
  { value: "FULFILLED", label: "جاهز للاستلام" },
  { value: "RECEIVED", label: "تم الاستلام" },
  { value: "CANCELLED", label: "ملغي" },
  { value: "REJECTED", label: "مرفوض" },
];

export function UserOrdersPage() {
  const { orders: initialOrders, pageInfo } =
    useLoaderData<UserOrdersLoaderData>();
  const actionData = useActionData<{ error?: string } | undefined>();
  const [searchParams, setSearchParams] = useSearchParams();

  const extractPage = useCallback(
    (data: UserOrdersLoaderData) => ({
      items: data.orders,
      pageInfo: data.pageInfo,
    }),
    [],
  );
  const getKey = useCallback((order: OrderView) => order.id, []);

  const { items: orders, hasNextPage, isLoadingMore, sentinelRef } =
    useInfiniteScroll<OrderView, UserOrdersLoaderData>({
      initialItems: initialOrders,
      initialPageInfo: pageInfo,
      extractPage,
      getKey,
    });

  return (
    <PageContainer>
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <PageTitle Icon={ShoppingCartMinus} title="طلباتي" />
          <Text>تابع حالة طلبات الكتب وتفاصيلها من هنا.</Text>
        </div>

        <select
          aria-label="تصفية حسب الحالة"
          value={searchParams.get("status") ?? ""}
          onChange={(e) => {
            const next = new URLSearchParams(searchParams);
            if (e.target.value) {
              next.set("status", e.target.value);
            } else {
              next.delete("status");
            }
            next.delete("cursor");
            setSearchParams(next);
          }}
          className="rounded-lg border border-secondary bg-background px-3 py-2 text-sm text-foreground focus-visible:border-accent focus-visible:outline-none"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </header>

      {actionData?.error && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-danger bg-danger-surface p-3 text-sm text-danger"
        >
          {actionData.error}
        </div>
      )}

      {orders.length > 0 ? (
        <>
          <OrdersList orders={orders} detailBasePath="/user/orders" />
          <div ref={sentinelRef} className="py-6 text-center">
            {isLoadingMore && <Spinner label="جارٍ تحميل المزيد..." />}
            {!hasNextPage && (
              <Text className="text-xs text-muted">تم عرض جميع الطلبات.</Text>
            )}
          </div>
        </>
      ) : (
        <section className="rounded-2xl border border-dashed border-secondary bg-surface-disabled px-4 py-10 text-center sm:py-14">
          <Heading level={2} className="text-2xl sm:text-3xl">
            لا توجد طلبات مطابقة
          </Heading>
          <Text className="mt-2">
            تصفح الكتب واختر المكتبة المناسبة لبدء طلبك.
          </Text>
          <TextLink to="/bookslist" className="mt-4">
            <Button type="button">تصفح الكتب</Button>
          </TextLink>
        </section>
      )}
    </PageContainer>
  );
}
