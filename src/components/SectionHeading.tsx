import type { ReactNode } from "react";
import Reveal from "./Reveal";

type SectionHeadingProps = {
  eyebrow: string;
  title: ReactNode;
  sub?: string;
  align?: "left" | "center";
};

/**
 * Shared section header: mono eyebrow label, bold display title,
 * optional sub-copy. Centered by default, left-aligned when requested.
 */
export default function SectionHeading({
  eyebrow,
  title,
  sub,
  align = "center",
}: SectionHeadingProps) {
  const alignment = align === "center" ? "mx-auto text-center items-center" : "items-start text-left";
  return (
    <Reveal className={`flex max-w-3xl flex-col gap-4 ${alignment}`}>
      <p className="inline-flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.3em] text-tech">
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-tech" aria-hidden="true" />
        {eyebrow}
      </p>
      <h2 className="font-display text-balance text-4xl font-bold tracking-tight text-mist sm:text-5xl">
        {title}
      </h2>
      {sub ? (
        <p className="text-balance text-base leading-relaxed text-mist/65 sm:text-lg">{sub}</p>
      ) : null}
    </Reveal>
  );
}
