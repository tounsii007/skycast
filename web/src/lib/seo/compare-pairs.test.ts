import { describe, it, expect } from "vitest";
import { comparePairSlugs, isIndexableComparePair, SHOWCASE_PAIRS } from "./compare-pairs";

describe("comparePairSlugs (indexable compare set)", () => {
  const pairs = comparePairSlugs();

  it("produces a large but bounded set of comparison slugs", () => {
    // POOL=2800 pairwise (~3.92M) + within-country + capital×reference pairs.
    expect(pairs.length).toBeGreaterThan(200000);
    expect(pairs.length).toBeLessThan(5000000); // bounded — not the full N² explosion
  });

  it("includes every established showcase pair verbatim (kept canonical)", () => {
    for (const p of SHOWCASE_PAIRS) expect(pairs).toContain(p);
  });

  // The set is >1M slugs, so building it + the full scan is heavy; give these two
  // sweeps a generous timeout so they don't flake under parallel full-suite load.
  it("has NO duplicate URLs and NO reverse-order duplicate of the same pair", () => {
    expect(new Set(pairs).size).toBe(pairs.length); // no exact dups
    // Collect violations in a plain loop (the set is >1M pairs, so a per-item
    // expect() would blow the per-test timeout) and assert once.
    const cityKey = new Set<string>();
    let reverseDup: string | null = null;
    for (const slug of pairs) {
      const [a, b] = slug.split("-vs-");
      const k = a < b ? `${a}|${b}` : `${b}|${a}`;
      if (cityKey.has(k)) { reverseDup = slug; break; }
      cityKey.add(k);
    }
    expect(reverseDup, `reverse/dup pair: ${reverseDup}`).toBeNull();
  }, 60000);

  it("orders generated (non-showcase) pairs alphabetically so only ONE URL exists per pair", () => {
    const showcase = new Set(SHOWCASE_PAIRS);
    // Plain loop + single assert — per-item expect() over >1M pairs times out.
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
  }, 60000);

  it("isIndexableComparePair matches membership; rejects unknown pairs", () => {
    expect(isIndexableComparePair(pairs[0])).toBe(true);
    expect(isIndexableComparePair(SHOWCASE_PAIRS[0])).toBe(true);
    expect(isIndexableComparePair("nowhere-vs-nirgendwo")).toBe(false);
    expect(isIndexableComparePair("")).toBe(false);
  });
});
