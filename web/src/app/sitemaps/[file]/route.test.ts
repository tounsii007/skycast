import { describe, it, expect, vi } from "vitest";

// Same small fixtures as sitemap-source.test.ts — these tests are about what the ROUTE writes,
// not about the data source.
vi.mock("@/lib/db/seo", () => ({
  allCountrySlugs: async () => ["germany", "france"],
  cityCounts: async () => ({ DE: 100, FR: 100 }),
  topCityPaths: async (n: number) =>
    Array.from({ length: Math.min(n, 50) }, (_, i) => `/weather/germany/city${i}`),
  cityPathsAbovePop: async (_minPop: number, cap: number) =>
    Array.from({ length: Math.min(cap, 30) }, (_, i) => `/weather/germany/city${i}`),
  topWorldCities: async (n: number) =>
    Array.from({ length: Math.min(n, 30) }, (_, i) => ({
      name: `City${i}`, countryCode: "DE", lat: i, lon: i, pop: i === 0 ? 1_000 : 100_000 - i, slug: `city${i}`,
    })),
  primaryCityPerCountry: async () =>
    [{ name: "Berlin", countryCode: "DE", lat: 52, lon: 13, pop: 3_000_000, slug: "berlin" }],
  topCitiesOf: async (cc: string, n: number) =>
    Array.from({ length: Math.min(n, 20) }, (_, i) => ({
      name: `${cc}City${i}`, countryCode: cc, lat: i, lon: i, pop: 100_000 - i, slug: `${cc.toLowerCase()}-city${i}`,
    })),
  cityChunkBoundaries: async () => [],
  indexableCityPathsAfter: async () => ({ paths: [] }),
  // 0 = "the place store did not answer" — the exact condition the 410 guard must NOT treat as
  // "this chunk is gone". See the cities test below.
  cityChunkCountSafe: async () => 0,
  // travel-destinations.ts (pulled in via the best-time region category) resolves place slugs
  // through this DB lookup; without it in the mock, building the non-city categories throws.
  looseCitySlug: async (c: { slug: string }) => c.slug,
  // "turkey" and "hong-kong" are the STORE's names for TR and HK; the pages canonicalise to
  // "turkiye" and "hong-kong-sar-china". They are here so the chunk route's re-keying is exercised
  // against the same shape the live store returns.
  regionHubPaths: async () => [
    "/weather/germany/bavaria",
    "/weather/france/normandy",
    "/weather/turkey/tokat-province",
  ],
  shadowedCityPaths: async () => ["/weather/germany/hesse/friedberg", "/weather/hong-kong/tai-po"],
  // compare-pairs injects curated holiday destinations (Ibiza, Santorini, …) that sit below the
  // population scan, resolving each bare slug against the store first. It gained that dependency
  // after this mock was written, so every test here died at module load on the missing export.
  // null models "the curated slug is not in the store", keeping the compare categories
  // deterministic; the injection branch has its own coverage in compare-pairs.test.ts.
  resolveBareSlug: async () => null,
}));

import { GET } from "./route";
import { COUNTRY_CODES } from "@/lib/country-geo";

const body = async (file: string) => {
  const res = await GET(new Request(`https://weathervio.com/sitemaps/${file}`), {
    params: Promise.resolve({ file }),
  });
  return { status: res.status, xml: await res.text() };
};

