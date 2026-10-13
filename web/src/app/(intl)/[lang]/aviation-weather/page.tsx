import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";
import { FlugwetterView } from "@/components/flugwetter/FlugwetterView";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { AviationHubBoard } from "@/components/seo/AviationHubBoard";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { viewFaqItems, viewIntro } from "@/lib/seo/view-seo";

// Localized twin of /aviation-weather — see app/(intl)/[lang]/hourly/page.tsx for the pattern.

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
  return localizedViewMetadata({ view: "aviation", lang, titleKey: "page.flightTitle", metaTitleView: "flight", descKey: "page.flightDesc", path: "/aviation-weather", ogEyebrow: "Aviation Weather", ogSubtitle: "VFR · MVFR · IFR · LIFR · ceiling · wind" });
}

export default async function LocalizedAviationPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  return (
    <div className="pb-6">
      <ViewJsonLd view="aviation" lang={lang} />
      <ViewBreadcrumb titleKey="page.flightTitle" className="mb-2" lang={lang} />
      <PageHeading titleKey="page.flightTitle" descKey="page.flightDesc" lang={lang} withPlace />
      <FreshnessNote lang={lang} className="mb-4" />
      <FlugwetterView />
      {/* Messwerte UND Ausgaenge: die Flugkategorie der meistgesuchten Plaetze plus das
          Verzeichnis der Flughafenseiten, auf die dieser Hub der Verteiler ist. Bis zum
          02.10.2026 trug er null Messwerte und null Verweise auf eine Flughafenseite -
          /aviation-weather hat selbst keine Unterseiten, seine Blaetter liegen unter
          /airport-weather, und dorthin zeigte von hier kein einziger Link. */}
      <AviationHubBoard lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <ViewIntro view="aviation" intro={viewIntro("aviation", lang)} lang={lang} />
      <ViewExplore view="aviation" lang={lang} />
      {/* Die FAQ steht ZULETZT. Sie beantwortet Fragen, die beim Lesen entstehen, und kann
          deshalb nicht vor dem Inhalt stehen, auf den sie sich bezieht - weder fuer einen
          Leser noch als erstes Gliederungssignal: bis zum 02.10.2026 war die FAQ-Ueberschrift
          auf fuenfzehn Hubs das erste <h2> der Seite. Das FAQPage-JSON-LD ist davon
          unberuehrt - nur die Stelle im DOM aendert sich. */}
      <ViewFaq view="aviation" items={viewFaqItems("aviation", lang)} lang={lang} />
    </div>
  );
}
