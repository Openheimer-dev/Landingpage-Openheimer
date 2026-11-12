import { toIntlLocale } from "./i18n";

/** Explicit allow-list: never serialize a tenant/client database row. */
export function publicRegionalProfile(input: {
  slug: string;
  name: string;
  locale: string;
  countryCode: string;
  currency: string;
  timezone: string;
  brand: string;
  website: string | null;
  websiteStatus: string | null;
  status: string;
  clientEnabled: boolean;
}) {
  if (
    !input.clientEnabled ||
    input.status !== "active" ||
    input.websiteStatus !== "published" ||
    !input.website
  )
    return null;
  let website: URL;
  try {
    website = new URL(input.website);
  } catch {
    return null;
  }
  if (website.protocol !== "https:" || website.username || website.password)
    return null;
  let brand: Record<string, unknown> = {};
  try {
    brand = JSON.parse(input.brand);
  } catch {
    /* Invalid legacy palette: use template defaults. */
  }
  const palette = Object.fromEntries(
    ["primary", "secondary", "accent"].flatMap((key) =>
      typeof brand[key] === "string" &&
      /^#[\da-f]{6}$/i.test(brand[key] as string)
        ? [[key, brand[key]]]
        : [],
    ),
  );
  return {
    version: 1,
    slug: input.slug,
    name: input.name,
    countryCode: input.countryCode,
    locale: toIntlLocale(input.locale, input.countryCode),
    currency: input.currency,
    timezone: input.timezone,
    palette,
    websiteOrigin: website.origin,
  };
}
