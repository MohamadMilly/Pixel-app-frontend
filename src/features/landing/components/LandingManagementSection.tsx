import { Users } from "lucide-react";
import { Heading } from "../../../shared/components/ui/Heading";
import { LANDING_MANAGEMENT } from "./landingData";
import { LandingSectionTitle } from "./LandingSectionTitle";
import { Reveal } from "./Reveal";

/** Management leadership team grid. */
export function LandingManagementSection() {
  return (
    <section
      id="management"
      dir="rtl"
      className="border-t border-slate-200/80 bg-secondary py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <Reveal>
          <LandingSectionTitle
            Icon={Users}
            title="كادر الإدارة ✦"
            subtitle="الفريق الإداري والتنفيذي الذي يقود المبادرة وينسق العمل التطوعي والعلمي."
          />
        </Reveal>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {LANDING_MANAGEMENT.map((member, index) => {
            const Icon = member.icon;
            return (
              <Reveal key={`${member.name}-${member.role}`} delayMs={index * 45}>
                <article className="flex h-full flex-col items-center rounded-2xl border border-slate-200/90 bg-background p-6 text-center shadow-xs transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-accent/35 hover:shadow-md">
                  <span className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-secondary text-accent">
                    <Icon size={22} aria-hidden="true" />
                  </span>

                  <Heading level={3} className="text-lg">
                    {member.name}
                  </Heading>

                  <p className="mt-2 rounded-xl bg-secondary px-3.5 py-1.5 text-sm font-medium text-muted">
                    {member.role}
                  </p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
