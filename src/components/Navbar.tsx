"use client";

import { useEffect, useState } from "react";
import { useTheme } from "@/components/ThemeProvider";
import { useLocale } from "@/components/LocaleProvider";
import Link from "next/link";
import { Menu, X, ArrowUpRight, Sun, Moon } from "lucide-react";
import Logo from "./Logo";
import { LanguageSelector } from "./LanguageSelector";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const { t } = useLocale();
  const isDark = theme === "dark";

  useEffect(() => {
    let ticking = false;

    const update = () => {
      ticking = false;
      setScrolled(window.scrollY > 24);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const navLabels = [
    { key: "nav_about", href: "#about" },
    { key: "nav_neural", href: "#neural" },
    { key: "nav_services", href: "#services" },
    { key: "nav_pricing", href: "#pricing" },
    { key: "nav_approach", href: "#approach" },
    { key: "nav_contact", href: "#contact" },
  ];

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 animate-nav-drop ${
        scrolled || open
          ? "border-b border-slate-900/10 bg-ink/80 shadow-[0_8px_30px_-12px_rgba(9,30,66,0.25)] backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/#top" aria-label="Yantr — home" onClick={() => setOpen(false)}>
          <Logo />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          {navLabels.map((link) => (
            <Link
              key={link.key}
              href={link.href}
              className="text-sm font-medium text-mist/70 transition-colors hover:text-mist"
            >
              {t(link.key)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <LanguageSelector />

          <button
            type="button"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-mist transition-transform duration-200"
            aria-label={isDark ? "Switch to white theme" : "Switch to black theme"}
          >
            {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </div>

        <div className="hidden md:block">
          <Link
            href="/#contact"
            className="group inline-flex items-center gap-1.5 rounded-full bg-ember px-5 py-2.5 text-sm font-semibold text-ink transition-all hover:shadow-glow-ember hover:brightness-110"
          >
            {t("cta_lets_build")}
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-mist md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <nav
          aria-label="Mobile"
          className="max-h-[70dvh] overflow-y-auto border-t border-slate-900/10 bg-ink/95 px-6 pb-8 pt-4 backdrop-blur-xl md:hidden animate-nav-menu"
        >
          <ul className="flex flex-col gap-1">
            {navLabels.map((link, i) => (
              <li key={link.key}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-3 text-base font-medium text-mist/80 transition-colors hover:bg-[#0052CC]/5 hover:text-mist animate-nav-menu"
                  style={{ animationDelay: `${140 + i * 50}ms` }}
                >
                  {t(link.key)}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center gap-2">
            <LanguageSelector />
          </div>
          <Link
            href="/#contact"
            onClick={() => setOpen(false)}
            className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-ember px-5 py-3 text-sm font-semibold text-ink animate-nav-menu"
            style={{ animationDelay: `${140 + navLabels.length * 50}ms` }}
          >
            {t("cta_lets_build")}
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </nav>
      )}
    </header>
  );
}
