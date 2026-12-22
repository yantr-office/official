import type { CurrencyCode } from "@/lib/currency";

export const EXCHANGE_RATE_API = "https://open.er-api.com/v6/latest/INR";
export const EXCHANGE_RATE_ATTRIBUTION =
  'Exchange rates via <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener noreferrer">ExchangeRate-API</a>';

const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

type CachedData = {
  rates: Record<CurrencyCode, number>;
  timestamp: number;
};

let cache: CachedData | null = null;

export const FALLBACK_RATES: Record<CurrencyCode, number> = {
  USD: 0.012,
  GBP: 0.0095,
  EUR: 0.011,
  JPY: 1.78,
  INR: 1,
  CNY: 0.09,
  SAR: 0.045,
  AED: 0.044,
};

export async function getExchangeRatesServer(): Promise<Record<CurrencyCode, number>> {
  const now = Date.now();

  if (cache && now - cache.timestamp < CACHE_TTL_MS) {
    return cache.rates;
  }

  try {
    const response = await fetch(EXCHANGE_RATE_API, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      throw new Error(`ExchangeRate-API error: ${response.status}`);
    }

    const data = await response.json();
    const rates = data.rates as Record<string, number>;

    const result: Record<CurrencyCode, number> = {
      USD: rates.USD ?? FALLBACK_RATES.USD,
      GBP: rates.GBP ?? FALLBACK_RATES.GBP,
      EUR: rates.EUR ?? FALLBACK_RATES.EUR,
      JPY: rates.JPY ?? FALLBACK_RATES.JPY,
      INR: rates.INR ?? FALLBACK_RATES.INR,
      CNY: rates.CNY ?? FALLBACK_RATES.CNY,
      SAR: rates.SAR ?? FALLBACK_RATES.SAR,
      AED: rates.AED ?? FALLBACK_RATES.AED,
    };

    cache = { rates: result, timestamp: now };
    return result;
  } catch {
    cache = { rates: { ...FALLBACK_RATES }, timestamp: now };
    return { ...FALLBACK_RATES };
  }
}
