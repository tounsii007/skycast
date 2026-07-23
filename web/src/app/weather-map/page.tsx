import { Suspense } from "react";
import { WeatherMapLoader } from "@/components/map/WeatherMapLoader";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { getBriefsDirect } from "@/lib/forecast-server";
import { ANCHOR_CITIES } from "@/lib/weather/anchor-cities";
import { MajorCitiesTable, type CityConditionRow } from "@/components/weather/MajorCitiesTable";
import { cityWeatherPath } from "@/lib/slug";
import { weatherInfo } from "@/lib/weather-codes";
import { ViewExampleForecast } from "@/components/seo/ViewExampleForecast";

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
        href: cityWeatherPath(c.name, c.countryCode),
        temp: Math.round(b.temperature),
        high: Math.round(b.tempMax),
        low: Math.round(b.tempMin),
        condition: weatherInfo(b.weatherCode).label,
      } satisfies CityConditionRow;
    }).filter((r): r is CityConditionRow => r != null && r.href.length > 0);
  } catch {
    /* upstream throttled → omit table */
  }
  return (
    <div className="pb-6">
      <ViewJsonLd view="map" />
      {/* SEO/a11y heading kept in the DOM but visually hidden: a visible block here
          would push the map down and stop the sticky map from pinning right under the
          app header, which is what let the bottom style-picker drift on scroll. The
          map itself is the page's visible title. */}
      <PageHeading titleKey="page.mapTitle" descKey="page.mapDesc" className="sr-only" />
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
      {/* Crawlable intro + FAQ BELOW the map so the sticky map still pins to the top
          (a visible block above it would push it down). Still in the SSR HTML. */}
      <ViewIntro view="map" />
      {/* SSR daily strip via getForecastDirect (met.no fallback) — carries data even when
          the city-strip batch above returns empty on an exhausted Open-Meteo quota. */}
      <ViewExampleForecast variant="conditions" heading="Example daily conditions" />
      {/* SSR data + no-JS alternative to the WebGL map: current conditions in major cities. */}
      <MajorCitiesTable rows={cityRows} lang="en" caption="Current weather in major cities" />
      <ViewFaq view="map" />
      <ViewExplore view="map" />
    </div>
  );
}
