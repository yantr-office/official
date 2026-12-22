"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { GlowOrb } from "./Decorative";
import MobileCarousel from "./MobileCarousel";
import { PRICING, PRICING_TIERS, type PricingRow } from "@/lib/site";

const tierTone: Record<(typeof PRICING_TIERS)[number]["key"], string> = {
  launch: "text-mist",
  growth: "text-tech",
  enterprise: "text-ember",
};

function PriceCell({
  row,
  tier,
  formatPrice,
}: {
  row: PricingRow;
  tier: (typeof PRICING_TIERS)[number]["key"];
  formatPrice: (value: number | null) => string;
}) {
  const min = row[`${tier}Min`];
  const max = row[`${tier}Max`];

  // SaaS Enterprise shows "Custom" instead of a price when min is null
  if (min === null) {
    if (tier === "enterprise" && row.enterprise === "Custom") {
      return (
        <span className="text-sm tabular-nums text-mist/80 sm:text-[0.95rem]">
          Custom
        </span>
      );
    }
    return <span className="text-sm tabular-nums text-mist/80 sm:text-[0.95rem]">{formatPrice(0)}</span>;
  }

  if (max === null) {
    return (
      <span className="text-sm tabular-nums text-mist/80 sm:text-[0.95rem]">
        {formatPrice(min)}+
      </span>
    );
  }

  return (
    <span className="text-sm tabular-nums text-mist/80 sm:text-[0.95rem]">
      {formatPrice(min)} – {formatPrice(max)}
    </span>
  );
}

export default function Pricing() {
  const { t, formatCurrency, currency } = useLocale();
  const pricingScrollRef = useRef<HTMLDivElement | null>(null);
  const [pricingActive, setPricingActive] = useState(0);

  const formatPrice = (value: number | null) => {
    if (value === null) return "—";
    return formatCurrency(value);
  };

  // Build pricing note with {{currency}} replaced and conditional "converted from INR"
  const pricingNoteBase = t("pricing_note");
  const currencyWithConversion =
    currency === "INR" ? currency : `${currency} (converted from INR)`;
  const pricingNote = pricingNoteBase.replace("{{currency}}", currencyWithConversion);

  useEffect(() => {
    const el = pricingScrollRef.current;
    if (!el) return;
    const onScroll = () => {
      const maxScrollLeft = el.scrollWidth - el.clientWidth;
      const progress = maxScrollLeft > 0 ? el.scrollLeft / maxScrollLeft : 0;
      const lastIndex = Math.max(0, el.children.length - 1);
      const nextIndex = lastIndex > 0 ? Math.round(progress * lastIndex) : 0;
      setPricingActive(Math.max(0, Math.min(nextIndex, lastIndex)));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section id="pricing" className="relative scroll-mt-24 overflow-hidden py-16 sm:py-32">
      <GlowOrb color="ember" className="-right-52 top-16 h-[480px] w-[480px]" opacity={0.08} />

      <div className="relative mx-auto max-w-6xl px-6">
        <SectionHeading
          eyebrow={t("pricing_eyebrow")}
          title={t("pricing_title")}
          sub={t("pricing_sub").replace("{{currency}}", currency)}
        />

        <Reveal delay={0.05} className="mt-14">
          <div className="overflow-hidden rounded-3xl border border-slate-900/10 bg-surface/60 shadow-card backdrop-blur-sm">
            <div className="hidden md:block">
              <div className="grid grid-cols-[1.7fr_1fr_1fr_1fr] items-center gap-6 border-b border-slate-900/10 bg-ink/40 px-8 py-5">
                <span className="font-mono text-[0.65rem] uppercase tracking-[0.2em] text-mist/50">
                  {t("pricing_service_header")}
                </span>
                {PRICING_TIERS.map((tier) => (
                  <span
                    key={tier.key}
                    className="font-mono text-[0.65rem] uppercase tracking-[0.2em] text-mist/50"
                  >
                    {t(`pricing_label_${tier.key}`)}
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
                    <PriceCell row={row} tier="launch" formatPrice={formatPrice} />
                    <PriceCell row={row} tier="growth" formatPrice={formatPrice} />
                    <PriceCell row={row} tier="enterprise" formatPrice={formatPrice} />
                  </Reveal>
                ))}
              </div>
            </div>

            <MobileCarousel ariaLabel="Pricing cards" className="md:hidden" showDots={false} scrollRef={pricingScrollRef}>
              {PRICING.map((row, i) => (
                <Reveal key={row.service} delay={i * 0.04} y={12} className="w-[90%] shrink-0 snap-start px-6 pb-5 h-auto">
                  <p className="text-sm font-semibold text-mist">{row.service}</p>
                  <dl className="mt-3 flex flex-col gap-2">
                    {PRICING_TIERS.map((tier, tierIndex) => {
                      const tierKey = tier.key;
                      const minKey = `${tierKey}Min` as keyof PricingRow;
                      const maxKey = `${tierKey}Max` as keyof PricingRow;
                      const min = row[minKey] as number | null;
                      const max = row[maxKey] as number | null;
                      return (
                        <div
                          key={tier.key}
                          className={`grid grid-cols-[88px_1fr] items-baseline gap-x-3 ${tierIndex < PRICING_TIERS.length - 1 ? "border-b border-slate-900/5" : ""}`}
                        >
                          <dt className={`font-display text-[11px] tracking-[0.14em] uppercase ${tierTone[tier.key]}`}>
                            {t(`pricing_label_${tier.key}`)}
                          </dt>
                          <dd className="text-right text-[15px] font-medium tabular-nums whitespace-nowrap text-mist/80">
                            {min === null ? "—" : max === null ? `${formatPrice(min)}+` : `${formatPrice(min)} – ${formatPrice(max)}`}
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                </Reveal>
              ))}
            </MobileCarousel>

            <div className="mt-4 flex items-center justify-center gap-1.5">
              {PRICING.map((row, i) => (
                <button
                  key={row.service}
                  type="button"
                  onClick={() => pricingScrollRef.current?.scrollTo({ left: i * (pricingScrollRef.current?.clientWidth ?? 0), behavior: "smooth" })}
                  aria-label={`Go to pricing card ${i + 1}`}
                  className={`h-1.5 w-1.5 rounded-full transition-all duration-300 ${i === pricingActive ? "w-[18px] bg-ink" : "bg-mist/30"}`}
                />
              ))}
            </div>

            {/* Footnote with same horizontal padding as table rows */}
            <div className="px-6 sm:px-8 py-3 mt-6">
              <p className="flex items-start gap-2 text-xs leading-relaxed text-mist/60">
                <span aria-hidden="true">·</span>
                {pricingNote}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-mist/80">
                Converted prices are approximate.{" "}
                <span className="text-mist/50">Exchange rates via ExchangeRate-API</span>
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
