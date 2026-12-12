import { Link } from "react-router";
import { ArrowLeft, Check, Layers, Sparkles } from "lucide-react";
import { Badge } from "../../../shared/components/ui/Badge";
import { Heading } from "../../../shared/components/ui/Heading";
import { Text } from "../../../shared/components/ui/Text";
import { LANDING_SERVICE_GUIDE, LANDING_SERVICES } from "./landingData";
import { LandingSectionTitle } from "./LandingSectionTitle";
import { Reveal } from "./Reveal";

/** Core educational services grid and free-vs-paid service guide. */
export function LandingServicesSection() {
  return (
    <section id="services" dir="rtl" className="py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <Reveal>
          <LandingSectionTitle
            Icon={Layers}
            title="خدماتنا الأساسية"
            subtitle="نرافقك خطوة بخطوة نحو التفوق من خلال مجموعة متكاملة من الخدمات التعليمية:"
          />
        </Reveal>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {LANDING_SERVICES.map((service, index) => {
            const Icon = service.icon;
            return (
              <Reveal key={service.title} delayMs={index * 60}>
                <article className="flex h-full flex-col rounded-2xl border border-slate-200/90 bg-secondary p-6 shadow-xs transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-accent/35 hover:shadow-md">
                  <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-accent/10 text-accent">
                    <Icon size={22} aria-hidden="true" />
                  </div>
                  <Heading level={3} className="mb-2 text-lg sm:text-xl">
                    {service.title}
                  </Heading>
                  <Text className="text-sm leading-6">{service.description}</Text>
                </article>
              </Reveal>
            );
          })}
        </div>

        <Reveal delayMs={120} className="mt-12">
          <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200/90 bg-secondary p-6 shadow-sm sm:p-8">
            <div className="mb-6 text-center">
              <Heading level={3} className="text-xl sm:text-2xl">
                دليل خدمات بكسل
              </Heading>
              <Text className="mt-1.5 text-sm sm:text-base">
                تعرف على خدماتنا المجانية بالكامل، والخدمات الإضافية التي نقدمها
                بأجور رمزية.
              </Text>
            </div>

            <ul className="divide-y divide-slate-200/80 rounded-2xl border border-slate-200/80 bg-background px-4 sm:px-6">
              {LANDING_SERVICE_GUIDE.map((item) => {
                const isFree = item.tier === "free";
                return (
                  <li
                    key={item.text}
                    className="flex flex-wrap items-center justify-between gap-3 py-4"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={
                          isFree
                            ? "flex size-7 shrink-0 items-center justify-center rounded-full bg-success-surface text-success"
                            : "flex size-7 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent"
                        }
                      >
                        {isFree ? (
                          <Check size={15} aria-hidden="true" />
                        ) : (
                          <Sparkles size={14} aria-hidden="true" />
                        )}
                      </span>
                      <span className="text-sm font-medium text-foreground sm:text-base">
                        {item.text}
                      </span>
                      {item.isPrintRelated && (
                        <Link
                          to="/bookslist"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                        >
                          <span>اطلب الطباعة</span>
                          <ArrowLeft size={13} aria-hidden="true" />
                        </Link>
                      )}
                    </div>

                    <Badge
                      variant={isFree ? "success" : "default"}
                      className={
                        isFree
                          ? "px-3 py-0.5 text-xs"
                          : "border-accent/25 bg-accent/10 px-3 py-0.5 text-xs text-accent"
                      }
                    >
                      {isFree ? "مجاني" : "خدمة مدفوعة"}
                    </Badge>
                  </li>
                );
              })}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
