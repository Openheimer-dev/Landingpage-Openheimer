import type { Metadata } from "next";
import { PricingSection, FAQSection } from "@/components/sections";
import { PageFrame, PageCTA } from "@/components/page-frame";
import { getDictionary } from "@/lib/i18n";
import { normalizeLocale, localeLabels, supportedLocales } from "@/lib/i18n/config";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const norm = normalizeLocale(locale);
  const dict = getDictionary(norm);
  const baseUrl = "https://openpage-blush.vercel.app";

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

export default async function PlanosPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const norm = normalizeLocale(locale);
  const dict = getDictionary(norm);

  return (
    <PageFrame
      title={dict.pageTitles.plans.title}
      eyebrow={dict.pageTitles.plans.eyebrow}
    >
      <PricingSection />
      <FAQSection />
      <PageCTA />
    </PageFrame>
  );
}
