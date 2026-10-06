import { ArrowUpRight, ArrowDown } from "lucide-react";
import Hero3D from "./Hero3D";
import { GlowOrb, GridBackdrop } from "./Decorative";
import Reveal from "./Reveal";

export default function Hero() {
  return (
    <section id="top" className="relative overflow-hidden">
      <GridBackdrop />
      <GlowOrb color="electric" className="-top-40 left-1/2 h-[560px] w-[560px] -translate-x-1/2" opacity={0.16} />
      <GlowOrb color="tech" className="top-1/3 -right-40 h-[420px] w-[420px]" opacity={0.1} />

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-6 pb-16 pt-32 sm:pt-36 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6 lg:pb-24 lg:pt-44">
        {/* Copy column */}
        <div className="flex flex-col items-start gap-7">
          <Reveal>
            <p className="inline-flex items-center gap-2.5 rounded-full border border-slate-900/10 bg-surface px-4 py-1.5 font-mono text-[0.68rem] uppercase tracking-[0.25em] text-mist/70">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-tech opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-tech" />
              </span>
              Yantr · India
            </p>
          </Reveal>

          <Reveal delay={0.08}>
            <h1 className="font-display text-balance text-4xl font-bold leading-[1.05] tracking-tight text-mist sm:text-6xl lg:text-[4.2rem]">
              We don&apos;t build ordinary solutions.{" "}
              <span className="text-gradient-electric">We build the ones that make businesses grow fast.</span>
            </h1>
          </Reveal>

          <Reveal delay={0.16}>
            <p className="max-w-xl text-balance text-base leading-relaxed text-mist/65 sm:text-lg">
              Yantr engineers the most optimal, high-performance technology solutions —
              custom software, AI, cloud, SaaS, and websites — plugged into your exact workflow and
              built to scale aggressively.
            </p>
          </Reveal>

          <Reveal delay={0.24} className="flex flex-wrap items-center gap-4">
            <a
              href="#contact"
              className="group inline-flex items-center gap-2 rounded-full bg-ember px-7 py-3.5 text-sm font-semibold text-ink transition-all hover:shadow-glow-ember hover:brightness-110"
            >
              Let&apos;s Build
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
            <a
              href="#services"
              className="inline-flex items-center gap-2 rounded-full border border-slate-900/15 bg-white px-7 py-3.5 text-sm font-semibold text-mist shadow-sm transition-colors hover:border-electric/60 hover:bg-[#0052CC]/5"
            >
              See what we do
            </a>
          </Reveal>

          <Reveal delay={0.32}>
            <p className="font-mono text-[0.68rem] uppercase tracking-[0.22em] text-tech/80">
              custom software · AI · cloud · SaaS · web
            </p>
          </Reveal>
        </div>

        {/* 3D column */}
        <Reveal delay={0.15} className="relative h-[280px] sm:h-[380px] lg:h-[540px]">
          <div className="absolute inset-0">
            <Hero3D />
          </div>
          <p className="absolute bottom-2 right-4 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-mist/40">
            growth lattice · live
          </p>
        </Reveal>
      </div>

      <a
        href="#about"
        aria-label="Scroll to About"
        className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 text-mist/40 transition-colors hover:text-tech lg:block"
      >
        <ArrowDown className="h-5 w-5 animate-bounce" />
      </a>
    </section>
  );
}
