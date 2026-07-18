// All-countries index — flattens the ~200-country long tail into one hub so every
// country page is two clicks from the root (root → /countries → /country/<x> → city).
// Server shell (SSR English for SEO + the full country-link crawl bridge) + the client
// CountriesExplorer (localized names, flags, live min/max temps, search + continent filter).
import type { Metadata } from "next";
import { allCountriesDetailed } from "@/lib/db/seo";
import { getBriefsSparse } from "@/lib/forecast-server";
import { cachedJson, RANK_BRIEFS_TTL } from "@/lib/server/kv-cache";
import { SITE_URL } from "@/lib/site";
import { selfHreflang } from "@/lib/seo/i18n-seo";
import { jsonLdScript, trailLd, itemListLd, webPageLd, faqLd } from "@/lib/seo/jsonld";
import { ogCityImage } from "@/lib/seo/og-url";
import Link from "next/link";
import { CountriesExplorer } from "@/components/seo/CountriesExplorer";
import { FaqList } from "@/components/seo/FaqList";

// English SSR FAQ (the /countries index is consolidated to English via self-canonical).
const COUNTRIES_FAQ = [
  {
    q: "How many countries have weather forecasts here?",
    a: "Every country in the world has its own live weather hub — around 200 in total — each linking to its major cities, regions and airports, all with a full hourly and 16-day forecast.",
  },
  {
    q: "How do I find the weather for a specific country?",
    a: "Search by name or filter by continent above, then open any country for its city grid and forecasts. From there every city has its own live weather, air quality and pollen page.",
  },
  {
    q: "Should I use the country list or the cities directory?",
    a: "Use this country list to start from a nation and drill down to its cities, regions and airports. If you already know the city you want, the cities directory jumps straight to it — the two are complementary entry points into the same forecasts.",
  },
  {
    q: "Where does the weather data come from?",
    a: "Conditions and forecasts are computed from numerical weather models via Open-Meteo and MET Norway and refresh continuously, so every country and city reflects the current situation.",
  },
];

// 30 min so the per-country temperatures stay reasonably live (they are fetched on each
// regeneration). The country link set itself rarely changes.
export const revalidate = 1800;

export const metadata: Metadata = {
  title: "Weather by Country — Every Country Worldwide",
  description:
    "Browse the live weather and 16-day forecast by country — every country worldwide, with its major cities, regions and airports.",
  alternates: { canonical: `${SITE_URL}/weather-countries`, languages: selfHreflang(`${SITE_URL}/weather-countries`, SITE_URL) },
  openGraph: {
    title: "Weather by Country — Every Country Worldwide",
    description: "Live weather and forecasts for every country worldwide.",
    url: `${SITE_URL}/weather-countries`,
    siteName: "Weathervio",
    type: "website",
    images: ogCityImage("Weather by Country", "", "en", "Weather by Country — Every Country Worldwide"),
  },
  twitter: {
    card: "summary_large_image",
    title: "Weather by Country — Every Country Worldwide",
    description: "Live weather and forecasts for every country worldwide.",
    images: ogCityImage("Weather by Country", "", "en", "Weather by Country — Every Country Worldwide"),
  },
};

export default async function CountriesPage() {
  const countries = await allCountriesDetailed();
  // One chunked, met.no-backed batch (getBriefsDirect chunks at 200) gives EVERY country a
  // live today min/max — so no country in the grid is ever left without a temperature, which
  // the capped client /api/briefs batch could not guarantee for ~250 coordinates.
  const temps: Record<string, { min: number; max: number; code: number; isDay: boolean }> = {};
  // Cache the ~250-country grid briefs in shared Redis for RANK_BRIEFS_TTL (30 min) so the batch
  // (esp. its MET Norway sweep under a 429) runs at most once per window across all replicas.
  const briefs = await cachedJson(`grid:countries:${countries.length}`, RANK_BRIEFS_TTL, () =>
    getBriefsSparse(countries.map((c) => ({ lat: c.lat, lon: c.lon }))),
  );
  countries.forEach((c, i) => {
    const b = briefs[i];
    if (b) temps[c.cc] = { min: b.tempMin, max: b.tempMax, code: b.weatherCode, isDay: b.isDay };
  });
  const ld = jsonLdScript([
    trailLd([{ name: "Home", url: "" }, { name: "Countries", url: "/weather-countries" }]),
    // ItemList of all ~200 countries — surfaces the full crawl bridge to search engines
    // as structured data, not just a breadcrumb.
    itemListLd("Countries", countries.map((c) => ({ name: c.name, url: `/country/${c.slug}` }))),
    webPageLd({ path: "/weather-countries", name: "Weather by Country", dateModified: new Date().toISOString(), inLanguage: "en" }),
    faqLd(COUNTRIES_FAQ),
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <CountriesExplorer countries={countries} temps={temps} />
      {/* Server-rendered FAQ — crawlable Q&A matching faqLd() above (Rich-Result the
          index hub previously lacked). */}
      <div className="mt-5">
        <FaqList faqs={COUNTRIES_FAQ} lang="en" />
      </div>
      {/* Role-clarifying cross-link → distinguishes this country-first hub from the
          city-first /cities directory (reduces internal browse-intent cannibalisation). */}
      <p className="mt-5 text-sm text-ink-soft">
        Know the city already? Jump straight to it in the{" "}
        <Link href="/weather-cities" className="font-medium text-brand hover:underline">cities directory</Link>.
      </p>
    </>
  );
}
