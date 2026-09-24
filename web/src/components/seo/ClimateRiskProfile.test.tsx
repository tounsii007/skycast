import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { City } from "@/lib/world-cities";
import type { ClimateRiskBrief } from "@/lib/climate-projection-server";
import { SITE_URL } from "@/lib/site";

// ONE IDENTITY PER DOCUMENT. /climate-risk/<city> states who it is four times — the canonical tag
// (climate-risk-meta), the BreadcrumbList leaf, the WebPage @id/url and the Dataset url — and the
// four disagreed. The routes were migrated to lib/seo/view-path first, so the canonical moved to
// the store's curated exonym slug (/climate-risk/munich) while the component still built its LD
// from slugify(city.name) (/climate-risk/munchen): consistently wrong became inconsistent, which
// is worse — Google is then free to pick a canonical itself.
//
// The fixtures are the two German exonym cities the campaign measured live on 29.08.2026:
// München (store slug "munich", slugify → "munchen") and Nürnberg ("nuremberg" / "nurnberg").
// A latin-alphabet city whose slug and name AGREE would pass this file with the bug still in.

vi.mock("@/lib/db/seo", () => ({
  topCitiesOf: vi.fn(async () => [
    { name: "Nürnberg", slug: "nuremberg", countryCode: "DE", lat: 49.45, lon: 11.08, pop: 515_000 },
  ]),
  topWorldCities: vi.fn(async () => [
    { name: "Roma", slug: "rome", countryCode: "IT", lat: 41.9, lon: 12.5, pop: 2_749_000 },
  ]),
}));
// Names stay verbatim so an assertion on a URL cannot be satisfied by a translation table.
vi.mock("@/lib/place-i18n", () => ({
  localizedCountry: (_cc: string, _l: string, fb: string) => fb,
  localizedCity: (n: string) => n,
}));
// Only the canonical is read off the metadata here; a null brief just makes the robots gate
// fire, which leaves `alternates.canonical` in place and keeps the fixture small.
//
// `upstreamOk: true` is what makes the gate fire: null-because-answered is the THIN case. The
// outage case (upstreamOk false) deliberately does not gate any more — see
// climate-risk-robots.test.ts and the note in climate-risk-meta.
vi.mock("@/lib/seo/climate-risk-cached", () => ({
  getClimateRiskCached: vi.fn(async () => null),
  getClimateRiskOutcomeCached: vi.fn(async () => ({ brief: null, upstreamOk: true })),
}));
vi.mock("@/components/seo/SetPagePlace", () => ({ SetPagePlace: () => null }));
vi.mock("@/components/ads", () => ({ AdBanner: () => null, AdInArticle: () => null, AdMobileBanner: () => null }));
vi.mock("@/components/seo/FaqList", () => ({ FaqList: () => null }));
vi.mock("@/components/seo/ViewHero", () => ({ ViewHero: () => null }));
vi.mock("@/components/ui/Flag", () => ({ Flag: () => null }));
vi.mock("@/components/ui/ScrubOverlay", () => ({ ScrubOverlay: () => null }));
vi.mock("@/components/ui/chart-tooltip", () => ({ HoverTip: () => null }));

// jsonld is deliberately NOT mocked: the nodes it builds ARE the thing under test.
const { ClimateRiskProfile, ClimateRiskFallback } = await import("./ClimateRiskProfile");
const { climateRiskCityMetadata } = await import("@/lib/seo/climate-risk-meta");

/** München as the place store holds it: the curated exonym slug, NOT slugify(name). */
const munich: City = { name: "München", slug: "munich", countryCode: "DE", lat: 48.14, lon: 11.58, pop: 1_512_000 };
/** A live-geocoded CJK place: no slug column, and slugify("桂城街道") is the EMPTY STRING. */
const noSlug: City = { name: "桂城街道", countryCode: "CN", lat: 23.03, lon: 113.14, pop: 732_909 };

