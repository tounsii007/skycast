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

// ISR: the SSR example table is refreshed on the same cadence as the forecast (30 min),
// shared across all requests (one upstream fetch per window) so it never blocks the client.
export const revalidate = 1800;

// Dedicated "hourly forecast" view. The detailed 48-hour table used to sit inline on
// the overview; it now lives here so the overview stays glanceable. The compact,
// interactive HourlyStrip leads (quick browse), the full table follows (every field
// + CSV export). Forecast context is app-wide (src/components/shell/Providers.tsx), so this route
// gets the same live forecast as the dashboard with no extra wiring.
export default async function HourlyPage() {
  // SSR example so Googlebot + no-JS users get a REAL hour-by-hour table in the initial
  // HTML (the interactive strip below is geolocation-gated on the client). Fails soft:
  // if the upstream is throttled we simply omit the example, never break the page.

  return (
    <div className="pb-6">
      <ViewJsonLd view="hourly" />
      <ViewBreadcrumb titleKey="page.hourlyTitle" className="mb-2" />
      {/* The single localized <h1> for this view — /hourly was the only app-view missing
          PageHeading (the others all render it), so it shipped H1-less HTML. */}
      <PageHeading titleKey="page.hourlyTitle" descKey="page.hourlyDesc" withPlace />
      {/* Crawlable intro + FAQ live OUTSIDE the DashboardGate (which geolocation-gates
          the live strip/table on the client) so they are always in the SSR HTML. */}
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
          {/* Ad — between the interactive strip and the detailed table (never over
              live weather data; hidden on mobile, which shows the inline banner below). */}
          <AdBanner />
          <HourlyTable />
          <AdMobileBanner />
        </div>
      </DashboardGate>
      {/* Distributor: crawlable city index → per-city /weather/<city>/hourly leaves. */}
      <CityDistributor lang="en" kind="hourly" />
      {/* Die Beispielvorhersage: echte Messwerte im ausgelieferten HTML, statt einer
          Beschreibung dessen, was der standortgebundene Block darueber zeigen WIRD.
          Sie verschwindet, sobald der Standort feststeht (ExampleUntilLocated). Seit
          v1.36.11 spricht sie die Sprache der Seite, kostet also keine Uebersetzung. */}
      <ViewExampleForecast variant="conditions" lang="en" />
      <ViewHubLive view="hourly" lang="en" />
      <ViewIntro view="hourly" intro={viewIntro("hourly", "en")} />
      <ViewFaq view="hourly" items={viewFaqItems("hourly", "en")} lang="en" />
      <ViewExplore view="hourly" />
      {/* Der Datenhinweis steht am ENDE, wie "Laufend aktualisiert. Daten: …" auf der
          Wetterseite — zwischen Kopf und erster Karte war er eine lose Zeile, die den Kopf
          von seinen Daten trennte (22.09.2026). Sichtbar im SSR-EN, der indexierbaren Fassung. */}
      <FreshnessNote lang="en" className="mt-6" />
    </div>
  );
}
