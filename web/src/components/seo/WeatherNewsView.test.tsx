import { beforeEach, describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { getBundeslandTopic, bundeslandNativeLocales } from "@/lib/seo/bundesland-news";
// Die Abrufgroesse steht seit v1.41.18 in der Quelle und wird hier NICHT noch einmal als
// Zahl festgenagelt: das Sieb (sievePool) holt mehr Zeilen als es zeigt, und ein Test, der die
// alte 30 festhaelt, meldet die Aenderung als Fehler statt die Sache zu pruefen.
import { POOL_FETCH } from "@/components/seo/WeatherNewsView";

// Server-render the live weather-news topic page (an async server component) with mocked briefs, so
// a composition/localization regression is caught without a browser or a live Open-Meteo call. The
// hero (NewsHeader) and ranking table (NewsRanking) are client components localized elsewhere, so
// they are stubbed to echo the `lang` they receive — we assert the SSR chrome (breadcrumb, more-
// news, explore fallback), the ranking-vs-fallback branch, the localized `lang` handed to the hero,
// native copy in de, and RTL in ar.

const topCitiesOf = vi.hoisted(() => vi.fn());
const citiesInRegion = vi.hoisted(() => vi.fn());
const getBriefsDirect = vi.hoisted(() => vi.fn());
const getAirBriefs = vi.hoisted(() => vi.fn());
const getAirQualityDirect = vi.hoisted(() => vi.fn());
const getNowcastDirect = vi.hoisted(() => vi.fn());
const getSnowDirect = vi.hoisted(() => vi.fn());
const getMarineDirect = vi.hoisted(() => vi.fn());
const getSolarDirect = vi.hoisted(() => vi.fn());
const getFogBriefs = vi.hoisted(() => vi.fn());
const getFireDirect = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db/seo", () => ({ topCitiesOf, citiesInRegion }));
vi.mock("@/lib/forecast-server", () => ({ getBriefsDirect, getAirBriefs, getAirQualityDirect, getSnowDirect, getMarineDirect, getSolarDirect, getFogBriefs }));
vi.mock("@/lib/nowcast-server", () => ({ getNowcastDirect }));
vi.mock("@/lib/fire-server", () => ({ getFireDirect }));
vi.mock("@/lib/slug", () => ({ cityWeatherPath: (n: string) => `/weather/x/${n.toLowerCase()}` }));
vi.mock("@/lib/seo/place-format", () => ({ cityPath: (c: { name: string }) => `/weather/de/${c.name.toLowerCase()}` }));
vi.mock("@/lib/seo/og-url", () => ({ ogCityImage: () => [{ url: "https://og.test/x.png" }] }));
vi.mock("@/lib/seo/lastmod", () => ({ CONTENT_EPOCH: "2026-01-01" }));
vi.mock("@/lib/seo/jsonld", () => ({ trailLd: () => ({}), faqLd: () => ({}), jsonLdScript: () => "{}" }));
vi.mock("@/components/ads", () => ({ AdInArticle: () => null }));
vi.mock("@/app/(en)/weather-news/[slug]/NewsHeader", () => ({
  NewsHeader: ({ topic, lang }: { topic: string; lang?: string }) => <div data-hero data-topic={topic} data-lang={lang ?? "auto"} />,
}));
vi.mock("@/app/(en)/weather-news/[slug]/NewsRanking", () => ({
  NewsRanking: ({ rows, lang }: { rows: unknown[]; lang?: string }) => <div data-ranking data-rows={rows.length} data-lang={lang ?? "auto"} />,
}));

const { WeatherNewsView, weatherNewsMetadata } = await import("./WeatherNewsView");

// Since v1.25.76 (a3099034) weatherNewsMetadata returns `title: { absolute }`: the title budgets
// itself and appends " — Weathervio" only when it still fits, instead of clamping the topic line
// to leave room for a brand Next would add. These tests pin WHICH copy the title leads with (the
// state's own, the native one on a twin), so they check the served title's head, not its tail.
function expectTitle(meta: { title?: unknown }, head: string) {
  const t = typeof meta.title === "string" ? meta.title : (meta.title as { absolute: string }).absolute;
  expect(t.slice(0, head.length), t).toBe(head);
}

/**
 * Expected hreflang cluster for a WHOLE-COUNTRY news topic.
 *
 * These assertions used to freeze a literal list ("en", "fr", "x-default") because each topic
 * authored only its primary tongue inline. WHOLE_COUNTRY_EXTRA (native-translator output) now
 * fills every remaining SEO language, so all 34 get a real /<lang> twin — see the merge above
 * BUNDESLAND_TOPICS in bundesland-news.ts. Deriving the cluster from the topic keeps the test
 * tracking that policy instead of failing on it, while `natives` still pins what each test is
 * actually about: the inline-authored language must never silently drop out.
 *
 * Deliberately NOT used for the Bundesland, US-state and Canadian-province topics further down —
 * their per-region gating is unchanged, so those keep their literal expectations.
 */
function newsCluster(slug: string, ...natives: string[]): string[] {
  const topic = getBundeslandTopic(slug);
  expect(topic, `unbekannter News-Slug: ${slug}`).toBeTruthy();
  const langs = bundeslandNativeLocales(topic!);
  for (const n of natives) {
    expect(langs, `${slug} fuehrt seine Primärsprache ${n} nicht mehr`).toContain(n);
  }
  return ["en", "x-default", ...langs].sort();
}

const brief = (temp: number, wind: number) => ({ temperature: temp, apparentTemperature: temp + 2, tempMax: temp + 3, tempMin: temp - 4, humidity: 60, windSpeed: wind, precipProbMax: 10, uvIndexMax: 1 + (wind % 9), weatherCode: 0 });

describe("WeatherNewsView", () => {
  beforeEach(() => {
    topCitiesOf.mockResolvedValue(Array.from({ length: POOL_FETCH }, (_, i) => ({ name: `City${i}`, lat: i, lon: i, featureCode: "PPL", pop: 1000 - i })));
    citiesInRegion.mockResolvedValue(Array.from({ length: POOL_FETCH }, (_, i) => ({ name: `City${i}`, lat: i, lon: i, featureCode: "PPL", pop: 1000 - i })));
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
    getMarineDirect.mockImplementation((lat: number) => Promise.resolve({ waterTemp: 20 + (lat % 8), waveHeight: 0.5, wavePeriod: 6 }));
    getSolarDirect.mockImplementation((lat: number) => Promise.resolve({ days: [{ sunshineSeconds: (6 + (lat % 6)) * 3600 }] }));
    getFogBriefs.mockResolvedValue(Array.from({ length: 30 }, (_, i) => 300 + i * 400));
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

  it("renders a per-Bundesland storm ranking scoped to the state's region", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "storm-hessen", lang: "en" }));
    expect(citiesInRegion).toHaveBeenCalledWith("DE", "hesse", POOL_FETCH); // scoped to Hesse, not all of DE
    expect(html).toContain('data-topic="storm-hessen"'); // hero mounted for the Bundesland topic
    expect(html).toContain("data-ranking"); // live ranking present (data-backed)
    // Onward links: rolls up to the national topic, across to a sibling state, over to its heat twin.
    expect(html).toContain("Storms in Germany");
    expect(html).toContain("Storms in Bavaria");
    expect(html).toContain("Heatwave in Hesse");
  });

  it("forces a Bundesland page into `de` on the /de twin", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "heatwave-bayern", lang: "de" }));
    expect(citiesInRegion).toHaveBeenCalledWith("DE", "bavaria", POOL_FETCH);
    expect(html).toContain('data-topic="heatwave-bayern"');
    expect(html).toContain('data-lang="de"');
  });

  it("falls back to the German region slug when the English one has no cities", async () => {
    citiesInRegion.mockResolvedValueOnce([]); // primary "saxony" empty → try the German-named slug
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "storm-sachsen", lang: "en" }));
    expect(citiesInRegion).toHaveBeenCalledWith("DE", "saxony", POOL_FETCH);
    expect(citiesInRegion).toHaveBeenCalledWith("DE", "sachsen", POOL_FETCH); // fallback kicked in
    expect(html).toContain("data-ranking"); // ranking still rendered from the fallback region
  });

  it("renders a Dutch province ranking scoped to the NL region, localized in nl", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "storm-noord-holland", lang: "nl" }));
    expect(citiesInRegion).toHaveBeenCalledWith("NL", "north-holland", POOL_FETCH); // country NL, English admin1 slug
    expect(html).toContain('data-topic="storm-noord-holland"');
    expect(html).toContain('data-lang="nl"'); // native Dutch twin
    expect(html).toContain("data-ranking");
  });

  it("scopes a US state ranking to the US country code", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "heatwave-texas", lang: "en" }));
    expect(citiesInRegion).toHaveBeenCalledWith("US", "texas", POOL_FETCH);
    expect(html).toContain('data-topic="heatwave-texas"');
    expect(html).toContain("data-ranking");
  });

  it("renders a Canadian province in French on the /fr twin", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "storm-quebec", lang: "fr" }));
    expect(citiesInRegion).toHaveBeenCalledWith("CA", "quebec", POOL_FETCH);
    expect(html).toContain('data-topic="storm-quebec"');
    expect(html).toContain('data-lang="fr"');
  });

  it("ranks the whole country (topCitiesOf) for the Tunisia topic, RTL in Arabic", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "heatwave-tunisia", lang: "ar" }));
    expect(topCitiesOf).toHaveBeenCalledWith("TN", POOL_FETCH); // whole-country, not an admin1 region
    expect(html).toContain('data-topic="heatwave-tunisia"');
    expect(html).toContain('data-lang="ar"');
    expect(html).toContain('dir="rtl"');
    expect(html).toContain("data-ranking");
  });

  it("ranks the whole country (topCitiesOf) for the Egypt topic, RTL in Arabic", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "heatwave-egypt", lang: "ar" }));
    expect(topCitiesOf).toHaveBeenCalledWith("EG", POOL_FETCH); // whole-country, not an admin1 region
    expect(html).toContain('data-topic="heatwave-egypt"');
    expect(html).toContain('data-lang="ar"');
    expect(html).toContain('dir="rtl"');
    expect(html).toContain("data-ranking");
  });

  it("ranks the whole country (topCitiesOf) for the Italy topic, localized in it", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "heatwave-italy", lang: "it" }));
    expect(topCitiesOf).toHaveBeenCalledWith("IT", POOL_FETCH);
    expect(html).toContain('data-topic="heatwave-italy"');
    expect(html).toContain('data-lang="it"');
    expect(html).toContain("data-ranking");
  });

  it("ranks the whole country (topCitiesOf) for the Iraq topic, RTL in Arabic", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "heatwave-iraq", lang: "ar" }));
    expect(topCitiesOf).toHaveBeenCalledWith("IQ", POOL_FETCH);
    expect(html).toContain('data-topic="heatwave-iraq"');
    expect(html).toContain('data-lang="ar"');
    expect(html).toContain('dir="rtl"');
    expect(html).toContain("data-ranking");
  });

  it("ranks the whole country (topCitiesOf) for the Switzerland topic, localized in de", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "heatwave-switzerland", lang: "de" }));
    expect(topCitiesOf).toHaveBeenCalledWith("CH", POOL_FETCH);
    expect(html).toContain('data-topic="heatwave-switzerland"');
    expect(html).toContain('data-lang="de"');
    expect(html).toContain("data-ranking");
  });

  it("ranks the whole country (topCitiesOf) for the Greece topic, localized in el", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "heatwave-greece", lang: "el" }));
    expect(topCitiesOf).toHaveBeenCalledWith("GR", POOL_FETCH);
    expect(html).toContain('data-topic="heatwave-greece"');
    expect(html).toContain('data-lang="el"');
    expect(html).toContain("data-ranking");
  });

  it("ranks the whole country (topCitiesOf) for the Japan topic, localized in ja", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "heatwave-japan", lang: "ja" }));
    expect(topCitiesOf).toHaveBeenCalledWith("JP", POOL_FETCH);
    expect(html).toContain('data-topic="heatwave-japan"');
    expect(html).toContain('data-lang="ja"');
    expect(html).toContain("data-ranking");
  });

  it("scopes the Scotland topic to the GB region (citiesInRegion), NOT the whole country", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "heatwave-scotland", lang: "en" }));
    expect(citiesInRegion).toHaveBeenCalledWith("GB", "scotland", POOL_FETCH); // regional, not topCitiesOf("GB")
    expect(html).toContain('data-topic="heatwave-scotland"');
    expect(html).toContain("data-ranking");
  });

  it("ranks the whole country (topCitiesOf) for the China heat topic, localized in zh", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "heatwave-china", lang: "zh" }));
    expect(topCitiesOf).toHaveBeenCalledWith("CN", POOL_FETCH);
    expect(html).toContain('data-topic="heatwave-china"');
    expect(html).toContain('data-lang="zh"');
    expect(html).toContain("data-ranking");
  });

  it("ranks whole-country AIR QUALITY by US AQI (getAirBriefs) for the India AQI topic", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "air-quality-india", lang: "en" }));
    expect(topCitiesOf).toHaveBeenCalledWith("IN", POOL_FETCH); // whole-country pool
    expect(getAirBriefs).toHaveBeenCalled(); // ranked by air quality, not temperature
    expect(html).toContain('data-topic="air-quality-india"');
    expect(html).toContain("data-ranking");
  });

  it("ranks whole-country COLD (kind cold → coldest-first) for the Russia cold-snap topic", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "cold-snap-russia", lang: "ru" }));
    expect(topCitiesOf).toHaveBeenCalledWith("RU", POOL_FETCH);
    expect(html).toContain('data-topic="cold-snap-russia"');
    expect(html).toContain('data-lang="ru"');
    expect(html).toContain("data-ranking");
  });

  it("ranks whole-country WIND for the France storm topic and links its heat twin", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "storm-france", lang: "en" }));
    expect(topCitiesOf).toHaveBeenCalledWith("FR", POOL_FETCH);
    expect(html).toContain('data-topic="storm-france"');
    expect(html).toContain("data-ranking");
    expect(html).toContain("/weather-news/heatwave-france"); // storm↔heat twin cross-link in More news
  });

  it("ranks whole-country rain via nowcast for the India heavy-rain topic", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "heavy-rain-india", lang: "en" }));
    expect(topCitiesOf).toHaveBeenCalledWith("IN", POOL_FETCH);
    expect(getNowcastDirect).toHaveBeenCalled(); // rain metric uses the nowcast helper
    expect(html).toContain('data-topic="heavy-rain-india"');
    expect(html).toContain("data-ranking");
  });

  it("ranks whole-country fresh snow via getSnowDirect for the Japan snow topic", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "snow-japan", lang: "ja" }));
    expect(topCitiesOf).toHaveBeenCalledWith("JP", POOL_FETCH);
    expect(getSnowDirect).toHaveBeenCalled(); // snow metric uses the snow helper
    expect(html).toContain('data-topic="snow-japan"');
    expect(html).toContain('data-lang="ja"');
    expect(html).toContain("data-ranking");
  });

  it("ranks whole-country UV for the Australia uv-index topic", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "uv-index-australia", lang: "en" }));
    expect(topCitiesOf).toHaveBeenCalledWith("AU", POOL_FETCH);
    expect(html).toContain('data-topic="uv-index-australia"');
    expect(html).toContain("data-ranking");
  });

  it("ranks whole-country sea temperature (getMarineDirect) for the Spain sea topic", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "sea-temperature-spain", lang: "en" }));
    expect(topCitiesOf).toHaveBeenCalledWith("ES", POOL_FETCH);
    expect(getMarineDirect).toHaveBeenCalled(); // ranked by sea-surface temperature
    expect(html).toContain('data-topic="sea-temperature-spain"');
    expect(html).toContain("data-ranking");
  });

  it("ranks whole-country sunshine hours (getSolarDirect) for the Australia sunshine topic", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "sunshine-hours-australia", lang: "en" }));
    expect(topCitiesOf).toHaveBeenCalledWith("AU", POOL_FETCH);
    expect(getSolarDirect).toHaveBeenCalled(); // ranked by today's sunshine duration
    expect(html).toContain('data-topic="sunshine-hours-australia"');
    expect(html).toContain("data-ranking");
  });

  it("ranks whole-country fog by visibility (getFogBriefs) for the Italy fog topic", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "fog-italy", lang: "en" }));
    expect(topCitiesOf).toHaveBeenCalledWith("IT", POOL_FETCH);
    expect(getFogBriefs).toHaveBeenCalled(); // ranked by current visibility (foggiest first)
    expect(html).toContain('data-topic="fog-italy"');
    expect(html).toContain("data-ranking");
  });

  it("ranks whole-country feels-like heat for the Spain feels topic", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "feels-like-spain", lang: "es" }));
    expect(topCitiesOf).toHaveBeenCalledWith("ES", POOL_FETCH);
    expect(html).toContain('data-topic="feels-like-spain"');
    expect(html).toContain('data-lang="es"');
    expect(html).toContain("data-ranking");
  });

  it("scopes sub-national heat topics to their region via citiesInRegion (not the whole country)", async () => {
    const es = renderToStaticMarkup(await WeatherNewsView({ slug: "heatwave-andalusia", lang: "es" }));
    expect(citiesInRegion).toHaveBeenCalledWith("ES", "andalusia", POOL_FETCH); // English primary slug (native alt = fallback)
    expect(es).toContain('data-topic="heatwave-andalusia"');
    expect(es).toContain("data-ranking");
    const jp = renderToStaticMarkup(await WeatherNewsView({ slug: "heatwave-tokyo", lang: "ja" }));
    expect(citiesInRegion).toHaveBeenCalledWith("JP", "tokyo", POOL_FETCH);
    expect(jp).toContain('data-topic="heatwave-tokyo"');
    expect(jp).toContain('data-lang="ja"');
  });
});

