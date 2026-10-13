import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";
import { TravelExplorer } from "@/components/travel/TravelExplorer";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewExampleForecast } from "@/components/seo/ViewExampleForecast";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewHubLive } from "@/components/seo/ViewHubLive";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { CityDistributor } from "@/components/seo/CityDistributor";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { viewFaqItems, viewIntro } from "@/lib/seo/view-seo";

// Localized twin of /travel-weather — see app/(intl)/[lang]/hourly/page.tsx for the pattern.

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
  return localizedViewMetadata({ view: "travel", lang, titleKey: "page.travelTitle", descKey: "page.travelDesc", path: "/travel-weather", ogEyebrow: "Travel Weather", ogSubtitle: "Cities · beaches · ski · compare" });
}

export default async function LocalizedTravelPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  return (
    <div className="pb-6">
      <ViewJsonLd view="travel" lang={lang} />
      <ViewBreadcrumb titleKey="page.travelTitle" className="mb-2" lang={lang} />
      <PageHeading titleKey="page.travelTitle" descKey="page.travelDesc" lang={lang} />
      {/* KEIN "Reiseziele mit dem besten Wetter heute" mehr — die Rangliste mit den drei
          Reitern (beste Staedte / Strandfinder / Skigebiete) stand ueber dem eigentlichen
          Reise-Explorer und sagte fast dasselbe: eine nach dem heutigen Wetter sortierte
          Zielliste. Der Explorer darunter kann das auch, nur mit siebzehn Kategorien statt
          drei, mit Umkreis und mit den Filtern.
          Der Ueberschriftstext der Ansicht bleibt; er beschreibt die Seite, nicht den Block. */}
      <TravelExplorer lang={lang} />
      {/* Distributor: crawlable destination index → per-city /best-time-to-visit/<city> leaves. */}
      <CityDistributor lang={lang} kind="travel" />
      <AdBanner />
      <AdMobileBanner />
      {/* Die Beispielvorhersage: echte Messwerte im ausgelieferten HTML, statt einer
          Beschreibung dessen, was der standortgebundene Block darueber zeigen WIRD.
          Sie verschwindet, sobald der Standort feststeht (ExampleUntilLocated). Seit
          v1.36.11 spricht sie die Sprache der Seite, kostet also keine Uebersetzung. */}
      <ViewExampleForecast variant="outlook" days={14} lang={lang} />
      <ViewHubLive view="travel" lang={lang} />
      <ViewIntro view="travel" intro={viewIntro("travel", lang)} lang={lang} />
      <ViewFaq view="travel" items={viewFaqItems("travel", lang)} lang={lang} />
      <ViewExplore view="travel" lang={lang} />
    </div>
  );
}
