import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";
import { HourlyStrip } from "@/components/dashboard/HourlyStrip";
import { HourlyTable } from "@/components/dashboard/HourlyTable";
import { DashboardGate } from "@/components/dashboard/DashboardGate";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewExampleForecast } from "@/components/seo/ViewExampleForecast";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewHubLive } from "@/components/seo/ViewHubLive";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { CityDistributor } from "@/components/seo/CityDistributor";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { viewFaqItems, viewIntro } from "@/lib/seo/view-seo";

// Localized twin of /hourly. The /<lang>/hourly URL now renders SSR content in the route
// language (intro, FAQ, heading, breadcrumb, JSON-LD all take `lang`) so it is a genuinely
// localized, indexable page — no longer an English page consolidated to /hourly. Metadata
// self-canonicalises translated languages and folds untranslated ones back to /hourly
// (see localizedViewMetadata). The interactive board (client, geolocation-gated) localizes
// itself after hydration, exactly as on the un-prefixed route.
export const revalidate = 1800;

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
    view: "hourly",
    lang,
    titleKey: "page.hourlyTitle",
    metaTitleView: "hourly",
    descKey: "page.hourlyDesc",
    path: "/hourly-weather",
    ogEyebrow: "Hourly Forecast",
    ogSubtitle: "Temperature · rain · wind · CSV export",
  });
}

export default async function LocalizedHourlyPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();


  return (
    <div className="pb-6">
      <ViewJsonLd view="hourly" lang={lang} />
      <ViewBreadcrumb titleKey="page.hourlyTitle" className="mb-2" lang={lang} />
      <PageHeading titleKey="page.hourlyTitle" descKey="page.hourlyDesc" lang={lang} withPlace />
      {/* KEIN LONDON-BEISPIEL MEHR. Hier stand eine 24-Zeilen-Tabelle mit Londoner Werten —
          fuer Crawler, fuer Besucher ohne JavaScript und fuer den Moment, bevor der eigene Ort
          aufgeloest ist. Genau dieser Moment war das Problem: die Seite oeffnete mit den Daten
          einer fremden Stadt, und wer nicht auf die Beschriftung sah, las sie als seine eigenen.

          Der crawlbare Inhalt der Ansicht haengt nicht mehr daran: Ueberschrift, Datenhinweis,
          der Staedte-Index, die Beschreibung und die FAQ stehen alle im Server-HTML. Was
          verloren geht, ist eine Tabelle mit Beispielwerten — und ein Grund, sie
          misszuverstehen. */}
      <DashboardGate>
        <div className="grid content-start gap-4">
          <HourlyStrip />
          <AdBanner />
          <HourlyTable />
          <AdMobileBanner />
        </div>
      </DashboardGate>
      {/* Distributor: crawlable city index → per-city /weather/<city>/hourly leaves. */}
      <CityDistributor lang={lang} kind="hourly" />
      {/* Die Beispielvorhersage: echte Messwerte im ausgelieferten HTML, statt einer
          Beschreibung dessen, was der standortgebundene Block darueber zeigen WIRD.
          Sie verschwindet, sobald der Standort feststeht (ExampleUntilLocated). Seit
          v1.36.11 spricht sie die Sprache der Seite, kostet also keine Uebersetzung. */}
      <ViewExampleForecast variant="conditions" lang={lang} />
      <ViewHubLive view="hourly" lang={lang} />
      <ViewIntro view="hourly" intro={viewIntro("hourly", lang)} lang={lang} />
      <ViewFaq view="hourly" items={viewFaqItems("hourly", lang)} lang={lang} />
      <ViewExplore view="hourly" lang={lang} />
      {/* Der Datenhinweis steht am ENDE, wie "Laufend aktualisiert. Daten: …" auf der
          Wetterseite — zwischen Kopf und erster Karte war er eine lose Zeile, die den Kopf
          von seinen Daten trennte (22.09.2026). */}
      <FreshnessNote lang={lang} className="mt-6" />
    </div>
  );
}
