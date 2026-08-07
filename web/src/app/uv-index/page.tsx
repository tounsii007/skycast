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

const HUB_PATH = "/uv-index";
const ogImage = [
  {
    url: `${SITE_URL}/og/view?eyebrow=${encodeURIComponent("UV Index")}&title=${encodeURIComponent("UV index & sun safety")}&subtitle=${encodeURIComponent("UV now · peak & protection window · 7-day outlook")}`,
    width: 1200,
    height: 630,
    alt: ps("en", "uv.hubMetaTitle"),
  },
];

export function generateMetadata(): Metadata {
  const title = ps("en", "uv.hubMetaTitle");
  const description = ps("en", "uv.hubMetaDesc");
  const canonical = `${SITE_URL}${HUB_PATH}`;
  return {
    title,
    description,
    alternates: { canonical, languages: localizedHreflang(HUB_PATH, SITE_URL, (l) => isViewTranslated("uv", l)) },
    openGraph: { title, description, url: canonical, siteName: SITE_NAME, locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images: ogImage },
    twitter: { card: "summary_large_image", title, description, images: ogImage },
  };
}

export default function UvIndexHubPage() {
  return (
    <div className="pb-6">
      <ViewJsonLd view="uv" />
      <nav className="mb-2 text-xs text-ink-dim" aria-label={ps("en", "common.breadcrumb")}>
        <Link href="/" className="transition hover:text-ink">{ps("en", "common.weatherForecast")}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{ps("en", "uv.breadcrumb")}</span>
      </nav>
      <ViewHero view="uv" eyebrow={ps("en", "uv.breadcrumb")} title={ps("en", "uv.hubH1")} summary={ps("en", "uv.hubTagline")} />
      <AdBanner />
      <AdMobileBanner />
      <ViewFaq view="uv" lang="en" />
      <ViewIntro view="uv" lang="en" />
      <ViewExplore view="uv" lang="en" />
    </div>
  );
}
