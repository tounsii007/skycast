import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";
import { ClimateView } from "@/components/climate/ClimateView";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { HubGuide } from "@/components/seo/HubGuide";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ClimateMethodology } from "@/components/seo/climate/ClimateMethodology";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { AdBanner, AdRectangle, AdMobileBanner } from "@/components/ads";
import { viewFaqItems, viewIntro } from "@/lib/seo/view-seo";

// Localized twin of the /climate HUB. Its intro + FAQ ship in all 33 languages, so it gets a native
// title, a self-canonical and a reciprocal hreflang cluster.
//
// This comment used to end "Per-place /climate/<city> pages stay EN-consolidated (the proxy rewrites
// /<lang>/climate/<city> to the English sub-page)." That has not been true for some time and the
// stale sentence is worth correcting rather than deleting, because it points the wrong way on a
// decision people keep having to make: [lang]/climate/[slug]/page.tsx renders ClimateCityView in the
// visitor's own language whenever hasClimateCityLocale(lang) — and that gate is derived from
// CLIMATE_CITY_LOCALES, which now carries all 33. A reader who believed the old sentence would skip
// translation work for the per-city climate pages on the grounds that nobody sees it.

// ISR-SCHALTER, 10.10.2026. Hinter dem [lang]-Segment rendert eine Route OHNE diesen Export bei
// JEDER Anfrage — nichts erreicht den ISR-Speicher, und das `revalidate` einer Route waere dann
// Dekoration. Der EN-Zwilling braucht ihn nicht, weil er gar keinen dynamischen Parameter hat und
// darum ohnehin vorgerendert wird; GENAU DARIN lag der Unterschied. Gemessen an der Produktion:
// /climate, /about, /severe-weather, /weather-history trugen `x-nextjs-cache`, ihre /de-Zwillinge
// GAR KEINEN Header — elf von elf geprueften Hubs. Volle Notiz: app/(intl)/[lang]/page.tsx.
//
// LEER MIT ABSICHT, wie an jeder anderen Stelle in (intl): `docker build` reicht kein
// WEATHERVIO_BACKEND_ORIGIN durch (eine LAUFZEIT-Variable, kein Build-Argument), also kaemen die
// Lesevorgaenge beim Vorrendern leer zurueck und die Leere waere fuer das ganze Fenster eingebacken.
// Die blosse ANWESENHEIT des Exports ist der Schalter; der erste Abruf fuellt den Speicher.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return localizedViewMetadata({ view: "climate", lang, titleKey: "page.climateTitle", descKey: "page.climateDesc", path: "/climate", metaTitleView: "climate", ogEyebrow: "Climate & Averages", ogSubtitle: "Temperature · rainfall · records · trend" });
}

export default async function LocalizedClimatePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  return (
    <div className="pb-6">
      <ViewJsonLd view="climate" lang={lang} />
      <ViewBreadcrumb titleKey="page.climateTitle" className="mb-2" lang={lang} />
      <PageHeading view="climate-risk" titleKey="page.climateTitle" descKey="page.climateDesc" lang={lang} withPlace />
      <ClimateView />
      <AdBanner />
      <AdMobileBanner />
      {/* Der Lesehilfe-Block. Bis zum 02.10.2026 stand hier der Vermerk, er sei englisch und
          werde deshalb weggelassen — richtig entschieden, aber der Preis war die Haelfte des
          Seiteninhalts auf 33 Sprachfassungen. Jetzt hat er ein Sprachtor: eigene Fassung oder
          gar nichts, nie Englisch unter fremdem hreflang. */}
      <HubGuide view="climate" lang={lang} />
      <ViewIntro view="climate" intro={viewIntro("climate", lang)} lang={lang} />
      <AdRectangle />
      <AdMobileBanner />
      {/* Canonical home of the CMIP6 methodology — the per-city sub-pages link here
          instead of repeating the full text. */}
      <ClimateMethodology lang={lang} />
      <ViewExplore view="climate" lang={lang} />
      {/* Die FAQ steht ZULETZT. Sie beantwortet Fragen, die beim Lesen entstehen, und kann
          deshalb nicht vor dem Inhalt stehen, auf den sie sich bezieht - weder fuer einen
          Leser noch als erstes Gliederungssignal: bis zum 02.10.2026 war die FAQ-Ueberschrift
          auf fuenfzehn Hubs das erste <h2> der Seite. Das FAQPage-JSON-LD ist davon
          unberuehrt - nur die Stelle im DOM aendert sich. */}
      <ViewFaq view="climate" items={viewFaqItems("climate", lang)} lang={lang} />
      <AdBanner visibilityClassName="hidden lg:block" />
    </div>
  );
}
