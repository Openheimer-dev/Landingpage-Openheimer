import type { Locale } from "./types";
export type { Locale };

export const supportedLocales = ["pt-br", "en", "es", "fr-ca"] as const;
export const defaultLocale: Locale = "pt-br";

export const localeLabels: Record<Locale, { name: string; nativeName: string; flag: string; langCode: string }> = {
  "pt-br": { name: "Português", nativeName: "Português (Brasil)", flag: "🇧🇷", langCode: "pt-BR" },
  en: { name: "English", nativeName: "English (US / CA)", flag: "🌐", langCode: "en" },
  es: { name: "Español", nativeName: "Español", flag: "🇪🇸", langCode: "es" },
  "fr-ca": { name: "Français", nativeName: "Français (Canada)", flag: "🇨🇦", langCode: "fr-CA" },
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
  const c = country.toUpperCase();
  if (["BR", "PT", "AO", "MZ", "CV", "GW", "ST", "TL"].includes(c)) return "pt-br";
  if (c === "CA") return null; // Canada is bilingual: rely on Accept-Language
  if (["ES", "MX", "AR", "CO", "CL", "PE", "UY", "PY", "BO", "EC", "VE", "GT", "CR", "PA", "DO"].includes(c)) return "es";
  if (["US", "GB", "AU", "NZ", "IE"].includes(c)) return "en";
  return null;
}

export function formatCertificateDate(date: string, locale: Locale): string {
  const code = localeLabels[locale].langCode;
  return new Intl.DateTimeFormat(code, {
    timeZone: "UTC",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(date + "T12:00:00Z"));
}
