import type { Metadata } from "next";
import Link from "next/link";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pathHreflang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";

export const revalidate = 86400;

const HUB_PATH = "/mountain-weather";
const ogImage = [
  {
    url: `${SITE_URL}/og/view?eyebrow=${encodeURIComponent("Mountain Weather")}&title=${encodeURIComponent("Mountain & altitude weather")}&subtitle=${encodeURIComponent("Freezing level · snow line · winds aloft · 7-day outlook")}`,
    width: 1200,
    height: 630,
    alt: ps("en", "mountain.hubMetaTitle"),
  },
];

export function generateMetadata(): Metadata {
  const title = ps("en", "mountain.hubMetaTitle");
  const description = ps("en", "mountain.hubMetaDesc");
  const canonical = `${SITE_URL}${HUB_PATH}`;
  return {
    title,
    description,
    alternates: { canonical, languages: pathHreflang(HUB_PATH, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: SITE_NAME, locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images: ogImage },
    twitter: { card: "summary_large_image", title, description, images: ogImage },
  };
}

export default function MountainHubPage() {
  return (
    <div className="pb-6">
      <ViewJsonLd view="mountain" />
      <nav className="mb-2 text-xs text-ink-dim" aria-label={ps("en", "common.breadcrumb")}>
        <Link href="/" className="transition hover:text-ink">{ps("en", "common.weatherForecast")}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{ps("en", "mountain.breadcrumb")}</span>
      </nav>
      <header className="mb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{ps("en", "mountain.hubH1")}</h1>
        <p className="mt-0.5 text-sm text-ink-soft">{ps("en", "mountain.hubTagline")}</p>
      </header>
      <ViewIntro view="mountain" lang="en" />
      <AdBanner />
      <AdMobileBanner />
      <ViewFaq view="mountain" lang="en" />
      <ViewExplore view="mountain" lang="en" />
    </div>
  );
}
