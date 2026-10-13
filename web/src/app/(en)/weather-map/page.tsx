import { Suspense } from "react";
import { WeatherMapLoader } from "@/components/map/WeatherMapLoader";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { getBriefsDirect } from "@/lib/forecast-server";
import { ANCHOR_CITIES } from "@/lib/weather/anchor-cities";
import { MajorCitiesTable, type CityConditionRow } from "@/components/weather/MajorCitiesTable";
import { cityWeatherPath } from "@/lib/slug";
import { localizedCondition } from "@/lib/weather-codes";
import { ViewExampleForecast } from "@/components/seo/ViewExampleForecast";
import { viewFaqItems, viewIntro } from "@/lib/seo/view-seo";

// ISR: the SSR "major cities now" table refreshes on the forecast cadence, shared across
// all requests (one batched upstream fetch per window) so it never blocks the client map.
export const revalidate = 1800;

export default async function MapPage() {
  // SSR data content + no-JS fallback for the client-only WebGL map: current conditions in
  // a fixed set of world cities. Fails soft — omit the table if the upstream is throttled.
  let cityRows: CityConditionRow[] = [];
  try {
    const briefs = await getBriefsDirect(ANCHOR_CITIES.map((c) => ({ lat: c.lat, lon: c.lon })));
    cityRows = ANCHOR_CITIES.map((c, i) => {
      const b = briefs[i];
      if (!b) return null;
      return {
        name: c.name,
        country: c.country,
        countryCode: c.countryCode,
        href: cityWeatherPath(c.name, c.countryCode),
        temp: Math.round(b.temperature),
        high: Math.round(b.tempMax),
        low: Math.round(b.tempMin),
        code: b.weatherCode,
        isDay: b.isDay,
        condition: localizedCondition(b.weatherCode, "en"),
      } satisfies CityConditionRow;
    }).filter((r): r is CityConditionRow => r != null && r.href.length > 0);
  } catch {
    /* upstream throttled → omit table */
  }
  return (
    <div className="pb-6">
      <ViewJsonLd view="map" />
      {/* Visible title (was sr-only on the idea that "the map is the title"; reported
          11.09.2026 as a view without a title). Same breadcrumb + heading as /weather-copilot. */}
      <ViewBreadcrumb titleKey="page.mapTitle" className="mb-2" />
      <PageHeading titleKey="page.mapTitle" descKey="page.mapDesc" className="mb-3" />
      {/* The unified WeatherMap (maplibre-gl, WebGL) is code-split + client-only:
          see WeatherMapLoader. It merges the former radar (/weather-map) and city (/cities)
          views — basemap style and weather overlay are orthogonal axes. The
          Suspense boundary is required because WeatherMap reads useSearchParams
          (to seed shareable ?style=&overlay=&cities= deep links). */}
      <Suspense>
        <WeatherMapLoader />
      </Suspense>
      {/* Ad — below the map + layer controls, never over them. */}
      <AdBanner />
      <AdMobileBanner />
      {/* Crawlable intro + FAQ BELOW the map, in the SSR HTML. */}
      {/* SSR daily strip via getForecastDirect (met.no fallback) — carries data even when
          the city-strip batch above returns empty on an exhausted Open-Meteo quota. */}
      <ViewExampleForecast variant="conditions" lang="en" />
      {/* SSR data + no-JS alternative to the WebGL map: current conditions in major cities. */}
      <MajorCitiesTable rows={cityRows} lang="en" />
      <ViewIntro view="map" intro={viewIntro("map", "en")} />
      <ViewExplore view="map" />
      {/* Die FAQ steht ZULETZT. Sie beantwortet Fragen, die beim Lesen entstehen, und kann
          deshalb nicht vor dem Inhalt stehen, auf den sie sich bezieht - weder fuer einen
          Leser noch als erstes Gliederungssignal: bis zum 02.10.2026 war die FAQ-Ueberschrift
          auf fuenfzehn Hubs das erste <h2> der Seite. Das FAQPage-JSON-LD ist davon
          unberuehrt - nur die Stelle im DOM aendert sich. */}
      <ViewFaq view="map" items={viewFaqItems("map", "en")} lang="en" />
    </div>
  );
}
