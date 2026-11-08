import type { Metadata } from "next";
import { ServicesSection, DifferentialsSection } from "@/components/sections";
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
    title: dict.pageTitles.services.metaTitle,
    description: dict.pageTitles.services.metaDesc,
    alternates: {
      canonical: `${baseUrl}/${norm}/servicos`,
      languages: Object.fromEntries(
        supportedLocales.map((loc) => [
          localeLabels[loc].langCode,
          `${baseUrl}/${loc}/servicos`,
        ]),
      ),
    },
  };
}

export default async function ServicosPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const norm = normalizeLocale(locale);
  const dict = getDictionary(norm);

  return (
    <PageFrame
      title={dict.pageTitles.services.title}
      eyebrow={dict.pageTitles.services.eyebrow}
    >
      <ServicesSection />
      <DifferentialsSection />
      <PageCTA />
    </PageFrame>
  );
}
