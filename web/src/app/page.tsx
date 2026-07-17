import { CurrentHero } from "@/components/dashboard/CurrentHero";
import { TodayInsights } from "@/components/dashboard/TodayInsights";
import { HourlyStrip } from "@/components/dashboard/HourlyStrip";
import { TenDay } from "@/components/dashboard/TenDay";
import {
  AirQualityCard,
  HumidityCard,
  PressureCard,
  SunriseSunsetCard,
  UvCard,
  VisibilityCard,
  WindCard,
} from "@/components/dashboard/Metrics";
import { AlertsCard } from "@/components/dashboard/AlertsCard";
import { WeatherAlertsOptIn } from "@/components/shell/WeatherAlertsOptIn";
import { NextHoursTempCard, NextHoursPrecipCard } from "@/components/dashboard/NextHours";
import { StatsChart } from "@/components/dashboard/StatsChart";
import { TravelCard } from "@/components/dashboard/TravelCard";
import { DashboardGate } from "@/components/dashboard/DashboardGate";
import { CopilotRecommendations } from "@/components/copilot/CopilotRecommendations";
import { CitySurroundings } from "@/components/dashboard/CitySurroundings";
import { NearbyCities } from "@/components/dashboard/NearbyCities";
import { WorldMetros } from "@/components/dashboard/WorldMetros";
import { AdBanner, AdRectangle, AdMobileBanner } from "@/components/ads";
import type { Metadata } from "next";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import { pathHreflang } from "@/lib/seo/i18n-seo";
import { HomeExplore, homeExploreItems } from "@/components/seo/HomeExplore";
import { jsonLdScript, itemListLd, webPageLd, softwareAppLd } from "@/lib/seo/jsonld";
import { CONTENT_EPOCH } from "@/lib/seo/lastmod";

const HOME_TITLE = "Weathervio — Live Weather, Radar & 15-Day Forecast Worldwide";
const HOME_DESC =
  "Fast, ad-light weather for over a million places: current conditions, hourly and 15-day forecast, rain radar, wind, air quality, pollen, UV and climate records — in 34 languages.";

// The homepage is the site's most authoritative URL but its dashboard is client-
// geolocation-gated (no stable SSR content). Give crawlers (1) explicit, keyword-rich
// title/description + OG, (2) a full hreflang cluster linking the 34 localized home
// variants, and (3) real SSR content below via <HomeExplore /> (popular-city + hub
// links) plus an ItemList/WebPage graph — so `/` is no longer a thin, JS-only shell.
export const metadata: Metadata = {
  title: HOME_TITLE,
  description: HOME_DESC,
  alternates: { canonical: "/", languages: pathHreflang("", SITE_URL) },
  openGraph: {
    title: HOME_TITLE,
    description: HOME_DESC,
    url: SITE_URL,
    siteName: SITE_NAME,
    type: "website",
  },
};