function brief(): ClimateRiskBrief {
  return {
    model: "MRI_AGCM3_2_S",
    models: ["MRI_AGCM3_2_S", "EC_Earth3P_HR"],
    baselinePeriod: { start: 1991, end: 2020 },
    futurePeriod: { start: 2021, end: 2049 },
    warming: 1.8,
    computedAt: "2026-08-29T00:00:00.000Z",
    stripes: Array.from({ length: 40 }, (_, i) => ({ year: 1991 + i, temp: 9 + i * 0.04 })),
    metrics: [
      { key: "meanTemp", baseline: 9.5, future: 11.3, deltaAbs: 1.8, deltaPct: 19, trend: "strong-increase", sense: "adverse", unit: "°C", agreement: 1 },
      { key: "heat", baseline: 12, future: 28, deltaAbs: 16, deltaPct: 133, trend: "very-strong-increase", sense: "adverse", unit: "d/yr", agreement: 1 },
      { key: "frost", baseline: 90, future: 62, deltaAbs: -28, deltaPct: -31, trend: "strong-decrease", sense: "benign", unit: "d/yr", agreement: 0.5 },
    ],
  };
}

/** The JSON-LD blocks the component actually emitted, parsed out of the rendered HTML. */
function ld(html: string): Array<Record<string, unknown>> {
  const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!m) throw new Error("no JSON-LD script in the rendered page");
  return JSON.parse(m[1].replace(/\\u003c/g, "<")) as Array<Record<string, unknown>>;
}

const node = (blocks: Array<Record<string, unknown>>, type: string) => blocks.find((b) => b["@type"] === type);

/** The `item` of the LAST BreadcrumbList rung — the leaf, i.e. this page. */
function trailLeaf(blocks: Array<Record<string, unknown>>): string | undefined {
  const trail = node(blocks, "BreadcrumbList") as { itemListElement?: Array<{ item?: string }> } | undefined;
  return trail?.itemListElement?.at(-1)?.item;
}

describe("ClimateRiskProfile — one URL per document", () => {
  it("canonical, breadcrumb leaf, WebPage @id/url and Dataset url all name /climate-risk/munich", async () => {
    const html = renderToStaticMarkup(await ClimateRiskProfile({ city: munich, slug: "munchen", brief: brief(), lang: "en" }));
    const blocks = ld(html);
    const meta = await climateRiskCityMetadata(munich, "en");
    const canonical = (meta.alternates as { canonical?: string }).canonical;

    expect(canonical).toBe(`${SITE_URL}/climate-risk/munich`);
    expect(trailLeaf(blocks)).toBe(canonical);
    expect(node(blocks, "WebPage")!.url).toBe(canonical);
    expect(node(blocks, "WebPage")!["@id"]).toBe(`${canonical}#webpage`);
    expect(node(blocks, "Dataset")!.url).toBe(canonical);
    // The alias the component used to publish. `slug` above is deliberately the request segment
    // it was handed — it must not reach a single URL.
    expect(html).not.toContain("munchen");
  });

  it("links onward to the canonical /climate and /best-time-to-visit, and to sibling cities by their store slug", async () => {
    const html = renderToStaticMarkup(await ClimateRiskProfile({ city: munich, slug: "munchen", brief: brief(), lang: "en" }));
    expect(html).toContain('href="/climate/munich"');
    expect(html).toContain('href="/best-time-to-visit/munich"');
    // Chips: the country pool and the world pool both took slugify(name) before.
    expect(html).toContain('href="/climate-risk/nuremberg"');
    expect(html).toContain('href="/climate-risk/rome"');
    expect(html).not.toContain("nurnberg");
    expect(html).not.toContain("/climate-risk/roma");
  });

  it("carries the language prefix on every one of them, canonical included (de)", async () => {
    const html = renderToStaticMarkup(await ClimateRiskProfile({ city: munich, slug: "munchen", brief: brief(), lang: "de" }));
    const meta = await climateRiskCityMetadata(munich, "de");
    const canonical = (meta.alternates as { canonical?: string }).canonical;
    expect(canonical).toBe(`${SITE_URL}/de/climate-risk/munich`);
    expect(trailLeaf(ld(html))).toBe(canonical);
    expect(html).toContain('href="/de/climate/munich"');
    expect(html).toContain('href="/de/climate-risk/nuremberg"');
  });

  it("states no URL at all — rather than the hub — for a place with no publishable slug", async () => {
    // slugify("桂城街道") === "", so the old `/climate-risk/${citySlug(city)}` collapsed to
    // "/climate-risk/", the DIRECTORY page: a 732,909-person city declaring the hub its identity.
    const html = renderToStaticMarkup(await ClimateRiskProfile({ city: noSlug, slug: "369490429", brief: brief(), lang: "en" }));
    const blocks = ld(html);
    expect(node(blocks, "BreadcrumbList")).toBeUndefined();
    expect(node(blocks, "WebPage")).toBeUndefined();
    expect(node(blocks, "Dataset")).toBeUndefined();
    // Place + FAQ carry no path of their own, so the page is still not SEO-empty.
    expect(node(blocks, "City")).toBeDefined();
    expect(node(blocks, "FAQPage")).toBeDefined();
    expect(html).not.toContain('href="/climate-risk/"');
    expect(html).not.toContain('href="/climate/"');
    expect(html).not.toContain('href="/best-time-to-visit/"');
    // And the request segment it was handed is not a substitute.
    expect(html).not.toContain("369490429");
  });
});

