import {
  Form,
  useActionData,
  useLoaderData,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from "react-router";
import { ArrowRight, FileText, PackageCheck } from "lucide-react";
import {
  booksApi,
  type BookPrivilegedView,
} from "../../api/modules/books/booksApi";
import { ordersApi } from "../../api/modules/orders/ordersApi";
import { OrderMeta } from "../../features/order/components/OrderMeta";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { PageTitle } from "../../shared/components/layout/PageTitle";
import { Badge } from "../../shared/components/ui/Badge";
import { Button } from "../../shared/components/ui/Button";
import { ConfirmDialog } from "../../shared/components/ui/ConfirmDialog";
import { Heading } from "../../shared/components/ui/Heading";
import { Text } from "../../shared/components/ui/Text";
import { TextLink } from "../../shared/components/ui/TextLink";
import {
  statusLabels,
  statusVariants,
} from "../../shared/constants/order.constants";
import type { UnifiedError } from "../../shared/types/error.types";
import type { OrderView } from "../../shared/types/order.type";
import { to } from "../../shared/utils/errors/to";

interface LibraryOrderDetailLoaderData {
  order: OrderView;
  signedFileUrl: string | null;
}

export async function libraryOrderDetailLoader({
  params,
}: LoaderFunctionArgs): Promise<LibraryOrderDetailLoaderData> {
  const orderId = Number(params.orderId);
  const [error, response] = await to(ordersApi.getById(orderId));
  if (error || !response) throw error;

  const order = response.data;
  const [bookErr, bookRes] = await to(booksApi.getById(order.book.id));
  const book = !bookErr && bookRes ? (bookRes.data as BookPrivilegedView) : null;

  return {
    order,
    signedFileUrl: book?.file?.signedUrl ?? null,
  };
}

export async function libraryOrderDetailAction({
  params,
  request,
}: ActionFunctionArgs) {
  const orderId = Number(params.orderId);
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "");

  if (intent === "accept") {
    const [err] = await to<unknown, UnifiedError>(ordersApi.accept(orderId));
    return err ? { error: err.message } : { message: "تم قبول الطلب." };
  }
  if (intent === "reject") {
    const [err] = await to<unknown, UnifiedError>(ordersApi.reject(orderId));
    return err ? { error: err.message } : { message: "تم رفض الطلب." };
  }
  if (intent === "fulfill") {
    const [err] = await to<unknown, UnifiedError>(ordersApi.fulfill(orderId));
    return err
      ? { error: err.message }
      : { message: "تم تحديد الطلب كجاهز للاستلام." };
  }
  return null;
}

export function LibraryOrderDetailPage() {
  const { order, signedFileUrl } =
    useLoaderData<LibraryOrderDetailLoaderData>();
  const actionData = useActionData<
    { error?: string; message?: string } | undefined
  >();

  return (
    <PageContainer>
      <div className="mb-6">
        <TextLink to="/library/orders">
          <ArrowRight aria-hidden="true" size={18} />
          العودة إلى الطلبات الواردة
        </TextLink>
      </div>

      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <PageTitle Icon={PackageCheck} title={`طلب الطباعة #${order.id}`} />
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
          <Text>معرّف المرسل: #{order.senderId}</Text>
        </div>

        <OrderMeta order={order} />

        {signedFileUrl && (
          <div className="rounded-xl border border-slate-200/90 bg-background p-3.5 sm:p-4">
            <a
              href={signedFileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-medium text-accent underline underline-offset-4 hover:text-accent-hover"
            >
              <FileText size={18} aria-hidden="true" />
              تحميل / فتح ملف الكتاب (PDF) للطباعة
            </a>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          {order.status === "PENDING" && (
            <>
              <Form method="post">
                <input type="hidden" name="intent" value="accept" />
                <Button type="submit">قبول الطلب</Button>
              </Form>
              <ConfirmDialog
                triggerLabel="رفض الطلب"
                triggerVariant="danger"
                confirmVariant="danger"
                title="تأكيد رفض الطلب"
                description={`هل أنت متأكد من رفض الطلب #${order.id}؟ لا يمكن التراجع عن هذا الإجراء.`}
                confirmLabel="نعم، رفض الطلب"
                formFields={{ intent: "reject" }}
              />
            </>
          )}
          {order.status === "ACCEPTED" && (
            <ConfirmDialog
              triggerLabel="تأكيد جاهزية الطلب للاستلام"
              triggerVariant="default"
              confirmVariant="default"
              title="تأكيد جاهزية الطلب"
              description={`هل تم تجهيز الطلب #${order.id} بالكامل وأصبح جاهزاً للتسليم؟`}
              confirmLabel="نعم، جاهز للاستلام"
              formFields={{ intent: "fulfill" }}
            />
          )}
        </div>
      </section>
    </PageContainer>
  );
}
