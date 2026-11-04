import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { GlowOrb, WireShape } from "./Decorative";
import MobileCarousel from "./MobileCarousel";
import { PILLARS, PROCESS_STEPS, TECH_STACK } from "@/lib/site";

export default function Approach() {
  return (
    <section id="approach" className="relative scroll-mt-24 overflow-hidden py-16 sm:py-32">
      <GlowOrb color="ember" className="right-0 top-16 h-[420px] w-[420px]" opacity={0.1} />
      <GlowOrb color="electric" className="-left-40 bottom-0 h-[500px] w-[500px]" opacity={0.12} />

      <div className="relative mx-auto max-w-6xl px-6">
        <SectionHeading
          eyebrow="Why Yantr"
          title={
            <>
              Built different, so your business{" "}
              <span className="text-gradient-electric">moves faster.</span>
            </>
          }
          sub="We don't pad a portfolio with case studies we don't have yet. Instead, here's exactly how we work — and why companies who work with us get ahead."
        />

        {/* Pillars */}
        <MobileCarousel ariaLabel="Why Yantr pillars" className="mt-14 lg:grid lg:grid-cols-3" interval={3500} observeInView={true}>
          {PILLARS.map((pillar, i) => {
            const Icon = pillar.icon;
            const spanFull = i === 4;
            return (
              <Reveal
                key={pillar.title}
                delay={i * 0.06}
                className={`w-[85%] shrink-0 snap-start ${spanFull ? "sm:col-span-2 lg:col-span-1" : ""}`}
              >
                <div className="group relative flex h-auto flex-col gap-4 overflow-hidden rounded-2xl border border-slate-900/10 bg-surface/60 p-4 transition-all duration-300 hover:-translate-y-1 hover:border-ember/40 hover:shadow-card">
                  <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-ember/10 blur-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                  <div className="flex items-start justify-between gap-4">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-ember/25 bg-ember/10 text-ember">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <p className="font-mono text-[0.62rem] uppercase tracking-[0.25em] text-mist/30">
                      {`0${i + 1}`}
                    </p>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="font-display text-lg font-bold tracking-tight text-mist">
                      {pillar.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-mist/65">{pillar.description}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}

          {/* Process summary card */}
          <Reveal delay={0.1}>
            <div className="relative flex h-full flex-col justify-center gap-4 overflow-hidden rounded-2xl border border-slate-900/10 bg-gradient-to-br from-electric/15 to-tech/5 p-5 lg:p-7">
              <WireShape variant="diamond" color="tech" className="absolute -right-6 -bottom-6 h-28 w-28 opacity-40" />
              <p className="font-mono text-[0.7rem] uppercase tracking-[0.25em] text-tech">
                The Yantr process
              </p>
              <p className="font-display text-xl font-bold leading-snug tracking-tight text-mist">
                A repeatable path from friction to scale — in five focused phases.
              </p>
            </div>
          </Reveal>
        </MobileCarousel>

        {/* Process timeline */}
        <div className="mt-16">
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {PROCESS_STEPS.map((step, i) => (
              <Reveal key={step.name} delay={i * 0.06}>
                <li className="relative flex h-full flex-col gap-3 rounded-2xl border border-slate-900/10 bg-ink/40 p-5 lg:p-6 transition-colors duration-300 hover:border-tech/40">
                  <span className="font-mono text-xs tracking-[0.2em] text-tech/80">{step.step}</span>
                  <h4 className="font-display text-base font-bold text-mist">{step.name}</h4>
                  <p className="text-sm leading-relaxed text-mist/60">{step.description}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>

      {/* Tech stack marquee */}
      <div className="relative mt-20 border-y border-slate-900/10 bg-surface/40 py-6">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-ink to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-ink to-transparent" />
        <div className="marquee flex w-max gap-10 hover:[animation-play-state:paused]">
          {[...TECH_STACK, ...TECH_STACK].map((tech, i) => (
            <span
              key={`${tech}-${i}`}
              className="flex items-center gap-3 whitespace-nowrap font-mono text-sm text-mist/45"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-electric/60" aria-hidden="true" />
              {tech}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
