"use client";

import { Zap, ShieldCheck, TrendingUp, Cpu, Headset } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { useLocale } from "@/components/LocaleProvider";
import { GlowOrb, WireShape } from "./Decorative";
import MobileCarousel from "./MobileCarousel";

const PILLAR_KEYS = [
  { key: "pillar_speed", icon: Zap },
  { key: "pillar_quality", icon: ShieldCheck },
  { key: "pillar_growth", icon: TrendingUp },
  { key: "pillar_stack", icon: Cpu },
  { key: "pillar_support", icon: Headset },
] as const;

const PROCESS_KEYS = [
  { step: "01", nameKey: "approach_step_01_name", descKey: "approach_step_01_desc" },
  { step: "02", nameKey: "approach_step_02_name", descKey: "approach_step_02_desc" },
  { step: "03", nameKey: "approach_step_03_name", descKey: "approach_step_03_desc" },
  { step: "04", nameKey: "approach_step_04_name", descKey: "approach_step_04_desc" },
  { step: "05", nameKey: "approach_step_05_name", descKey: "approach_step_05_desc" },
] as const;

export default function Approach() {
  const { t } = useLocale();

  return (
    <section id="approach" className="relative scroll-mt-24 overflow-hidden py-16 sm:py-32">
      <GlowOrb color="ember" className="right-0 top-16 h-[420px] w-[420px]" opacity={0.1} />
      <GlowOrb color="electric" className="-left-40 bottom-0 h-[500px] w-[500px]" opacity={0.12} />

      <div className="relative mx-auto max-w-6xl px-6">
        <SectionHeading
          eyebrow={t("approach_eyebrow")}
          title={t("approach_title")}
          sub={t("approach_sub")}
        />

        <MobileCarousel ariaLabel="Why Yantr pillars" className="mt-14 lg:grid lg:grid-cols-3" interval={3500} observeInView={true}>
          {PILLAR_KEYS.map(({ key, icon: Icon }, i) => {
            const spanFull = i === 4;
            return (
              <Reveal
                key={key}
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
                      {t(`${key}_title`)}
                    </h3>
                    <p className="text-sm leading-relaxed text-mist/65">{t(`${key}_desc`)}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}

          <Reveal delay={0.1}>
            <div className="relative flex h-full flex-col justify-center gap-4 overflow-hidden rounded-2xl border border-slate-900/10 bg-gradient-to-br from-electric/15 to-tech/5 p-5 lg:p-7">
              <WireShape variant="diamond" color="tech" className="absolute -right-6 -bottom-6 h-28 w-28 opacity-40" />
              <p className="font-mono text-[0.7rem] uppercase tracking-[0.25em] text-tech">
                {t("approach_process_title")}
              </p>
              <p className="font-display text-xl font-bold leading-snug tracking-tight text-mist">
                {t("approach_process_sub")}
              </p>
            </div>
          </Reveal>
        </MobileCarousel>

        <div className="mt-16">
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {PROCESS_KEYS.map((step, i) => (
              <Reveal key={step.nameKey} delay={i * 0.06}>
                <li className="relative flex h-full flex-col gap-3 rounded-2xl border border-slate-900/10 bg-ink/40 p-5 lg:p-6 transition-colors duration-300 hover:border-tech/40">
                  <span className="font-mono text-xs tracking-[0.2em] text-tech/80">{step.step}</span>
                  <h4 className="font-display text-base font-bold text-mist">{t(step.nameKey)}</h4>
                  <p className="text-sm leading-relaxed text-mist/60">{t(step.descKey)}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
