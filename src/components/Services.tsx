"use client";

import { Braces, Server, BrainCircuit, Layers, Boxes, CloudCog, Globe, type LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";
import { useLocale } from "@/components/LocaleProvider";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { GlowOrb } from "./Decorative";
import MobileCarousel from "./MobileCarousel";
import { BRAVURA_SERVICE_ORDER, type ServiceSlug } from "@/lib/site";

const SERVICE_ICONS: Record<ServiceSlug, { icon: LucideIcon; tone: "electric" | "tech" | "ember" }> = {
  custom_software: { icon: Braces, tone: "electric" },
  it_services: { icon: Server, tone: "tech" },
  ai_services: { icon: BrainCircuit, tone: "ember" },
  saas_products: { icon: Layers, tone: "electric" },
  inventory_management: { icon: Boxes, tone: "tech" },
  cloud_computing: { icon: CloudCog, tone: "ember" },
  web_development: { icon: Globe, tone: "electric" },
} as const;

function ServiceIcon({ icon: Icon, tone }: { icon: LucideIcon; tone: "electric" | "tech" | "ember" }) {
  const tones = {
    electric: "border-electric/30 bg-electric/10 text-electric",
    tech: "border-tech/30 bg-tech/10 text-tech",
    ember: "border-ember/30 bg-ember/10 text-ember",
  };
  return (
    <span
      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${tones[tone]}`}
    >
      <Icon className="h-6 w-6" aria-hidden="true" />
    </span>
  );
}

function Deliverables({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-col gap-2">
      {items.map((item, i) => (
        <li key={item} className={`flex items-start gap-2.5 text-sm text-mist/65 ${i >= 3 ? "hidden md:flex" : ""}`}>
          <span className="mt-[7px] inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-tech" aria-hidden="true" />
          {item}
        </li>
      ))}
    </ul>
  );
}

function ServiceCard({ slug, index, tone }: { slug: ServiceSlug; index: number; tone: "electric" | "tech" | "ember" }) {
  const { t } = useLocale();
  const iconInfo = SERVICE_ICONS[slug];

  return (
    <Reveal
      delay={index % 3 * 0.08}
      className="group relative flex h-auto flex-col gap-4 overflow-hidden rounded-2xl border border-slate-900/10 bg-surface/60 p-4 transition-all duration-300 hover:-translate-y-1 hover:border-electric/40 hover:shadow-card"
    >
      <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-electric/20 blur-3xl" />
      </div>

      <div className="flex items-start justify-between gap-4">
        <ServiceIcon icon={iconInfo.icon} tone={tone} />
        <ArrowUpRight className="h-5 w-5 text-mist/30 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-tech" />
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="font-display text-lg font-bold tracking-tight text-mist">
          {t(`service_${slug}_title`)}
        </h3>
        <p className="line-clamp-2 font-mono text-[0.7rem] uppercase tracking-[0.18em] text-tech/90">
          {t(`service_${slug}_tagline`)}
        </p>
      </div>

      <p className="line-clamp-3 text-sm leading-relaxed text-mist/65">
        {t(`service_${slug}_description`)}
      </p>

      <Deliverables items={[
        t(`service_${slug}_deliverable_0`),
        t(`service_${slug}_deliverable_1`),
        t(`service_${slug}_deliverable_2`),
      ]} />

      <p className="mt-auto flex items-start gap-2 border-t border-slate-900/10 pt-4 text-sm font-medium text-ember">
        <span aria-hidden="true">→</span>
        {t(`service_${slug}_outcome`)}
      </p>
    </Reveal>
  );
}

export default function Services() {
  const { t } = useLocale();
  const tones: ("electric" | "tech" | "ember")[] = ["electric", "tech", "ember"];

  return (
    <section id="services" className="relative scroll-mt-24 overflow-hidden py-16 sm:py-32">
      <GlowOrb color="electric" className="-left-52 top-24 h-[520px] w-[520px]" opacity={0.14} />
      <GlowOrb color="tech" className="-right-40 top-1/2 h-[460px] w-[460px]" opacity={0.09} />

      <div className="relative mx-auto max-w-6xl px-6">
        <SectionHeading
          eyebrow={t("services_eyebrow")}
          title={t("services_title")}
          sub={t("services_sub")}
        />

        <MobileCarousel
          ariaLabel="Services"
          className="mt-6 items-start md:items-stretch md:grid md:grid-cols-2 md:overflow-visible md:snap-none lg:grid-cols-3"
        >
          {BRAVURA_SERVICE_ORDER.map((slug, i) => (
            <div key={slug} className="h-full w-[85%] shrink-0 snap-start sm:w-[70%] md:w-auto">
              <ServiceCard slug={slug} index={i} tone={tones[i % tones.length]} />
            </div>
          ))}
        </MobileCarousel>
      </div>
    </section>
  );
}
