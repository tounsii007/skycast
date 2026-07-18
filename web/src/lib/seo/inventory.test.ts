import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock every dependency so the test exercises ONLY the aggregation logic in inventory.ts
// (the new code) — deterministically, without a place dataset, a DB, or a server.
// Java-only: the country breakdown comes from the Java places client, not node-postgres.
const mockCoverage = vi.fn();
vi.mock("@/lib/api/places", () => ({ countryCoverage: (...a: unknown[]) => mockCoverage(...a) }));

const mockCityCount = vi.fn();
const mockCityChunks = vi.fn();
vi.mock("../db/seo", () => ({
  sitemapMinPop: () => 1,
  indexableCityPathCount: () => mockCityCount(),
  cityChunkCount: () => mockCityChunks(),
}));

vi.mock("./sitemap-source", () => ({
  CHUNK: 25000,
  STATIC: [{ path: "/", priority: 1 }, { path: "/map", priority: 0.8 }], // 2 core URLs
  nonCityCategories: () => [
    { key: "countries", priority: 0.9, build: () => ["/country/a", "/country/b", "/country/c"] }, // 3
    { key: "airports", priority: 0.9, build: () => ["/airport-weather/x"] }, // 1
  ],
  categoryChunkCount: (key: string) => (key === "countries" ? 1 : 1),
  localizableSet: () => new Set(["/country/a", "/country/b"]), // 2 localizable base paths
}));

vi.mock("../i18n", () => ({
  // en-US must be excluded from the SEO locale count.
  LOCALES: [
    { code: "en", name: "English" },
    { code: "en-US", name: "English (US)" },
    { code: "de", name: "Deutsch" },
    { code: "fr", name: "Français" },
  ],
}));

vi.mock("../site", () => ({ SITE_URL: "https://example.test" }));

import { buildSeoInventory } from "./inventory";

const AT = "2026-07-07T00:00:00.000Z";

describe("buildSeoInventory", () => {
  beforeEach(() => {
    mockCoverage.mockReset();
    mockCityCount.mockReset();
    mockCityChunks.mockReset();
  });

  it("aggregates categories, cities and countries when the backend is reachable", async () => {
    mockCityCount.mockResolvedValue(1_000_000);
    mockCityChunks.mockResolvedValue(40);
    // The Java country-coverage endpoint returns the top-N breakdown + distinct-country total.
    mockCoverage.mockResolvedValue({
      total: 2,
      top: [
        { cc: "US", slug: "usa", name: "United States", urls: 600000 },
        { cc: "DE", slug: "germany", name: "Germany", urls: 400000 },
      ],
    });

    const inv = await buildSeoInventory(AT);

    expect(inv.dbAvailable).toBe(true);
    // core(2) + categories(3+1) + cities(1,000,000)
    expect(inv.totals.urls).toBe(2 + 4 + 1_000_000);
    // core(1) + categories(1+1) + cities(40)
    expect(inv.totals.chunks).toBe(1 + 2 + 40);
    expect(inv.cities.urls).toBe(1_000_000);

    expect(inv.countries.total).toBe(2);
    expect(inv.countries.top[0]).toMatchObject({ cc: "US", slug: "usa", urls: 600000 });

    // en-US excluded → 3 SEO locales; 2 base paths × 3 = 6 localized variants.
    expect(inv.languages.locales.map((l) => l.code)).toEqual(["en", "de", "fr"]);
    expect(inv.languages.localizableBasePaths).toBe(2);
    expect(inv.languages.localizedVariants).toBe(6);

    expect(inv.sitemapIndex).toBe("https://example.test/sitemap-index.xml");
  });

  it("degrades gracefully when the place backend is unreachable", async () => {
    mockCityCount.mockRejectedValue(new Error("no backend"));
    mockCoverage.mockResolvedValue(null);

    const inv = await buildSeoInventory(AT);

    expect(inv.dbAvailable).toBe(false);
    expect(inv.cities.urls).toBeNull();
    expect(inv.countries.top).toEqual([]);
    // Non-DB sections still compute: core(2) + categories(4) = 6.
    expect(inv.totals.urls).toBe(6);
    expect(inv.languages.localizedVariants).toBe(6);
  });
});
