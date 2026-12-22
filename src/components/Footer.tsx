"use client";

import Link from "next/link";
import { useLocale } from "@/components/LocaleProvider";
import Logo from "./Logo";
import { Phone, MapPin, ArrowUp } from "lucide-react";
import { COMPANY, NAV_LINKS, SERVICES } from "@/lib/site";

export default function Footer() {
  const { t } = useLocale();

  return (
    <footer className="relative border-t border-slate-900/10 bg-surface">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid gap-12 text-center lg:grid-cols-[1.3fr_0.8fr_1fr_1fr] lg:text-left">
          {/* Brand */}
          <div className="flex flex-col items-center gap-5 lg:items-start">
            <Link href="/#top" aria-label="Back to top">
              <Logo />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-mist/60">
              {t("footer_company_desc")}
            </p>
            <p className="inline-flex items-center gap-2 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-mist/40">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-tech animate-pulse-dot" aria-hidden="true" />
              {t("footer_taking_projects")}
            </p>
          </div>

          {/* Quick nav */}
          <nav aria-label="Footer" className="flex flex-col items-center lg:items-start">
            <h3 className="font-mono text-[0.7rem] uppercase tracking-[0.25em] text-mist/40">
              {t("footer_company")}
            </h3>
            <ul className="mt-5 flex flex-col items-center gap-3 lg:items-start">
              {NAV_LINKS.map((link) => {
                const keyMap: Record<string, string> = {
                  About: "nav_about",
                  Neural: "nav_neural",
                  Services: "nav_services",
                  Pricing: "nav_pricing",
                  Approach: "nav_approach",
                  Contact: "nav_contact",
                };
                return (
                  <li key={link.href}>
                    <Link
                      href={`/${link.href}`}
                      className="text-sm text-mist/70 transition-colors hover:text-mist"
                    >
                      {t(keyMap[link.label] ?? link.label)}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Services */}
          <nav aria-label="Services" className="flex flex-col items-center lg:items-start">
            <h3 className="font-mono text-[0.7rem] uppercase tracking-[0.25em] text-mist/40">
              {t("footer_services")}
            </h3>
            <ul className="mt-5 flex flex-col items-center gap-3 lg:items-start">
              {SERVICES.map((service) => (
                <li key={service.slug}>
                  <Link
                    href="/#services"
                    className="text-sm text-mist/70 transition-colors hover:text-mist"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div className="flex flex-col items-center lg:items-start">
            <h3 className="font-mono text-[0.7rem] uppercase tracking-[0.25em] text-mist/40">
              {t("footer_contact")}
            </h3>
            <ul className="mt-5 flex flex-col items-center gap-3 lg:items-start">
              <li>
                <a
                  href={COMPANY.phonePrimaryHref}
                  className="inline-flex items-center gap-2 text-sm text-mist/70 transition-colors hover:text-tech"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  {COMPANY.phonePrimary}
                </a>
              </li>
              <li>
                <a
                  href={COMPANY.phoneSecondaryHref}
                  className="inline-flex items-center gap-2 text-sm text-mist/70 transition-colors hover:text-tech"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  {COMPANY.phoneSecondary}
                </a>
              </li>
              <li className="inline-flex items-center gap-2 text-sm text-mist/70">
                <MapPin className="h-4 w-4" aria-hidden="true" />
                {COMPANY.location}
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-slate-900/10 pt-8 sm:flex-row">
          <p className="text-xs text-mist/45">{COMPANY.copyright}</p>
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.2em] text-mist/40">
            {t("footer_legal_location")}
          </p>
          <Link
            href="/#top"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-900/15 bg-white px-4 py-2 text-xs font-semibold text-mist/70 shadow-sm transition-colors hover:border-tech/50 hover:text-tech"
          >
            {t("cta_back_to_top")}
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </footer>
  );
}
