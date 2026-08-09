import { describe, it, expect, vi } from "vitest";

// urlset → sitemapHreflang → sitemap-source, which imports @/lib/db/seo at module load.
// Mock it (same tiny fixtures as the sibling tests) so the module graph loads without a DB.
// The heavy paths this test renders (/air-quality/<c>/<city>) resolve through the
// GLOBAL_CITY_VERTICALS prefix rule → pathHreflang, which is a pure static-language lookup
// and never touches the DB — so the size measured here is the REAL worst-case chunk weight.
vi.mock("@/lib/db/seo", () => ({
  allCountrySlugs: async () => ["germany", "france"],
  cityCounts: async () => ({ DE: 100, FR: 100 }),
  topCityPaths: async (n: number) => Array.from({ length: Math.min(n, 50) }, (_, i) => `/weather/germany/city${i}`),
  cityPathsAbovePop: async (_p: number, cap: number) => Array.from({ length: Math.min(cap, 30) }, (_, i) => `/weather/germany/city${i}`),
  topWorldCities: async (n: number) =>
    Array.from({ length: Math.min(n, 30) }, (_, i) => ({
      name: `City${i}`, countryCode: "DE", lat: i, lon: i, pop: i === 0 ? 1_000 : 100_000 - i, slug: `city${i}`,
    })),
  primaryCityPerCountry: async () => [{ name: "Berlin", countryCode: "DE", lat: 52, lon: 13, pop: 3_000_000, slug: "berlin" }],
  topCitiesOf: async (cc: string, n: number) =>
    Array.from({ length: Math.min(n, 20) }, (_, i) => ({
      name: `${cc}City${i}`, countryCode: cc, lat: i, lon: i, pop: 100_000 - i, slug: `${cc.toLowerCase()}-city${i}`,
    })),
  looseCitySlug: async (c: { slug: string }) => c.slug,
}));

import { urlset, type Entry, SITEMAP_WARN_BYTES } from "./sitemap-render";
import { CHUNK, sitemapHreflang } from "./sitemap-source";

const MB = 1024 * 1024;
const GOOGLE_HARD_BYTES = 50 * MB;
// The design target: a full chunk must sit at ≤ 40% of Google's 50 MB ceiling so there is
// durable headroom for added hreflang languages/fields (the byte cost is ~linear in the
// language count). At CHUNK=4000 the heaviest real family renders ~16 MB — well inside this.
const TARGET_BYTES = 20 * MB;

/** The heaviest realistic chunk: CHUNK URLs of a global-coverage vertical, each carrying the
 *  full ~34-language hreflang cluster (pathHreflang). Country/city slugs are varied so the
 *  bytes are representative (not one string compressed away by V8 interning at render time). */
function heavyChunk(n: number): Entry[] {
  return Array.from({ length: n }, (_, i) => ({
    path: `/air-quality/germany/some-longer-city-name-${i}`,
    priority: 0.8,
  }));
}

describe("sitemap-render — full-chunk byte size stays well under Google's 50 MB cap", () => {
  it("a representative URL really carries the full hreflang cluster (not a light path)", async () => {
    const hl = await sitemapHreflang("/air-quality/germany/some-longer-city-name-0", "https://weathervio.com");
    expect(hl).not.toBeNull();
    // Sanity: a heavy global-vertical URL advertises many languages (this is WHY chunks are big).
    expect(Object.keys(hl!).length).toBeGreaterThan(20);
  });

  it(`a full CHUNK (${CHUNK}) of the heaviest URLs renders under the ${TARGET_BYTES / MB} MB target`, async () => {
    const xml = await urlset(heavyChunk(CHUNK), "2026-08-09", "daily");
    const bytes = Buffer.byteLength(xml, "utf8");
    // Report the real number so a regression shows the actual size, not just pass/fail.
    console.log(`[size-test] full heavy chunk of ${CHUNK} URLs = ${(bytes / MB).toFixed(1)} MB (${((bytes / GOOGLE_HARD_BYTES) * 100).toFixed(0)}% of 50 MB)`);
    expect(bytes).toBeLessThan(TARGET_BYTES);
    expect(bytes).toBeLessThan(SITEMAP_WARN_BYTES); // never even trips the 45 MB warn log
    expect(bytes).toBeLessThan(GOOGLE_HARD_BYTES); // never rejected by Google
  });

  it("CHUNK was actually lowered (regression guard against the 8000 that ran ~32 MB)", () => {
    // 8000 heavy URLs measured ~32 MB in production; the fix caps CHUNK so a full heavy chunk
    // can never approach the 50 MB cliff again.
    expect(CHUNK).toBeLessThanOrEqual(4000);
  });
});
