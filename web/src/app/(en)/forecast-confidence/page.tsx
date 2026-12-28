import type { Metadata } from "next";
import Link from "next/link";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewHero } from "@/components/seo/ViewHero";
import { ViewMyPlace } from "@/components/seo/ViewMyPlace";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { OG_LOCALE, altLocales, localizedHreflang } from "@/lib/seo/i18n-seo";
import { isViewTranslated, viewFaqItems, viewIntro } from "@/lib/seo/view-seo";
import { retireMetadata } from "@/lib/seo/retired-views";

export const revalidate = 86400;

const HUB_PATH = "/forecast-confidence";
const ogImage = [
  {
    url: `${SITE_URL}/og/view?eyebrow=${encodeURIComponent(ps("en", "confidence.breadcrumb"))}&title=${encodeURIComponent(ps("en", "confidence.hubH1"))}&subtitle=${encodeURIComponent(ps("en", "confidence.hubTagline"))}&k=confidence`,
    width: 1200,
    height: 630,
    alt: ps("en", "confidence.hubMetaTitle"),
  },
];

function hubMetadata(): Metadata {
  const title = ps("en", "confidence.hubMetaTitle");
  const description = ps("en", "confidence.hubMetaDesc");
  const canonical = `${SITE_URL}${HUB_PATH}`;
  return {
    title,
    description,
    alternates: { canonical, languages: localizedHreflang(HUB_PATH, SITE_URL, (l) => isViewTranslated("confidence", l)) },
    openGraph: { title, description, url: canonical, siteName: SITE_NAME, locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images: ogImage },
    twitter: { card: "summary_large_image", title, description, images: ogImage },
  };
}

// Retired view (lib/seo/retired-views.ts): the hub stays for visitors, out of the index.
export function generateMetadata(): Metadata {
  return retireMetadata(hubMetadata());
}

export default function ForecastConfidenceHubPage() {
  return (
    <div className="pb-6">
      <ViewJsonLd view="confidence" />
      <nav className="mb-2 text-xs text-ink-dim" aria-label={ps("en", "common.breadcrumb")}>
        <Link href="/" className="crumb-link">{ps("en", "common.weatherForecast")}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{ps("en", "confidence.breadcrumb")}</span>
      </nav>
      <ViewHero view="confidence" title={ps("en", "confidence.hubH1")} summary={ps("en", "confidence.hubTagline")} />
      {/* Entry point to THIS view for the visitor's own city. The hub itself is static and
          world-wide; without this the only links out are the 24 popular world cities below, so a
          visitor had no path to their own town's page. Client-rendered on purpose — the target is
          per-visitor and below the population gates it is noindex, so it must not become an SSR
          crawl path. */}
      <ViewMyPlace view="confidence" segment="forecast-confidence" label={ps("en", "confidence.breadcrumb")} lang="en" />
      <AdBanner />
      <AdMobileBanner />
      <ViewIntro view="confidence" intro={viewIntro("confidence", "en")} lang="en" />
      <ViewFaq view="confidence" items={viewFaqItems("confidence", "en")} lang="en" />
      <ViewExplore view="confidence" lang="en" />
    </div>
  );
}
