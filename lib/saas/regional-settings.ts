import { normalizeSaasLocale, type SaasSupportedLocale } from "./i18n";

/** Defaults only. A country may have several time zones; the administrator chooses. */
export const SAAS_COUNTRY_DEFAULTS = {
  BR: { locale: "pt-BR", currency: "BRL", timezone: "America/Sao_Paulo" },
  US: { locale: "en-US", currency: "USD", timezone: "America/New_York" },
  CA: { locale: "en-CA", currency: "CAD", timezone: "America/Toronto" },
  MX: { locale: "es-MX", currency: "MXN", timezone: "America/Mexico_City" },
  AR: { locale: "es-AR", currency: "ARS", timezone: "America/Argentina/Buenos_Aires" },
  ES: { locale: "es-ES", currency: "EUR", timezone: "Europe/Madrid" },
  GB: { locale: "en-GB", currency: "GBP", timezone: "Europe/London" },
  PT: { locale: "pt-PT", currency: "EUR", timezone: "Europe/Lisbon" },
  AU: { locale: "en-AU", currency: "AUD", timezone: "Australia/Sydney" },
  FR: { locale: "fr-FR", currency: "EUR", timezone: "Europe/Paris" },
  DE: { locale: "en-DE", currency: "EUR", timezone: "Europe/Berlin" },
} as const;

export type SaasCountryCode = keyof typeof SAAS_COUNTRY_DEFAULTS;

export function countryDefaults(countryCode?: string | null) {
  const country = countryCode?.trim().toUpperCase() || "";
  if (country in SAAS_COUNTRY_DEFAULTS) {
    return { country, known: true, ...SAAS_COUNTRY_DEFAULTS[country as SaasCountryCode] };
  }
  return { country, known: false, locale: "pt-BR", currency: "BRL", timezone: "UTC" };
}

export function regionalLocale(countryCode: string | null | undefined, displayLocale: string): string {
  const country = countryDefaults(countryCode).country;
  const catalog = normalizeSaasLocale(displayLocale);
  const language = catalog === "pt-br" ? "pt" : catalog === "fr-ca" ? "fr" : catalog;
  const candidate = `${language}-${country || "BR"}`;
  try { new Intl.DateTimeFormat(candidate); return candidate; }
  catch { return countryDefaults(country).locale; }
}

export function isSupportedSaasCurrency(value: string): boolean {
  const code = value.trim().toUpperCase();
  // Stored prices use two minor units. Reject zero/three-decimal currencies until
  // the ledger and every price editor support a per-currency scale.
  if (!Object.values(SAAS_COUNTRY_DEFAULTS).some((item) => item.currency === code)) return false;
  try { return new Intl.NumberFormat("en", { style: "currency", currency: code }).resolvedOptions().maximumFractionDigits === 2; }
  catch { return false; }
}

export function isValidSaasTimezone(value: string): boolean {
  try { new Intl.DateTimeFormat("en", { timeZone: value }); return true; }
  catch { return false; }
}

export function isValidSaasLocale(value: string): boolean {
  try { const canonical = Intl.getCanonicalLocales(value)[0]; return !!canonical && /^(pt|en|es|fr)-[A-Z]{2}$/.test(canonical); }
  catch { return false; }
}

export function catalogForCountry(countryCode: string, preference?: string | null): SaasSupportedLocale {
  if (preference && ["pt-br", "en", "es", "fr-ca"].includes(preference.toLowerCase()))
    return normalizeSaasLocale(preference);
  return normalizeSaasLocale(countryDefaults(countryCode).locale);
}

/** Legacy text-catalog helper. Currency must never be inferred from this result. */
export function regionalSettings(locale?: string | null) {
  const normalized = normalizeSaasLocale(locale);
  return { locale: normalized };
}
