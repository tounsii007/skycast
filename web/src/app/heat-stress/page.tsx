import type { Metadata } from "next";
import Link from "next/link";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewHero } from "@/components/seo/ViewHero";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { OG_LOCALE, altLocales, localizedHreflang } from "@/lib/seo/i18n-seo";
import { isViewTranslated } from "@/lib/seo/view-seo";

export const revalidate = 86400;

const HUB_PATH = "/heat-stress";
const ogImage = [
  {
    url: `${SITE_URL}/og/view?eyebrow=${encodeURIComponent("Heat Stress")}&title=${encodeURIComponent("Heat Stress")}&subtitle=${encodeURIComponent("Heat Stress")}`,
    width: 1200,
    height: 630,
    alt: ps("en", "heatstress.hubMetaTitle"),
  },
];

export function generateMetadata(): Metadata {
  const title = ps("en", "heatstress.hubMetaTitle");
  const description = ps("en", "heatstress.hubMetaDesc");
  const canonical = `${SITE_URL}${HUB_PATH}`;
  return {
    title,
    description,
    alternates: { canonical, languages: localizedHreflang(HUB_PATH, SITE_URL, (l) => isViewTranslated("heatstress", l)) },
    openGraph: { title, description, url: canonical, siteName: SITE_NAME, locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images: ogImage },
    twitter: { card: "summary_large_image", title, description, images: ogImage },
  };
}

export default function MountainHubPage() {
  return (
    <div className="pb-6">
      <ViewJsonLd view="heatstress" />
      <nav className="mb-2 text-xs text-ink-dim" aria-label={ps("en", "common.breadcrumb")}>
        <Link href="/" className="transition hover:text-ink">{ps("en", "common.weatherForecast")}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{ps("en", "heatstress.breadcrumb")}</span>
      </nav>
      <ViewHero view="heatstress" eyebrow={ps("en", "heatstress.breadcrumb")} title={ps("en", "heatstress.hubH1")} summary={ps("en", "heatstress.hubTagline")} />
      <ViewIntro view="heatstress" lang="en" />
      <AdBanner />
      <AdMobileBanner />
      <ViewFaq view="heatstress" lang="en" />
      <ViewExplore view="heatstress" lang="en" />
    </div>
  );
}
