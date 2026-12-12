import { Link } from "react-router";
import {
  Building2,
  ExternalLink,
  MessageCircleHeart,
  Send,
  UserPlus,
} from "lucide-react";
import { Heading } from "../../../shared/components/ui/Heading";
import { Text } from "../../../shared/components/ui/Text";
import { LANDING_LINKS } from "./landingData";
import { Reveal } from "./Reveal";

function YoutubeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-5 fill-current"
      aria-hidden="true"
    >
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-5 fill-current"
      aria-hidden="true"
    >
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
    </svg>
  );
}

interface LandingCommunitySectionProps {
  isAuthenticated: boolean;
}

/** Share-impact callout (platform onboarding + complaints form) and social links. */
export function LandingCommunitySection({
  isAuthenticated,
}: LandingCommunitySectionProps) {
  return (
    <section id="contact" dir="rtl" className="py-14 sm:py-20">
      <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 rounded-2xl border border-slate-200/90 bg-secondary p-6 shadow-xs sm:p-8 lg:flex-row lg:items-center">
            <div className="max-w-xl space-y-2">
              <Heading level={2}>شاركنا الأثر ✦</Heading>
              <Text>
                سواء كنت طالباً يبحث عن طباعة نوطاته، أو مكتبة ترغب بالانضمام
                إلى منصة بكسل، أو لديك شكوى أو اقتراح تود إيصاله للإدارة، نحن
                هنا للاستماع إليك.
              </Text>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {!isAuthenticated ? (
                <>
                  <Link
                    to="/auth/signup/user"
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent shadow-xs transition-colors hover:bg-accent-hover"
                  >
                    <UserPlus size={16} aria-hidden="true" />
                    <span>تسجيل حساب طالب</span>
                  </Link>
                  <Link
                    to="/auth/signup/library"
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-background px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-accent/40 hover:text-accent"
                  >
                    <Building2 size={16} aria-hidden="true" />
                    <span>تسجيل مكتبة جديدة</span>
                  </Link>
                </>
              ) : (
                <Link
                  to="/bookslist"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent shadow-xs transition-colors hover:bg-accent-hover"
                >
                  <span>تصفح قائمة الكتب</span>
                </Link>
              )}

              <a
                href={LANDING_LINKS.complaintsForm}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-background px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-accent/40 hover:text-accent"
              >
                <MessageCircleHeart size={16} aria-hidden="true" />
                <span>صندوق الشكاوى</span>
                <ExternalLink size={14} aria-hidden="true" />
              </a>
            </div>
          </div>
        </Reveal>

        <Reveal delayMs={80}>
          <div className="rounded-2xl border border-slate-200/90 bg-secondary p-6 shadow-xs sm:p-8">
            <div className="mb-6 space-y-1.5">
              <Heading level={2}>تواصل معنا وتابعنا</Heading>
              <Text>
                انضم إلى عائلتنا على منصات التواصل الاجتماعي لتصلك أحدث
                الشروحات، الملفات، والنصائح الدراسية أولاً بأول.
              </Text>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <a
                href={LANDING_LINKS.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between rounded-2xl border border-slate-200/90 bg-background px-5 py-4 font-semibold text-foreground shadow-2xs transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-red-400 hover:shadow-sm"
              >
                <span className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
                    <YoutubeIcon />
                  </span>
                  <span>يوتيوب</span>
                </span>
                <ExternalLink
                  size={15}
                  aria-hidden="true"
                  className="text-muted group-hover:text-red-600"
                />
              </a>

              <a
                href={LANDING_LINKS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between rounded-2xl border border-slate-200/90 bg-background px-5 py-4 font-semibold text-foreground shadow-2xs transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-pink-400 hover:shadow-sm"
              >
                <span className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-pink-50 text-pink-600">
                    <InstagramIcon />
                  </span>
                  <span>إنستغرام</span>
                </span>
                <ExternalLink
                  size={15}
                  aria-hidden="true"
                  className="text-muted group-hover:text-pink-600"
                />
              </a>

              <a
                href={LANDING_LINKS.telegramAddList}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between rounded-2xl border border-slate-200/90 bg-background px-5 py-4 font-semibold text-foreground shadow-2xs transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-sky-400 hover:shadow-sm"
              >
                <span className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                    <Send size={19} aria-hidden="true" />
                  </span>
                  <span>قنوات التلغرام</span>
                </span>
                <ExternalLink
                  size={15}
                  aria-hidden="true"
                  className="text-muted group-hover:text-sky-600"
                />
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
