import {
  Bell,
  BookOpenText,
  CreditCard,
  LayoutDashboard,
  ShoppingCartMinus,
  UserCircle2,
  UserCog,
} from "lucide-react";
import { useAccount } from "../../features/auth";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { PageTitle } from "../../shared/components/layout/PageTitle";
import { Badge } from "../../shared/components/ui/Badge";
import { Heading } from "../../shared/components/ui/Heading";
import { Image } from "../../shared/components/ui/Image";
import { Text } from "../../shared/components/ui/Text";
import { TextLink } from "../../shared/components/ui/TextLink";
import type { AccountStatus, UserRole } from "../../shared/types/account.types";
import { formatDate } from "../../shared/utils/formatDate";

const ROLE_LABELS: Record<UserRole, string> = {
  USER: "مستخدم",
  LIBRARY: "مكتبة",
  ADMIN: "مشرف",
};

const STATUS_LABELS: Record<AccountStatus, string> = {
  ACTIVE: "نشط",
  BANNED: "محظور",
  SUSPENDED: "معلّق",
  DELETED: "محذوف",
};

const STATUS_VARIANTS: Record<
  AccountStatus,
  "default" | "success" | "danger" | "muted"
> = {
  ACTIVE: "success",
  BANNED: "danger",
  SUSPENDED: "default",
  DELETED: "muted",
};

export function ProfilePage() {
  const account = useAccount();
  const fullName = [account.firstname, account.lastname]
    .filter(Boolean)
    .join(" ");

  return (
    <PageContainer>
      <header className="mb-8 space-y-2">
        <PageTitle Icon={UserCircle2} title="الملف الشخصي" />
        <Text>معلومات حسابك الحالية المسترجعة من الخادم.</Text>
      </header>

      <div className="space-y-6">
        <section className="rounded-2xl border border-slate-200/90 bg-secondary p-4 shadow-xs sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-slate-200 bg-background">
                <Image
                  alt="الصورة الشخصية"
                  src="https://upload.wikimedia.org/wikipedia/commons/7/7c/Profile_avatar_placeholder_large.png"
                />
              </div>
              <div className="space-y-1">
                <Heading level={2}>
                  {fullName || account.username || `حساب #${account.accountId}`}
                </Heading>
                <Text className="text-sm">
                  @{account.username ?? "غير محدد"}
                </Text>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="default">{ROLE_LABELS[account.role]}</Badge>
              <Badge variant={STATUS_VARIANTS[account.status]}>
                {STATUS_LABELS[account.status]}
              </Badge>
            </div>
          </div>

          <dl className="mt-6 grid gap-3 border-t border-slate-200/80 pt-5 text-sm sm:grid-cols-2 sm:gap-4 sm:pt-6 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200/90 bg-background p-3.5">
              <dt className="text-muted">معرف الحساب</dt>
              <dd className="mt-1 font-semibold text-foreground">
                #{account.accountId}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-200/90 bg-background p-3.5">
              <dt className="text-muted">معرف الملف الشخصي</dt>
              <dd className="mt-1 font-semibold text-foreground">
                #{account.profileId}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-200/90 bg-background p-3.5">
              <dt className="text-muted">تاريخ الإنشاء</dt>
              <dd className="mt-1 font-semibold text-foreground">
                {formatDate(account.createdAt)}
              </dd>
            </div>
            {account.role === "LIBRARY" && (
              <div className="rounded-xl border border-slate-200/90 bg-background p-3.5">
                <dt className="text-muted">حالة اشتراك المكتبة</dt>
                <dd className="mt-1">
                  <Badge
                    variant={account.subscriptionActive ? "success" : "danger"}
                    className="px-2.5 py-0.5 text-xs"
                  >
                    {account.subscriptionActive ? "نشط" : "غير نشط"}
                  </Badge>
                </dd>
              </div>
            )}
          </dl>
        </section>

        <section className="rounded-2xl border border-slate-200/90 bg-secondary p-4 shadow-xs sm:p-6">
          <Heading level={3} className="mb-4">
            روابط سريعة
          </Heading>
          <div className="flex flex-wrap gap-3">
            {account.role === "USER" && (
              <>
                <TextLink
                  to="/user/orders"
                  className="gap-2 rounded-xl border border-slate-200/90 bg-background px-4 py-2 text-sm hover:border-accent/30"
                >
                  <ShoppingCartMinus size={16} aria-hidden="true" />
                  طلباتي
                </TextLink>
                <TextLink
                  to="/bookslist"
                  className="gap-2 rounded-xl border border-slate-200/90 bg-background px-4 py-2 text-sm hover:border-accent/30"
                >
                  <BookOpenText size={16} aria-hidden="true" />
                  تصفح الكتب
                </TextLink>
                <TextLink
                  to="/user/notifications"
                  className="gap-2 rounded-xl border border-slate-200/90 bg-background px-4 py-2 text-sm hover:border-accent/30"
                >
                  <Bell size={16} aria-hidden="true" />
                  الإشعارات
                </TextLink>
              </>
            )}

            {account.role === "LIBRARY" && (
              <>
                <TextLink
                  to="/library"
                  className="gap-2 rounded-xl border border-slate-200/90 bg-background px-4 py-2 text-sm hover:border-accent/30"
                >
                  <LayoutDashboard size={16} aria-hidden="true" />
                  لوحة المكتبة
                </TextLink>
                <TextLink
                  to="/library/profile"
                  className="gap-2 rounded-xl border border-slate-200/90 bg-background px-4 py-2 text-sm hover:border-accent/30"
                >
                  <UserCog size={16} aria-hidden="true" />
                  تعديل بيانات المكتبة
                </TextLink>
                <TextLink
                  to="/library/subscriptions"
                  className="gap-2 rounded-xl border border-slate-200/90 bg-background px-4 py-2 text-sm hover:border-accent/30"
                >
                  <CreditCard size={16} aria-hidden="true" />
                  اشتراكات المكتبة
                </TextLink>
              </>
            )}

            {account.role === "ADMIN" && (
              <>
                <TextLink
                  to="/admin"
                  className="gap-2 rounded-xl border border-slate-200/90 bg-background px-4 py-2 text-sm hover:border-accent/30"
                >
                  <LayoutDashboard size={16} aria-hidden="true" />
                  لوحة المشرف
                </TextLink>
                <TextLink
                  to="/admin/books/new"
                  className="gap-2 rounded-xl border border-slate-200/90 bg-background px-4 py-2 text-sm hover:border-accent/30"
                >
                  <BookOpenText size={16} aria-hidden="true" />
                  إضافة كتاب
                </TextLink>
              </>
            )}
          </div>
        </section>
      </div>
    </PageContainer>
  );
}
