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
import { isViewTranslated } from "@/lib/seo/view-seo";

export const revalidate = 86400;

const HUB_PATH = "/farming-weather";
const ogImage = [
  {
    url: `${SITE_URL}/og/view?eyebrow=${encodeURIComponent(ps("en", "farming.breadcrumb"))}&title=${encodeURIComponent(ps("en", "farming.hubH1"))}&subtitle=${encodeURIComponent(ps("en", "farming.hubTagline"))}&k=farming`,
    width: 1200,
    height: 630,
    alt: ps("en", "farming.hubMetaTitle"),
  },
];

export function generateMetadata(): Metadata {
  const title = ps("en", "farming.hubMetaTitle");
  const description = ps("en", "farming.hubMetaDesc");
  const canonical = `${SITE_URL}${HUB_PATH}`;
  return {
    title,
    description,
    alternates: { canonical, languages: localizedHreflang(HUB_PATH, SITE_URL, (l) => isViewTranslated("farming", l)) },
    openGraph: { title, description, url: canonical, siteName: SITE_NAME, locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images: ogImage },
    twitter: { card: "summary_large_image", title, description, images: ogImage },
  };
}

export default function MountainHubPage() {
  return (
    <div className="pb-6">
      <ViewJsonLd view="farming" />
      <nav className="mb-2 text-xs text-ink-dim" aria-label={ps("en", "common.breadcrumb")}>
        <Link href="/" className="inline-flex min-h-6 items-center transition hover:text-ink">{ps("en", "common.weatherForecast")}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{ps("en", "farming.breadcrumb")}</span>
      </nav>
      <ViewHero view="farming" eyebrow={ps("en", "farming.breadcrumb")} title={ps("en", "farming.hubH1")} summary={ps("en", "farming.hubTagline")} />
      {/* Entry point to THIS view for the visitor's own city. The hub itself is static and
          world-wide; without this the only links out are the 24 popular world cities below, so a
          visitor had no path to their own town's page. Client-rendered on purpose — the target is
          per-visitor and below the population gates it is noindex, so it must not become an SSR
          crawl path. */}
      <ViewMyPlace view="farming" segment="farming-weather" label={ps("en", "farming.breadcrumb")} lang="en" />
      <AdBanner />
      <AdMobileBanner />
      <ViewFaq view="farming" lang="en" />
      <ViewIntro view="farming" lang="en" />
      <ViewExplore view="farming" lang="en" />
    </div>
  );
}
