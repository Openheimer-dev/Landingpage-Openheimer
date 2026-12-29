import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";
import { supportedLocales, localeLabels } from "@/lib/i18n/config";

const paths = [
  "",
  "/servicos",
  "/planos",
  "/sobre",
  "/portfolio",
  "/contato",
  "/faq",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = siteConfig.url || "https://openpage-blush.vercel.app";
  const entries: MetadataRoute.Sitemap = [];

  for (const path of paths) {
    for (const locale of supportedLocales) {
      entries.push({
        url: `${baseUrl}/${locale}${path}`,
        lastModified: new Date(),
        changeFrequency: "monthly",
        priority: path === "" ? 1.0 : 0.8,
        alternates: {
          languages: Object.fromEntries(
            supportedLocales.map((loc) => [
              localeLabels[loc].langCode,
              `${baseUrl}/${loc}${path}`,
            ]),
          ),
        },
      });
    }
  }

  return entries;
}
