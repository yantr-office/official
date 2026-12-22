import type { LocaleCode } from "@/lib/i18n/locales";

export type CurrencyCode =
  | "USD"
  | "GBP"
  | "EUR"
  | "JPY"
  | "INR"
  | "CNY"
  | "SAR"
  | "AED";

export const BASE_CURRENCY: CurrencyCode = "INR";

export type ExchangeRates = Record<CurrencyCode, number>;


export const FALLBACK_RATES_CLIENT: ExchangeRates = {
  USD: 0.012,
  GBP: 0.0095,
  EUR: 0.011,
  JPY: 1.78,
  INR: 1,
  CNY: 0.09,
  SAR: 0.045,
  AED: 0.044,
};

/**
 * Convert a value from base INR to the target currency.
 * Does not modify any original backend values — purely display conversion.
 */
export function convertInrToCurrency(value: number, currency: CurrencyCode, rates: ExchangeRates): number {
  const rate = rates[currency] ?? rates[BASE_CURRENCY];
  return value * rate;
}

/**
 * Format a currency value for display using Intl.NumberFormat.
 * localeArg should be the BCP-47 locale string (e.g. "en-US", "de-DE").
 */
export function formatCurrency(
  value: number,
  currency: CurrencyCode,
  localeArg: string,
  options: Intl.NumberFormatOptions = {},
): string {
  return new Intl.NumberFormat(localeArg, {
    style: "currency",
    currency,
    minimumFractionDigits: currency === "JPY" ? 0 : 2,
    maximumFractionDigits: currency === "JPY" ? 0 : 2,
    ...options,
  }).format(value);
}

export function formatNumber(
  value: number,
  localeArg: string,
  options: Intl.NumberFormatOptions = {},
): string {
  return new Intl.NumberFormat(localeArg, options).format(value);
}

export function getCurrencySymbol(currency: CurrencyCode): string {
  const symbols: Record<CurrencyCode, string> = {
    USD: "$",
    GBP: "£",
    EUR: "€",
    JPY: "¥",
    INR: "₹",
    CNY: "¥",
    SAR: "ر.س",
    AED: "د.إ",
  };
  return symbols[currency];
}

export function localeCodeToBCP47(code: LocaleCode): string {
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
  return map[code];
}

export function currencyForLocale(locale: LocaleCode): CurrencyCode {
  const map: Record<LocaleCode, CurrencyCode> = {
    en_US: "USD",
    en_GB: "GBP",
    en_IN: "INR",
    en_AE: "AED",
    de_DE: "EUR",
    ja_JP: "JPY",
    bn_IN: "INR",
    zh_CN: "CNY",
    fr_FR: "EUR",
    es_ES: "EUR",
    ar_SA: "SAR",
  };
  return map[locale];
}

export function parsePriceRange(price: string): { min: number | null; max: number | null; perMonth: boolean } {
  const perMonth = /\/mo|\/month/i.test(price);
  const nums = price.match(/[\d,]+(?:\.\d+)?/g)?.map((n) => Number(n.replace(/,/g, ""))) ?? [];
  if (nums.length === 0) return { min: null, max: null, perMonth };
  if (nums.length === 1) return { min: nums[0], max: null, perMonth };
  return { min: nums[0], max: nums[1], perMonth };
}