export default async function DashboardPage() {
  const homeLd = jsonLdScript([
    webPageLd({
      path: "",
      name: HOME_TITLE,
      dateModified: new Date().toISOString(),
      inLanguage: "en",
      // Tie the homepage entity to a concrete 1200×630 branded card (parity with the
      // per-city pages' primaryImage) so the WebPage graph carries a real ImageObject,
      // not just the bare OG text card.
      primaryImage: { url: `${SITE_URL}/og/view?eyebrow=${encodeURIComponent(SITE_NAME)}&title=${encodeURIComponent(HOME_TITLE)}`, caption: HOME_TITLE, width: 1200, height: 630 },
    }),
    // WebApplication node so Google understands the homepage IS a free browser weather
    // tool (the dashboard is client-gated) — the graph previously had only WebPage+ItemList.
    softwareAppLd({
      name: SITE_NAME,
      description: HOME_DESC,
      path: "",
      features: ["Live current conditions & radar", "Hourly and 15-day forecast", "Air quality, pollen & UV", "Weather map, alerts & climate records"],
      dateModified: `${CONTENT_EPOCH}T00:00:00.000Z`,
    }),
    itemListLd("Weathervio — popular cities and weather tools", await homeExploreItems()),
  ]);
  return (
    <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: homeLd }} />
    <DashboardGate>
    <div className="grid content-start gap-3 pb-6 sm:gap-4">
      <header className="sr-only">
        <h1>Weathervio — live weather, radar, air quality and climate worldwide</h1>
        <p>Fast, ad-light weather forecasts for over a million places: current conditions, an hourly and 15-day forecast, rain radar, wind, air quality, pollen, UV and climate records — in 34 languages.</p>
      </header>
    <div className="grid gap-3 sm:gap-4 lg:grid-cols-3">
      {/* Main column. Goes 2/3-wide beside the sidebar from `lg` (tablet
          landscape, when the nav rail appears) — not `xl` — so the tablet range
          fills the width instead of stretching to one tall column. */}
      <div className="grid content-start gap-3 sm:gap-4 lg:col-span-2">
        <CurrentHero />
        <TodayInsights />
        {/* Compact, interactive hourly glance. The detailed 48-hour TABLE now lives
            on its own /hourly view (nav: "Hourly forecast") so the overview stays
            scannable. */}
        <HourlyStrip />
        {/* Ad — between the hourly forecast and the 10-day/metrics block. Never
            over the hero or live weather data; hidden on mobile (see the inline
            mobile banner before the footer instead). */}
        <AdBanner />
        {/* TenDay + the metric stack sit side-by-side on small/large screens but
            STACK at `lg`, where the main column is narrower (3-col with the nav),
            so the gauge metric cards keep a comfortable width instead of cramping.
            `items-start`: when one column is shorter (the 15-day list has fewer
            rows than the metric stack — and far fewer on the MET Norway fallback,
            which forecasts ~10 days, not 15) it sizes to its content instead of
            stretching to the taller column and showing a tall empty card tail. */}
        <div className="grid items-start gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {/* Left cell: the 15-day list + a rectangle ad that fills the free
              space beneath it (the list is shorter than the metric stack beside
              it). Tablet/desktop only — hidden on mobile. */}
          <div className="grid content-start gap-3 sm:gap-4">
            <TenDay />
            <AdRectangle />
          </div>
          <div className="grid content-start gap-3 sm:gap-4">
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <AirQualityCard />
              <UvCard />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <WindCard />
              <HumidityCard />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <PressureCard />
              <VisibilityCard />
            </div>
            {/* A 48h temperature ribbon + a 24h rain-probability timeline fill the
                space beside the tall 15-day list with glanceable, non-redundant
                data (the dashboard had no compact hourly heatmap or precip bars). */}
            <NextHoursTempCard />
            <NextHoursPrecipCard />
          </div>
        </div>
        <StatsChart />
        {/* A SECOND mobile-only ad mid-dashboard — this is a long overview, so
            phones show 2 ads (this + the one before the footer). Hidden ≥sm, where
            the banner + rectangle already provide the tablet/desktop coverage. */}
        <AdMobileBanner />
      </div>

      {/* Sidebar column — ordered most→least urgent: warnings, then the
          outdoor-conditions advice (score gauge + what-to-wear / health / pollen /
          activities; sunrise/sunset omitted — its own card follows), then sun
          times, then the travel ranking. */}
      <div className="grid content-start gap-3 sm:gap-4">
        <AlertsCard />
        <WeatherAlertsOptIn />
        <CopilotRecommendations showSun={false} />
        <SunriseSunsetCard />
        <TravelCard />
        {/* Fills the sidebar's spare space below the travel card with a compact
            300×250 rectangle (not the tall 300×600 skyscraper, which overhung far
            below the short sidebar content). Desktop only (hidden lg:block), so it
            never appears on mobile/tablet where the columns stack. */}
        <AdRectangle visibilityClassName="hidden lg:block" />
      </div>
    </div>
    {/* Surroundings FIRST — the selected city's immediate area (closest villages /
        suburbs / districts, 0–25 km) with live temps, nearest-first and unfiltered. */}
    <CitySurroundings />
    {/* Cities nearby — the complementary outer ring (25–70 km); click switches the
        live city. Lazy (dynamic world-cities import). */}
    <NearbyCities />
    {/* …plus a rotating set of famous world metropolises (different dozen each page
        load) so the overview always offers somewhere new to explore, not just nearby. */}
    <WorldMetros />
    {/* Final ad before the footer: a wide banner on tablet/desktop, an inline
        mobile banner on phones (never sticky — the bottom nav stays clear). */}
    <AdBanner />
    <AdMobileBanner />
    </div>
    </DashboardGate>
    {/* Always-SSR crawlable content — outside the client geolocation gate so the
        homepage carries real popular-city + hub links (and their ItemList graph)
        regardless of dashboard state. */}
    <HomeExplore />
    </>
  );
}
