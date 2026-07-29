import { beforeEach, describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

// Server-render the per-country live weather-extremes ranking (an async server component) with
// mocked briefs, so a composition/localization regression is caught without a browser or a live
// Open-Meteo call. We assert the identity chrome (breadcrumb, H1, summary), the four extreme tiles,
// the temperature ranking, the all-time interlink and the FAQ — plus the graceful "unavailable"
// noindex shell when the ranking is too thin, and that a localized language renders NATIVE copy.

const countryCodeForSlug = vi.hoisted(() => vi.fn());
const topCitiesOf = vi.hoisted(() => vi.fn());
const getBriefsSparse = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db/seo", () => ({ countryCodeForSlug, topCitiesOf, allCountrySlugs: vi.fn() }));
vi.mock("@/lib/forecast-server", () => ({ getBriefsSparse }));
vi.mock("@/lib/server/kv-cache", () => ({ RANK_BRIEFS_TTL: 1800, cachedJson: (_k: string, _t: number, fn: () => unknown) => fn() }));
vi.mock("@/lib/place-i18n", () => ({
  localizedCountry: (_cc: string, _l: string, fb: string) => fb,
  localizedCity: (n: string) => n,
}));
vi.mock("@/lib/seo/jsonld", () => ({
  trailLd: () => ({}), itemListLd: () => ({}), countryLd: () => ({}), webPageLd: () => ({}), datasetLd: () => ({}), faqLd: () => ({}), jsonLdScript: () => "{}",
}));
vi.mock("@/components/seo/SetPagePlace", () => ({ SetPagePlace: () => null }));
vi.mock("@/components/ads", () => ({ AdBanner: () => null, AdInArticle: () => null, AdMobileBanner: () => null }));
vi.mock("@/components/seo/FreshnessNote", () => ({ FreshnessNote: () => null }));
vi.mock("@/components/seo/FaqList", () => ({
  FaqList: ({ faqs }: { faqs: Array<{ q: string; a: string }> }) => <div data-faq>{faqs.map((f) => <h3 key={f.q}>{f.q}</h3>)}</div>,
}));

const { WeatherRecordsView } = await import("./WeatherRecordsView");

// name, lat, lon → topCitiesOf; briefs align by index.
const CITIES = [
  { name: "Berlin", lat: 52.52, lon: 13.4 },
  { name: "Munich", lat: 48.14, lon: 11.58 },
  { name: "Hamburg", lat: 53.55, lon: 9.99 },
  { name: "Cologne", lat: 50.94, lon: 6.96 },
  { name: "Frankfurt", lat: 50.11, lon: 8.68 },
  { name: "Stuttgart", lat: 48.78, lon: 9.18 },
];
const BRIEFS = [
  { temperature: 31, windSpeed: 12, precipProbMax: 10, weatherCode: 0 }, // Berlin hottest
  { temperature: 24, windSpeed: 8, precipProbMax: 40, weatherCode: 3 },
  { temperature: 19, windSpeed: 34, precipProbMax: 20, weatherCode: 2 }, // Hamburg windiest
  { temperature: 22, windSpeed: 10, precipProbMax: 80, weatherCode: 61 }, // Cologne wettest
  { temperature: 14, windSpeed: 6, precipProbMax: 30, weatherCode: 1 }, // Frankfurt coldest
  { temperature: 26, windSpeed: 9, precipProbMax: 15, weatherCode: 0 },
];

describe("WeatherRecordsView", () => {
  beforeEach(() => {
    countryCodeForSlug.mockResolvedValue("DE");
    topCitiesOf.mockResolvedValue(CITIES);
    getBriefsSparse.mockResolvedValue(BRIEFS);
  });

  it("renders chrome, extreme tiles, ranking, all-time interlink and FAQ (Germany, en)", async () => {
    const html = renderToStaticMarkup(await WeatherRecordsView({ slug: "germany", lang: "en" }));
    // Identity
    expect(html).toContain("Weather Extremes in Germany Right Now"); // H1
    expect(html).toContain("Berlin is the hottest city at 31 °C"); // summary
    // Extreme tiles
    expect(html).toContain("Hottest");
    expect(html).toContain("Coldest");
    expect(html).toContain("Windiest");
    expect(html).toContain("34 km/h"); // Hamburg wind
    // Ranking + all-time interlink
    expect(html).toContain("Cities by temperature");
    expect(html).toContain('href="/weather/germany/berlin"'); // ranking row links to forecast
    expect(html).toContain("All-time records by city");
    expect(html).toContain('href="/climate/berlin"'); // all-time chip → city climate page
    // FAQ present
    expect(html).toContain("Which city in Germany has the most extreme weather right now?");
  });

  it("renders the noindex 'unavailable' shell when fewer than 5 cities have data", async () => {
    getBriefsSparse.mockResolvedValue(BRIEFS.slice(0, 3)); // only 3 briefs → scored < 5
    const html = renderToStaticMarkup(await WeatherRecordsView({ slug: "germany", lang: "en" }));
    expect(html).toContain("Weather Extremes in Germany"); // fallback H1
    expect(html).toContain("Live data is temporarily unavailable"); // unavailable copy
    expect(html).not.toContain("Cities by temperature"); // ranking absent
  });

  it("renders NATIVE German copy in de (H1 + summary), not English", async () => {
    const html = renderToStaticMarkup(await WeatherRecordsView({ slug: "germany", lang: "de" }));
    expect(html).toContain("Wetterextreme"); // native term appears (H1 / crumb)
    expect(html).not.toContain("Weather Extremes in Germany Right Now"); // English H1 gone
    expect(html).toContain('dir="ltr"');
    // Ranking rows still point at the localized /de/ forecast URL.
    expect(html).toContain('href="/de/weather/germany/berlin"');
  });

  it("marks RTL direction for Arabic", async () => {
    const html = renderToStaticMarkup(await WeatherRecordsView({ slug: "germany", lang: "ar" }));
    expect(html).toContain('dir="rtl"');
  });
});
