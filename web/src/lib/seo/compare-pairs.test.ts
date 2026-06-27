import { describe, it, expect } from "vitest";
import { comparePairSlugs, isIndexableComparePair, SHOWCASE_PAIRS } from "./compare-pairs";

describe("comparePairSlugs (indexable compare set)", () => {
  const pairs = comparePairSlugs();

  it("produces a large but bounded set of comparison slugs", () => {
    // POOL=1000 pairwise (~499.5k) + within-country + capital×reference pairs.
    expect(pairs.length).toBeGreaterThan(100000);
    expect(pairs.length).toBeLessThan(900000); // bounded — not the full N² explosion
  });

  it("includes every established showcase pair verbatim (kept canonical)", () => {
    for (const p of SHOWCASE_PAIRS) expect(pairs).toContain(p);
  });

  it("has NO duplicate URLs and NO reverse-order duplicate of the same pair", () => {
    expect(new Set(pairs).size).toBe(pairs.length); // no exact dups
    const cityKey = new Set<string>();
    for (const slug of pairs) {
      const [a, b] = slug.split("-vs-");
      const k = a < b ? `${a}|${b}` : `${b}|${a}`;
      expect(cityKey.has(k), `reverse/dup pair for ${slug}`).toBe(false);
      cityKey.add(k);
    }
  });

  it("orders generated (non-showcase) pairs alphabetically so only ONE URL exists per pair", () => {
    const showcase = new Set(SHOWCASE_PAIRS);
    for (const slug of pairs) {
      if (showcase.has(slug)) continue;
      const [a, b] = slug.split("-vs-");
      expect(a < b, `not canonical: ${slug}`).toBe(true);
      expect(a).not.toBe(b); // never a city vs itself
    }
  });

  it("isIndexableComparePair matches membership; rejects unknown pairs", () => {
    expect(isIndexableComparePair(pairs[0])).toBe(true);
    expect(isIndexableComparePair(SHOWCASE_PAIRS[0])).toBe(true);
    expect(isIndexableComparePair("nowhere-vs-nirgendwo")).toBe(false);
    expect(isIndexableComparePair("")).toBe(false);
  });
});
