import { normalizeSaasLocale } from "./i18n";
export function regionalSettings(locale?: string | null) {
  const normalized = normalizeSaasLocale(locale);
  return {
    locale: normalized,
    currency: (
      { "pt-br": "BRL", en: "USD", es: "EUR", "fr-ca": "CAD" } as const
    )[normalized],
  };
}