// ── The warming stripes, spoken ─────────────────────────────────────────────────────────────
// The purest case of the Tier-2 audit: a hundred-plus bars that communicate through colour and
// nothing else — no text, no axis, no number anywhere near them. Fixed in v1.34.66 with the same
// device WarmingStripes.tsx already used, an sr-only table.
describe("ClimateRiskProfile — the stripes stop speaking only in colour", () => {
  it("exposes every stripe year as a table row", async () => {
    const html = renderToStaticMarkup(await ClimateRiskProfile({ city: munich, slug: "munchen", brief: brief(), lang: "en" }));
    expect(html).toContain('<table class="sr-only">');
    // One row per year in the fixture's 40-year series, first and last included.
    expect(html).toContain("<th scope=\"row\">1991</th>");
    expect(html).toContain("<th scope=\"row\">2030</th>");
    expect((html.match(/<th scope="row">\d{4}<\/th>/g) ?? []).length).toBe(40);
  });

  it("carries the ANOMALY, which is what the colour actually encodes", async () => {
    const html = renderToStaticMarkup(await ClimateRiskProfile({ city: munich, slug: "munchen", brief: brief(), lang: "en" }));
    // Temperature alone would leave out the thing the picture shows: each year against the
    // baseline mean. The fixture warms steadily, so the series must cross from − to +.
    // Note the sign: signed() prints a typographic minus (U+2212), not a hyphen.
    expect(html).toMatch(/<td>\u22120\.\d °C<\/td>/);
    expect(html).toMatch(/<td>\+0\.\d °C<\/td>/);
  });

  it("uses a table rather than a sentence, so the years can be navigated", async () => {
    // 120 years read as one prose chain would have to be listened to from the front. A table is
    // walkable row by row — which is why WarmingStripes.tsx chose the same shape.
    const html = renderToStaticMarkup(await ClimateRiskProfile({ city: munich, slug: "munchen", brief: brief(), lang: "en" }));
    expect(html).toContain("<caption>");
    expect(html).not.toMatch(/class="sr-only">1991: /);
  });
});

describe("ClimateRiskFallback — the data-less 200 states the same identity", () => {
  it("names /climate-risk/munich in its own breadcrumb + WebPage, and links /climate/munich", () => {
    const html = renderToStaticMarkup(<ClimateRiskFallback city={munich} slug="munchen" lang="en" />);
    const blocks = ld(html);
    expect(trailLeaf(blocks)).toBe(`${SITE_URL}/climate-risk/munich`);
    expect(node(blocks, "WebPage")!.url).toBe(`${SITE_URL}/climate-risk/munich`);
    expect(html).toContain('href="/climate/munich"');
    expect(html).not.toContain("munchen");
  });

  it("drops both path-bearing nodes where the place has no publishable slug", () => {
    const html = renderToStaticMarkup(<ClimateRiskFallback city={noSlug} slug="369490429" lang="en" />);
    const blocks = ld(html);
    expect(node(blocks, "BreadcrumbList")).toBeUndefined();
    expect(node(blocks, "WebPage")).toBeUndefined();
    expect(node(blocks, "City")).toBeDefined();
    expect(html).not.toContain('href="/climate/"');
  });
});
