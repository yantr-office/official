import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { GlowOrb } from "./Decorative";
import { PRICING, PRICING_TIERS, PRICING_NOTE, type PricingRow } from "@/lib/site";

const tierTone: Record<(typeof PRICING_TIERS)[number]["key"], string> = {
  launch: "text-mist",
  growth: "text-tech",
  enterprise: "text-ember",
};

function PriceCell({
  row,
  tier,
  align = "left",
}: {
  row: PricingRow;
  tier: (typeof PRICING_TIERS)[number]["key"];
  align?: "left" | "right";
}) {
  return (
    <span className={`text-sm tabular-nums text-mist/80 sm:text-[0.95rem] ${align === "right" ? "text-right" : ""}`}>
      {row[tier]}
    </span>
  );
}

export default function Pricing() {
  return (
    <section id="pricing" className="relative scroll-mt-24 overflow-hidden py-24 sm:py-32">
      <GlowOrb color="ember" className="-right-52 top-16 h-[480px] w-[480px]" opacity={0.08} />

      <div className="relative mx-auto max-w-6xl px-6">
        <SectionHeading
          eyebrow="Pricing"
          title={
            <>
              Transparent pricing,{" "}
              <span className="text-gradient-electric">scaled to your stage.</span>
            </>
          }
          sub="Three tiers for every service line — launch lean, grow fast, or go enterprise. Starting prices in INR, scoped to your exact requirements before you commit."
        />

        <Reveal delay={0.05} className="mt-14">
          <div className="overflow-hidden rounded-3xl border border-slate-900/10 bg-surface/60 shadow-card backdrop-blur-sm">
            {/* Desktop table */}
            <div className="hidden md:block">
              <div className="grid grid-cols-[1.7fr_1fr_1fr_1fr] items-center gap-6 border-b border-slate-900/10 bg-ink/40 px-8 py-5">
                <span className="font-mono text-[0.65rem] uppercase tracking-[0.2em] text-mist/50">Service</span>
                {PRICING_TIERS.map((tier) => (
                  <span
                    key={tier.key}
                    className="font-mono text-[0.65rem] uppercase tracking-[0.2em] text-mist/50"
                  >
                    {tier.label}
                  </span>
                ))}
              </div>

              <div className="divide-y divide-slate-900/10">
                {PRICING.map((row, i) => (
                  <Reveal
                    key={row.service}
                    delay={i * 0.04}
                    y={12}
                    className="group grid grid-cols-[1.7fr_1fr_1fr_1fr] items-center gap-6 px-8 py-4 transition-colors duration-300 hover:bg-[#0052CC]/5"
                  >
                    <span className="text-sm font-medium text-mist sm:text-[0.95rem]">{row.service}</span>
                    <PriceCell row={row} tier="launch" />
                    <PriceCell row={row} tier="growth" />
                    <PriceCell row={row} tier="enterprise" />
                  </Reveal>
                ))}
              </div>
            </div>

            {/* Mobile cards */}
            <div className="divide-y divide-slate-900/10 md:hidden">
              {PRICING.map((row, i) => (
                <Reveal key={row.service} delay={i * 0.04} y={12} className="px-6 py-5">
                  <p className="text-sm font-semibold text-mist">{row.service}</p>
                  <dl className="mt-3 flex flex-col gap-2">
                    {PRICING_TIERS.map((tier) => (
                      <div key={tier.key} className="flex items-baseline justify-between gap-4">
                        <dt className={`font-mono text-[0.62rem] uppercase tracking-[0.18em] ${tierTone[tier.key]}`}>
                          {tier.label}
                        </dt>
                        <dd className="text-sm tabular-nums text-mist/80">
                          <PriceCell row={row} tier={tier.key} />
                        </dd>
                      </div>
                    ))}
                  </dl>
                </Reveal>
              ))}
            </div>
          </div>

          <p className="mt-6 flex items-start gap-2 text-xs leading-relaxed text-mist/50">
            <span aria-hidden="true">·</span>
            {PRICING_NOTE}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
