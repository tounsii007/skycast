import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock every dependency so the test exercises ONLY the aggregation logic in inventory.ts,
// deterministically, without the place store, the pg pool, or server-only side effects.
const mockQuery = vi.fn();
const mockAllCountries = vi.fn();
vi.mock("@/lib/db", () => ({
  query: (...a: unknown[]) => mockQuery(...a),
  allCountries: () => mockAllCountries(),
}));

vi.mock("@/lib/seo/pageQuality", () => ({
  indexableSqlWhere: () => "(p.population >= 2000)",
  INDEX_MIN_POP: 2000,
}));

vi.mock("@/lib/seo", () => ({ SITE: "https://wettergetter.test" }));
vi.mock("@/i18n/config", () => ({ LOCALES: ["de", "en", "fr"] })); // 3 locales
vi.mock("@/components/shell/nav", () => ({
  // 2 indexable sections (a, b) + the two excluded utility pages.
  SECTIONS: { a: "a", b: "b", settings: "einstellungen", locations: "orte" },
}));
vi.mock("@/lib/cities", () => ({ CITIES: [{ slug: "berlin" }, { slug: "hamburg" }] })); // 2 flagships

import { buildSeoInventory } from "./inventory";

const AT = "2026-07-07T00:00:00.000Z";

describe("buildSeoInventory (WetterGetter)", () => {
  beforeEach(() => {
    mockQuery.mockReset();
    mockAllCountries.mockReset();
  });

  it("aggregates static + places + air-quality across all locales when DB is reachable", async () => {
    // query() order: 1) counts, 2) top countries, 3) distinct-country total.
    mockQuery
      .mockResolvedValueOnce([{ nrows: "1000", ndistinct: "900" }])
      .mockResolvedValueOnce([
        { cc: "DE", name: "Deutschland", slug: "deutschland", n: "500" },
        { cc: "FR", name: "Frankreich", slug: "frankreich", n: "400" },
      ])
      .mockResolvedValueOnce([{ n: "2" }]);
    mockAllCountries.mockResolvedValue([{ code: "DE" }, { code: "FR" }]); // 2 country hubs

    const inv = await buildSeoInventory(AT);

    expect(inv.dbAvailable).toBe(true);
    expect(inv.places).toEqual({ distinct: 900, rows: 1000 });

    // perLocaleStatic = 1 home + 2 sections + 3 trust + 2 cities × 2 + 2 country hubs = 12.
    // staticUrls = 12 × 3 locales = 36.
    const staticCat = inv.categories.find((c) => c.key === "static")!;
    expect(staticCat.urls).toBe(36);
    // places/air-quality = 900 distinct × 3 locales = 2700 each; chunks = ceil(1000/3000) = 1.
    const places = inv.categories.find((c) => c.key === "places")!;
    const aq = inv.categories.find((c) => c.key === "air-quality")!;
    expect(places.urls).toBe(2700);
    expect(aq.urls).toBe(2700);
    expect(places.chunks).toBe(1);

    expect(inv.totals.urls).toBe(36 + 2700 + 2700);
    expect(inv.totals.chunks).toBe(1 + 1 + 1);

    expect(inv.countries.total).toBe(2);
    expect(inv.countries.top[0]).toMatchObject({ cc: "DE", slug: "deutschland", urls: 500 });

    expect(inv.languages.locales).toEqual(["de", "en", "fr"]);
    // perLocaleUrls = 900×2 + 12 = 1812.
    expect(inv.languages.perLocaleUrls).toBe(1812);
    expect(inv.sitemapIndex).toBe("https://wettergetter.test/sitemap.xml");
    expect(inv.minPop).toBe(2000);
  });

  it("degrades gracefully when the place store is unreachable", async () => {
    mockQuery.mockRejectedValue(new Error("no db"));
    mockAllCountries.mockRejectedValue(new Error("no db"));

    const inv = await buildSeoInventory(AT);

    expect(inv.dbAvailable).toBe(false);
    expect(inv.places).toEqual({ distinct: null, rows: null });
    expect(inv.countries.top).toEqual([]);
    // static still computes with 0 country hubs: perLocaleStatic = 1+2+3+4+0 = 10; ×3 = 30.
    const staticCat = inv.categories.find((c) => c.key === "static")!;
    expect(staticCat.urls).toBe(30);
    expect(inv.categories.find((c) => c.key === "places")!.urls).toBe(0);
  });
});
