import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewHero } from "@/components/seo/ViewHero";
import { ViewMyPlace } from "@/components/seo/ViewMyPlace";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { isSeoLang, OG_LOCALE, altLocales, localizedHreflang } from "@/lib/seo/i18n-seo";
import { isViewTranslated, viewFaqItems, viewIntro } from "@/lib/seo/view-seo";
import { retireMetadata } from "@/lib/seo/retired-views";

export const revalidate = 86400;

// ISR switch. Behind the [lang] segment a route WITHOUT this export renders ON REQUEST:
// the `revalidate` above is then decoration, nothing reaches the ISR cache, and the streamed
// render leaves the SSR body in a `<div hidden>` at the end of the document. Full note and
// measurement: app/(intl)/[lang]/page.tsx.
// EMPTY ON PURPOSE: `docker build` passes no WEATHERVIO_BACKEND_ORIGIN (a RUNTIME env, not a
// build arg), so the place store is unreachable there and the reads behind `ViewExplore` come back
// empty. Prerendering would bake that emptiness in and serve it for the whole window.
export function generateStaticParams() {
  return [];
}

const HUB_PATH = "/forecast-confidence";

interface Props {
  params: Promise<{ lang: string }>;
}

async function hubMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isSeoLang(lang)) return { title: "Forecast confidence — not found" };
  const title = ps(lang, "confidence.hubMetaTitle");
  const description = ps(lang, "confidence.hubMetaDesc");
  const canonical = `${SITE_URL}${isViewTranslated("confidence", lang) ? `/${lang}` : ""}${HUB_PATH}`;
  const ogImage = [
    {
      url: `${SITE_URL}/og/view?eyebrow=${encodeURIComponent(ps(lang, "confidence.breadcrumb"))}&title=${encodeURIComponent(ps(lang, "confidence.hubH1"))}&subtitle=${encodeURIComponent(ps(lang, "confidence.hubTagline"))}&k=confidence`,
      width: 1200,
      height: 630,
      alt: title,
    },
  ];
  return {
    title,
    description,
    alternates: { canonical, languages: localizedHreflang(HUB_PATH, SITE_URL, (l) => isViewTranslated("confidence", l)) },
    openGraph: { title, description, url: canonical, siteName: SITE_NAME, locale: OG_LOCALE[lang], alternateLocale: altLocales(lang), type: "website", images: ogImage },
    twitter: { card: "summary_large_image", title, description, images: ogImage },
  };
}

// Retired view (lib/seo/retired-views.ts): the hub stays for visitors, out of the index.
export async function generateMetadata(props: Props): Promise<Metadata> {
  return retireMetadata(await hubMetadata(props));
}

export default async function LocalizedForecastConfidenceHubPage({ params }: Props) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  return (
    <div className="pb-6">
      <ViewJsonLd view="confidence" lang={lang} />
      <nav className="mb-2 text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={`/${lang}/`} className="crumb-link">{ps(lang, "common.weatherForecast")}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{ps(lang, "confidence.breadcrumb")}</span>
      </nav>
      <ViewHero view="confidence" title={ps(lang, "confidence.hubH1")} summary={ps(lang, "confidence.hubTagline")} />
      {/* Entry point to THIS view for the visitor's own city. The hub itself is static and
          world-wide; without this the only links out are the 24 popular world cities below, so a
          visitor had no path to their own town's page. Client-rendered on purpose — the target is
          per-visitor and below the population gates it is noindex, so it must not become an SSR
          crawl path. */}
      <ViewMyPlace view="confidence" segment="forecast-confidence" label={ps(lang, "confidence.breadcrumb")} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <ViewIntro view="confidence" intro={viewIntro("confidence", lang)} lang={lang} />
      <ViewFaq view="confidence" items={viewFaqItems("confidence", lang)} lang={lang} />
      <ViewExplore view="confidence" lang={lang} />
    </div>
  );
}
