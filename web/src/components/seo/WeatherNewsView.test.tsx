import { beforeEach, describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

// Server-render the live weather-news topic page (an async server component) with mocked briefs, so
// a composition/localization regression is caught without a browser or a live Open-Meteo call. The
// hero (NewsHeader) and ranking table (NewsRanking) are client components localized elsewhere, so
// they are stubbed to echo the `lang` they receive — we assert the SSR chrome (breadcrumb, more-
// news, explore fallback), the ranking-vs-fallback branch, the localized `lang` handed to the hero,
// native copy in de, and RTL in ar.

const topCitiesOf = vi.hoisted(() => vi.fn());
const getBriefsDirect = vi.hoisted(() => vi.fn());
const getAirBriefs = vi.hoisted(() => vi.fn());
const getAirQualityDirect = vi.hoisted(() => vi.fn());
const getNowcastDirect = vi.hoisted(() => vi.fn());
const getSnowDirect = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db/seo", () => ({ topCitiesOf }));
vi.mock("@/lib/forecast-server", () => ({ getBriefsDirect, getAirBriefs, getAirQualityDirect, getSnowDirect }));
vi.mock("@/lib/nowcast-server", () => ({ getNowcastDirect }));
vi.mock("@/lib/slug", () => ({ cityWeatherPath: (n: string) => `/weather/x/${n.toLowerCase()}` }));
vi.mock("@/lib/seo/place-format", () => ({ cityPath: (c: { name: string }) => `/weather/de/${c.name.toLowerCase()}` }));
vi.mock("@/lib/seo/og-url", () => ({ ogCityImage: () => [{ url: "https://og.test/x.png" }] }));
vi.mock("@/lib/seo/lastmod", () => ({ CONTENT_EPOCH: "2026-01-01" }));
vi.mock("@/lib/seo/jsonld", () => ({ trailLd: () => ({}), jsonLdScript: () => "{}" }));
vi.mock("@/components/ads", () => ({ AdInArticle: () => null }));
vi.mock("@/app/weather-news/[slug]/NewsHeader", () => ({
  NewsHeader: ({ topic, lang }: { topic: string; lang?: string }) => <div data-hero data-topic={topic} data-lang={lang ?? "auto"} />,
}));
vi.mock("@/app/weather-news/[slug]/NewsRanking", () => ({
  NewsRanking: ({ rows, lang }: { rows: unknown[]; lang?: string }) => <div data-ranking data-rows={rows.length} data-lang={lang ?? "auto"} />,
}));

const { WeatherNewsView } = await import("./WeatherNewsView");

const brief = (temp: number, wind: number) => ({ temperature: temp, apparentTemperature: temp + 2, tempMax: temp + 3, tempMin: temp - 4, humidity: 60, windSpeed: wind, precipProbMax: 10, uvIndexMax: 1 + (wind % 9), weatherCode: 0 });

describe("WeatherNewsView", () => {
  beforeEach(() => {
    topCitiesOf.mockResolvedValue(Array.from({ length: 30 }, (_, i) => ({ name: `City${i}`, lat: i, lon: i })));
    getBriefsDirect.mockResolvedValue(Array.from({ length: 30 }, (_, i) => brief(30 - i, 10 + i)));
    getAirBriefs.mockResolvedValue(Array.from({ length: 30 }, (_, i) => ({ usAqi: 40 + i * 5, pollen: 5 + i * 3 })));
    getAirQualityDirect.mockImplementation((lat: number) =>
      Promise.resolve({ time: "", aqi: 50, pm25: 10, pm10: 20 + lat, ozone: 0, no2: 0, so2: 0, co: 0, dust: 15 + lat, pollen: {} }),
    );
    getNowcastDirect.mockImplementation((lat: number) =>
      Promise.resolve({ current: { tempC: 12, weatherCode: 61 }, maxPrecipMm: 2 + lat, peakRateMmH: 3 }),
    );
    getSnowDirect.mockImplementation((lat: number) =>
      Promise.resolve({ snowDepthCm: 30, freshSnow7dCm: 5 + lat, days: [], tempMax: -2, tempMin: -8, weatherCode: 71, windSpeed: 15, windGustMax: 40, freezingLevelM: 1200, isDay: true, elevationM: 1500 }),
    );
  });

  it("renders chrome, hero, ranking and more-news for a data-backed topic (heatwave, en)", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "heatwave-europe", lang: "en" }));
    expect(html).toContain(">News<"); // breadcrumb crumb label
    expect(html).toContain("data-hero"); // NewsHeader mounted
    expect(html).toContain("data-ranking"); // ranking present (data-backed)
    expect(html).toContain("More weather news"); // more-news heading (en)
    expect(html).toContain("Storms in Germany"); // sibling topic link label
    // Root English page → hero gets no forced lang (client-localizes via useLocale).
    expect(html).toContain('data-lang="auto"');
  });

  it("renders the explore fallback (no ranking) when the topic has no live data", async () => {
    getBriefsDirect.mockResolvedValue([]); // no briefs → ranked empty
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "storm-germany", lang: "en" }));
    expect(html).toContain("Explore live weather"); // fallback heading
    expect(html).toContain("Rain map");
    expect(html).not.toContain("data-ranking"); // ranking absent
  });

  it("forces the hero into `de` and renders NATIVE chrome on the /de twin", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "heatwave-europe", lang: "de" }));
    expect(html).toContain('dir="ltr"');
    expect(html).toContain('data-lang="de"'); // hero SSR forced to de
    expect(html).not.toContain("More weather news"); // English more-news heading gone
  });

  it("marks RTL direction for Arabic", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "heatwave-europe", lang: "ar" }));
    expect(html).toContain('dir="rtl"');
    expect(html).toContain('data-lang="ar"');
  });

  it("renders the cold-snap topic with distribution diagram + explainer (en)", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "cold-snap-europe", lang: "en" }));
    expect(html).toContain('data-topic="cold-snap-europe"');
    expect(html).toContain("data-ranking"); // data-backed → ranking present
    expect(html).toContain("Live distribution"); // NewsDistribution diagram heading
    expect(html).toContain("What is a cold snap?"); // explainer title (server-rendered prose)
  });

  it("renders NATIVE cold-snap explainer on the /de twin", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "cold-snap-europe", lang: "de" }));
    expect(html).toContain('data-lang="de"');
    expect(html).toContain("Was ist eine Kältewelle?"); // explainer title in German
    expect(html).toContain("Live-Verteilung"); // diagram heading in German
  });

  it("links the cold-snap sibling from the heatwave more-news cluster", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "heatwave-europe", lang: "en" }));
    expect(html).toContain("Cold Snap in Europe"); // news.cold.label wired into the cluster
  });

  it("renders the air-quality topic (AQI batch) with explainer + band legend (en)", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "air-quality-europe", lang: "en" }));
    expect(html).toContain('data-topic="air-quality-europe"');
    expect(html).toContain("data-ranking");
    expect(html).toContain("What the AQI number means"); // explainer
  });

  it("renders NATIVE air-quality explainer on the /de twin", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "air-quality-europe", lang: "de" }));
    expect(html).toContain("Was der AQI-Wert bedeutet");
  });

  it("renders the Saharan-dust topic (per-point fan-out) with explainer (en)", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "sahara-dust-europe", lang: "en" }));
    expect(html).toContain('data-topic="sahara-dust-europe"');
    expect(html).toContain("data-ranking");
    expect(html).toContain("Where Saharan dust comes from"); // explainer
  });

  it("renders the pollen topic (pollen batch) with explainer (en + de)", async () => {
    const en = renderToStaticMarkup(await WeatherNewsView({ slug: "pollen-germany", lang: "en" }));
    expect(en).toContain('data-topic="pollen-germany"');
    expect(en).toContain("data-ranking");
    expect(en).toContain("Reading the pollen count");
    const de = renderToStaticMarkup(await WeatherNewsView({ slug: "pollen-germany", lang: "de" }));
    expect(de).toContain("Den Pollenwert richtig lesen");
  });

  it("renders the heavy-rain topic (nowcast fan-out) with explainer (en)", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "heavy-rain-europe", lang: "en" }));
    expect(html).toContain('data-topic="heavy-rain-europe"');
    expect(html).toContain("data-ranking");
    expect(html).toContain("How heavy rain is measured"); // explainer
  });

  it("renders the snow-alps topic (snow fan-out) with explainer (en)", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "snow-alps", lang: "en" }));
    expect(html).toContain('data-topic="snow-alps"');
    expect(html).toContain("data-ranking");
    expect(html).toContain("Fresh snow and why it matters"); // explainer
  });

  it("renders the UV topic (brief uvIndexMax) with band legend + explainer (en + de)", async () => {
    const en = renderToStaticMarkup(await WeatherNewsView({ slug: "uv-index-europe", lang: "en" }));
    expect(en).toContain('data-topic="uv-index-europe"');
    expect(en).toContain("data-ranking");
    expect(en).toContain("What the UV index tells you");
    const de = renderToStaticMarkup(await WeatherNewsView({ slug: "uv-index-europe", lang: "de" }));
    expect(de).toContain("Was der UV-Index aussagt");
  });

  it("renders the heat sub-topics (tropical nights / feels-like / mugginess) with explainers", async () => {
    const night = renderToStaticMarkup(await WeatherNewsView({ slug: "tropical-nights-europe", lang: "en" }));
    expect(night).toContain('data-topic="tropical-nights-europe"');
    expect(night).toContain("data-ranking");
    expect(night).toContain("What is a tropical night?");
    const feels = renderToStaticMarkup(await WeatherNewsView({ slug: "feels-like-europe", lang: "en" }));
    expect(feels).toContain("differs from the thermometer"); // explainer (apostrophe is HTML-escaped)
    const mug = renderToStaticMarkup(await WeatherNewsView({ slug: "mugginess-europe", lang: "de" }));
    expect(mug).toContain("Taupunkt: das wahre Maß für Schwüle"); // native de explainer
  });
});
