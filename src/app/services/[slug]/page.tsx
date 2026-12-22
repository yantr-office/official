import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { SOLUTIONS, solutionBySlug } from "@/lib/solutions";
import { getServerLocale } from "@/lib/i18n/server";
import { t } from "@/lib/i18n/dictionary";
import type { LocaleCode } from "@/lib/i18n/locales";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return SOLUTIONS.map((solution) => ({ slug: solution.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const solution = solutionBySlug(slug);
  if (!solution) return {};
  return {
    title: solution.title,
    description: `${solution.tagline} ${solution.description}`,
    openGraph: {
      title: `${solution.title} | Yantr`,
      description: solution.tagline,
    },
  };
}

export default async function SolutionPage({ params }: Props) {
  const { slug } = await params;
  const solution = solutionBySlug(slug);
  if (!solution) notFound();

  const locale = (await getServerLocale()) as LocaleCode;
  const T = (key: string) => t(locale, key);

  const Icon = solution.icon;
  const others = SOLUTIONS.filter((s) => s.slug !== solution.slug);
  const accent = solution.color;

  return (
    <>
      <Navbar />
      <main className="flex-1">
        <section className="relative overflow-hidden pb-20 pt-32 sm:pb-28 sm:pt-40">
          <div
            aria-hidden="true"
            className="glow-orb -right-32 -top-24 h-[420px] w-[420px]"
            style={{ background: accent, opacity: 0.14 }}
          />

          <div className="relative mx-auto max-w-4xl px-6">
            <Link
              href="/#services"
              className="inline-flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.2em] text-mist/55 transition-colors hover:text-mist"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              {T("cta_all_solutions")}
            </Link>

            <div className="mt-8 flex items-center gap-3">
              <span
                className="inline-flex h-12 w-12 items-center justify-center rounded-xl border"
                style={{ borderColor: `${accent}55`, background: `${accent}1a`, color: accent }}
              >
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <span
                className="font-mono text-[0.68rem] uppercase tracking-[0.25em]"
                style={{ color: accent }}
              >
                {T("services_solution_tag")}
              </span>
            </div>

            <h1 className="mt-5 font-display text-4xl font-bold leading-[1.05] tracking-tight text-mist sm:text-6xl">
              {solution.title}
            </h1>

            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-mist/70 sm:text-xl">
              {solution.tagline}
            </p>

            <p className="mt-5 max-w-3xl text-base leading-relaxed text-mist/65">
              {solution.description}
            </p>

            <ul className="mt-10 grid gap-4 sm:grid-cols-2">
              {solution.capabilities.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 rounded-2xl border border-slate-900/10 bg-surface/60 p-4 text-sm leading-relaxed text-mist/75"
                >
                  <span
                    className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                    style={{ background: `${accent}26`, color: accent }}
                  >
                    <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>

            <p className="mt-8 flex items-start gap-2 border-t border-slate-900/10 pt-6 text-sm font-medium text-mist">
              <span aria-hidden="true" style={{ color: accent }}>
                →
              </span>
              {solution.outcome}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/#contact"
                className="group inline-flex items-center gap-2 rounded-full bg-ember px-7 py-3.5 text-sm font-semibold text-ink transition-all hover:shadow-glow-ember hover:brightness-110"
              >
                {T("solution_start_project")}
                <ArrowUpRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/#pricing"
                className="inline-flex items-center gap-2 rounded-full border border-slate-900/15 bg-white px-7 py-3.5 text-sm font-semibold text-mist shadow-sm transition-colors hover:border-electric/60"
              >
                {T("solution_see_pricing")}
              </Link>
            </div>
          </div>
        </section>

        <section aria-label="Other solutions" className="relative overflow-hidden py-16 sm:py-20">
          <div className="mx-auto max-w-5xl px-6">
            <h2 className="font-mono text-[0.68rem] uppercase tracking-[0.25em] text-mist/50">
              {T("services_other_solutions")}
            </h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((other) => {
                const OtherIcon = other.icon;
                return (
                  <li key={other.slug}>
                    <Link
                      href={other.url}
                      className="group flex h-full flex-col gap-3 rounded-2xl border border-slate-900/10 bg-surface/60 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-electric/40 hover:shadow-card"
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border"
                          style={{
                            borderColor: `${other.color}55`,
                            background: `${other.color}1a`,
                            color: other.color,
                          }}
                        >
                          <OtherIcon className="h-4.5 w-4.5" aria-hidden="true" />
                        </span>
                        <span className="font-display text-base font-bold tracking-tight text-mist">
                          {other.title}
                        </span>
                      </span>
                      <span className="text-sm leading-relaxed text-mist/60">
                        {other.tagline}
                      </span>
                      <span
                        className="mt-auto font-mono text-[0.62rem] uppercase tracking-[0.18em] opacity-70 transition-opacity group-hover:opacity-100"
                        style={{ color: other.color }}
                      >
                        {T("services_view_details")}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
