import { describe, it, expect, beforeAll, vi } from "vitest";

// compare-pairs now streams its city pools from the Java-primary lib/db/seo. Mock it with
// enough DISTINCT-slug cities to exercise the pool/within-country/deep tiers (the maths + the
// canonical-ordering + dedup guarantees are what this suite checks, not the data source).
const CC = ["DE", "FR", "GB", "US", "JP", "IT", "ES", "NL", "AU", "CA", "NZ", "DK", "TN"];
vi.mock("@/lib/db/seo", () => ({
  topWorldCities: async (n: number) =>
    Array.from({ length: n }, (_, i) => ({
      name: `City${i}`, countryCode: CC[i % CC.length], lat: (i % 179) - 89, lon: (i % 359) - 179,
      pop: 20_000_000 - i, slug: `city${i}`,
    })),
  primaryCityPerCountry: async () =>
    CC.map((cc, i) => ({ name: `Cap${cc}`, countryCode: cc, lat: i, lon: i + 1, pop: 6_000_000 - i, slug: `cap-${cc.toLowerCase()}` })),
  topCitiesOf: async (cc: string, n: number) =>
    Array.from({ length: Math.min(n, 60) }, (_, i) => ({
      name: `${cc}City${i}`, countryCode: cc, lat: (i % 89), lon: (i % 179), pop: 500_000 - i, slug: `${cc.toLowerCase()}-town${i}`,
    })),
}));

import { comparePairSlugs, isIndexableComparePair, SHOWCASE_PAIRS } from "./compare-pairs";

describe("comparePairSlugs (indexable compare set)", () => {
  let pairs: string[];
  beforeAll(async () => { pairs = await comparePairSlugs(); }, 120_000);

  it("produces a large but bounded set of comparison slugs", () => {
    expect(pairs.length).toBeGreaterThan(200_000); // POOL=2800 pairwise ≈ 3.9M
    expect(pairs.length).toBeLessThan(5_000_000);
  });

  it("includes every established showcase pair verbatim (kept canonical)", () => {
    for (const p of SHOWCASE_PAIRS) expect(pairs).toContain(p);
  });

  it("has NO duplicate URLs and NO reverse-order duplicate of the same pair", () => {
    expect(new Set(pairs).size).toBe(pairs.length);
    const cityKey = new Set<string>();
    let reverseDup: string | null = null;
    for (const slug of pairs) {
      const [a, b] = slug.split("-vs-");
      const k = a < b ? `${a}|${b}` : `${b}|${a}`;
      if (cityKey.has(k)) { reverseDup = slug; break; }
      cityKey.add(k);
    }
    expect(reverseDup, `reverse/dup pair: ${reverseDup}`).toBeNull();
  }, 60_000);

  it("orders generated (non-showcase) pairs alphabetically so only ONE URL exists per pair", () => {
    const showcase = new Set(SHOWCASE_PAIRS);
    let nonCanonical: string | null = null;
    let selfPair: string | null = null;
    for (const slug of pairs) {
      if (showcase.has(slug)) continue;
      const [a, b] = slug.split("-vs-");
      if (!(a < b)) { nonCanonical = slug; break; }
      if (a === b) { selfPair = slug; break; }
    }
    expect(nonCanonical, `not canonical: ${nonCanonical}`).toBeNull();
    expect(selfPair, `city vs itself: ${selfPair}`).toBeNull();
  }, 60_000);

  it("isIndexableComparePair matches membership; rejects unknown pairs", async () => {
    expect(await isIndexableComparePair(pairs[0])).toBe(true);
    expect(await isIndexableComparePair(SHOWCASE_PAIRS[0])).toBe(true);
    expect(await isIndexableComparePair("nowhere-vs-nirgendwo")).toBe(false);
    expect(await isIndexableComparePair("")).toBe(false);
  });
});
