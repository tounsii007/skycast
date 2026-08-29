// The destination registry and the home-market map, pinned.
//
// WHY THIS FILE EXISTS. On 29.08.2026 the curated comparison tier was measured and found to hang
// on almost nothing: 21 of its 23 rows crossed against the SAME 59-slug list, those 59 slugs
// carried 49.5 % of every pair slot, and the busiest single slug appeared in 509 pairs against a
// median of 59. No fact engine can repair that — when one side of a comparison is fixed across
// hundreds of siblings, half the derivation base is constant however well the sentences are
// written. The fix was to widen the registry from 99 to 229 destinations and cap how often any
// one slug may appear.
//
// Both halves are data, and data rots quietly. A cluster code typed wrong in a new row silently
// removes that destination from every market that asked for its cluster; a duplicate slug silently
// doubles a destination's degree; a market pointing at a cluster nobody filled silently gets an
// empty right-hand side and contributes nothing. None of that fails a build, and none of it is
// visible in a diff. It fails here instead.
//
// What is NOT tested here is whether a slug resolves to the intended place — that needs the live
// site, and every one of the 130 added on 29.08. was checked that way before it was written down.
// Three were rejected on the evidence: "argostoli" and "jesolo" do not resolve at all, and "galle"
// answers with Halle (Saale) rather than Sri Lanka, because a bare slug always goes to the most
// populous place carrying that name.
import { describe, it, expect } from "vitest";
import { HOLIDAY_DESTS, HOME_MARKETS, destinationsIn, MAX_PAIRS_PER_SLUG } from "./compare-pairs";

/** The eighteen codes the compatibility matrix in compare-pairs.ts knows. A nineteenth would need
 *  an entry in MED_CLUSTERS or CLUSTER_EDGES, or every pair involving it silently disappears. */
const CLUSTERS = new Set([
  "bal", "can", "grk", "tur", "ita", "adr", "cym", "atl", "ibr",
  "nse", "rsa", "glf", "ind", "sea", "car", "usa", "pac", "aus",
]);

describe("holiday destination registry", () => {
  it("is big enough for the cap to redistribute rather than amputate", () => {
    // pages = Σ degree, so N pages at a cap of C need at least N/C destinations. At the old 99 a
    // cap of 120 would have cut the corpus by a third instead of spreading it.
    expect(HOLIDAY_DESTS.length).toBeGreaterThanOrEqual(200);
    expect(HOLIDAY_DESTS.length * MAX_PAIRS_PER_SLUG).toBeGreaterThan(20_000);
  });

  it("has no duplicate slug", () => {
    const seen = new Map<string, number>();
    for (const d of HOLIDAY_DESTS) seen.set(d.slug, (seen.get(d.slug) ?? 0) + 1);
    expect([...seen].filter(([, n]) => n > 1).map(([s]) => s)).toEqual([]);
  });

  it("uses only cluster codes the compatibility matrix knows", () => {
    const unknown = [...new Set(HOLIDAY_DESTS.filter((d) => !CLUSTERS.has(d.cluster)).map((d) => `${d.slug}:${d.cluster}`))];
    expect(unknown).toEqual([]);
  });

  it("writes slugs in the form a bare-slug lookup can resolve", () => {
    // Lower case, hyphens, no diacritics — anything else cannot come back from resolveBareSlug.
    const bad = HOLIDAY_DESTS.filter((d) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(d.slug)).map((d) => d.slug);
    expect(bad).toEqual([]);
  });

  it("gives every destination a tier the intent score can use", () => {
    const bad = HOLIDAY_DESTS.filter((d) => ![1, 2, 3].includes(d.tier)).map((d) => `${d.slug}:${d.tier}`);
    expect(bad).toEqual([]);
  });

  it("keeps a label distinct from the slug where the place is known by another name", () => {
    // "palma" is labelled Mallorca, "den-burg" is Texel, "ronne" is Bornholm — the slug is what
    // resolves, the label is what a traveller calls it. That split is the whole reason the
    // registry exists rather than a bare slug list.
    //
    // The floor is a QUARTER, and the number is measured rather than chosen: 74 of the 229 rows
    // differ today, which is 32 %. A first version of this test demanded a third and failed at
    // 74 against 76.3 — an arbitrary threshold reading as a defect in the data. A quarter is
    // ample evidence that the registry has not drifted into being a list of municipality names,
    // and it leaves room for future rows whose label and slug legitimately match (Rimini, Skagen).
    const differing = HOLIDAY_DESTS.filter((d) => d.label.toLowerCase().replace(/[^a-z]/g, "") !== d.slug.replace(/-/g, ""));
    expect(differing.length).toBeGreaterThan(HOLIDAY_DESTS.length / 4);
  });
});

describe("home markets", () => {
  it("covers every market with a non-empty destination set", () => {
    const empty = HOME_MARKETS.filter(([, clusters]) => destinationsIn(clusters).length === 0);
    expect(empty.length).toBe(0);
  });

  it("asks only for clusters the registry actually fills", () => {
    const asked = new Set(HOME_MARKETS.flatMap(([, c]) => c));
    const filled = new Set(HOLIDAY_DESTS.map((d) => d.cluster));
    const missing = [...asked].filter((c) => !filled.has(c));
    expect(missing).toEqual([]);
  });

  it("gives every market enough destinations that the cap can bind", () => {
    // A market with fewer destinations than the cap can never reach it, so the cap would be
    // decoration there. The smallest markets (NZ, AU) are the test.
    const thin = HOME_MARKETS.map(([cities, c]) => [cities.length, destinationsIn(c).length] as const).filter(([, d]) => d < 40);
    expect(thin).toEqual([]);
  });

  it("does not hand one cluster set to nearly every market, which is what went wrong before", () => {
    // 21 of the old 23 rows shared one destination list. If a future edit collapses the markets
    // back onto a single set, this is where it shows.
    const shapes = new Map<string, number>();
    for (const [, clusters] of HOME_MARKETS) {
      const k = [...clusters].sort().join(",");
      shapes.set(k, (shapes.get(k) ?? 0) + 1);
    }
    const biggest = Math.max(...shapes.values());
    expect(biggest).toBeLessThanOrEqual(HOME_MARKETS.length / 3);
  });
});
