import { cookies } from "next/headers";
import { DEFAULT_LOCALE, isSupportedLocale, type LocaleCode } from "@/lib/i18n/locales";
import { t } from "@/lib/i18n/dictionary";

export async function getServerLocale(): Promise<LocaleCode> {
  const cookieStore = await cookies();
  const locale = cookieStore.get("yantr_locale")?.value;
  if (locale && isSupportedLocale(locale)) return locale;
  return DEFAULT_LOCALE;
}

export async function serverT(key: string): Promise<string> {
  const locale = await getServerLocale();
  return t(locale, key);
}
