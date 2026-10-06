import { ArrowUpRight } from "lucide-react";
import Reveal from "./Reveal";
import { GlowOrb, GridBackdrop, WireShape } from "./Decorative";

export default function CtaBand() {
  return (
    <section id="cta" className="relative overflow-hidden py-24 sm:py-32">
      <GridBackdrop />
      <GlowOrb color="electric" className="left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2" opacity={0.2} />
      <GlowOrb color="ember" className="-left-24 bottom-0 h-72 w-72" opacity={0.12} />
      <GlowOrb color="tech" className="-right-24 top-0 h-72 w-72" opacity={0.12} />

      <div className="relative mx-auto flex max-w-4xl flex-col items-center gap-8 px-6 text-center">
        <WireShape variant="orb" color="tech" className="h-24 w-24 animate-float-slow opacity-70" />

        <Reveal>
          <h2 className="font-display text-balance text-4xl font-bold leading-[1.1] tracking-tight text-mist sm:text-6xl">
            Your growth curve is <span className="text-gradient-electric">waiting.</span>
          </h2>
        </Reveal>

        <Reveal delay={0.1}>
          <p className="max-w-2xl text-balance text-base leading-relaxed text-mist/70 sm:text-xl">
            Every day spent running on ordinary software is a day your competition gets further
            ahead. Let&apos;s build the system that makes your business move faster.
          </p>
        </Reveal>

        <Reveal delay={0.2} className="flex flex-wrap items-center justify-center gap-4">
          <a
            href="#contact"
            className="group inline-flex items-center gap-2 rounded-full bg-ember px-8 py-4 text-sm font-semibold text-ink transition-all hover:shadow-glow-ember hover:brightness-110"
          >
            Talk to Us
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
          <a
            href="#services"
            className="inline-flex items-center gap-2 rounded-full border border-slate-900/15 bg-white px-8 py-4 text-sm font-semibold text-mist shadow-sm transition-colors hover:border-electric/60 hover:bg-[#0052CC]/5"
          >
            Explore services
          </a>
        </Reveal>

        <Reveal delay={0.3}>
          <p className="font-mono text-[0.7rem] uppercase tracking-[0.3em] text-mist/40">
            free consultation · no obligation · fast reply
          </p>
        </Reveal>
      </div>
    </section>
  );
}
