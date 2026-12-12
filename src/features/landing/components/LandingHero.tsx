import { Link } from "react-router";
import { ArrowLeft, BookOpenText, ExternalLink, Sparkles } from "lucide-react";
import { Badge } from "../../../shared/components/ui/Badge";
import { Heading } from "../../../shared/components/ui/Heading";
import { Text } from "../../../shared/components/ui/Text";
import { LANDING_LINKS, LANDING_STATS } from "./landingData";
import { Reveal } from "./Reveal";

interface LandingHeroProps {
  isAuthenticated: boolean;
}

/** Hero section introducing Pixel Educational Team and linking to the printing platform. */
export function LandingHero({ isAuthenticated }: LandingHeroProps) {
  return (
    <section
      id="top"
      dir="rtl"
      className="relative overflow-hidden border-b border-slate-200/80 py-14 sm:py-20 lg:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-72 max-w-4xl rounded-full bg-accent/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-8">
        <Reveal className="mx-auto max-w-3xl text-center">
          <div className="mb-5 flex justify-center">
            <Badge className="gap-1.5 border-slate-200 bg-secondary px-3.5 py-1.5 text-xs font-semibold text-accent sm:text-sm">
              <Sparkles size={15} aria-hidden="true" />
              <span>مبادرة شبابية منذ عام 2021 · البكالوريا السورية</span>
            </Badge>
          </div>

          <Heading
            level={1}
            className="text-[clamp(2rem,4.2vw,3.35rem)] leading-tight text-foreground"
          >
            فريق بكسل التعليمي
          </Heading>

          <p className="mt-2 text-sm font-semibold tracking-wider text-accent uppercase sm:text-base">
            Pixel Educational Team
          </p>

          <Text className="mx-auto mt-5 max-w-2xl text-base leading-relaxed sm:text-lg">
            نرافق طلاب الشهادة الثانوية (البكالوريا) في سوريا خطوة بخطوة نحو
            التفوق عبر شروحات مرئية، نوطات وملفات دراسية، غرف مناقشة تفاعلية،
            وإمكانية طلب طباعة النوطات والكتب من المكتبات المعتمدة بسهولة.
          </Text>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/bookslist"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-accent px-6 py-2.5 text-sm font-semibold text-on-accent shadow-xs transition-[background-color,transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:bg-accent-hover hover:shadow-md sm:text-base"
            >
              <BookOpenText size={18} aria-hidden="true" />
              <span>تصفح الكتب والنوطات للطباعة</span>
            </Link>

            <a
              href={LANDING_LINKS.telegramAddList}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-secondary px-5 py-2.5 text-sm font-semibold text-foreground transition-[border-color,background-color,transform] duration-150 hover:-translate-y-0.5 hover:border-accent/40 hover:text-accent sm:text-base"
            >
              <span>انضم إلى قنوات Telegram</span>
              <ExternalLink size={16} aria-hidden="true" />
            </a>

            {!isAuthenticated && (
              <Link
                to="/auth/signup/user"
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold text-accent transition-colors hover:bg-secondary"
              >
                <span>إنشاء حساب طالب</span>
                <ArrowLeft size={16} aria-hidden="true" />
              </Link>
            )}
          </div>
        </Reveal>

        <Reveal delayMs={100} className="mx-auto mt-12 max-w-4xl">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {LANDING_STATS.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200/90 bg-secondary px-5 py-5 text-center shadow-xs transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-accent/35 hover:shadow-sm"
              >
                <p className="text-2xl font-bold text-accent sm:text-3xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm font-medium text-muted">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
