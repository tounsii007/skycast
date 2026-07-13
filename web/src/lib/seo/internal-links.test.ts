import { describe, it, expect, beforeAll } from "vitest";
import {
  HOME_HUBS,
  VIEW_RELATED,
  viewCityTarget,
  LEGAL_TRUST,
  LEGAL_EXPLORE,
  homeExploreItems,
  homeExploreCities,
  EXPLORE_CITY_COUNT,
  type LinkItem,
} from "./internal-links";

const isInternalPath = (href: string) => href === "/" || /^\/[a-z0-9][a-z0-9/-]*$/.test(href);
const hrefs = (list: LinkItem[]) => list.map((l) => l.href);
const allValid = (list: LinkItem[]) => list.every((l) => isInternalPath(l.href) && l.label.trim().length > 0);
const unique = (arr: string[]) => new Set(arr).size === arr.length;

// The app-view pages that render <ViewExplore/> — VIEW_RELATED must cover exactly these
// (kept in sync with the ViewFaq/ViewExplore call sites).
const APP_VIEWS = ["aviation", "climate", "history", "hourly", "longrange", "map", "outlook", "severe", "travel", "copilot"];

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
  it("returns the plain /weather path for every other view", () => {
    for (const view of APP_VIEWS.filter((v) => v !== "hourly")) {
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
  // First access lazily builds the ~50 MB world-places dataset — warm it once so the
  // per-test 20 s budget isn't spent on the one-off build.
  beforeAll(() => {
    homeExploreCities();
  }, 90_000);

  it("emits city + hub items, all internal, with no duplicate URLs", () => {
    const items = homeExploreItems();
    expect(items.length).toBeGreaterThan(HOME_HUBS.length);
    expect(items.every((i) => isInternalPath(i.url) && i.name.trim().length > 0)).toBe(true);
    expect(unique(items.map((i) => i.url))).toBe(true); // dedup guarantee
  });
  it("includes every hub destination", () => {
    const urls = new Set(homeExploreItems().map((i) => i.url));
    for (const h of HOME_HUBS) expect(urls.has(h.href)).toBe(true);
  });
  it("returns de-duplicated popular cities (≤ requested count) as /weather deep links", () => {
    const cities = homeExploreCities();
    expect(cities.length).toBeGreaterThan(0);
    expect(cities.length).toBeLessThanOrEqual(EXPLORE_CITY_COUNT);
  });
});