describe("sitemap chunk route", () => {
  // A chunk past the end of a category used to be indistinguishable from a real one: the slice
  // returned [], urlset([]) rendered a valid empty <urlset>, and the route answered 200. Measured
  // live on 2026-08-22, Google was still fetching 32 such files — leftovers of categories that
  // shrank (air-quality-history 13 chunks -> 1, forecast-confidence 7 -> 1, soaring-weather 7 -> 1,
  // surf-weather 7 -> 1) — and an empty 200 never tells a crawler to stop asking.
  it("answers 410 for a chunk index past the end of a category", async () => {
    const { status } = await body("maps-7.xml");
    expect(status).toBe(410);
  });

  it("answers 410 for core beyond its single chunk", async () => {
    expect((await body("core-1.xml")).status).toBe(410);
    expect((await body("core-0.xml")).status).toBe(200);
  });

  // The store indexes ~30 countries under a different English name than the pages canonicalise to
  // ("turkey" vs "turkiye"). allCountrySlugs() has re-keyed the bare country list for a while, but
  // the PATH generators never did, so the sitemap advertised URLs the target page disavows —
  // measured live 2026-08-22 at 5% of region-hubs and 5% of wind-energy.
  it("re-keys a store country alias onto the canonical slug", async () => {
    const { xml } = await body("region-hubs-0.xml");
    expect(xml).toContain("<loc>https://weathervio.com/weather/turkiye/tokat-province</loc>");
    expect(xml).not.toContain("/weather/turkey/tokat-province");
  });

  it("re-keys the alias in a 4-segment shadowed-city path too", async () => {
    const { xml } = await body("shadowed-cities-0.xml");
    expect(xml).toContain("<loc>https://weathervio.com/weather/hong-kong-sar-china/tai-po</loc>");
    expect(xml).not.toContain("/weather/hong-kong/tai-po");
  });

  it("leaves countries that need no re-keying untouched", async () => {
    const { xml } = await body("region-hubs-0.xml");
    expect(xml).toContain("<loc>https://weathervio.com/weather/germany/bavaria</loc>");
    expect(xml).toContain("<loc>https://weathervio.com/weather/france/normandy</loc>");
  });

  it("still answers 404 for a category that never existed", async () => {
    expect((await body("not-a-category-0.xml")).status).toBe(404);
  });

  // The safety valve: cityChunkCountSafe answers 0 when the place store is unreachable. Without
  // the count > 0 guard a backend blip would turn all ~33 cities chunks into 410s and tell Google
  // to forget 128k URLs. A count of 0 means "we don't know", never "it is gone".
  it("does not 410 city chunks when the place store reports nothing", async () => {
    expect((await body("cities-5.xml")).status).toBe(200);
  });

  // The alternates were silently absent for every localized URL in every chunk: the writer
  // called the ASYNC sitemapHreflang without awaiting it, so it always saw a Promise —
  // truthy, and Object.entries(promise) is []. The XML looked well-formed, declared the
  // xhtml namespace, and carried not one <xhtml:link>. Pin the actual output.
  it("emits hreflang alternates for a localizable URL", async () => {
    const { status, xml } = await body("maps-0.xml");
    expect(status).toBe(200);
    const cc = COUNTRY_CODES[0].toLowerCase();
    expect(xml).toContain(`<loc>https://weathervio.com/weather-map-forecast/${cc}</loc>`);
    expect(xml).toContain(
      `<xhtml:link rel="alternate" hreflang="de" href="https://weathervio.com/de/weather-map-forecast/${cc}"/>`,
    );
    expect(xml).toContain(
      `<xhtml:link rel="alternate" hreflang="x-default" href="https://weathervio.com/weather-map-forecast/${cc}"/>`,
    );
  });

  it("lists every renderable country outlook in the maps chunk", async () => {
    const { xml } = await body("maps-0.xml");
    for (const cc of COUNTRY_CODES) {
      expect(xml).toContain(`<loc>https://weathervio.com/weather-map-forecast/${cc.toLowerCase()}</loc>`);
    }
  });

  it("leaves a non-localizable variant URL without alternates", async () => {
    // The variants chunk is MIXED: the time-window forecast variants (/weather/<city>/tomorrow,
    // /weekend, /14-days, /hourly) are EN-only — no hreflang rule matches them and the suffixed
    // path is not in the localizable set — while /outdoor-weather is localized (own [lang] twin +
    // a hasOutdoorLocale-gated cluster). So assert per-URL, not on the whole chunk: the EN-only
    // variant carries no alternates, the localized one does.
    // (NOTE: /faq/<city> is NO LONGER a valid EN-only example — it is now localized behind
    // hasFaqCityLocale, so it correctly carries a cluster; the forecast variant is used instead.)
    const { xml } = await body("variants-0.xml");
    const urlBlock = (loc: string) => xml.split("<url>").find((b) => b.includes(`<loc>${loc}</loc>`)) ?? "";
    const enOnly = urlBlock("https://weathervio.com/weather/germany/city0/tomorrow");
    expect(enOnly, "an EN-only forecast variant must be present in the chunk").not.toBe("");
    expect(enOnly, "an EN-only variant must carry no hreflang alternates").not.toContain("<xhtml:link");
    const outdoor = urlBlock("https://weathervio.com/outdoor-weather/germany/city0");
    expect(outdoor, "the localized outdoor-weather variant must carry a hreflang cluster").toContain("<xhtml:link");
  });

  it("emits the secondary-vertical hub roots in core-0 with their hreflang cluster", async () => {
    const { status, xml } = await body("core-0.xml");
    expect(status).toBe(200);
    for (const hub of ["/mountain-weather", "/surf-weather", "/uv-index", "/weather-records"]) {
      const block = xml.split("<url>").find((b) => b.includes(`<loc>https://weathervio.com${hub}</loc>`)) ?? "";
      expect(block, `${hub} hub must be present in core-0`).not.toBe("");
      // Always-present self-referencing x-default alternate proves the hreflang rule fired for the hub.
      expect(block, `${hub} must carry an x-default alternate`).toContain(
        `<xhtml:link rel="alternate" hreflang="x-default" href="https://weathervio.com${hub}"/>`,
      );
    }
  });

  it("404s an unknown category", async () => {
    expect((await body("not-a-category-0.xml")).status).toBe(404);
    expect((await body("garbage.xml")).status).toBe(404);
  });
});
