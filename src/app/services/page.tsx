import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { SOLUTIONS } from "@/lib/solutions";
import { getServerLocale } from "@/lib/i18n/server";
import { t } from "@/lib/i18n/dictionary";
import type { LocaleCode } from "@/lib/i18n/locales";

export const metadata: Metadata = {
  title: "Solutions",
  description:
    "Six solutions from one brain — AI, web, cloud, UI/UX, SaaS and automation.",
};

export default async function ServicesIndex() {
  const locale = (await getServerLocale()) as LocaleCode;
  const T = (key: string) => t(locale, key);

  return (
    <>
      <Navbar />
      <main className="flex-1">
        <section className="relative overflow-hidden pb-24 pt-32 sm:pt-40">
          <div
            aria-hidden="true"
            className="glow-orb -left-24 -top-24 h-[420px] w-[420px]"
            style={{ background: "#0052CC", opacity: 0.12 }}
          />

          <div className="relative mx-auto max-w-6xl px-6">
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.2em] text-mist/55 transition-colors hover:text-mist"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              {T("cta_go_home")}
            </Link>

            <h1 className="mt-8 font-display text-4xl font-bold leading-[1.05] tracking-tight text-mist sm:text-6xl">
              {T("services_index_title")}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-mist/65 sm:text-lg">
              {T("services_index_sub")}
            </p>

            <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {SOLUTIONS.map((solution) => {
                const Icon = solution.icon;
                return (
                  <li key={solution.slug}>
                    <Link
                      href={solution.url}
                      className="group flex h-full flex-col gap-4 rounded-2xl border border-slate-900/10 bg-surface/60 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-electric/40 hover:shadow-card"
                    >
                      <span className="flex items-start justify-between gap-4">
                        <span
                          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border"
                          style={{
                            borderColor: `${solution.color}55`,
                            background: `${solution.color}1a`,
                            color: solution.color,
                          }}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <ArrowUpRight
                          className="h-5 w-5 text-mist/30 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </span>
                      <span className="flex flex-col gap-2">
                        <span className="font-display text-lg font-bold tracking-tight text-mist">
                          {solution.title}
                        </span>
                        <span className="text-sm leading-relaxed text-mist/60">
                          {solution.tagline}
                        </span>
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
