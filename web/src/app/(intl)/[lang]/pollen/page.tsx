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
import { PollenSeasonCalendar } from "@/components/seo/PollenSeasonCalendar";
import { HubAirCities } from "@/components/seo/HubAirCities";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { viewFaqItems, viewIntro } from "@/lib/seo/view-seo";

// Localized pollen hub — the /<lang>/ twin of /pollen.
//
// This URL used to hold a noindex LocationRedirect shell: the menu entry that bounced a visitor
// to their own city's pollen page. That left every non-English market without a hub at all, while
// the English /pollen had already been converted into a real landing page. "Pollenflug",
// "taux de pollen" and "pollini" are the terms people actually search, and none of them had a
// page that could rank.
//
// It now mirrors the English hub: SSR intro + guide + FAQ, self-canonical, reciprocal hreflang,
// and the visitor's own city one tap away through LocalCityCta — a LINK, not an auto-redirect,
// because the redirect is precisely what made this URL unindexable.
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
    view: "pollen",
    lang,
    titleKey: "page.pollenTitle",
    descKey: "page.pollenDesc",
    path: "/pollen",
    metaTitleView: "pollen",
    ogEyebrow: "Pollen & Allergy",
    ogSubtitle: "Grass · birch · ragweed · risk & outlook",
  });
}

export default async function LocalizedPollenHubPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();

  return (
    <div className="pb-6">
      <ViewJsonLd view="pollen" lang={lang} />
      <ViewBreadcrumb titleKey="page.pollenTitle" className="mb-2" lang={lang} />
      <PageHeading view="pollen" titleKey="page.pollenTitle" descKey="page.pollenDesc" lang={lang} withPlace />
      <LocalCityCta kind="pollen" labelKey="page.pollenLocalCta" />
      {/* Bis zum 18.09.2026 folgte hier direkt die FAQ: der lokalisierte Hub beschrieb, was
          die Ortsseite zeigt, und zeigte selbst keinen Messwert. */}
      <div className="space-y-5">
        <HubPlaceNow kind="pollen" lang={lang} />
        <HubAirCities kind="pollen" lang={lang} prefix={`/${lang}`} />
      </div>
      <AdBanner />
      <AdMobileBanner />
      {/* Der Lesehilfe-Block. Er stand bis zum 02.10.2026 nur auf der englischen Route und
          war hartes Englisch, weshalb die lokalisierten Zwillinge rund die Haelfte ihres
          Inhalts verloren (/de/air-quality 412 gegen 747 Woerter). Sprachen ohne eigene
          Fassung bekommen ihn weiterhin nicht — lieber kein Block als ein englischer. */}
      <HubGuide view="pollen" lang={lang} />
      <ViewIntro view="pollen" intro={viewIntro("pollen", lang)} lang={lang} />
      <ViewFaq view="pollen" items={viewFaqItems("pollen", lang)} lang={lang} />
      {/* Unten, bei der uebrigen Prosa (Nutzerwunsch 18.09.2026): oben gehoert der Platz
          den Messwerten. */}
      <PollenSeasonCalendar lang={lang} />
      <ViewExplore view="pollen" lang={lang} />
    </div>
  );
}
