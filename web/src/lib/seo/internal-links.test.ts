import { describe, it, expect, vi } from "vitest";
import {
  HOME_HUBS,
  VIEW_RELATED,
  viewCityTarget,
  LEGAL_TRUST,
  LEGAL_EXPLORE,
  homeExploreItems,
  homeExploreCities,
  HOME_EXPLORE_CITIES,
  type LinkItem,
} from "./internal-links";

// homeExplore* now read place data from the Java-primary lib/db/seo (not the in-memory set).
// Mock it: these tests verify the pure dedup/shape logic, not the data source. n distinct
// cities so homeExploreCities dedups down to EXPLORE_CITY_COUNT.
vi.mock("@/lib/db/seo", () => ({
  topWorldCities: async (n: number) =>
    Array.from({ length: n }, (_, i) => ({
      name: `City${i}`, countryCode: "US", lat: i, lon: i, pop: 1_000_000 - i, slug: `city${i}`, shadowed: false,
    })),
}));

const isInternalPath = (href: string) => href === "/" || /^\/[a-z0-9][a-z0-9/-]*$/.test(href);
const hrefs = (list: LinkItem[]) => list.map((l) => l.href);
const allValid = (list: LinkItem[]) => list.every((l) => isInternalPath(l.href) && l.label.trim().length > 0);
const unique = (arr: string[]) => new Set(arr).size === arr.length;

// The app-view pages that render <ViewExplore/> — VIEW_RELATED must cover exactly these
// (kept in sync with the ViewFaq/ViewExplore call sites).
// Views that expose a VIEW_RELATED cross-link cluster (the keys of VIEW_RELATED). Note
// these are internal view KEYS, not URL paths — the URLs moved (e.g. hourly → /hourly-weather)
// but the keys are stable. `pollen` and `air-quality` carry their own per-city SEO target (see viewCityTarget).
const APP_VIEWS = ["air-quality", "flood-risk", "river-weather", "mountain", "nowcast", "soaring", "heatstress", "farming", "surf", "windenergy", "confidence", "fire", "uv", "aviation", "climate", "climate-risk", "history", "hourly", "longrange", "map", "outlook", "pollen", "severe", "travel", "copilot", "pro", "solar"];

describe("HOME_HUBS", () => {
  it("is non-empty and every entry is a valid internal link with a label + description", () => {
    expect(HOME_HUBS.length).toBeGreaterThan(10);
    expect(allValid(HOME_HUBS)).toBe(true);
    expect(HOME_HUBS.every((h) => h.desc.trim().length > 0)).toBe(true);
  });
  it("has no duplicate destinations", () => {
    expect(unique(hrefs(HOME_HUBS))).toBe(true);
  });
});

describe("VIEW_RELATED — per app-view cross-links", () => {
  it("covers exactly the app-views that render ViewExplore", () => {
    expect(Object.keys(VIEW_RELATED).sort()).toEqual([...APP_VIEWS].sort());
  });
  it("never links a view to itself", () => {
    for (const [view, list] of Object.entries(VIEW_RELATED)) {
      expect(list.map((l) => l.href)).not.toContain(`/${view}`);
    }
  });
  it("has non-empty, valid, dup-free links per view", () => {
    for (const list of Object.values(VIEW_RELATED)) {
      expect(list.length).toBeGreaterThan(0);
      expect(allValid(list)).toBe(true);
      expect(unique(hrefs(list))).toBe(true);
    }
  });
});

describe("viewCityTarget", () => {
  it("appends /hourly only for the hourly view", () => {
    expect(viewCityTarget("hourly", "/weather/germany/berlin")).toBe("/weather/germany/berlin/hourly");
  });
  it("points pollen / air-quality / solar at their own per-city SEO page", () => {
    expect(viewCityTarget("pollen", "/weather/germany/berlin")).toBe("/pollen/germany/berlin");
    expect(viewCityTarget("air-quality", "/weather/germany/berlin")).toBe("/air-quality/germany/berlin");
    expect(viewCityTarget("solar", "/weather/germany/berlin")).toBe("/solar-weather/germany/berlin");
  });
  it("returns the plain /weather path for every other view", () => {
    // hourly (leaf suffix), pollen + air-quality + solar + flood-risk + river-weather (own SEO
    // trees) carry bespoke targets — see above.
    const bespoke = new Set(["hourly", "pollen", "air-quality", "solar", "flood-risk", "river-weather", "mountain", "nowcast", "soaring", "heatstress", "farming", "surf", "windenergy", "confidence", "fire", "uv"]);
    for (const view of APP_VIEWS.filter((v) => !bespoke.has(v))) {
      expect(viewCityTarget(view, "/weather/germany/berlin")).toBe("/weather/germany/berlin");
    }
  });
});

describe("LEGAL_TRUST / LEGAL_EXPLORE", () => {
  it("trust cluster covers the four legal pages, valid + unique", () => {
    expect(hrefs(LEGAL_TRUST).sort()).toEqual(["/about", "/contact", "/imprint", "/privacy"]);
    expect(allValid(LEGAL_TRUST)).toBe(true);
    expect(unique(hrefs(LEGAL_TRUST))).toBe(true);
  });
  it("explore links are valid + unique and include the home root", () => {
    expect(allValid(LEGAL_EXPLORE)).toBe(true);
    expect(unique(hrefs(LEGAL_EXPLORE))).toBe(true);
    expect(hrefs(LEGAL_EXPLORE)).toContain("/");
  });
});

describe("homeExploreItems / homeExploreCities", () => {
  it("emits city + hub items, all internal, with no duplicate URLs", async () => {
    const items = await homeExploreItems();
    expect(items.length).toBeGreaterThan(HOME_HUBS.length);
    expect(items.every((i) => isInternalPath(i.url) && i.name.trim().length > 0)).toBe(true);
    expect(unique(items.map((i) => i.url))).toBe(true); // dedup guarantee
  });
  it("includes every hub destination", async () => {
    const urls = new Set((await homeExploreItems()).map((i) => i.url));
    for (const h of HOME_HUBS) expect(urls.has(h.href)).toBe(true);
  });
  it("serves the curated city list: unique /weather paths, no China, only the agreed regions", () => {
    const cities = homeExploreCities();
    expect(cities.length).toBeGreaterThanOrEqual(12);
    expect(cities.every((c) => /^\/weather\/[a-z-]+\/[a-z-]+$/.test(c.path))).toBe(true);
    expect(unique(cities.map((c) => c.path))).toBe(true);
    // Vorgabe 16.09.2026: Westeuropa, USA, Japan, Kanada + London, Dubai, Rio, Mexiko-Stadt.
    const allowed = new Set(["GB", "FR", "DE", "ES", "IT", "NL", "AT", "PT", "CH", "BE", "IE", "LU", "US", "JP", "CA", "AE", "BR", "MX"]);
    for (const c of HOME_EXPLORE_CITIES) expect(allowed.has(c.countryCode), c.name).toBe(true);
    expect(cities.some((c) => c.countryCode === "CN")).toBe(false);
  });
});
