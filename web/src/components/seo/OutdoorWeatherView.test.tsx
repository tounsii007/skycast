import { beforeEach, describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

// Server-render the per-city outdoor activity board (an async server component) with a mocked live
// forecast, so a composition/localization regression is caught without a browser or an Open-Meteo
// call. We assert the identity chrome (breadcrumb, H1, summary), the activity board labels, the
// "More for" interlinks and the FAQ — plus the graceful "unavailable" shell when the forecast is
// down, and that a localized language renders NATIVE copy at the /<lang> URL.

const resolveCityLooseAny = vi.hoisted(() => vi.fn());
const getForecastCached = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db/seo", () => ({ topCityParams: vi.fn() }));
// The view resolves through resolve-city-server (place store → pool → country-slug recovery →
// geocode), NOT the bare db/seo lookup — see resolveCityLooseAny.
vi.mock("@/lib/seo/resolve-city-server", () => ({ resolveCityLooseAny }));
vi.mock("@/lib/seo/air-cached", () => ({ getForecastCached }));
vi.mock("@/lib/seo/data-quality", () => ({ hasForecastData: (fc: unknown) => !!fc }));
vi.mock("@/lib/place-i18n", () => ({
  localizedCountry: (_cc: string, _l: string, fb: string) => fb,
  localizedCity: (n: string) => n,
}));
// Keep this in step with the view's own jsonld imports — a missing export throws at module load
// and takes down every test in the file (datasetLd was added to the view long after this mock).
vi.mock("@/lib/seo/jsonld", () => ({
  trailLd: () => ({}), placeLd: () => ({}), webPageLd: () => ({}), faqLd: () => ({}),
  datasetLd: () => ({}), jsonLdScript: () => "{}",
}));
// NearbyInView is an ASYNC server component (it queries the place store for neighbours). This file
// renders through the synchronous renderToStaticMarkup, which cannot await a nested async child —
// it suspends and React reports "A component suspended while responding to synchronous input",
// failing every test in the file. Stub it like the other server children below; the component has
// its own coverage.
vi.mock("@/components/seo/NearbyInView", () => ({ NearbyInView: () => null }));
vi.mock("@/components/seo/SetPagePlace", () => ({ SetPagePlace: () => null }));
vi.mock("@/components/ads", () => ({ AdBanner: () => null, AdInArticle: () => null, AdMobileBanner: () => null }));
vi.mock("@/components/seo/FreshnessNote", () => ({ FreshnessNote: () => null }));
vi.mock("@/components/seo/FaqList", () => ({
  FaqList: ({ faqs }: { faqs: Array<{ q: string; a: string }> }) => <div data-faq>{faqs.map((f) => <h3 key={f.q}>{f.q}</h3>)}</div>,
}));
// Light stand-in for the client OutdoorBoard so we assert localized labels without framer-motion.
vi.mock("@/components/seo/OutdoorBoard", () => ({
  OutdoorBoard: ({ items, bestDayLabel }: { items: Array<{ label: string; bandLabel: string }>; bestDayLabel: string }) => (
    <div data-board>
      <span>{bestDayLabel}</span>
      {items.map((it) => <div key={it.label}>{it.label} · {it.bandLabel}</div>)}
    </div>
  ),
}));

const { OutdoorWeatherView } = await import("./OutdoorWeatherView");

// pop is load-bearing: the view gates its interlinks and ad slots on citySecondaryIndexableLang,
// so a fixture without a population reads as "below the index floor" and silently drops the very
// blocks these tests assert. Munich's real figure keeps the gates true, which is what the old
// `cityDataRobots: () => undefined` stub was standing in for — with the real predicate running.
const CITY = { name: "Munich", slug: "munich", countryCode: "DE", lat: 48.14, lon: 11.58, pop: 1_512_000, timezone: "Europe/Berlin" };
const FC = {
  current: { temperature: 20, windSpeed: 8, cloudCover: 20, weatherCode: 1 },
  daily: Array.from({ length: 7 }, (_, i) => ({
    date: `2026-08-0${i + 1}`, tempMax: 22 - i, windSpeedMax: 10, precipitationProbability: 10 + i * 5, weatherCode: i === 3 ? 61 : 1,
  })),
};

describe("OutdoorWeatherView", () => {
  beforeEach(() => {
    resolveCityLooseAny.mockResolvedValue({ city: CITY });
    getForecastCached.mockResolvedValue(FC);
  });

  it("renders chrome, activity board, interlinks and FAQ (Munich, en)", async () => {
    const html = renderToStaticMarkup(await OutdoorWeatherView({ slug: ["germany", "munich"], lang: "en" }));
    expect(html).toContain("Outdoor Weather Score for Munich, Germany"); // H1
    expect(html).toContain("Outdoor conditions in Munich, Germany right now"); // summary
    expect(html).toContain("Hiking"); // activity label from board
    expect(html).toContain("Best day:"); // localized bestDay label passed to board
    expect(html).toContain('href="/weather/germany/munich"'); // forecast interlink
    expect(html).toContain('href="/air-quality/germany/munich"'); // AQI interlink
    expect(html).toContain("What is the best outdoor activity in Munich today?"); // FAQ
  });

  it("renders the 'unavailable' shell when the forecast is down", async () => {
    getForecastCached.mockResolvedValue(null);
    const html = renderToStaticMarkup(await OutdoorWeatherView({ slug: ["germany", "munich"], lang: "en" }));
    expect(html).toContain("Outdoor Weather in Munich, Germany"); // fallback H1
    expect(html).toContain("Live data is temporarily unavailable");
    expect(html).not.toContain("data-board"); // board absent
  });

  it("renders NATIVE German copy in de at the /de/ URLs, not English", async () => {
    const html = renderToStaticMarkup(await OutdoorWeatherView({ slug: ["germany", "munich"], lang: "de" }));
    expect(html).toContain("Outdoor-Wetterscore für Munich, Germany"); // native H1
    expect(html).not.toContain("Outdoor Weather Score for Munich, Germany"); // English H1 gone
    expect(html).toContain('href="/de/weather/germany/munich"'); // localized forecast URL
    expect(html).toContain('dir="ltr"');
  });

  it("marks RTL direction for Arabic", async () => {
    const html = renderToStaticMarkup(await OutdoorWeatherView({ slug: ["germany", "munich"], lang: "ar" }));
    expect(html).toContain('dir="rtl"');
  });
});
