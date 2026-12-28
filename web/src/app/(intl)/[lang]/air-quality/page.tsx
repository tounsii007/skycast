import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { HubGuide } from "@/components/seo/HubGuide";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { LocalCityCta } from "@/components/seo/LocalCityCta";
import { HubPlaceNow } from "@/components/seo/HubPlaceNow";
import { AirLimitsTable } from "@/components/seo/AirLimitsTable";
import { HubAirCities } from "@/components/seo/HubAirCities";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { viewFaqItems, viewIntro } from "@/lib/seo/view-seo";

// Localized air-quality hub — the /<lang>/ twin of /air-quality.
//
// Like /<lang>/pollen this URL held a noindex LocationRedirect shell, so no non-English market
// had a hub for "Luftqualität", "qualité de l'air" or "calidad del aire" while the English one
// had already been converted into a real landing page.
//
// Same shape as the English hub: SSR intro + guide + FAQ, self-canonical, reciprocal hreflang,
// and the visitor's own city reachable through LocalCityCta as a LINK rather than a redirect.
export const revalidate = 3600;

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

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return localizedViewMetadata({
    view: "air-quality",
    lang,
    titleKey: "page.airQualityTitle",
    descKey: "page.airQualityDesc",
    path: "/air-quality",
    metaTitleView: "air",
    ogEyebrow: "Air Quality",
    ogSubtitle: "EAQI · PM2.5 · health read · 24-h trend",
  });
}

export default async function LocalizedAirQualityHubPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();

  return (
    <div className="pb-6">
      <ViewJsonLd view="air-quality" lang={lang} />
      <ViewBreadcrumb titleKey="page.airQualityTitle" className="mb-2" lang={lang} />
      <PageHeading view="air-quality" titleKey="page.airQualityTitle" descKey="page.airQualityDesc" lang={lang} withPlace />
      <LocalCityCta kind="air-quality" labelKey="page.airQualityLocalCta" />
      <div className="space-y-5">
        <HubPlaceNow kind="air-quality" lang={lang} />
        <HubAirCities kind="air-quality" lang={lang} prefix={`/${lang}`} />
      </div>
      <AdBanner />
      <AdMobileBanner />
      {/* Der Lesehilfe-Block. Er stand bis zum 02.10.2026 nur auf der englischen Route und
          war hartes Englisch, weshalb die lokalisierten Zwillinge rund die Haelfte ihres
          Inhalts verloren (/de/air-quality 412 gegen 747 Woerter). Sprachen ohne eigene
          Fassung bekommen ihn weiterhin nicht — lieber kein Block als ein englischer. */}
      <HubGuide view="air-quality" lang={lang} />
      <ViewIntro view="air-quality" intro={viewIntro("air-quality", lang)} lang={lang} />
      <ViewFaq view="air-quality" items={viewFaqItems("air-quality", lang)} lang={lang} />
      {/* Unten, bei der uebrigen Prosa (Nutzerwunsch 18.09.2026): oben gehoert der Platz
          den Messwerten. */}
      <AirLimitsTable lang={lang} />
      <ViewExplore view="air-quality" lang={lang} />
    </div>
  );
}
