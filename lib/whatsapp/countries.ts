/**
 * Diretório oficial de países (ISO 3166-1 alpha-2) com códigos DDI telefônicos
 * e mapeamento inteligente para os 4 idiomas suportados no portal:
 * - Português brasileiro: pt-br
 * - Inglês: en
 * - Espanhol: es
 * - Francês canadense: fr-ca
 */

export interface CountryInfo {
  code: string; // ISO 3166-1 alpha-2 (ex: 'BR', 'US')
  name: string; // Nome em português
  dialCode: string; // Código telefônico internacional sem '+' (ex: '55', '1')
  defaultLocale: 'pt-br' | 'en' | 'es' | 'fr-ca';
  phonePlaceholder: string;
}

export const SUPPORTED_LOCALES = [
  { value: 'pt-br', label: 'Português (Brasil)' },
  { value: 'en', label: 'English (US / UK)' },
  { value: 'es', label: 'Español' },
  { value: 'fr-ca', label: 'Français (Canada)' },
] as const;

export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number]['value'];

export const COUNTRIES: CountryInfo[] = [
  { code: 'BR', name: 'Brasil', dialCode: '55', defaultLocale: 'pt-br', phonePlaceholder: '(11) 98765-4321' },
  { code: 'US', name: 'Estados Unidos', dialCode: '1', defaultLocale: 'en', phonePlaceholder: '(415) 555-2671' },
  { code: 'CA', name: 'Canadá', dialCode: '1', defaultLocale: 'en', phonePlaceholder: '(416) 555-0199' },
  { code: 'PT', name: 'Portugal', dialCode: '351', defaultLocale: 'pt-br', phonePlaceholder: '912 345 678' },
  { code: 'ES', name: 'Espanha', dialCode: '34', defaultLocale: 'es', phonePlaceholder: '612 34 56 78' },
  { code: 'MX', name: 'México', dialCode: '52', defaultLocale: 'es', phonePlaceholder: '55 1234 5678' },
  { code: 'FR', name: 'França', dialCode: '33', defaultLocale: 'fr-ca', phonePlaceholder: '06 12 34 56 78' },
  { code: 'GB', name: 'Reino Unido', dialCode: '44', defaultLocale: 'en', phonePlaceholder: '07123 456789' },
  { code: 'AR', name: 'Argentina', dialCode: '54', defaultLocale: 'es', phonePlaceholder: '11 2345-6789' },
  { code: 'CL', name: 'Chile', dialCode: '56', defaultLocale: 'es', phonePlaceholder: '9 1234 5678' },
  { code: 'CO', name: 'Colômbia', dialCode: '57', defaultLocale: 'es', phonePlaceholder: '300 123 4567' },
  { code: 'UY', name: 'Uruguai', dialCode: '598', defaultLocale: 'es', phonePlaceholder: '99 123 456' },
  { code: 'PY', name: 'Paraguai', dialCode: '595', defaultLocale: 'es', phonePlaceholder: '981 123456' },
  { code: 'DE', name: 'Alemanha', dialCode: '49', defaultLocale: 'en', phonePlaceholder: '0151 1234567' },
  { code: 'IT', name: 'Itália', dialCode: '39', defaultLocale: 'en', phonePlaceholder: '312 345 6789' },
  { code: 'CH', name: 'Suíça', dialCode: '41', defaultLocale: 'fr-ca', phonePlaceholder: '078 123 45 67' },
  { code: 'AU', name: 'Austrália', dialCode: '61', defaultLocale: 'en', phonePlaceholder: '0412 345 678' },
  { code: 'NZ', name: 'Nova Zelândia', dialCode: '64', defaultLocale: 'en', phonePlaceholder: '021 123 4567' },
  { code: 'IE', name: 'Irlanda', dialCode: '353', defaultLocale: 'en', phonePlaceholder: '085 123 4567' },
  { code: 'JP', name: 'Japão', dialCode: '81', defaultLocale: 'en', phonePlaceholder: '090-1234-5678' },
];

const COUNTRIES_BY_CODE = new Map<string, CountryInfo>(
  COUNTRIES.map(c => [c.code.toUpperCase(), c])
);

export function getCountryInfo(countryCode?: string | null): CountryInfo {
  if (!countryCode) return COUNTRIES_BY_CODE.get('BR')!;
  const upper = countryCode.trim().toUpperCase();
  return COUNTRIES_BY_CODE.get(upper) || {
    code: upper,
    name: upper,
    dialCode: '1',
    defaultLocale: 'en',
    phonePlaceholder: '+00 0000-0000',
  };
}

export function isValidCountryCode(countryCode?: string | null): boolean {
  if (!countryCode) return false;
  return COUNTRIES_BY_CODE.has(countryCode.trim().toUpperCase());
}

/**
 * Sugere o melhor locale para um determinado país ISO.
 * - Brasil, Portugal -> pt-br
 * - EUA, Reino Unido, Austrália, Irlanda, etc. -> en
 * - Espanha, México, Argentina, etc. -> es
 * - França, Suíça -> fr-ca
 * - Canadá -> en (padrão sugerido, mas editável para fr-ca)
 * - Outros -> en
 */
export function suggestLocaleForCountry(countryCode?: string | null): SupportedLocale {
  const info = getCountryInfo(countryCode);
  return info.defaultLocale;
}
