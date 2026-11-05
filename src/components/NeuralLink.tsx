import { BrainCircuit, Zap, Workflow } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import BrainOrbs3D from "./BrainOrbs3D";
import { GlowOrb } from "./Decorative";
import { SOLUTIONS } from "@/lib/solutions";

const SIGNALS = [
  {
    icon: BrainCircuit,
    title: "Mapped to your mind",
    description:
      "We model your exact workflow first — then wire software, AI, and automation directly into it.",
  },
  {
    icon: Zap,
    title: "Live current, not static tools",
    description:
      "Signals flow both ways. Your systems react the moment something changes — orders, stock, customers.",
  },
  {
    icon: Workflow,
    title: "Human stays in control",
    description:
      "Automation handles the repetitive; your team makes the calls. Every wire has an off-switch you own.",
  },
] as const;

export default function NeuralLink() {
  return (
    <section id="neural" className="relative scroll-mt-24 overflow-hidden py-16 sm:py-32">
      <GlowOrb color="electric" className="-right-52 top-10 h-[520px] w-[520px]" opacity={0.12} />
      <GlowOrb color="tech" className="-left-40 bottom-0 h-[420px] w-[420px]" opacity={0.1} />

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 sm:gap-12 sm:px-6 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="flex min-w-0 flex-col gap-8">
          <SectionHeading
            align="left"
            eyebrow="Human + machine"
            title={
              <>
                Wired into <span className="text-gradient-electric">how you think.</span>
              </>
            }
            sub="Like a neural interface for your business — Yantr connects software, AI, and cloud straight into your team's workflow, with electricity you can feel in the numbers."
          />

          <div className="flex flex-col gap-4">
            {SIGNALS.map((signal, i) => {
              const Icon = signal.icon;
              return (
                <Reveal key={signal.title} delay={i * 0.08}>
                  <div className="group flex items-start gap-4 rounded-2xl border border-slate-900/10 bg-surface/60 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-electric/40 hover:shadow-card">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-electric/25 bg-electric/10 text-electric">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="flex flex-col gap-1">
                      <span className="font-display text-base font-bold tracking-tight text-mist">
                        {signal.title}
                      </span>
                      <span className="text-sm leading-relaxed text-mist/65">
                        {signal.description}
                      </span>
                    </span>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>

        <Reveal delay={0.15} className="relative h-[440px] min-w-0 sm:h-[520px] lg:h-[620px]">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_52%_38%,rgba(218,229,245,0.58),rgba(245,248,253,0.18)_48%,transparent_76%)]">
            <BrainOrbs3D />
          </div>
          <p className="pointer-events-none absolute bottom-2 right-4 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-mist/40">
            one brain · {SOLUTIONS.length} solutions
          </p>
        </Reveal>
      </div>
    </section>
  );
}
