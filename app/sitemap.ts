import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";
export default function sitemap(): MetadataRoute.Sitemap {
  return siteConfig.url
    ? ["", "/sobre", "/servicos", "/portfolio", "/planos", "/contato"].map(
        (path) => ({
          url: siteConfig.url + path,
          changeFrequency: "monthly" as const,
          priority: path ? 0.8 : 1,
        }),
      )
    : [];
}
