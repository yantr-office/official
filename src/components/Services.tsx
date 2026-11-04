import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { GlowOrb, WireShape } from "./Decorative";
import MobileCarousel from "./MobileCarousel";
import { SERVICES, UMBRELLA_COPY, type Service } from "@/lib/site";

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

function ServiceCard({ service, index, tone }: { service: Service; index: number; tone: "electric" | "tech" | "ember" }) {
  return (
    <Reveal
      delay={index % 3 * 0.08}
      className="group relative flex h-auto flex-col gap-4 overflow-hidden rounded-2xl border border-slate-900/10 bg-surface/60 p-4 transition-all duration-300 hover:-translate-y-1 hover:border-electric/40 hover:shadow-card"
    >
      <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-electric/20 blur-3xl" />
      </div>

      <div className="flex items-start justify-between gap-4">
        <ServiceIcon icon={service.icon} tone={tone} />
        <ArrowUpRight className="h-5 w-5 text-mist/30 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-tech" />
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="font-display text-lg font-bold tracking-tight text-mist">{service.title}</h3>
        <p className="line-clamp-2 font-mono text-[0.7rem] uppercase tracking-[0.18em] text-tech/90">{service.tagline}</p>
      </div>

      <p className="line-clamp-3 text-sm leading-relaxed text-mist/65">{service.description}</p>

      <Deliverables items={service.deliverables} />

      <p className="mt-auto flex items-start gap-2 border-t border-slate-900/10 pt-4 text-sm font-medium text-ember">
        <span aria-hidden="true">→</span>
        {service.outcome}
      </p>
    </Reveal>
  );
}

export default function Services() {
  const featured = SERVICES.find((s) => s.featured)!;
  const rest = SERVICES.filter((s) => !s.featured);
  const tones: ("electric" | "tech" | "ember")[] = ["electric", "tech", "ember"];

  return (
    <section id="services" className="relative scroll-mt-24 overflow-hidden py-16 sm:py-32">
      <GlowOrb color="electric" className="-left-52 top-24 h-[520px] w-[520px]" opacity={0.14} />
      <GlowOrb color="tech" className="-right-40 top-1/2 h-[460px] w-[460px]" opacity={0.09} />

      <div className="relative mx-auto max-w-6xl px-6">
        <SectionHeading
          eyebrow="What we build"
          title={
            <>
              Seven ways we plug into your stack{" "}
              <span className="text-gradient-electric">and make it stronger.</span>
            </>
          }
          sub={UMBRELLA_COPY}
        />

        <div className="mt-6 flex flex-col gap-6">
          {/* Featured / umbrella card */}
          <Reveal>
            <article className="group relative overflow-hidden rounded-3xl border border-slate-900/10 bg-surface/70 p-8 transition-colors duration-300 hover:border-electric/40 sm:p-10">
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-electric/15 opacity-70 blur-3xl transition-opacity duration-500 group-hover:opacity-100" />
                <WireShape
                  variant="orb"
                  color="tech"
                  className="absolute -right-10 top-1/2 hidden h-64 w-64 -translate-y-1/2 animate-float-slow opacity-60 lg:block"
                />
              </div>

              <div className="relative grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-center">
                <div className="flex flex-col gap-5">
                  <div className="flex items-center gap-3">
                    <ServiceIcon icon={featured.icon} tone="electric" />
                    <span className="rounded-full border border-electric/30 bg-electric/10 px-3 py-1 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-electric">
                      Flagship
                    </span>
                  </div>
                  <div className="flex flex-col gap-2">
                    <h3 className="font-display text-2xl font-bold tracking-tight text-mist sm:text-3xl">
                      {featured.title}
                    </h3>
                    <p className="font-mono text-[0.72rem] uppercase tracking-[0.18em] text-tech/90">
                      {featured.tagline}
                    </p>
                  </div>
                  <p className="max-w-lg text-sm leading-relaxed text-mist/65 sm:text-base">
                    {featured.description}
                  </p>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {featured.deliverables.map((d) => (
                      <div
                        key={d}
                        className="rounded-xl border border-slate-900/10 bg-ink/40 px-4 py-3 text-xs leading-snug text-mist/70"
                      >
                        {d}
                      </div>
                    ))}
                  </div>
                  <p className="flex items-center gap-2 border-t border-slate-900/10 pt-4 text-sm font-medium text-ember">
                    <span aria-hidden="true">→</span>
                    {featured.outcome}
                  </p>
                </div>
              </div>
            </article>
          </Reveal>

          {/* The remaining six */}
          <MobileCarousel
            ariaLabel="More services"
            className="items-start md:items-stretch md:grid md:grid-cols-2 md:overflow-visible md:snap-none lg:grid-cols-3"
          >
            {rest.map((service, i) => (
              <div key={service.slug} className="h-full w-[85%] shrink-0 snap-start sm:w-[70%] md:w-auto">
                <ServiceCard service={service} index={i} tone={tones[i % tones.length]} />
              </div>
            ))}
          </MobileCarousel>
        </div>
      </div>
    </section>
  );
}
