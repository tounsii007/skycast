import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";
import { WeatherMapLoader } from "@/components/map/WeatherMapLoader";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewExampleForecast } from "@/components/seo/ViewExampleForecast";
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
import { viewFaqItems, viewIntro } from "@/lib/seo/view-seo";

// Localized twin of /weather-map — see app/(intl)/[lang]/hourly/page.tsx for the pattern.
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
  return localizedViewMetadata({ view: "map", lang, titleKey: "page.mapTitle", descKey: "page.mapDesc", path: "/weather-map", ogEyebrow: "Weather Map", ogSubtitle: "Precipitation · wind · temperature · cloud" });
}

export default async function LocalizedMapPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();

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
        condition: localizedCondition(b.weatherCode, lang),
      } satisfies CityConditionRow;
    }).filter((r): r is CityConditionRow => r != null && r.href.length > 0);
  } catch {
    /* upstream throttled → omit table */
  }

  return (
    <div className="pb-6">
      <ViewJsonLd view="map" lang={lang} />
      {/* Visible title (was sr-only on the idea that "the map is the title"; reported
          11.09.2026 as a view without a title). Same breadcrumb + heading as /weather-copilot. */}
      <ViewBreadcrumb titleKey="page.mapTitle" className="mb-2" lang={lang} />
      <PageHeading titleKey="page.mapTitle" descKey="page.mapDesc" className="mb-3" lang={lang} />
      <Suspense>
        <WeatherMapLoader />
      </Suspense>
      <AdBanner />
      <AdMobileBanner />
      <MajorCitiesTable rows={cityRows} lang={lang} />
      {/* Die Beispielvorhersage. Sie stand bis zum 02.10.2026 nur auf der englischen Route
          und war durchgehend hartes Englisch - Spaltennamen, Wochentage, Wetterlage. Damit
          fehlte dem lokalisierten Zwilling genau dieser Block: /de dieser Ansicht trug
          deutlich weniger Woerter als die Vorlage. Jetzt tragen beide ihn, jeder in seiner
          Sprache. */}
      <ViewExampleForecast variant="conditions" lang={lang} />
      <ViewIntro view="map" intro={viewIntro("map", lang)} lang={lang} />
      <ViewExplore view="map" lang={lang} />
      {/* Die FAQ steht ZULETZT. Sie beantwortet Fragen, die beim Lesen entstehen, und kann
          deshalb nicht vor dem Inhalt stehen, auf den sie sich bezieht - weder fuer einen
          Leser noch als erstes Gliederungssignal: bis zum 02.10.2026 war die FAQ-Ueberschrift
          auf fuenfzehn Hubs das erste <h2> der Seite. Das FAQPage-JSON-LD ist davon
          unberuehrt - nur die Stelle im DOM aendert sich. */}
      <ViewFaq view="map" items={viewFaqItems("map", lang)} lang={lang} />
    </div>
  );
}
