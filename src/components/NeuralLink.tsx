"use client";

import { BrainCircuit, Zap, Workflow } from "lucide-react";
import { useLocale } from "@/components/LocaleProvider";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import BrainOrbs3D from "./BrainOrbs3D";
import { GlowOrb } from "./Decorative";
import { SOLUTIONS } from "@/lib/solutions";

const SIGNALS = [
  {
    icon: BrainCircuit,
    titleKey: "neural_signal_0_title",
    descKey: "neural_signal_0_desc",
  },
  {
    icon: Zap,
    titleKey: "neural_signal_1_title",
    descKey: "neural_signal_1_desc",
  },
  {
    icon: Workflow,
    titleKey: "neural_signal_2_title",
    descKey: "neural_signal_2_desc",
  },
] as const;

export default function NeuralLink() {
  const { t } = useLocale();

  return (
    <section id="neural" className="relative scroll-mt-24 overflow-hidden py-16 sm:py-32">
      <GlowOrb color="electric" className="-right-52 top-10 h-[520px] w-[520px]" opacity={0.12} />
      <GlowOrb color="tech" className="-left-40 bottom-0 h-[420px] w-[420px]" opacity={0.1} />

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 sm:gap-12 sm:px-6 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="flex min-w-0 flex-col gap-8">
          <SectionHeading
            align="left"
            eyebrow={t("neural_eyebrow")}
            title={
              <>
                {t("neural_title")}
              </>
            }
            sub={t("neural_sub")}
          />

          <div className="flex flex-col gap-4">
            {SIGNALS.map((signal, i) => {
              const Icon = signal.icon;
              return (
                <Reveal key={signal.titleKey} delay={i * 0.08}>
                  <div className="group flex items-start gap-4 rounded-2xl border border-slate-900/10 bg-surface/60 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-electric/40 hover:shadow-card">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-electric/25 bg-electric/10 text-electric">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="flex flex-col gap-1">
                      <span className="font-display text-base font-bold tracking-tight text-mist">
                        {t(signal.titleKey)}
                      </span>
                      <span className="text-sm leading-relaxed text-mist/65">
                        {t(signal.descKey)}
                      </span>
                    </span>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>

        <Reveal delay={0.15} className="relative h-[440px] min-w-0 sm:h-[520px] lg:h-[620px]">
          <div className="absolute inset-0 bg-transparent">
            <BrainOrbs3D />
          </div>
          <p className="pointer-events-none absolute bottom-2 right-4 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-mist/40">
            {t("neural_one_brain").replace("{{count}}", String(SOLUTIONS.length))}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
