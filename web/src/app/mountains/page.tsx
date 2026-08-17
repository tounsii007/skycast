import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";
import { ps, summitLanguages } from "@/lib/seo/i18n-seo-pages";
import { OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { MountainsHub } from "@/components/seo/MountainsHub";

export const revalidate = 86400;

export function generateMetadata(): Metadata {
  const title = ps("en", "summit.hubMetaTitle");
  const description = ps("en", "summit.hubMetaDesc");
  const path = "/mountains";
  const canonical = `${SITE_URL}${path}`;
  const og = ogCityImage("Mountains", "Weathervio", "en", title, { kind: "summit" });
  return {
    title,
    description,
    alternates: { canonical, languages: summitLanguages(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images: og },
    twitter: { card: "summary_large_image", title, description, images: og },
  };
}

export default function MountainsHubPage() {
  return <MountainsHub lang="en" />;
}
