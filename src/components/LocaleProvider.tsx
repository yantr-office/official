"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import {
  DEFAULT_LOCALE,
  type Locale,
  type LocaleCode,
  getCurrencyForLocale,
  getLocale,
  isSupportedLocale,
} from "@/lib/i18n/locales";
import { t } from "@/lib/i18n/dictionary";
import {
  formatCurrency,
  formatNumber,
  type CurrencyCode,
} from "@/lib/currency";

const LOCALE_STORAGE_KEY = "yantr_locale";
const LOCALE_COOKIE_KEY = "yantr_locale";

type LocaleContextValue = {
  locale: LocaleCode;
  setLocale: (code: LocaleCode) => void;
  localeData: Locale;
  currency: string;
  currencySymbol: string;
  t: (key: string) => string;
  formatCurrency: (value: number) => string;
  formatNumber: (value: number) => string;
  bcp47: string;
  isLoading: boolean;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error("useLocale must be used within a LocaleProvider");
  }
  return ctx;
}

export function LocaleProvider({
  children,
  locale: serverLocale,
  rates: serverRates,
}: {
  children: ReactNode;
  locale?: LocaleCode;
  rates?: Record<CurrencyCode, number>;
}) {
  const router = useRouter();
  const [storedLocale, setStoredLocale] = useState<LocaleCode>(() => {
    // Always use the server-provided locale for the initial render to avoid
    // hydration mismatch. Never read localStorage during the initial render.
    if (serverLocale && isSupportedLocale(serverLocale)) return serverLocale;
    return DEFAULT_LOCALE;
  });

  // Sync with server locale prop when it changes (e.g. after navigation updates
  // the cookie). Direct state update — no setTimeout deferral — so the locale
  // switches immediately without a flash.
  useEffect(() => {
    if (serverLocale && isSupportedLocale(serverLocale) && serverLocale !== storedLocale) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStoredLocale(serverLocale);
    }
  }, [serverLocale, storedLocale]);

  const [rates] = useState<Record<CurrencyCode, number> | null>(
    serverRates ?? null,
  );
  const locale = storedLocale;
  const localeData = useMemo(() => getLocale(locale), [locale]);
  const currency = useMemo(() => getCurrencyForLocale(locale), [locale]);
  const currencySymbol = useMemo(() => {
    const map: Record<LocaleCode, string> = {
      en_US: "$",
      en_GB: "£",
      en_IN: "₹",
      en_AE: "د.إ",
      de_DE: "€",
      ja_JP: "¥",
      bn_IN: "₹",
      zh_CN: "¥",
      fr_FR: "€",
      es_ES: "€",
      ar_SA: "ر.س",
    };
    return map[locale];
  }, [locale]);
  const bcp47 = useMemo(() => {
    const map: Record<LocaleCode, string> = {
      en_US: "en-US",
      en_GB: "en-GB",
      en_IN: "en-IN",
      en_AE: "en-AE",
      de_DE: "de-DE",
      ja_JP: "ja-JP",
      bn_IN: "bn-IN",
      zh_CN: "zh-CN",
      fr_FR: "fr-FR",
      es_ES: "es-ES",
      ar_SA: "ar-SA",
    };
    return map[locale];
  }, [locale]);

  const setLocale = useCallback(
    (code: LocaleCode) => {
      if (!isSupportedLocale(code)) return;
      setStoredLocale(code);
      try {
        window.localStorage.setItem(LOCALE_STORAGE_KEY, code);
        document.cookie = `${LOCALE_COOKIE_KEY}=${code}; path=/; max-age=31536000; SameSite=Lax`;
      } catch {
        // ignore
      }
      // No router.refresh() — language and currency change instantly
      router.refresh();
    },
    [router],
  );

  const translate = useCallback(
    (key: string) => t(locale, key),
    [locale],
  );

  const formatCurrencyValue = useCallback(
    (value: number) => {
      const currentRates = rates ?? { INR: 1, USD: 0.012, GBP: 0.0095, EUR: 0.011, JPY: 1.78, CNY: 0.09, SAR: 0.045, AED: 0.044 };
      const converted = value * (currentRates[currency as keyof typeof currentRates] ?? 1);
      return formatCurrency(converted, currency as CurrencyCode, bcp47);
    },
    [currency, bcp47, rates],
  );

  const formatNumberValue = useCallback(
    (value: number) => formatNumber(value, bcp47),
    [bcp47],
  );

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      setLocale,
      localeData,
      currency,
      currencySymbol,
      t: translate,
      formatCurrency: formatCurrencyValue,
      formatNumber: formatNumberValue,
      bcp47,
      isLoading: false,
    }),
    [locale, setLocale, localeData, currency, currencySymbol, translate, formatCurrencyValue, formatNumberValue, bcp47],
  );

  return (
    <LocaleContext.Provider value={value}>
      {children}
    </LocaleContext.Provider>
  );
}
