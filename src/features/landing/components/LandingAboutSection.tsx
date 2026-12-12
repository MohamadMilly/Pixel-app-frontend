import { Award, Compass, Eye, Info, Target } from "lucide-react";
import { cn } from "../../../lib/cn";
import { Heading } from "../../../shared/components/ui/Heading";
import { Text } from "../../../shared/components/ui/Text";
import {
  LANDING_STORY,
  LANDING_STRATEGIC_GOALS,
  LANDING_VALUES,
} from "./landingData";
import { LandingSectionTitle } from "./LandingSectionTitle";
import { Reveal } from "./Reveal";

/** Story, vision, achievements, core values, and strategic goals section. */
export function LandingAboutSection() {
  return (
    <section id="about" dir="rtl" className="py-14 sm:py-20">
      <div className="mx-auto max-w-6xl space-y-14 px-4 sm:px-8">
        <Reveal>
          <LandingSectionTitle Icon={Info} title="قصتنا: من نحن؟" className="mb-6" />
          <div className="space-y-4 rounded-2xl border border-slate-200/90 bg-secondary p-6 shadow-xs sm:p-8">
            {LANDING_STORY.paragraphs.map((paragraph) => (
              <Text key={paragraph} className="text-base leading-8 text-foreground/90">
                {paragraph}
              </Text>
            ))}
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Reveal delayMs={40}>
            <article className="flex h-full flex-col rounded-2xl border border-slate-200/90 bg-secondary p-6 shadow-xs sm:p-8">
              <div className="mb-4 flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
                  <Eye size={20} aria-hidden="true" />
                </span>
                <Heading level={3} className="text-xl sm:text-2xl">
                  رؤيتنا ✦
                </Heading>
              </div>
              <div className="space-y-3">
                {LANDING_STORY.vision.map((item) => (
                  <Text key={item} className="text-sm leading-7 sm:text-base">
                    {item}
                  </Text>
                ))}
              </div>
            </article>
          </Reveal>

          <Reveal delayMs={90}>
            <article className="flex h-full flex-col rounded-2xl border border-slate-200/90 bg-secondary p-6 shadow-xs sm:p-8">
              <div className="mb-4 flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
                  <Award size={20} aria-hidden="true" />
                </span>
                <Heading level={3} className="text-xl sm:text-2xl">
                  أبرز إنجازاتنا ✦
                </Heading>
              </div>
              <ul className="list-disc space-y-2.5 pr-5 text-sm leading-7 text-muted sm:text-base">
                {LANDING_STORY.achievements.map((achievement) => (
                  <li key={achievement}>{achievement}</li>
                ))}
              </ul>
            </article>
          </Reveal>
        </div>

        <Reveal>
          <LandingSectionTitle Icon={Compass} title="قيمنا الأساسية ✦" className="mb-6" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {LANDING_VALUES.map((value) => {
              const Icon = value.icon;
              return (
                <article
                  key={value.title}
                  className={cn(
                    "rounded-2xl border border-slate-200/90 border-r-4 bg-secondary p-5 shadow-xs transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-md",
                    value.accentBorderClass,
                  )}
                >
                  <div className="mb-2.5 flex items-center gap-2.5">
                    <span className="flex size-8 items-center justify-center rounded-lg bg-background text-accent shadow-2xs">
                      <Icon size={17} aria-hidden="true" />
                    </span>
                    <Heading level={3} className="text-lg">
                      {value.title}
                    </Heading>
                  </div>
                  <Text className="text-sm leading-6">{value.description}</Text>
                </article>
              );
            })}
          </div>
        </Reveal>

        <Reveal>
          <LandingSectionTitle
            Icon={Target}
            title="أهدافنا الاستراتيجية"
            className="mb-6"
          />
          <ol className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {LANDING_STRATEGIC_GOALS.map((goal, idx) => (
              <li
                key={goal}
                className="flex items-start gap-3.5 rounded-2xl border border-slate-200/90 bg-secondary p-5 shadow-xs transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-accent/35 hover:shadow-sm"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-accent text-xs font-bold text-on-accent">
                  {idx + 1}
                </span>
                <p className="text-sm leading-6 font-medium text-foreground/90">
                  {goal}
                </p>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
