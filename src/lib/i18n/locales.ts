export type LocaleCode =
  | "en_US"
  | "en_GB"
  | "en_IN"
  | "en_AE"
  | "de_DE"
  | "ja_JP"
  | "bn_IN"
  | "zh_CN"
  | "fr_FR"
  | "es_ES"
  | "ar_SA";

export interface Locale {
  code: LocaleCode;
  label: string;
  nativeName: string;
  flag: string;
  currency: string;
  currencySymbol: string;
  decimalSeparator: string;
  thousandsSeparator: string;
  direction: "ltr" | "rtl";
  dateFormat: Intl.DateTimeFormatOptions;
  numberFormat: Intl.NumberFormatOptions;
}

export const LOCALES: Record<LocaleCode, Locale> = {
  en_US: {
    code: "en_US",
    label: "English (United States)",
    nativeName: "English",
    flag: "🇺🇸",
    currency: "USD",
    currencySymbol: "$",
    decimalSeparator: ".",
    thousandsSeparator: ",",
    direction: "ltr",
    dateFormat: { year: "numeric", month: "long", day: "numeric" },
    numberFormat: { style: "decimal", minimumFractionDigits: 2, maximumFractionDigits: 2 },
  },
  en_GB: {
    code: "en_GB",
    label: "English (United Kingdom)",
    nativeName: "English",
    flag: "🇬🇧",
    currency: "GBP",
    currencySymbol: "£",
    decimalSeparator: ".",
    thousandsSeparator: ",",
    direction: "ltr",
    dateFormat: { year: "numeric", month: "long", day: "numeric" },
    numberFormat: { style: "decimal", minimumFractionDigits: 2, maximumFractionDigits: 2 },
  },
  en_IN: {
    code: "en_IN",
    label: "English (India)",
    nativeName: "English",
    flag: "🇮🇳",
    currency: "INR",
    currencySymbol: "₹",
    decimalSeparator: ".",
    thousandsSeparator: ",",
    direction: "ltr",
    dateFormat: { year: "numeric", month: "long", day: "numeric" },
    numberFormat: { style: "decimal", minimumFractionDigits: 2, maximumFractionDigits: 2 },
  },
  en_AE: {
    code: "en_AE",
    label: "English (UAE)",
    nativeName: "English",
    flag: "🇦🇪",
    currency: "AED",
    currencySymbol: "د.إ",
    decimalSeparator: ".",
    thousandsSeparator: ",",
    direction: "ltr",
    dateFormat: { year: "numeric", month: "long", day: "numeric" },
    numberFormat: { style: "decimal", minimumFractionDigits: 2, maximumFractionDigits: 2 },
  },
  de_DE: {
    code: "de_DE",
    label: "Deutsch (Deutschland)",
    nativeName: "Deutsch",
    flag: "🇩🇪",
    currency: "EUR",
    currencySymbol: "€",
    decimalSeparator: ",",
    thousandsSeparator: ".",
    direction: "ltr",
    dateFormat: { year: "numeric", month: "long", day: "numeric" },
    numberFormat: { style: "decimal", minimumFractionDigits: 2, maximumFractionDigits: 2 },
  },
  ja_JP: {
    code: "ja_JP",
    label: "日本語 (日本)",
    nativeName: "日本語",
    flag: "🇯🇵",
    currency: "JPY",
    currencySymbol: "¥",
    decimalSeparator: ".",
    thousandsSeparator: ",",
    direction: "ltr",
    dateFormat: { year: "numeric", month: "long", day: "numeric" },
    numberFormat: { style: "decimal", minimumFractionDigits: 0, maximumFractionDigits: 0 },
  },
  bn_IN: {
    code: "bn_IN",
    label: "বাংলা (ভারত)",
    nativeName: "বাংলা",
    flag: "🇮🇳",
    currency: "INR",
    currencySymbol: "₹",
    decimalSeparator: ".",
    thousandsSeparator: ",",
    direction: "ltr",
    dateFormat: { year: "numeric", month: "long", day: "numeric" },
    numberFormat: { style: "decimal", minimumFractionDigits: 2, maximumFractionDigits: 2 },
  },
  zh_CN: {
    code: "zh_CN",
    label: "中文 (中国)",
    nativeName: "中文",
    flag: "🇨🇳",
    currency: "CNY",
    currencySymbol: "¥",
    decimalSeparator: ".",
    thousandsSeparator: ",",
    direction: "ltr",
    dateFormat: { year: "numeric", month: "long", day: "numeric" },
    numberFormat: { style: "decimal", minimumFractionDigits: 2, maximumFractionDigits: 2 },
  },
  fr_FR: {
    code: "fr_FR",
    label: "Français (France)",
    nativeName: "Français",
    flag: "🇫🇷",
    currency: "EUR",
    currencySymbol: "€",
    decimalSeparator: ",",
    thousandsSeparator: " ",
    direction: "ltr",
    dateFormat: { year: "numeric", month: "long", day: "numeric" },
    numberFormat: { style: "decimal", minimumFractionDigits: 2, maximumFractionDigits: 2 },
  },
  es_ES: {
    code: "es_ES",
    label: "Español (España)",
    nativeName: "Español",
    flag: "🇪🇸",
    currency: "EUR",
    currencySymbol: "€",
    decimalSeparator: ",",
    thousandsSeparator: ".",
    direction: "ltr",
    dateFormat: { year: "numeric", month: "long", day: "numeric" },
    numberFormat: { style: "decimal", minimumFractionDigits: 2, maximumFractionDigits: 2 },
  },
  ar_SA: {
    code: "ar_SA",
    label: "العربية (السعودية)",
    nativeName: "العربية",
    flag: "🇸🇦",
    currency: "SAR",
    currencySymbol: "ر.س",
    decimalSeparator: ".",
    thousandsSeparator: ",",
    direction: "rtl",
    dateFormat: { year: "numeric", month: "long", day: "numeric" },
    numberFormat: { style: "decimal", minimumFractionDigits: 2, maximumFractionDigits: 2 },
  },
} as const;

export const DEFAULT_LOCALE: LocaleCode = "en_US";

export const CURRENCY_BY_LOCALE: Record<LocaleCode, string> = {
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
} as const;

export const LOCALE_CURRENCY_CODE: Record<LocaleCode, string> = {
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
} as const;

export const IS_LOCALE_LOADER_KEY = "yantr_locale";

export function isSupportedLocale(code: string): code is LocaleCode {
  return code in LOCALES;
}

export function getLocale(code: string): Locale {
  return isSupportedLocale(code) ? LOCALES[code] : LOCALES[DEFAULT_LOCALE];
}

export function getCurrencyForLocale(code: string): string {
  return CURRENCY_BY_LOCALE[isSupportedLocale(code) ? code : DEFAULT_LOCALE];
}

export function getLocaleCurrencyCode(code: string): string {
  return LOCALE_CURRENCY_CODE[isSupportedLocale(code) ? code : DEFAULT_LOCALE];
}

export type LocaleContextValue = {
  locale: LocaleCode;
  setLocale: (code: LocaleCode) => void;
  localeData: Locale;
  currency: string;
  currencySymbol: string;
  t: (key: string) => string;
  formatCurrency: (value: number) => string;
  formatNumber: (value: number) => string;
};
