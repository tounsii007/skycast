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

const HUB_PATH = "/wind-energy";
const ogImage = [
  {
    url: `${SITE_URL}/og/view?eyebrow=${encodeURIComponent(ps("en", "windenergy.breadcrumb"))}&title=${encodeURIComponent(ps("en", "windenergy.hubH1"))}&subtitle=${encodeURIComponent(ps("en", "windenergy.hubTagline"))}&k=windenergy`,
    width: 1200,
    height: 630,
    alt: ps("en", "windenergy.hubMetaTitle"),
  },
];

function hubMetadata(): Metadata {
  const title = ps("en", "windenergy.hubMetaTitle");
  const description = ps("en", "windenergy.hubMetaDesc");
  const canonical = `${SITE_URL}${HUB_PATH}`;
  return {
    title,
    description,
    alternates: { canonical, languages: localizedHreflang(HUB_PATH, SITE_URL, (l) => isViewTranslated("windenergy", l)) },
    openGraph: { title, description, url: canonical, siteName: SITE_NAME, locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images: ogImage },
    twitter: { card: "summary_large_image", title, description, images: ogImage },
  };
}

// Retired view (lib/seo/retired-views.ts): the hub stays for visitors, out of the index.
export function generateMetadata(): Metadata {
  return retireMetadata(hubMetadata());
}

export default function WindEnergyHubPage() {
  return (
    <div className="pb-6">
      <ViewJsonLd view="windenergy" />
      <nav className="mb-2 text-xs text-ink-dim" aria-label={ps("en", "common.breadcrumb")}>
        <Link href="/" className="crumb-link">{ps("en", "common.weatherForecast")}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{ps("en", "windenergy.breadcrumb")}</span>
      </nav>
      <ViewHero view="windenergy" title={ps("en", "windenergy.hubH1")} summary={ps("en", "windenergy.hubTagline")} />
      {/* Entry point to THIS view for the visitor's own city. The hub itself is static and
          world-wide; without this the only links out are the 24 popular world cities below, so a
          visitor had no path to their own town's page. Client-rendered on purpose — the target is
          per-visitor and below the population gates it is noindex, so it must not become an SSR
          crawl path. */}
      <ViewMyPlace view="windenergy" segment="wind-energy" label={ps("en", "windenergy.breadcrumb")} lang="en" />
      <AdBanner />
      <AdMobileBanner />
      <ViewIntro view="windenergy" intro={viewIntro("windenergy", "en")} lang="en" />
      <ViewExplore view="windenergy" lang="en" />
      {/* Die FAQ steht ZULETZT. Sie beantwortet Fragen, die beim Lesen entstehen, und kann
          deshalb nicht vor dem Inhalt stehen, auf den sie sich bezieht - weder fuer einen
          Leser noch als erstes Gliederungssignal: bis zum 02.10.2026 war die FAQ-Ueberschrift
          auf fuenfzehn Hubs das erste <h2> der Seite. Das FAQPage-JSON-LD ist davon
          unberuehrt - nur die Stelle im DOM aendert sich. */}
      <ViewFaq view="windenergy" items={viewFaqItems("windenergy", "en")} lang="en" />
    </div>
  );
}
