import type { Metadata } from "next";
import { PricingView } from "@/components/public/pricing-view";
import { getDictionary } from "@/lib/i18n";
import { siteConfig } from "@/lib/site-config";
import { normalizeLocale, localeLabels, supportedLocales } from "@/lib/i18n/config";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const norm = normalizeLocale(locale);
  const dict = getDictionary(norm);
  const baseUrl = siteConfig.url;

  return {
    title: dict.pageTitles.plans.metaTitle,
    description: dict.pageTitles.plans.metaDesc,
    alternates: {
      canonical: `${baseUrl}/${norm}/planos`,
      languages: Object.fromEntries(
        supportedLocales.map((loc) => [
          localeLabels[loc].langCode,
          `${baseUrl}/${loc}/planos`,
        ]),
      ),
    },
  };
}

export default function PlanosPage() {
  return <PricingView />;
}
