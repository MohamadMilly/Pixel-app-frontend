import { memo, useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  Bell,
  BookOpenText,
  BookUser,
  CreditCard,
  FileText,
  FolderOpen,
  Inbox,
  Info,
  LayoutDashboard,
  LayoutList,
  Library as LibraryIcon,
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
  ShoppingCartMinus,
  Upload,
  UserCircle2,
  UserCog,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  ACCESS_TOKEN_KEY,
  clearTokens,
  REFRESH_TOKEN_KEY,
} from "../../api/authSession";
import pixelLogo from "../../assets/pixel-logo.png";
import { authApi } from "../../api/modules/auth/authApi";
import { cn } from "../../lib/cn";
import { disconnectSocket } from "../../lib/socket";
import type { AccountView, UserRole } from "../types/account.types";
import { to } from "../utils/errors/to";
import { AppNavLink } from "./ui/AppNavLink";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
import { Image } from "./ui/Image";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  badgeCount?: number;
}

const getRoleNavItems = (
  role: UserRole | null,
  unreadCount: number,
): NavItem[] => {
  if (role === "USER") {
    return [
      { to: "/bookslist", label: "قائمة الكتب", icon: BookOpenText },
      { to: "/user/libraries", label: "المكتبات", icon: LibraryIcon },
      { to: "/user/orders", label: "طلباتي", icon: ShoppingCartMinus },
      { to: "/user/purchases", label: "كتبي المستلمة", icon: BookUser },
      {
        to: "/user/notifications",
        label: "الإشعارات",
        icon: Bell,
        badgeCount: unreadCount,
      },
      { to: "/profile", label: "حسابي", icon: UserCircle2 },
    ];
  }

  if (role === "LIBRARY") {
    return [
      { to: "/library", label: "لوحة التحكم", icon: LayoutDashboard },
      { to: "/library/orders", label: "الطلبات الواردة", icon: Inbox },
      { to: "/library/profile", label: "بيانات المكتبة", icon: UserCog },
      { to: "/library/plans", label: "خطط الاشتراك", icon: LayoutList },
      { to: "/library/subscriptions", label: "اشتراكاتي", icon: CreditCard },
      { to: "/bookslist", label: "قائمة الكتب", icon: BookOpenText },
      {
        to: "/library/notifications",
        label: "الإشعارات",
        icon: Bell,
        badgeCount: unreadCount,
      },
      { to: "/profile", label: "حسابي", icon: UserCircle2 },
    ];
  }

  if (role === "ADMIN") {
    return [
      { to: "/admin", label: "لوحة المشرف", icon: LayoutDashboard },
      { to: "/admin/accounts", label: "الحسابات", icon: Users },
      { to: "/admin/books", label: "الكتب", icon: BookOpenText },
      { to: "/admin/categories", label: "التصنيفات", icon: FolderOpen },
      { to: "/admin/orders", label: "الطلبات", icon: ShoppingCartMinus },
      { to: "/admin/plans", label: "الخطط", icon: LayoutList },
      { to: "/admin/subscriptions", label: "الاشتراكات", icon: CreditCard },
      { to: "/admin/files", label: "الملفات", icon: Upload },
      { to: "/admin/audit", label: "سجل التدقيق", icon: FileText },
      {
        to: "/admin/notifications",
        label: "الإشعارات",
        icon: Bell,
        badgeCount: unreadCount,
      },
      { to: "/profile", label: "حسابي", icon: UserCircle2 },
    ];
  }

  return [
    { to: "/bookslist", label: "قائمة الكتب", icon: BookOpenText },
    { to: "/auth/login/user", label: "تسجيل الدخول", icon: LogIn },
    { to: "/landing", label: "عن فريق بكسل", icon: Info },
    { to: "/privacy", label: "الخصوصية والشروط", icon: ShieldCheck },
  ];
};

const ROLE_LABELS: Record<UserRole, string> = {
  USER: "مستخدم",
  LIBRARY: "مكتبة",
  ADMIN: "مشرف",
};

interface SidebarProps {
  account: AccountView | null;
  unreadCount?: number;
}

