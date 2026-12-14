import { useLoaderData } from "react-router";
import { AlertTriangle, CreditCard, Inbox, LayoutDashboard, UserCog } from "lucide-react";
import {
  librariesApi,
  type LibraryPublicView,
} from "../../api/modules/libraries/librariesApi";
import { ordersApi } from "../../api/modules/orders/ordersApi";
import { useAccount } from "../../features/auth";
import { OrdersList } from "../../features/order/components/OrdersList";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { PageTitle } from "../../shared/components/layout/PageTitle";
import { Heading } from "../../shared/components/ui/Heading";
import { PriceDisplay } from "../../shared/components/ui/PriceDisplay";
import { Text } from "../../shared/components/ui/Text";
import { TextLink } from "../../shared/components/ui/TextLink";
import type { OrderView } from "../../shared/types/order.type";
import { to } from "../../shared/utils/errors/to";

interface LibraryDashboardLoaderData {
  library: LibraryPublicView;
  recentOrders: OrderView[];
  isActive: boolean;
}

export async function libraryDashboardLoader(): Promise<LibraryDashboardLoaderData> {
  const [libErr, libRes] = await to(librariesApi.getOwn());
  if (libErr || !libRes) throw libErr;

  const [ordersErr, ordersRes] = await to(
    ordersApi.list({ limit: 5, sortBy: "sentAt", sortOrder: "desc" }),
  );

  return {
    library: libRes.data,
    recentOrders: !ordersErr && ordersRes ? ordersRes.data : [],
    isActive: !ordersErr,
  };
}

export function LibraryDashboardPage() {
  const { library, recentOrders, isActive } =
    useLoaderData<LibraryDashboardLoaderData>();
  const account = useAccount();

  const subscriptionInactive =
    account.subscriptionActive === false || !isActive;

  return (
    <PageContainer>
      <header className="mb-8 space-y-2">
        <PageTitle Icon={LayoutDashboard} title={`لوحة تحكم ${library.title}`} />
        <Text>{library.location}</Text>
      </header>

      {subscriptionInactive && (
        <div
          role="alert"
          className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-danger bg-danger-surface p-4 text-danger"
        >
          <div className="flex items-center gap-3">
            <AlertTriangle size={22} aria-hidden="true" />
            <p className="text-sm font-medium">
              اشتراك المكتبة غير نشط حالياً. لن تظهر المكتبة للمستخدمين ولن تستقبل
              طلبات جديدة حتى يتم تفعيل اشتراك من قبل المشرف.
            </p>
          </div>
          <TextLink to="/library/subscriptions" className="text-sm font-semibold">
            إدارة الاشتراكات
          </TextLink>
        </div>
      )}

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/90 bg-secondary p-4 shadow-xs sm:p-5">
          <Text className="text-sm">سعر الصفحة</Text>
          <PriceDisplay
            amount={library.pagePrice}
            className="mt-1 text-2xl font-bold text-accent"
          />
        </div>
        <div className="rounded-2xl border border-slate-200/90 bg-secondary p-4 shadow-xs sm:p-5">
          <Text className="text-sm">الرسوم الإضافية</Text>
          <PriceDisplay
            amount={library.extraFees}
            className="mt-1 text-2xl font-bold text-foreground"
          />
        </div>
        <div className="flex flex-col justify-center gap-2 rounded-2xl border border-slate-200/90 bg-secondary p-4 shadow-xs sm:p-5">
          <TextLink to="/library/profile" className="px-0 text-sm">
            <UserCog size={16} aria-hidden="true" />
            تعديل بيانات المكتبة
          </TextLink>
          <TextLink to="/library/plans" className="px-0 text-sm">
            <CreditCard size={16} aria-hidden="true" />
            تصفح خطط الاشتراك
          </TextLink>
        </div>
      </div>

      {!subscriptionInactive && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <Heading level={2} className="flex items-center gap-2">
              <Inbox size={20} aria-hidden="true" />
              أحدث الطلبات الواردة
            </Heading>
            <TextLink to="/library/orders">عرض جميع الطلبات</TextLink>
          </div>

          {recentOrders.length > 0 ? (
            <OrdersList
              orders={recentOrders}
              detailBasePath="/library/orders"
              canCancel={false}
              canReceive={false}
            />
          ) : (
            <Text className="rounded-2xl border border-dashed border-slate-300 bg-secondary px-4 py-10 text-center text-muted">
              لا توجد طلبات واردة حالياً.
            </Text>
          )}
        </section>
      )}
    </PageContainer>
  );
}
