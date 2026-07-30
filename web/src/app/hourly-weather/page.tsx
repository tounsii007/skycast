import { HourlyStrip } from "@/components/dashboard/HourlyStrip";
import { HourlyTable } from "@/components/dashboard/HourlyTable";
import { DashboardGate } from "@/components/dashboard/DashboardGate";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { CityDistributor } from "@/components/seo/CityDistributor";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { getForecastDirect } from "@/lib/forecast-server";
import { timezoneForCoords } from "@/lib/seo/air-cached";
import { DEFAULT_ANCHOR } from "@/lib/weather/anchor-cities";
import { hourlyRows } from "@/lib/weather/table-rows";
import { AccessibleForecastTable } from "@/components/weather/AccessibleForecastTable";
import { ExampleUntilLocated } from "@/components/dashboard/ExampleUntilLocated";

// ISR: the SSR example table is refreshed on the same cadence as the forecast (30 min),
// shared across all requests (one upstream fetch per window) so it never blocks the client.
export const revalidate = 1800;

// Dedicated "hourly forecast" view. The detailed 48-hour table used to sit inline on
// the overview; it now lives here so the overview stays glanceable. The compact,
// interactive HourlyStrip leads (quick browse), the full table follows (every field
// + CSV export). Forecast context is app-wide (src/app/providers.tsx), so this route
// gets the same live forecast as the dashboard with no extra wiring.
export default async function HourlyPage() {
  // SSR example so Googlebot + no-JS users get a REAL hour-by-hour table in the initial
  // HTML (the interactive strip below is geolocation-gated on the client). Fails soft:
  // if the upstream is throttled we simply omit the example, never break the page.
  let exampleRows: ReturnType<typeof hourlyRows> = [];
  try {
    const fc = await getForecastDirect(DEFAULT_ANCHOR.lat, DEFAULT_ANCHOR.lon, 1800, await timezoneForCoords(DEFAULT_ANCHOR.lat, DEFAULT_ANCHOR.lon));
    exampleRows = hourlyRows(fc, 24);
  } catch {
    /* upstream throttled → omit example */
  }

  return (
    <div className="pb-6">
      <ViewJsonLd view="hourly" />
      <ViewBreadcrumb titleKey="page.hourlyTitle" className="mb-2" />
      {/* The single localized <h1> for this view — /hourly was the only app-view missing
          PageHeading (the others all render it), so it shipped H1-less HTML. */}
      <PageHeading titleKey="page.hourlyTitle" descKey="page.hourlyDesc" />
      {/* Crawlable intro + FAQ live OUTSIDE the DashboardGate (which geolocation-gates
          the live strip/table on the client) so they are always in the SSR HTML. */}
      <ViewIntro view="hourly" />
      {/* Visible data-source + freshness cue (SSR EN, the indexable surface). */}
      <FreshnessNote lang="en" className="mb-4" />
      {exampleRows.length > 0 && (
        // Fixed-city (London) example for crawlers / no-JS / the moment before the visitor's own
        // location resolves. Hidden on the client once a REAL place is known — the interactive
        // strip + table below then show the visitor's OWN city, so the example isn't a duplicate.
        <ExampleUntilLocated>
          <AccessibleForecastTable
            kind="hourly"
            rows={exampleRows}
            lang="en"
            caption={`Hourly forecast example — ${DEFAULT_ANCHOR.name}, ${DEFAULT_ANCHOR.country}`}
            summary="the next 24 hours; allow location above for your own city"
          />
        </ExampleUntilLocated>
      )}
      <DashboardGate>
        <div className="grid content-start gap-3 sm:gap-4">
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
      <ViewFaq view="hourly" />
      <ViewExplore view="hourly" />
    </div>
  );
}
