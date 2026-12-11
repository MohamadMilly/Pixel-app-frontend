import { useCallback } from "react";
import {
  Form,
  useActionData,
  useLoaderData,
  useSearchParams,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from "react-router";
import { Inbox } from "lucide-react";
import { ordersApi } from "../../api/modules/orders/ordersApi";
import type { PageInfo } from "../../api/types/response.types";
import { OrderItem } from "../../features/order/components/OrderItem";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { PageTitle } from "../../shared/components/layout/PageTitle";
import { Button } from "../../shared/components/ui/Button";
import { ConfirmDialog } from "../../shared/components/ui/ConfirmDialog";
import { Spinner } from "../../shared/components/ui/Spinner";
import { Text } from "../../shared/components/ui/Text";
import { useInfiniteScroll } from "../../shared/hooks/useInfiniteScroll";
import type { UnifiedError } from "../../shared/types/error.types";
import type { OrderStatus, OrderView } from "../../shared/types/order.type";
import { to } from "../../shared/utils/errors/to";

interface LibraryOrdersLoaderData {
  orders: OrderView[];
  pageInfo: PageInfo<number>;
}

export async function libraryOrdersLoader({
  request,
}: LoaderFunctionArgs): Promise<LibraryOrdersLoaderData> {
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
  return { orders: response.data, pageInfo: response.pageInfo };
}

export async function libraryOrdersAction({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "");
  const orderId = Number(formData.get("orderId"));

  if (!Number.isInteger(orderId) || orderId <= 0) {
    return { error: "معرف الطلب غير صالح." };
  }

  if (intent === "accept") {
    const [err] = await to<unknown, UnifiedError>(ordersApi.accept(orderId));
    return err ? { error: err.message } : { success: "تم قبول الطلب." };
  }

  if (intent === "reject") {
    const [err] = await to<unknown, UnifiedError>(ordersApi.reject(orderId));
    return err ? { error: err.message } : { success: "تم رفض الطلب." };
  }

  if (intent === "fulfill") {
    const [err] = await to<unknown, UnifiedError>(ordersApi.fulfill(orderId));
    return err ? { error: err.message } : { success: "تم تجهيز الطلب." };
  }

  return null;
}

export function LibraryOrdersPage() {
  const { orders: initialOrders, pageInfo } =
    useLoaderData<LibraryOrdersLoaderData>();
  const actionData = useActionData<
    { error?: string; success?: string } | undefined
  >();
  const [searchParams, setSearchParams] = useSearchParams();

  const extractPage = useCallback(
    (data: LibraryOrdersLoaderData) => ({
      items: data.orders,
      pageInfo: data.pageInfo,
    }),
    [],
  );
  const getKey = useCallback((order: OrderView) => order.id, []);

  const { items: orders, hasNextPage, isLoadingMore, sentinelRef } =
    useInfiniteScroll<OrderView, LibraryOrdersLoaderData>({
      initialItems: initialOrders,
      initialPageInfo: pageInfo,
      extractPage,
      getKey,
    });

  return (
    <PageContainer>
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <PageTitle Icon={Inbox} title="الطلبات الواردة" />
          <Text>إدارة طلبات الطباعة المرسلة إلى مكتبتك.</Text>
        </div>

        <select
          aria-label="تصفية الطلبات"
          value={searchParams.get("status") ?? ""}
          onChange={(e) => {
            const next = new URLSearchParams(searchParams);
            if (e.target.value) next.set("status", e.target.value);
            else next.delete("status");
            next.delete("cursor");
            setSearchParams(next);
          }}
          className="rounded-lg border border-secondary bg-background px-3 py-2 text-sm text-foreground focus-visible:border-accent focus-visible:outline-none"
        >
          <option value="">كل الحالات</option>
          <option value="PENDING">قيد الانتظار</option>
          <option value="ACCEPTED">مقبول</option>
          <option value="FULFILLED">جاهز للاستلام</option>
          <option value="RECEIVED">تم الاستلام</option>
          <option value="REJECTED">مرفوض</option>
          <option value="CANCELLED">ملغي</option>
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
      {actionData?.success && (
        <div className="mb-4 rounded-xl border border-success bg-success-surface p-3 text-sm text-success">
          {actionData.success}
        </div>
      )}

      {orders.length > 0 ? (
        <>
          <ul className="space-y-4">
            {orders.map((order) => (
              <li key={order.id}>
                <OrderItem
                  order={order}
                  detailBasePath="/library/orders"
                  canCancel={false}
                  canReceive={false}
                  extraActions={
                    <>
                      {order.status === "PENDING" && (
                        <>
                          <Form method="post">
                            <input type="hidden" name="intent" value="accept" />
                            <input
                              type="hidden"
                              name="orderId"
                              value={order.id}
                            />
                            <Button type="submit">قبول</Button>
                          </Form>
                          <ConfirmDialog
                            triggerLabel="رفض"
                            triggerVariant="danger"
                            confirmVariant="danger"
                            title="تأكيد رفض الطلب"
                            description={`هل أنت متأكد من رفض الطلب #${order.id}؟ لا يمكن التراجع عن الرفض.`}
                            confirmLabel="نعم، رفض الطلب"
                            formFields={{ intent: "reject", orderId: order.id }}
                          />
                        </>
                      )}
                      {order.status === "ACCEPTED" && (
                        <ConfirmDialog
                          triggerLabel="تأكيد جاهزية التسليم"
                          triggerVariant="default"
                          confirmVariant="default"
                          title="تأكيد جاهزية الطلب"
                          description={`هل تم الانتهاء من طباعة الطلب #${order.id} وأصبح جاهزاً لاستلام العميل؟`}
                          confirmLabel="نعم، جاهز للاستلام"
                          formFields={{ intent: "fulfill", orderId: order.id }}
                        />
                      )}
                    </>
                  }
                />
              </li>
            ))}
          </ul>

          <div ref={sentinelRef} className="py-6 text-center">
            {isLoadingMore && <Spinner label="جارٍ تحميل المزيد..." />}
            {!hasNextPage && (
              <Text className="text-xs text-muted">تم عرض جميع الطلبات.</Text>
            )}
          </div>
        </>
      ) : (
        <Text className="rounded-2xl border border-dashed border-secondary bg-surface-disabled px-4 py-12 text-center text-muted">
          لا توجد طلبات واردة مطابقة.
        </Text>
      )}
    </PageContainer>
  );
}