describe("weatherNewsMetadata — Bundesland topics", () => {
  beforeEach(() => {
    // A REGION topic (storm-nrw) pools through citiesInRegion; a whole-country one
    // (fire-weather-spain, uv-index-chile, …) pools through topCitiesOf. This block used to mock
    // only the first, so every whole-country topic saw an empty pool, failed the ≥5-city gate and
    // was reported as thin — which is why the champion-batch expectation read as a product bug.
    citiesInRegion.mockResolvedValue(Array.from({ length: POOL_FETCH }, (_, i) => ({ name: `City${i}`, lat: i, lon: i, featureCode: "PPL", pop: 1000 - i })));
    topCitiesOf.mockResolvedValue(Array.from({ length: POOL_FETCH }, (_, i) => ({ name: `City${i}`, lat: i, lon: i, featureCode: "PPL", pop: 1000 - i })));
    getBriefsDirect.mockResolvedValue(Array.from({ length: 30 }, (_, i) => brief(30 - i, 10 + i)));
    getAirBriefs.mockResolvedValue(Array.from({ length: 30 }, (_, i) => ({ usAqi: 40 + i * 5, pollen: 5 + i * 3 })));
    getMarineDirect.mockImplementation((lat: number) => Promise.resolve({ waterTemp: 20 + (lat % 8), waveHeight: 0.5, wavePeriod: 6 }));
    getFireDirect.mockImplementation((lat: number) => Promise.resolve({ score: 40 + (lat % 40), daysSinceRain: 3 + (lat % 10), current: { tempC: 30, windKmh: 20 } }));
  });

  it("uses the state's own copy and advertises only en + de + x-default", async () => {
    const meta = await weatherNewsMetadata("storm-nrw", "en");
    // Head alone: bundeslandCopy now ends in clampTitle like every other per-view locale accessor,
    // and "…— the windiest cities live" has no list boundary for the tail to degrade at.
    expectTitle(meta, "Storms in North Rhine-Westphalia");
    expect(meta.robots).toBeUndefined(); // data-backed → indexable
    const langs = (meta.alternates?.languages ?? {}) as Record<string, string>;
    expect(Object.keys(langs).sort()).toEqual(["de", "en", "x-default"]);
    expect(langs.de).toContain("/de/weather-news/storm-nrw");
  });

  it("noindexes a Bundesland topic whose region has fewer than 5 cities with data", async () => {
    citiesInRegion.mockResolvedValue([{ name: "Berlin", lat: 52.5, lon: 13.4 }]); // city-state → thin
    getBriefsDirect.mockResolvedValue([brief(24, 12)]);
    const meta = await weatherNewsMetadata("storm-berlin", "en");
    expect(meta.robots).toEqual({ index: false, follow: true });
    expect(meta.alternates?.languages).toBeUndefined(); // no hreflang cluster on a noindex page
  });

  it("advertises a Dutch province in en + nl + de", async () => {
    const meta = await weatherNewsMetadata("heatwave-limburg", "en");
    expect(meta.robots).toBeUndefined(); // data-backed → indexable
    const langs = (meta.alternates?.languages ?? {}) as Record<string, string>;
    expect(Object.keys(langs).sort()).toEqual(["de", "en", "nl", "x-default"]);
    expect(langs.nl).toContain("/nl/weather-news/heatwave-limburg");
    expect(langs.de).toContain("/de/weather-news/heatwave-limburg");
  });

  it("keeps a US state English-only (en + x-default, no /<lang> twins)", async () => {
    const meta = await weatherNewsMetadata("storm-california", "en");
    expectTitle(meta, "Storms in California — the windiest cities live");
    const langs = (meta.alternates?.languages ?? {}) as Record<string, string>;
    expect(Object.keys(langs).sort()).toEqual(["en", "x-default"]); // no de/fr/… twins
  });

  it("advertises a Canadian province in en + fr (officially bilingual)", async () => {
    const meta = await weatherNewsMetadata("heatwave-ontario", "en");
    const langs = (meta.alternates?.languages ?? {}) as Record<string, string>;
    expect(Object.keys(langs).sort()).toEqual(["en", "fr", "x-default"]);
    expect(langs.fr).toContain("/fr/weather-news/heatwave-ontario");
  });

  // Whole-country heat topics: inline natives PLUS the merged full-locale set (WHOLE_COUNTRY_EXTRA).
  // Asserted as a subset (toContain) because the advertised set grows with each localization batch;
  // "es" stands in as proof the generated merge is wired in.
  it("advertises the Tunisia topic natively (ar + fr + de) plus merged locales", async () => {
    const meta = await weatherNewsMetadata("heatwave-tunisia", "en");
    expectTitle(meta, "Heatwave in Tunisia — the hottest cities live");
    const langs = (meta.alternates?.languages ?? {}) as Record<string, string>;
    for (const l of ["ar", "de", "fr", "es", "en", "x-default"]) expect(Object.keys(langs)).toContain(l);
    expect(langs.ar).toContain("/ar/weather-news/heatwave-tunisia");
  });

  it("advertises the Egypt whole-country heat topic natively (ar) plus merged locales", async () => {
    const meta = await weatherNewsMetadata("heatwave-egypt", "en");
    expectTitle(meta, "Heatwave in Egypt — the hottest cities live");
    const langs = (meta.alternates?.languages ?? {}) as Record<string, string>;
    for (const l of ["ar", "es", "pt", "en", "x-default"]) expect(Object.keys(langs)).toContain(l);
    expect(langs.ar).toContain("/ar/weather-news/heatwave-egypt");
  });

  it("advertises the Morocco topic natively (ar + fr) plus merged locales", async () => {
    const meta = await weatherNewsMetadata("heatwave-morocco", "en");
    const langs = (meta.alternates?.languages ?? {}) as Record<string, string>;
    for (const l of ["ar", "fr", "es", "en", "x-default"]) expect(Object.keys(langs)).toContain(l);
  });

  it("advertises the Italy topic natively (it) plus merged locales", async () => {
    const meta = await weatherNewsMetadata("heatwave-italy", "en");
    expectTitle(meta, "Heatwave in Italy — the hottest cities live"); // en param → English metaTitle
    const it = await weatherNewsMetadata("heatwave-italy", "it");
    // Clamped: the Italian tail IS a list ("… più calde in diretta"), so it degrades to its first
    // element rather than vanishing — the graceful case the English titles above cannot reach.
    expectTitle(it, "Ondata di caldo in Italia — le città più calde"); // /it twin → native (inline)
    const langs = (meta.alternates?.languages ?? {}) as Record<string, string>;
    for (const l of ["it", "es", "pt", "en", "x-default"]) expect(Object.keys(langs)).toContain(l);
    expect(langs.it).toContain("/it/weather-news/heatwave-italy");
  });

  it("advertises the Luxembourg topic natively (fr + de) plus merged locales", async () => {
    const meta = await weatherNewsMetadata("heatwave-luxembourg", "en");
    const langs = (meta.alternates?.languages ?? {}) as Record<string, string>;
    for (const l of ["fr", "de", "es", "en", "x-default"]) expect(Object.keys(langs)).toContain(l);
    expect(langs.fr).toContain("/fr/weather-news/heatwave-luxembourg");
  });

  it("advertises the UAE topic natively (ar) plus merged locales", async () => {
    const meta = await weatherNewsMetadata("heatwave-uae", "en");
    const langs = (meta.alternates?.languages ?? {}) as Record<string, string>;
    for (const l of ["ar", "es", "en", "x-default"]) expect(Object.keys(langs)).toContain(l);
  });

  it("advertises the Algeria topic natively (ar + fr) plus merged locales", async () => {
    const meta = await weatherNewsMetadata("heatwave-algeria", "en");
    const langs = (meta.alternates?.languages ?? {}) as Record<string, string>;
    for (const l of ["ar", "fr", "es", "en", "x-default"]) expect(Object.keys(langs)).toContain(l);
  });

  it("advertises the France topic natively (fr) plus merged locales", async () => {
    const meta = await weatherNewsMetadata("heatwave-france", "en");
    const langs = (meta.alternates?.languages ?? {}) as Record<string, string>;
    for (const l of ["fr", "es", "it", "en", "x-default"]) expect(Object.keys(langs)).toContain(l);
  });

  it("advertises the Greece topic natively (el) plus merged locales", async () => {
    const meta = await weatherNewsMetadata("heatwave-greece", "en");
    const langs = (meta.alternates?.languages ?? {}) as Record<string, string>;
    for (const l of ["el", "es", "en", "x-default"]) expect(Object.keys(langs)).toContain(l);
    expect(langs.el).toContain("/el/weather-news/heatwave-greece");
  });

  it("advertises the Croatia topic natively (hr) plus merged locales", async () => {
    const meta = await weatherNewsMetadata("heatwave-croatia", "en");
    const langs = (meta.alternates?.languages ?? {}) as Record<string, string>;
    for (const l of ["hr", "es", "en", "x-default"]) expect(Object.keys(langs)).toContain(l);
  });

  it("advertises the Switzerland topic natively (de + fr + it) plus merged locales", async () => {
    const meta = await weatherNewsMetadata("heatwave-switzerland", "en");
    const langs = (meta.alternates?.languages ?? {}) as Record<string, string>;
    for (const l of ["de", "fr", "it", "es", "en", "x-default"]) expect(Object.keys(langs)).toContain(l);
    expect(langs.it).toContain("/it/weather-news/heatwave-switzerland");
  });

  // Newly added whole-country topics — not yet in the full-locale pipeline, so their hreflang set is
  // exactly en + inline native + x-default (exact assertion holds until they are localized).
  it("advertises Canada in en + fr, Brazil in en + pt, Japan in en + ja (inline natives only)", async () => {
    const ca = await weatherNewsMetadata("heatwave-canada", "en");
    expect(Object.keys((ca.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("heatwave-canada", "fr"));
    const br = await weatherNewsMetadata("heatwave-brazil", "en");
    expect(Object.keys((br.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("heatwave-brazil", "pt"));
    const jp = await weatherNewsMetadata("heatwave-japan", "en");
    expect(Object.keys((jp.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("heatwave-japan", "ja"));
  });

  it("keeps the UK and Scotland English-only (en + x-default)", async () => {
    for (const slug of ["heatwave-uk", "heatwave-scotland"]) {
      const meta = await weatherNewsMetadata(slug, "en");
      expect(Object.keys((meta.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster(slug));
    }
  });

  it("advertises the China heat + AQI topics in en + zh; India/USA English-only", async () => {
    for (const slug of ["heatwave-china", "air-quality-china"]) {
      const meta = await weatherNewsMetadata(slug, "en");
      expect(Object.keys((meta.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster(slug, "zh"));
    }
    for (const slug of ["heatwave-india", "air-quality-india", "heatwave-usa", "air-quality-usa"]) {
      const meta = await weatherNewsMetadata(slug, "en");
      expect(Object.keys((meta.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster(slug));
    }
  });

  it("uses the AQI topic's own copy (title mentions AQI, not temperature)", async () => {
    const meta = await weatherNewsMetadata("air-quality-china", "en");
    expectTitle(meta, "Air quality in China"); // clamped to the head; still names the topic
  });

  it("advertises the cold-snap topics with their inline natives (Sweden en+sv, Canada en+fr, USA en)", async () => {
    const se = await weatherNewsMetadata("cold-snap-sweden", "en");
    expect(Object.keys((se.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("cold-snap-sweden", "sv"));
    const ca = await weatherNewsMetadata("cold-snap-canada", "en");
    expect(Object.keys((ca.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("cold-snap-canada", "fr"));
    const us = await weatherNewsMetadata("cold-snap-usa", "en");
    expect(Object.keys((us.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("cold-snap-usa"));
    expectTitle(us, "Cold snap in the USA — the coldest cities live");
  });

  it("advertises the storm-per-country topics (France en+fr, UK en, Netherlands en+nl)", async () => {
    const fr = await weatherNewsMetadata("storm-france", "en");
    expect(Object.keys((fr.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("storm-france", "fr"));
    const uk = await weatherNewsMetadata("storm-uk", "en");
    expect(Object.keys((uk.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("storm-uk"));
    const nl = await weatherNewsMetadata("storm-netherlands", "en");
    expect(Object.keys((nl.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("storm-netherlands", "nl"));
  });

  it("advertises the heavy-rain topics (Japan en+ja, Brazil en+pt, UK en)", async () => {
    const jp = await weatherNewsMetadata("heavy-rain-japan", "en");
    expect(Object.keys((jp.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("heavy-rain-japan", "ja"));
    const br = await weatherNewsMetadata("heavy-rain-brazil", "en");
    expect(Object.keys((br.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("heavy-rain-brazil", "pt"));
    const uk = await weatherNewsMetadata("heavy-rain-uk", "en");
    expect(Object.keys((uk.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("heavy-rain-uk"));
  });

  it("advertises the fresh-snow topics (Switzerland en+de, Canada en+fr, Japan en+ja)", async () => {
    const ch = await weatherNewsMetadata("snow-switzerland", "en");
    expect(Object.keys((ch.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("snow-switzerland", "de"));
    const ca = await weatherNewsMetadata("snow-canada", "en");
    expect(Object.keys((ca.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("snow-canada", "fr"));
    const jp = await weatherNewsMetadata("snow-japan", "en");
    expect(Object.keys((jp.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("snow-japan", "ja"));
  });

  it("advertises the remaining-metric topics (pollen France en+fr, mugginess Japan en+ja, tropical-nights Spain en+es, UV Australia en)", async () => {
    const fr = await weatherNewsMetadata("pollen-france", "en");
    expect(Object.keys((fr.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("pollen-france", "fr"));
    const jp = await weatherNewsMetadata("mugginess-japan", "en");
    expect(Object.keys((jp.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("mugginess-japan", "ja"));
    const es = await weatherNewsMetadata("tropical-nights-spain", "en");
    expect(Object.keys((es.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("tropical-nights-spain", "es"));
    const au = await weatherNewsMetadata("uv-index-australia", "en");
    expect(Object.keys((au.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("uv-index-australia"));
  });

  it("advertises the new-vertical topics (sea Spain en+es, sea Greece en+el, sunshine Egypt en+ar)", async () => {
    const es = await weatherNewsMetadata("sea-temperature-spain", "en");
    expect(Object.keys((es.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("sea-temperature-spain", "es"));
    expectTitle(es, "Sea temperature in Spain"); // clamped to the head
    const gr = await weatherNewsMetadata("sea-temperature-greece", "en");
    expect(Object.keys((gr.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("sea-temperature-greece", "el"));
    const eg = await weatherNewsMetadata("sunshine-hours-egypt", "en");
    expect(Object.keys((eg.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("sunshine-hours-egypt", "ar"));
  });

  it("advertises the fog topics in the full cluster, like every other whole-country ranking", async () => {
    // These three were the exception for as long as their metric could not be expressed as a
    // generated template: visibility is measured in metres and written in kilometres, so the lead
    // needed a {valueKm} token before a translator could be given anything to translate.
    const de = await weatherNewsMetadata("fog-germany", "en");
    expect(Object.keys((de.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("fog-germany", "de"));
    const it = await weatherNewsMetadata("fog-italy", "en");
    expect(Object.keys((it.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("fog-italy", "it"));
    const uk = await weatherNewsMetadata("fog-uk", "en");
    expect(Object.keys((uk.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("fog-uk", "de", "ja"));
    expectTitle(uk, "Fog in the UK — where visibility is lowest now");
  });

  it("advertises the feels-like topics (Spain en+es, Turkey en+tr, Egypt en+ar)", async () => {
    const es = await weatherNewsMetadata("feels-like-spain", "en");
    expect(Object.keys((es.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("feels-like-spain", "es"));
    const tr = await weatherNewsMetadata("feels-like-turkey", "en");
    expect(Object.keys((tr.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("feels-like-turkey", "tr"));
    const eg = await weatherNewsMetadata("feels-like-egypt", "en");
    expect(Object.keys((eg.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("feels-like-egypt", "ar"));
  });

  it("advertises the champion-batch topics (fire Spain en+es, UV Chile en+es, sea Croatia en+hr, pollen Japan en+ja)", async () => {
    const fire = await weatherNewsMetadata("fire-weather-spain", "en");
    expect(Object.keys((fire.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("fire-weather-spain", "es"));
    const uv = await weatherNewsMetadata("uv-index-chile", "en");
    expect(Object.keys((uv.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("uv-index-chile", "es"));
    const sea = await weatherNewsMetadata("sea-temperature-croatia", "en");
    expect(Object.keys((sea.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("sea-temperature-croatia", "hr"));
    const pollen = await weatherNewsMetadata("pollen-japan", "en");
    expect(Object.keys((pollen.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("pollen-japan", "ja"));
    const usFire = await weatherNewsMetadata("fire-weather-usa", "en");
    expect(Object.keys((usFire.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("fire-weather-usa"));
  });

  it("advertises the gap-fill heat topics (Iran en+fa; Pakistan/Thailand/Indonesia/Philippines en)", async () => {
    const ir = await weatherNewsMetadata("heatwave-iran", "en");
    expect(Object.keys((ir.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster("heatwave-iran", "fa"));
    for (const slug of ["heatwave-pakistan", "heatwave-thailand", "heatwave-indonesia", "heatwave-philippines"]) {
      const meta = await weatherNewsMetadata(slug, "en");
      expect(Object.keys((meta.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(newsCluster(slug));
    }
  });

  it("advertises the sub-national heat topics (Sicily en+it, Tokyo en+ja, São Paulo en+pt, Rajasthan en)", async () => {
    const si = await weatherNewsMetadata("heatwave-sicily", "en");
    expect(Object.keys((si.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(["en", "it", "x-default"]);
    const tk = await weatherNewsMetadata("heatwave-tokyo", "en");
    expect(Object.keys((tk.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(["en", "ja", "x-default"]);
    const sp = await weatherNewsMetadata("heatwave-sao-paulo", "en");
    expect(Object.keys((sp.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(["en", "pt", "x-default"]);
    const rj = await weatherNewsMetadata("heatwave-rajasthan", "en");
    expect(Object.keys((rj.alternates?.languages ?? {}) as Record<string, string>).sort()).toEqual(["en", "x-default"]);
  });
});
