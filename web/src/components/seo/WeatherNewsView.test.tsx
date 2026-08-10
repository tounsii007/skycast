import { beforeEach, describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

// Server-render the live weather-news topic page (an async server component) with mocked briefs, so
// a composition/localization regression is caught without a browser or a live Open-Meteo call. The
// hero (NewsHeader) and ranking table (NewsRanking) are client components localized elsewhere, so
// they are stubbed to echo the `lang` they receive — we assert the SSR chrome (breadcrumb, more-
// news, explore fallback), the ranking-vs-fallback branch, the localized `lang` handed to the hero,
// native copy in de, and RTL in ar.

const topCitiesOf = vi.hoisted(() => vi.fn());
const citiesInRegion = vi.hoisted(() => vi.fn());
const getBriefsDirect = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db/seo", () => ({ topCitiesOf, citiesInRegion }));
vi.mock("@/lib/forecast-server", () => ({ getBriefsDirect }));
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

const { WeatherNewsView, weatherNewsMetadata } = await import("./WeatherNewsView");

const brief = (temp: number, wind: number) => ({ temperature: temp, tempMax: temp + 3, tempMin: temp - 4, windSpeed: wind, precipProbMax: 10, weatherCode: 0 });

describe("WeatherNewsView", () => {
  beforeEach(() => {
    topCitiesOf.mockResolvedValue(Array.from({ length: 30 }, (_, i) => ({ name: `City${i}`, lat: i, lon: i })));
    citiesInRegion.mockResolvedValue(Array.from({ length: 30 }, (_, i) => ({ name: `City${i}`, lat: i, lon: i })));
    getBriefsDirect.mockResolvedValue(Array.from({ length: 30 }, (_, i) => brief(30 - i, 10 + i)));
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

  it("renders a per-Bundesland storm ranking scoped to the state's region", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "storm-hessen", lang: "en" }));
    expect(citiesInRegion).toHaveBeenCalledWith("DE", "hesse", 30); // scoped to Hesse, not all of DE
    expect(html).toContain('data-topic="storm-hessen"'); // hero mounted for the Bundesland topic
    expect(html).toContain("data-ranking"); // live ranking present (data-backed)
    // Onward links: rolls up to the national topic, across to a sibling state, over to its heat twin.
    expect(html).toContain("Storms in Germany");
    expect(html).toContain("Storms in Bavaria");
    expect(html).toContain("Heatwave in Hesse");
  });

  it("forces a Bundesland page into `de` on the /de twin", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "heatwave-bayern", lang: "de" }));
    expect(citiesInRegion).toHaveBeenCalledWith("DE", "bavaria", 30);
    expect(html).toContain('data-topic="heatwave-bayern"');
    expect(html).toContain('data-lang="de"');
  });

  it("falls back to the German region slug when the English one has no cities", async () => {
    citiesInRegion.mockResolvedValueOnce([]); // primary "saxony" empty → try the German-named slug
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "storm-sachsen", lang: "en" }));
    expect(citiesInRegion).toHaveBeenCalledWith("DE", "saxony", 30);
    expect(citiesInRegion).toHaveBeenCalledWith("DE", "sachsen", 30); // fallback kicked in
    expect(html).toContain("data-ranking"); // ranking still rendered from the fallback region
  });

  it("renders a Dutch province ranking scoped to the NL region, localized in nl", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "storm-noord-holland", lang: "nl" }));
    expect(citiesInRegion).toHaveBeenCalledWith("NL", "north-holland", 30); // country NL, English admin1 slug
    expect(html).toContain('data-topic="storm-noord-holland"');
    expect(html).toContain('data-lang="nl"'); // native Dutch twin
    expect(html).toContain("data-ranking");
  });

  it("scopes a US state ranking to the US country code", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "heatwave-texas", lang: "en" }));
    expect(citiesInRegion).toHaveBeenCalledWith("US", "texas", 30);
    expect(html).toContain('data-topic="heatwave-texas"');
    expect(html).toContain("data-ranking");
  });

  it("renders a Canadian province in French on the /fr twin", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "storm-quebec", lang: "fr" }));
    expect(citiesInRegion).toHaveBeenCalledWith("CA", "quebec", 30);
    expect(html).toContain('data-topic="storm-quebec"');
    expect(html).toContain('data-lang="fr"');
  });

  it("ranks the whole country (topCitiesOf) for the Tunisia topic, RTL in Arabic", async () => {
    const html = renderToStaticMarkup(await WeatherNewsView({ slug: "heatwave-tunisia", lang: "ar" }));
    expect(topCitiesOf).toHaveBeenCalledWith("TN", 30); // whole-country, not an admin1 region
    expect(html).toContain('data-topic="heatwave-tunisia"');
    expect(html).toContain('data-lang="ar"');
    expect(html).toContain('dir="rtl"');
    expect(html).toContain("data-ranking");
  });
});

describe("weatherNewsMetadata — Bundesland topics", () => {
  beforeEach(() => {
    citiesInRegion.mockResolvedValue(Array.from({ length: 30 }, (_, i) => ({ name: `City${i}`, lat: i, lon: i })));
    getBriefsDirect.mockResolvedValue(Array.from({ length: 30 }, (_, i) => brief(30 - i, 10 + i)));
  });

  it("uses the state's own copy and advertises only en + de + x-default", async () => {
    const meta = await weatherNewsMetadata("storm-nrw", "en");
    expect(meta.title).toBe("Storms in North Rhine-Westphalia — the windiest cities live");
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
    expect(meta.title).toBe("Storms in California — the windiest cities live");
    const langs = (meta.alternates?.languages ?? {}) as Record<string, string>;
    expect(Object.keys(langs).sort()).toEqual(["en", "x-default"]); // no de/fr/… twins
  });

  it("advertises a Canadian province in en + fr (officially bilingual)", async () => {
    const meta = await weatherNewsMetadata("heatwave-ontario", "en");
    const langs = (meta.alternates?.languages ?? {}) as Record<string, string>;
    expect(Object.keys(langs).sort()).toEqual(["en", "fr", "x-default"]);
    expect(langs.fr).toContain("/fr/weather-news/heatwave-ontario");
  });

  it("advertises the Tunisia topic in en + ar + fr + de", async () => {
    const meta = await weatherNewsMetadata("heatwave-tunisia", "en");
    expect(meta.title).toBe("Heatwave in Tunisia — the hottest cities live");
    const langs = (meta.alternates?.languages ?? {}) as Record<string, string>;
    expect(Object.keys(langs).sort()).toEqual(["ar", "de", "en", "fr", "x-default"]);
    expect(langs.ar).toContain("/ar/weather-news/heatwave-tunisia");
  });
});
