import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { BookOpenText, LogIn, Menu, UserCircle2, X } from "lucide-react";
import pixelLogo from "../../../assets/pixel-logo.png";
import { cn } from "../../../lib/cn";
import type { AccountView } from "../../../shared/types/account.types";
import { LANDING_NAV_ITEMS } from "./landingData";

interface LandingHeaderProps {
  account: AccountView | null;
}

/** Sticky RTL navigation bar and mobile drawer for the landing page. */
export function LandingHeader({ account }: LandingHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMobile = useCallback(() => setMobileOpen(false), []);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  return (
    <>
      <header
        dir="rtl"
        className="sticky top-0 z-40 border-b border-slate-200/80 bg-background/85 backdrop-blur-md"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-8">
          <a
            href="#top"
            className="group flex min-w-0 items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            <span className="animate-logo-brand flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200/90 bg-white p-1 shadow-[0_4px_16px_rgba(30,30,30,0.12)] transition-[transform,box-shadow] duration-200 group-hover:-translate-y-0.5 group-hover:scale-105 group-hover:shadow-[0_8px_22px_rgba(30,30,30,0.18)]">
              <img
                src={pixelLogo}
                alt="شعار فريق بكسل"
                className="size-full object-contain"
              />
            </span>
            <div className="min-w-0">
              <span className="block truncate text-sm font-bold leading-none text-foreground sm:text-base">
                فريق بكسل التعليمي
              </span>
              <span className="mt-0.5 hidden text-[11px] font-medium text-muted sm:block">
                منصة بكسل لطباعة الكتب
              </span>
            </div>
          </a>

          <nav
            aria-label="أقسام الصفحة"
            className="hidden items-center gap-1 lg:flex"
          >
            {LANDING_NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex min-h-10 items-center rounded-xl px-3 text-sm font-medium text-muted transition-colors hover:bg-secondary hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/bookslist"
              className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-secondary px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:border-accent/40 hover:text-accent sm:inline-flex"
            >
              <BookOpenText size={16} aria-hidden="true" />
              <span>تصفح الكتب</span>
            </Link>

            {account ? (
              <Link
                to="/profile"
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-accent px-3 py-2 text-xs font-medium text-on-accent shadow-xs transition-colors hover:bg-accent-hover sm:px-3.5 sm:text-sm"
              >
                <UserCircle2 size={16} aria-hidden="true" />
                <span>{account.username || "حسابي"}</span>
              </Link>
            ) : (
              <Link
                to="/auth/login/user"
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-accent px-3 py-2 text-xs font-medium text-on-accent shadow-xs transition-colors hover:bg-accent-hover sm:px-3.5 sm:text-sm"
              >
                <LogIn size={16} aria-hidden="true" />
                <span>تسجيل الدخول</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "إغلاق القائمة" : "فتح القائمة"}
              aria-expanded={mobileOpen}
              aria-controls="landing-mobile-menu"
              className="inline-flex size-10 items-center justify-center rounded-xl border border-slate-200 bg-background text-foreground transition-colors hover:bg-secondary lg:hidden"
            >
              {mobileOpen ? (
                <X size={20} aria-hidden="true" />
              ) : (
                <Menu size={20} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={closeMobile}
          className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-xs lg:hidden"
        />
      )}

      <aside
        id="landing-mobile-menu"
        dir="rtl"
        aria-label="القائمة الجانبية"
        className={cn(
          "fixed inset-y-0 right-0 z-50 flex w-72 flex-col border-l border-slate-200 bg-background p-5 shadow-2xl transition-transform duration-200 ease-out lg:hidden",
          mobileOpen ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="mb-6 flex items-center justify-between border-b border-slate-200 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center overflow-hidden rounded-xl border border-slate-200/90 bg-white p-1 shadow-[0_3px_12px_rgba(30,30,30,0.1)]">
              <img
                src={pixelLogo}
                alt=""
                aria-hidden="true"
                className="size-full object-contain"
              />
            </span>
            <span className="text-base font-bold text-foreground">
              فريق بكسل ✦
            </span>
          </div>
          <button
            type="button"
            onClick={closeMobile}
            aria-label="إغلاق القائمة الجانبية"
            className="rounded-lg p-1.5 text-muted hover:bg-secondary hover:text-foreground"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 space-y-1">
          {LANDING_NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={closeMobile}
              className="flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-muted transition-colors hover:bg-secondary hover:text-accent"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="mt-6 space-y-2.5 border-t border-slate-200 pt-4">
          <Link
            to="/bookslist"
            onClick={closeMobile}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-secondary px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-accent/40 hover:text-accent"
          >
            <BookOpenText size={16} aria-hidden="true" />
            <span>تصفح الكتب للطباعة</span>
          </Link>
          <Link
            to={account ? "/profile" : "/auth/login/user"}
            onClick={closeMobile}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-medium text-on-accent transition-colors hover:bg-accent-hover"
          >
            <LogIn size={16} aria-hidden="true" />
            <span>{account ? "الذهاب إلى حسابي" : "تسجيل الدخول"}</span>
          </Link>
        </div>
      </aside>
    </>
  );
}
