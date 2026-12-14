import {
  useActionData,
  useLoaderData,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from "react-router";
import { ArrowRight, PackageCheck } from "lucide-react";
import { ordersApi } from "../../api/modules/orders/ordersApi";
import { ratingsApi } from "../../api/modules/ratings/ratingsApi";
import { OrderMeta } from "../../features/order/components/OrderMeta";
import { RatingControl } from "../../features/rating";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { PageTitle } from "../../shared/components/layout/PageTitle";
import { Badge } from "../../shared/components/ui/Badge";
import { ConfirmDialog } from "../../shared/components/ui/ConfirmDialog";
import { Heading } from "../../shared/components/ui/Heading";
import { PriceDisplay } from "../../shared/components/ui/PriceDisplay";
import { Text } from "../../shared/components/ui/Text";
import { TextLink } from "../../shared/components/ui/TextLink";
import {
  statusLabels,
  statusVariants,
} from "../../shared/constants/order.constants";
import type { UnifiedError } from "../../shared/types/error.types";
import type { OrderView } from "../../shared/types/order.type";
import { to } from "../../shared/utils/errors/to";

export async function userOrderDetailLoader({ params }: LoaderFunctionArgs) {
  const orderId = Number(params.orderId);
  const [error, response] = await to(ordersApi.getById(orderId));
  if (error || !response) throw error;
  return { order: response.data };
}

export async function userOrderDetailAction({
  params,
  request,
}: ActionFunctionArgs) {
  const orderId = Number(params.orderId);
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "");

  if (intent === "cancel") {
    const [error] = await to<unknown, UnifiedError>(ordersApi.cancel(orderId));
    if (error) return { error: error.message || "تعذر إلغاء الطلب." };
    return { message: "تم إلغاء الطلب بنجاح." };
  }

  if (intent === "receive") {
    const [error] = await to<unknown, UnifiedError>(ordersApi.receive(orderId));
    if (error) return { error: error.message || "تعذر تأكيد الاستلام." };
    return { message: "تم تأكيد استلام الطلب بنجاح." };
  }

  if (intent === "rateBook") {
    const bookId = Number(formData.get("targetId"));
    const rating = Number(formData.get("rating"));
    const [error, res] = await to<
      Awaited<ReturnType<typeof ratingsApi.rateBook>>,
      UnifiedError
    >(ratingsApi.rateBook(bookId, rating));
    if (error || !res) return { error: error?.message || "تعذر تقييم الكتاب." };
    return { outcome: res.data };
  }

  if (intent === "rateLibrary") {
    const libraryId = Number(formData.get("targetId"));
    const rating = Number(formData.get("rating"));
    const [error, res] = await to<
      Awaited<ReturnType<typeof ratingsApi.rateLibrary>>,
      UnifiedError
    >(ratingsApi.rateLibrary(libraryId, rating));
    if (error || !res)
      return { error: error?.message || "تعذر تقييم المكتبة." };
    return { outcome: res.data };
  }

  return null;
}

export function UserOrderDetailPage() {
  const { order } = useLoaderData<{ order: OrderView }>();
  const actionData = useActionData<
    { error?: string; message?: string } | undefined
  >();

  const canCancel = order.status === "PENDING" || order.status === "ACCEPTED";
  const canReceive = order.status === "FULFILLED";
  const canRate = order.status === "RECEIVED";

  return (
    <PageContainer>
      <div className="mb-6">
        <TextLink to="/user/orders">
          <ArrowRight aria-hidden="true" size={18} />
          العودة إلى طلباتي
        </TextLink>
      </div>

      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <PageTitle Icon={PackageCheck} title={`تفاصيل الطلب #${order.id}`} />
        <Badge variant={statusVariants[order.status]}>
          {statusLabels[order.status]}
        </Badge>
      </header>

      {actionData?.error && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-danger bg-danger-surface p-3 text-sm text-danger"
        >
          {actionData.error}
        </div>
      )}
      {actionData?.message && (
        <div className="mb-4 rounded-xl border border-success bg-success-surface p-3 text-sm text-success">
          {actionData.message}
        </div>
      )}

      <section className="space-y-5 rounded-2xl border border-slate-200/90 bg-secondary p-4 shadow-xs sm:space-y-6 sm:p-6">
        <div className="space-y-2">
          <Heading level={2}>{order.book.title}</Heading>
          <Text>
            المكتبة:{" "}
            <TextLink
              to={`/user/libraries/${order.library.id}`}
              className="px-0"
            >
              {order.library.title}
            </TextLink>
          </Text>
        </div>

        <OrderMeta order={order} />

        <dl className="grid gap-3 rounded-xl border border-slate-200/90 bg-background p-3.5 text-sm sm:grid-cols-3 sm:p-4">
          <div>
            <dt className="text-muted">سعر الصفحة وقت الطلب</dt>
            <dd className="mt-1 font-medium">
              <PriceDisplay amount={order.price.pagePrice} />
            </dd>
          </div>
          <div>
            <dt className="text-muted">رسوم إضافية</dt>
            <dd className="mt-1 font-medium">
              <PriceDisplay amount={order.price.extraFees} />
            </dd>
          </div>
          <div>
            <dt className="text-muted">الإجمالي الكلي</dt>
            <dd className="mt-1 font-bold text-accent">
              <PriceDisplay amount={order.price.total} />
            </dd>
          </div>
        </dl>

        <div className="flex flex-wrap gap-3">
          {canReceive && (
            <ConfirmDialog
              triggerLabel="تأكيد استلام الكتاب"
              triggerVariant="default"
              confirmVariant="default"
              title="تأكيد استلام الطلب"
              description={`هل تؤكد استلامك للكتاب "${order.book.title}"؟ لا يمكن التراجع عن هذه الخطوة.`}
              confirmLabel="نعم، تم الاستلام"
              formFields={{ intent: "receive" }}
            />
          )}
          {canCancel && (
            <ConfirmDialog
              triggerLabel="إلغاء الطلب"
              triggerVariant="danger"
              confirmVariant="danger"
              title="تأكيد إلغاء الطلب"
              description={`هل أنت متأكد من إلغاء الطلب #${order.id}؟ لا يمكن التراجع عن الإلغاء.`}
              confirmLabel="نعم، إلغاء الطلب"
              formFields={{ intent: "cancel" }}
            />
          )}
        </div>
      </section>

      {canRate && (
        <section className="mt-8 grid gap-4 md:grid-cols-2">
          <RatingControl
            intent="rateBook"
            targetId={order.book.id}
            label={`قيّم الكتاب: ${order.book.title}`}
          />
          <RatingControl
            intent="rateLibrary"
            targetId={order.library.id}
            label={`قيّم المكتبة: ${order.library.title}`}
          />
        </section>
      )}
    </PageContainer>
  );
}
