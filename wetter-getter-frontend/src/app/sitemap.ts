import type { MetadataRoute } from "next";
import { LOCALES, ROUTE } from "@/i18n/config";
import { SECTIONS } from "@/components/shell/nav";
import { CITIES } from "@/lib/cities";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://wettergetter.de";

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  for (const l of LOCALES) {
    entries.push({ url: `${SITE}/${l}`, changeFrequency: "hourly", priority: 1 });
    for (const slug of Object.values(SECTIONS)) {
      entries.push({ url: `${SITE}/${l}/${slug}`, changeFrequency: "daily", priority: 0.7 });
    }
    for (const c of CITIES) {
      entries.push({
        url: `${SITE}/${l}/${ROUTE[l].weather}/${c.countrySlug}/${c.slug}`,
        changeFrequency: "hourly",
        priority: 0.8,
      });
    }
  }
  return entries;
}
