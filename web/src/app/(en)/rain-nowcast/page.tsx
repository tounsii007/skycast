import type { Metadata } from "next";
import Link from "next/link";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewExampleForecast } from "@/components/seo/ViewExampleForecast";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewHubLive } from "@/components/seo/ViewHubLive";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewHero } from "@/components/seo/ViewHero";
import { ViewMyPlace } from "@/components/seo/ViewMyPlace";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { OG_LOCALE, altLocales, localizedHreflang } from "@/lib/seo/i18n-seo";
import { isViewTranslated, viewFaqItems, viewIntro } from "@/lib/seo/view-seo";

export const revalidate = 1800;

const HUB_PATH = "/rain-nowcast";
const ogImage = [
  {
    url: `${SITE_URL}/og/view?eyebrow=${encodeURIComponent(ps("en", "nowcast.breadcrumb"))}&title=${encodeURIComponent(ps("en", "nowcast.hubH1"))}&subtitle=${encodeURIComponent(ps("en", "nowcast.hubTagline"))}&k=nowcast`,
    width: 1200,
    height: 630,
    alt: ps("en", "nowcast.hubMetaTitle"),
  },
];

export function generateMetadata(): Metadata {
  const title = ps("en", "nowcast.hubMetaTitle");
  const description = ps("en", "nowcast.hubMetaDesc");
  const canonical = `${SITE_URL}${HUB_PATH}`;
  return {
    title,
    description,
    alternates: { canonical, languages: localizedHreflang(HUB_PATH, SITE_URL, (l) => isViewTranslated("nowcast", l)) },
    openGraph: { title, description, url: canonical, siteName: SITE_NAME, locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images: ogImage },
    twitter: { card: "summary_large_image", title, description, images: ogImage },
  };
}

export default async function MountainHubPage() {
  return (
    <div className="pb-6">
      <ViewJsonLd view="nowcast" />
      <nav className="mb-2 text-xs text-ink-dim" aria-label={ps("en", "common.breadcrumb")}>
        <Link href="/" className="crumb-link">{ps("en", "common.weatherForecast")}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{ps("en", "nowcast.breadcrumb")}</span>
      </nav>
      <ViewHero view="nowcast" title={ps("en", "nowcast.hubH1")} summary={ps("en", "nowcast.hubTagline")} />
      {/* Entry point to THIS view for the visitor's own city. The hub itself is static and
          world-wide; without this the only links out are the 24 popular world cities below, so a
          visitor had no path to their own town's page. Client-rendered on purpose — the target is
          per-visitor and below the population gates it is noindex, so it must not become an SSR
          crawl path. */}
      <ViewMyPlace view="nowcast" segment="rain-nowcast" label={ps("en", "nowcast.breadcrumb")} lang="en" />
      <AdBanner />
      <AdMobileBanner />
      {/* Die Beispielvorhersage: echte Messwerte im ausgelieferten HTML, statt einer
          Beschreibung dessen, was der standortgebundene Block darueber zeigen WIRD.
          Sie verschwindet, sobald der Standort feststeht (ExampleUntilLocated). Seit
          v1.36.11 spricht sie die Sprache der Seite, kostet also keine Uebersetzung. */}
      <ViewExampleForecast variant="conditions" lang="en" />
      <ViewHubLive view="nowcast" lang="en" />
      <ViewIntro view="nowcast" intro={viewIntro("nowcast", "en")} lang="en" />
      <ViewFaq view="nowcast" items={viewFaqItems("nowcast", "en")} lang="en" />
      <ViewExplore view="nowcast" lang="en" />
    </div>
  );
}
