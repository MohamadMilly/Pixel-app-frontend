import { useCallback } from "react";
import {
  Form,
  useLoaderData,
  useSearchParams,
  type LoaderFunctionArgs,
} from "react-router";
import { ShoppingCartMinus } from "lucide-react";
import { ordersApi } from "../../api/modules/orders/ordersApi";
import type { PageInfo } from "../../api/types/response.types";
import { OrdersList } from "../../features/order/components/OrdersList";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { PageTitle } from "../../shared/components/layout/PageTitle";
import { Button } from "../../shared/components/ui/Button";
import { Input } from "../../shared/components/ui/Input";
import { Spinner } from "../../shared/components/ui/Spinner";
import { Text } from "../../shared/components/ui/Text";
import { useInfiniteScroll } from "../../shared/hooks/useInfiniteScroll";
import type { OrderStatus, OrderView } from "../../shared/types/order.type";
import { to } from "../../shared/utils/errors/to";

interface AdminOrdersLoaderData {
  orders: OrderView[];
  pageInfo: PageInfo<number>;
}

export async function adminOrdersLoader({
  request,
}: LoaderFunctionArgs): Promise<AdminOrdersLoaderData> {
  const url = new URL(request.url);
  const cursor = url.searchParams.get("cursor");
  const limit = url.searchParams.get("limit");
  const status = url.searchParams.get("status") as OrderStatus | null;
  const libraryId = url.searchParams.get("libraryId");
  const senderId = url.searchParams.get("senderId");
  const bookId = url.searchParams.get("bookId");

  const [error, response] = await to(
    ordersApi.list({
      cursor: cursor ? Number(cursor) : undefined,
      limit: limit ? Number(limit) : 20,
      sortBy: "sentAt",
      sortOrder: "desc",
      status: status || undefined,
      libraryId: libraryId ? Number(libraryId) : undefined,
      senderId: senderId ? Number(senderId) : undefined,
      bookId: bookId ? Number(bookId) : undefined,
    }),
  );

  if (error || !response) throw error;
  return { orders: response.data, pageInfo: response.pageInfo };
}

export function AdminOrdersPage() {
  const { orders: initialOrders, pageInfo } =
    useLoaderData<AdminOrdersLoaderData>();
  const [searchParams] = useSearchParams();

  const extractPage = useCallback(
    (data: AdminOrdersLoaderData) => ({
      items: data.orders,
      pageInfo: data.pageInfo,
    }),
    [],
  );
  const getKey = useCallback((order: OrderView) => order.id, []);

  const { items: orders, hasNextPage, isLoadingMore, sentinelRef } =
    useInfiniteScroll<OrderView, AdminOrdersLoaderData>({
      initialItems: initialOrders,
      initialPageInfo: pageInfo,
      extractPage,
      getKey,
    });

  return (
    <PageContainer>
      <header className="mb-8 space-y-4">
        <div>
          <PageTitle Icon={ShoppingCartMinus} title="إدارة جميع الطلبات" />
          <Text>عرض ومراقبة جميع طلبات الطباعة على المنصة.</Text>
        </div>

        <Form
          method="get"
          className="grid gap-3 rounded-2xl border border-slate-200/90 bg-secondary p-3.5 shadow-xs sm:grid-cols-5 sm:p-4"
        >
          <select
            name="status"
            defaultValue={searchParams.get("status") ?? ""}
            aria-label="حالة الطلب"
            className="rounded-xl border border-slate-300/90 bg-background px-3 py-2 text-sm"
          >
            <option value="">كل الحالات</option>
            <option value="PENDING">PENDING</option>
            <option value="ACCEPTED">ACCEPTED</option>
            <option value="FULFILLED">FULFILLED</option>
            <option value="RECEIVED">RECEIVED</option>
            <option value="CANCELLED">CANCELLED</option>
            <option value="REJECTED">REJECTED</option>
          </select>
          <Input
            name="libraryId"
            type="number"
            defaultValue={searchParams.get("libraryId") ?? ""}
            placeholder="معرف المكتبة"
          />
          <Input
            name="senderId"
            type="number"
            defaultValue={searchParams.get("senderId") ?? ""}
            placeholder="معرف المرسل"
          />
          <Input
            name="bookId"
            type="number"
            defaultValue={searchParams.get("bookId") ?? ""}
            placeholder="معرف الكتاب"
          />
          <Button type="submit">تصفية</Button>
        </Form>
      </header>

      {orders.length > 0 ? (
        <>
          <OrdersList
            orders={orders}
            detailBasePath="/admin/orders"
            canCancel={false}
            canReceive={false}
          />
          <div ref={sentinelRef} className="py-6 text-center">
            {isLoadingMore && <Spinner label="جارٍ تحميل المزيد..." />}
            {!hasNextPage && (
              <Text className="text-xs text-muted">تم عرض جميع الطلبات.</Text>
            )}
          </div>
        </>
      ) : (
        <Text className="rounded-2xl border border-dashed border-slate-300 bg-secondary px-4 py-12 text-center text-muted">
          لا توجد طلبات مطابقة.
        </Text>
      )}
    </PageContainer>
  );
}