export const Sidebar = memo(function Sidebar({
  account,
  unreadCount = 0,
}: SidebarProps) {
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const items = getRoleNavItems(account?.role ?? null, unreadCount);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  const handleLogout = useCallback(async () => {
    setLoggingOut(true);
    const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
    if (refreshToken && localStorage.getItem(ACCESS_TOKEN_KEY)) {
      await to(authApi.logout({ refreshToken, allSessions: false }));
    }
    clearTokens();
    disconnectSocket();
    setLoggingOut(false);
    setMobileOpen(false);
    navigate("/auth/login/user");
  }, [navigate]);

  const closeMobile = useCallback(() => setMobileOpen(false), []);

  return (
    <>
      {/* Mobile top bar */}
      <header
        dir="rtl"
        className="sticky top-0 z-40 flex items-center justify-between border-b border-secondary/80 bg-background/85 px-4 py-3 backdrop-blur-md lg:hidden"
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "إغلاق القائمة" : "فتح القائمة"}
            aria-expanded={mobileOpen}
            aria-controls="app-sidebar"
            className="inline-flex size-10 items-center justify-center rounded-xl border border-secondary bg-background text-foreground transition-colors hover:bg-secondary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
          >
            {mobileOpen ? (
              <X size={20} aria-hidden="true" />
            ) : (
              <Menu size={20} aria-hidden="true" />
            )}
          </button>

          <Link
            to="/bookslist"
            className="flex items-center gap-2 text-lg font-bold tracking-tight text-accent"
          >
            <img
              src={pixelLogo}
              alt=""
              aria-hidden="true"
              className="size-7 rounded-lg border border-slate-200/90 bg-white p-0.5 object-contain shadow-xs"
            />
            <span>بكسل · Pixel</span>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          {account && unreadCount > 0 && (
            <Badge variant="danger" className="px-2 py-0.5 text-xs">
              {unreadCount} إشعار
            </Badge>
          )}
          {account ? (
            <Link
              to="/profile"
              className="rounded-xl border border-secondary/80 bg-surface-disabled px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary/40"
            >
              {account.username || "حسابي"}
            </Link>
          ) : (
            <Link
              to="/auth/login/user"
              className="rounded-xl bg-accent px-3 py-1.5 text-xs font-medium text-on-accent"
            >
              دخول
            </Link>
          )}
        </div>
      </header>

      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={closeMobile}
          className="fixed inset-0 z-9999 bg-slate-950/40 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar (absolute/fixed drawer on mobile, sticky rail on desktop) */}
      <aside
        id="app-sidebar"
        dir="rtl"
        aria-label="التنقل الرئيسي"
        className={cn(
          "fixed inset-y-0 right-0 z-9999 flex w-72 flex-col border-l border-secondary/80 bg-background/95 p-4 backdrop-blur-md transition-transform duration-200 ease-out lg:sticky lg:top-0 lg:z-30 lg:h-dvh lg:shrink-0 lg:translate-x-0",
          mobileOpen ? "translate-x-0 shadow-2xl" : "translate-x-full",
        )}
      >
        <div className="mb-5 flex items-center justify-between border-b border-secondary/70 pb-4">
          <Link
            to="/bookslist"
            onClick={closeMobile}
            className="flex items-center gap-2.5"
          >
            <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200/90 bg-white p-1 shadow-[0_3px_10px_rgba(30,30,30,0.08)]">
              <img
                src={pixelLogo}
                alt="شعار منصة بكسل"
                className="size-full object-contain"
              />
            </span>
            <div>
              <p className="text-base font-bold leading-none text-foreground">
                منصة بكسل
              </p>
              <p className="mt-1 text-xs text-muted">لطباعة وتوصيل الكتب</p>
            </div>
          </Link>

          <button
            type="button"
            onClick={closeMobile}
            aria-label="إغلاق القائمة الجانبية"
            className="rounded-lg p-1.5 text-muted hover:bg-secondary/40 hover:text-foreground lg:hidden"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {account && (
          <Link
            to="/profile"
            onClick={closeMobile}
            className="mb-5 flex items-center gap-3 rounded-2xl border border-secondary/80 bg-surface-disabled p-3 transition-colors hover:border-accent/40 hover:bg-secondary/25"
          >
            <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-secondary">
              <Image
                alt="الصورة الشخصية"
                src="https://upload.wikimedia.org/wikipedia/commons/7/7c/Profile_avatar_placeholder_large.png"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-foreground">
                {account.username || "حساب"}
              </p>
              <Badge variant="default" className="mt-1 px-2 py-0 text-[11px]">
                {ROLE_LABELS[account.role]}
              </Badge>
            </div>
          </Link>
        )}

        <nav className="flex-1 space-y-1 overflow-y-auto pl-1">
          <ul className="space-y-1">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <AppNavLink
                    to={item.to}
                    onClick={closeMobile}
                    className="flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-sm"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon size={18} aria-hidden="true" />
                      <span>{item.label}</span>
                    </span>
                    {item.badgeCount !== undefined && item.badgeCount > 0 && (
                      <Badge
                        variant="danger"
                        className="px-2 py-0 text-[11px] font-semibold"
                      >
                        {item.badgeCount}
                      </Badge>
                    )}
                  </AppNavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="mt-4 space-y-2 border-t border-secondary/70 pt-4">
          {account && (
            <div className="flex flex-wrap gap-1">
              <AppNavLink
                to="/landing"
                onClick={closeMobile}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-1.5 text-xs"
              >
                <Info size={14} aria-hidden="true" />
                <span>عن الفريق</span>
              </AppNavLink>
              <AppNavLink
                to="/privacy"
                onClick={closeMobile}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-1.5 text-xs"
              >
                <ShieldCheck size={14} aria-hidden="true" />
                <span>الخصوصية</span>
              </AppNavLink>
            </div>
          )}

          {account && (
            <Button
              type="button"
              variant="danger"
              disabled={loggingOut}
              onClick={handleLogout}
              className="w-full gap-2 py-2 text-xs"
            >
              <LogOut size={15} aria-hidden="true" />
              <span>{loggingOut ? "جارٍ الخروج..." : "تسجيل الخروج"}</span>
            </Button>
          )}
        </div>
      </aside>
    </>
  );
});

export default Sidebar;
