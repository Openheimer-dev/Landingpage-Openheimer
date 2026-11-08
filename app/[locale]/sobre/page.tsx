import type { Metadata } from "next";
import {
  AboutSection,
  ProcessSection,
  DifferentialsSection,
  TestimonialsSection,
} from "@/components/sections";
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
    title: dict.pageTitles.about.metaTitle,
    description: dict.pageTitles.about.metaDesc,
    alternates: {
      canonical: `${baseUrl}/${norm}/sobre`,
      languages: Object.fromEntries(
        supportedLocales.map((loc) => [
          localeLabels[loc].langCode,
          `${baseUrl}/${loc}/sobre`,
        ]),
      ),
    },
  };
}

export default async function SobrePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const norm = normalizeLocale(locale);
  const dict = getDictionary(norm);

  return (
    <PageFrame
      title={dict.pageTitles.about.title}
      eyebrow={dict.pageTitles.about.eyebrow}
    >
      <AboutSection />
      <ProcessSection />
      <DifferentialsSection />
      <TestimonialsSection />
      <PageCTA />
    </PageFrame>
  );
}
