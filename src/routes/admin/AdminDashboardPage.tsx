import { useLoaderData } from "react-router";
import {
  BookOpenText,
  CreditCard,
  FileText,
  FolderOpen,
  LayoutDashboard,
  LayoutList,
  ShoppingCartMinus,
  Upload,
  Users,
} from "lucide-react";
import { accountsApi } from "../../api/modules/accounts/accountsApi";
import { booksApi } from "../../api/modules/books/booksApi";
import { ordersApi } from "../../api/modules/orders/ordersApi";
import { subscriptionsApi } from "../../api/modules/subscriptions/subscriptionsApi";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { PageTitle } from "../../shared/components/layout/PageTitle";
import { Heading } from "../../shared/components/ui/Heading";
import { Text } from "../../shared/components/ui/Text";
import { TextLink } from "../../shared/components/ui/TextLink";
import { to } from "../../shared/utils/errors/to";

interface AdminDashboardLoaderData {
  accountsCount: number;
  booksCount: number;
  ordersCount: number;
  pendingSubsCount: number;
}

export async function adminDashboardLoader(): Promise<AdminDashboardLoaderData> {
  const [accRes, bookRes, orderRes, subRes] = await Promise.all([
    to(accountsApi.list({ limit: 100 })),
    to(booksApi.list({ limit: 100 })),
    to(ordersApi.list({ limit: 100 })),
    to(subscriptionsApi.list({ status: "PENDING", limit: 100 })),
  ]);

  return {
    accountsCount: !accRes[0] && accRes[1] ? accRes[1].data.length : 0,
    booksCount: !bookRes[0] && bookRes[1] ? bookRes[1].data.length : 0,
    ordersCount: !orderRes[0] && orderRes[1] ? orderRes[1].data.length : 0,
    pendingSubsCount: !subRes[0] && subRes[1] ? subRes[1].data.length : 0,
  };
}

export function AdminDashboardPage() {
  const stats = useLoaderData<AdminDashboardLoaderData>();

  const cards = [
    {
      title: "الحسابات",
      count: stats.accountsCount,
      to: "/admin/accounts",
      icon: Users,
    },
    {
      title: "الكتب",
      count: stats.booksCount,
      to: "/admin/books",
      icon: BookOpenText,
    },
    {
      title: "الطلبات",
      count: stats.ordersCount,
      to: "/admin/orders",
      icon: ShoppingCartMinus,
    },
    {
      title: "طلبات اشتراك معلّقة",
      count: stats.pendingSubsCount,
      to: "/admin/subscriptions?status=PENDING",
      icon: CreditCard,
    },
  ];

  const shortcuts = [
    { to: "/admin/categories", label: "إدارة التصنيفات", icon: FolderOpen },
    { to: "/admin/plans", label: "إدارة الخطط", icon: LayoutList },
    { to: "/admin/files", label: "رفع وفحص الملفات", icon: Upload },
    { to: "/admin/audit", label: "سجل التدقيق", icon: FileText },
  ];

  return (
    <PageContainer>
      <header className="mb-8 space-y-2">
        <PageTitle Icon={LayoutDashboard} title="لوحة تحكم المشرف" />
        <Text>نظرة عامة على إحصائيات المنصة والوصول السريع لأدوات الإدارة.</Text>
      </header>

      <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <article
              key={card.title}
              className="rounded-2xl border border-slate-200/90 bg-secondary p-4 shadow-xs sm:p-5"
            >
              <div className="flex items-center justify-between text-accent">
                <Text className="text-sm font-medium">{card.title}</Text>
                <Icon size={20} aria-hidden="true" />
              </div>
              <p className="mt-2 text-3xl font-bold text-foreground">
                {card.count}
              </p>
              <TextLink to={card.to} className="mt-3 px-0 text-sm">
                إدارة ←
              </TextLink>
            </article>
          );
        })}
      </section>

      <section className="space-y-3 rounded-2xl border border-slate-200/90 bg-secondary p-4 shadow-xs sm:p-6">
        <Heading level={2}>أدوات الإدارة الإضافية</Heading>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {shortcuts.map((item) => {
            const Icon = item.icon;
            return (
              <TextLink
                key={item.to}
                to={item.to}
                className="flex items-center gap-2 rounded-xl border border-slate-200/90 bg-background p-3.5 hover:bg-neutral-surface sm:p-4"
              >
                <Icon size={18} aria-hidden="true" />
                <span>{item.label}</span>
              </TextLink>
            );
          })}
        </div>
      </section>
    </PageContainer>
  );
}
