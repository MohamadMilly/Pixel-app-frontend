import { ExternalLink, Send } from "lucide-react";
import { Heading } from "../../../shared/components/ui/Heading";
import { LANDING_LINKS } from "./landingData";
import { Reveal } from "./Reveal";

/** Highlighted Telegram community callout banner. */
export function LandingTelegramBanner() {
  return (
    <section dir="rtl" className="py-4 sm:py-6">
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-2xl bg-accent px-6 py-10 text-center text-on-accent shadow-md sm:px-12 sm:py-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -right-16 size-56 rounded-full bg-white/10 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -left-16 size-64 rounded-full bg-white/10 blur-2xl"
            />

            <div className="relative mx-auto max-w-2xl space-y-4">
              <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-xs">
                <Send size={26} aria-hidden="true" />
              </div>

              <Heading level={2} className="text-on-accent">
                أكبر تجمع لطلاب البكالوريا في سوريا ✦
              </Heading>

              <p className="text-base leading-relaxed text-white/90 sm:text-lg">
                أكثر من 30 ألف طالب بانتظارك! انضم الآن للحصول على النوطات،
                الملفات، وحضور المناقشات المباشرة يومياً.
              </p>

              <div className="pt-2">
                <a
                  href={LANDING_LINKS.telegramAddList}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-background px-6 py-2.5 text-sm font-bold text-accent shadow-sm transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-lg sm:text-base"
                >
                  <span>انضم إلى قنوات Pixel</span>
                  <ExternalLink size={16} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
