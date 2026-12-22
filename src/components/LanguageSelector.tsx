"use client";

import { useEffect, useState } from "react";
import { Globe, X } from "lucide-react";
import { useLocale } from "@/components/LocaleProvider";
import { LOCALES, type LocaleCode } from "@/lib/i18n/locales";

export function LanguageSelector() {
  const { locale, setLocale, localeData, currency } = useLocale();
  const [open, setOpen] = useState(false);

  const entries = Object.values(LOCALES) as typeof LOCALES[keyof typeof LOCALES][];

  const handleSelect = (code: LocaleCode) => {
    setLocale(code);
    setOpen(false);
  };

  // Close on Escape key
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) setOpen(false);
    };
    if (open) {
      document.addEventListener("keydown", onKeyDown);
    }
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="relative inline-flex items-center" role="none">
      <button
        type="button"
        onClick={() => setOpen((v: boolean) => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-mist transition-transform duration-200 hover:bg-surface/30"
        aria-label={localeData.label}
      >
        <Globe className="h-5 w-5" />
      </button>

      {open && (
        <div
          className="absolute top-full left-0 z-50 mt-2 w-56 rounded-2xl border border-slate-900/10 bg-ink/95 shadow-2xl backdrop-blur-xl p-1 max-h-[60vh] overflow-y-auto"
          role="listbox"
          aria-label="Language & currency"
        >
          <div className="px-4 py-2 text-xs font-mono text-mist/40 uppercase tracking-[0.2em]">
            Language & Currency
          </div>
          <div className="divide-y divide-slate-900/10">
            {entries.map((entry) => (
              <button
                key={entry.code}
                type="button"
                role="option"
                aria-selected={entry.code === locale}
                onClick={() => handleSelect(entry.code)}
                className="flex w-full items-center gap-3 px-4 py-3 text-sm transition-colors hover:bg-surface/30 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-tech"
              >
                <span className="text-xl">{entry.flag}</span>
                <div className="flex flex-col leading-none">
                  <span className="text-mist font-medium">{entry.nativeName}</span>
                  <span className="text-xs text-mist/50 font-mono uppercase tracking-[0.1em]">
                    {entry.currency}
                  </span>
                </div>
                {entry.code === locale && (
                  <span className="ml-auto text-tech">
                    <X className="h-4 w-4" aria-hidden="true" />
                  </span>
                )}
              </button>
            ))}
          </div>
          <div className="px-4 py-2 border-t border-slate-900/10">
            <p className="text-xs text-mist/50 font-mono uppercase tracking-[0.1em]">
              {currency} prices
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
