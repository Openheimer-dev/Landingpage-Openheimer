import type { Locale } from "./types";
export type { Locale };

export const supportedLocales = ["pt-br", "en", "es", "fr-ca"] as const;
export const defaultLocale: Locale = "pt-br";

export const localeLabels: Record<
  Locale,
  { name: string; nativeName: string; shortLabel: string; langCode: string }
> = {
  "pt-br": { name: "Português", nativeName: "Português", shortLabel: "PT", langCode: "pt-BR" },
  en: { name: "English", nativeName: "English", shortLabel: "EN", langCode: "en" },
  es: { name: "Español", nativeName: "Español", shortLabel: "ES", langCode: "es" },
  "fr-ca": { name: "Français", nativeName: "Français (Canada)", shortLabel: "FR", langCode: "fr-CA" },
};

export function isSupportedLocale(locale: string): locale is Locale {
  return (supportedLocales as readonly string[]).includes(locale.toLowerCase());
}

export function normalizeLocale(locale: string | null | undefined): Locale {
  if (!locale) return defaultLocale;
  const lower = locale.toLowerCase().trim();
  if (lower === "pt" || lower.startsWith("pt-")) return "pt-br";
  if (lower === "fr" || lower.startsWith("fr-")) return "fr-ca";
  if (lower === "es" || lower.startsWith("es-")) return "es";
  if (lower === "en" || lower.startsWith("en-")) return "en";
  if (isSupportedLocale(lower)) return lower;
  return defaultLocale;
}

export function detectLocaleFromAcceptLanguage(header: string | null | undefined): Locale | null {
  if (!header) return null;
  // Parse tags like: "fr-CA,fr;q=0.9,en-US;q=0.8,en;q=0.7"
  const tags = header
    .split(",")
    .map((part) => {
      const [tag, qVal] = part.trim().split(";");
      const q = qVal && qVal.startsWith("q=") ? parseFloat(qVal.slice(2)) : 1.0;
      return { tag: tag.toLowerCase(), q: isNaN(q) ? 1.0 : q };
    })
    .sort((a, b) => b.q - a.q);

  for (const { tag } of tags) {
    if (tag === "pt" || tag.startsWith("pt-")) return "pt-br";
    if (tag === "fr" || tag.startsWith("fr-")) return "fr-ca";
    if (tag === "es" || tag.startsWith("es-")) return "es";
    if (tag === "en" || tag.startsWith("en-")) return "en";
  }
  return null;
}

export function detectLocaleFromCountry(country: string | null | undefined): Locale | null {
  if (!country) return null;
  const c = country.toUpperCase().trim();
  if (c === "BR" || c === "PT" || c === "AO" || c === "MZ") return "pt-br";
  if (c === "US" || c === "GB" || c === "AU" || c === "NZ" || c === "IE") return "en";
  if (
    c === "ES" ||
    c === "MX" ||
    c === "AR" ||
    c === "CO" ||
    c === "CL" ||
    c === "PE" ||
    c === "UY"
  )
    return "es";
  // Canada is officially bilingual (en + fr-ca); default to null to rely on browser Accept-Language
  return null;
}

export function formatCertificateDate(isoDate: string, locale: Locale | string): string {
  const norm = normalizeLocale(locale);
  const dateObj = new Date(isoDate + "T12:00:00Z");
  const options: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  };
  return new Intl.DateTimeFormat(localeLabels[norm].langCode, options).format(dateObj);
}
