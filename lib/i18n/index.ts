import type { Dictionary, Locale } from "./types";
import { ptBr } from "./locales/pt-br";
import { en } from "./locales/en";
import { es } from "./locales/es";
import { frCa } from "./locales/fr-ca";
import { defaultLocale, isSupportedLocale, normalizeLocale } from "./config";

const dictionaries: Record<Locale, Dictionary> = {
  "pt-br": ptBr,
  en,
  es,
  "fr-ca": frCa,
};

export function getDictionary(locale: string | null | undefined): Dictionary {
  const norm = normalizeLocale(locale);
  return dictionaries[norm] || dictionaries[defaultLocale];
}

export * from "./types";
export * from "./config";
