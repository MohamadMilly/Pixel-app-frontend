import { BookMarked, ExternalLink, Heart } from "lucide-react";
import { Heading } from "../../../shared/components/ui/Heading";
import { Text } from "../../../shared/components/ui/Text";
import { LANDING_INITIATIVES, LANDING_SUBJECTS } from "./landingData";
import { LandingSectionTitle } from "./LandingSectionTitle";
import { Reveal } from "./Reveal";

/** Baccalaureate subjects and sub-initiatives section over the secondary surface. */
export function LandingSubjectsSection() {
  return (
    <section
      id="subjects"
      dir="rtl"
      className="mt-10 border-y border-slate-200/80 bg-secondary py-14 sm:mt-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <Reveal>
          <LandingSectionTitle
            Icon={BookMarked}
            title="المواد الدراسية"
            subtitle="قنوات متخصصة لكل مادة بإشراف مدرّسين متطوعين لمتابعة المنهاج والإجابة عن الأسئلة."
          />
        </Reveal>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {LANDING_SUBJECTS.map((subject, index) => (
            <Reveal key={subject.name} delayMs={index * 45}>
              <a
                href={subject.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col justify-between rounded-2xl border border-slate-200/90 bg-background p-5 shadow-xs transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-md"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span
                      aria-hidden="true"
                      className="size-3 rounded-full"
                      style={{ backgroundColor: subject.accentColor }}
                    />
                    <ExternalLink
                      size={15}
                      aria-hidden="true"
                      className="text-muted transition-colors group-hover:text-accent"
                    />
                  </div>

                  <Heading
                    level={3}
                    className="text-lg transition-colors group-hover:text-accent"
                  >
                    {subject.name}
                  </Heading>
                </div>

                <p className="mt-2 text-sm font-medium text-muted">
                  {subject.teacher}
                </p>
              </a>
            </Reveal>
          ))}
        </div>

        <Reveal delayMs={100} className="mt-14">
          <LandingSectionTitle
            Icon={Heart}
            title="المبادرات الفرعية"
            className="mb-6"
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {LANDING_INITIATIVES.map((initiative) => (
              <a
                key={initiative.title}
                href={initiative.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start justify-between gap-4 rounded-2xl border border-slate-200/90 bg-background p-6 shadow-xs transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-md"
              >
                <div className="space-y-1.5">
                  <Heading
                    level={3}
                    className="text-lg transition-colors group-hover:text-accent sm:text-xl"
                  >
                    {initiative.title}
                  </Heading>
                  <Text className="text-sm leading-6">
                    {initiative.description}
                  </Text>
                </div>
                <ExternalLink
                  size={17}
                  aria-hidden="true"
                  className="mt-1 shrink-0 text-muted transition-colors group-hover:text-accent"
                />
              </a>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
