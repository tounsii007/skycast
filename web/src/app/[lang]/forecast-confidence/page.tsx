import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pathHreflang, isSeoLang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";

export const revalidate = 86400;

const HUB_PATH = "/forecast-confidence";

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isSeoLang(lang)) return { title: "Forecast confidence — not found" };
  const title = ps(lang, "confidence.hubMetaTitle");
  const description = ps(lang, "confidence.hubMetaDesc");
  const canonical = `${SITE_URL}/${lang}${HUB_PATH}`;
  const ogImage = [
    {
      url: `${SITE_URL}/og/view?eyebrow=${encodeURIComponent("Forecast Confidence")}&title=${encodeURIComponent(ps(lang, "confidence.hubH1"))}&subtitle=${encodeURIComponent(ps(lang, "confidence.hubTagline"))}`,
      width: 1200,
      height: 630,
      alt: title,
    },
  ];
  return {
    title,
    description,
    alternates: { canonical, languages: pathHreflang(HUB_PATH, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: SITE_NAME, locale: OG_LOCALE[lang], alternateLocale: altLocales(lang), type: "website", images: ogImage },
    twitter: { card: "summary_large_image", title, description, images: ogImage },
  };
}

export default async function LocalizedForecastConfidenceHubPage({ params }: Props) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  return (
    <div className="pb-6">
      <ViewJsonLd view="confidence" lang={lang} />
      <nav className="mb-2 text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={`/${lang}/`} className="transition hover:text-ink">{ps(lang, "common.weatherForecast")}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{ps(lang, "confidence.breadcrumb")}</span>
      </nav>
      <header className="mb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{ps(lang, "confidence.hubH1")}</h1>
        <p className="mt-0.5 text-sm text-ink-soft">{ps(lang, "confidence.hubTagline")}</p>
      </header>
      <ViewIntro view="confidence" lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <ViewFaq view="confidence" lang={lang} />
      <ViewExplore view="confidence" lang={lang} />
    </div>
  );
}
