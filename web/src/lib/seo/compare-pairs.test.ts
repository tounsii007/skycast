import { describe, it, expect, beforeAll, vi } from "vitest";

// compare-pairs now streams its city pools from the Java-primary lib/db/seo. Mock it with
// enough DISTINCT-slug cities to exercise the pool/within-country/deep tiers (the maths + the
// canonical-ordering + dedup guarantees are what this suite checks, not the data source).
const CC = ["DE", "FR", "GB", "US", "JP", "IT", "ES", "NL", "AU", "CA", "NZ", "DK", "TN"];
// The live-data gate calls getBriefsSparse once per DISTINCT city. `keep` is the fraction of those
// that come back WITH a brief, so a case can sit either side of the coverage guard. Hoisted
// because vi.mock is.
const briefs = vi.hoisted(() => ({ keep: 1 }));
vi.mock("@/lib/forecast-server", () => ({
  getBriefsSparse: async (points: Array<{ lat: number; lon: number }>) =>
    points.map((_, i) => (i / points.length < briefs.keep ? ({ t: 20 } as never) : null)),
}));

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
  // The curated-destination allowlist in topBySlug() resolves each bare slug here. The mock
  // dataset has no island/resort towns, so returning null keeps the structural invariants
  // (bounds/dedup/canonical-order) driven purely by the pooled tiers above.
  resolveBareSlug: async () => null,
}));

import {
  comparePairSlugs,
  sitemapComparePairs,
  curatedComparePairs,
  sitemapCuratedComparePairs,
  isIndexableComparePair,
  SHOWCASE_PAIRS,
  SHOWCASE_CANONICAL,
  COMPARE_PAIR_INDEX_BUDGET,
} from "./compare-pairs";
import { comparePairSlug } from "@/lib/slug";

describe("comparePairSlugs (indexable compare set)", () => {
  let pairs: string[];
  beforeAll(async () => { pairs = await comparePairSlugs(); }, 120_000);

  it("produces a deliberately small, globally bounded set of comparison slugs", () => {
    expect(pairs.length).toBeGreaterThan(4_000); // POOL=100 already contributes 4,950 major-city pairs
    expect(pairs.length).toBeLessThanOrEqual(COMPARE_PAIR_INDEX_BUDGET);
  });

  it("keeps every indexable comparison in the combined generic + curated sitemap corpus", async () => {
    const generic = await sitemapComparePairs();
    const curated = await curatedComparePairs();
    const combined = new Set([...generic, ...curated]);
    expect(combined.size).toBeLessThanOrEqual(COMPARE_PAIR_INDEX_BUDGET);
    expect(combined).toEqual(new Set(pairs));
    expect(generic.some((slug) => curated.includes(slug))).toBe(false);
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

  // The predicate and sitemap share the exact same bounded source of truth.
  it("isIndexableComparePair is EXACTLY equivalent to sitemap membership", async () => {
    const full = new Set(pairs);
    // Spread ~800 samples across the whole ordered set (pool tier dominates the middle) …
    const step = Math.max(1, Math.floor(pairs.length / 800));
    const sample = new Set<string>();
    for (let i = 0; i < pairs.length; i += step) sample.add(pairs[i]);
    // … plus the tail, where the curated / primary×ref tiers are appended.
    for (const s of pairs.slice(-300)) sample.add(s);
    for (const slug of sample) {
      expect(await isIndexableComparePair(slug), `member ${slug}`).toBe(true);
    }
    // Non-members (incl. a reverse-order duplicate of a real pool pair) must be rejected, and the
    // predicate must agree with full-set membership on every one of them.
    const [a, b] = pairs[10].split("-vs-");
    const reverse = a && b && a !== b ? `${b}-vs-${a}` : "z-vs-a"; // b>a ⇒ non-canonical
    for (const slug of ["nowhere-vs-nirgendwo", "city0-vs-city0", "aaa-vs-bbb-vs-ccc", "notacity-vs-city5", reverse]) {
      expect(await isIndexableComparePair(slug), `non-member ${slug}`).toBe(full.has(slug));
    }
  }, 60_000);

  // A showcase pair stored NON-alphabetically (e.g. "tokyo-vs-singapore") must NOT be indexed
  // under both its own URL and its alphabetical twin ("singapore-vs-tokyo") — that is duplicate
  // content. The twin must consolidate onto the showcase URL: not indexable, and not emitted.
  it("de-dupes non-alphabetical showcase pairs (twin is not indexable, not emitted)", async () => {
    const twins = Object.keys(SHOWCASE_CANONICAL);
    expect(twins.length, "expected some non-alphabetical showcase pairs").toBeGreaterThan(0);
    for (const twin of twins) {
      const showcase = SHOWCASE_CANONICAL[twin];
      expect(SHOWCASE_PAIRS, `showcase target ${showcase}`).toContain(showcase);
      expect(twin, "twin must be the alphabetical form").toBe(comparePairSlug(...twin.split("-vs-") as [string, string]));
      expect(twin, "twin must differ from its showcase slug").not.toBe(showcase);
      // The showcase form is indexable; the alphabetical twin is NOT (consolidates onto it).
      expect(await isIndexableComparePair(showcase), `showcase ${showcase} indexable`).toBe(true);
      expect(await isIndexableComparePair(twin), `twin ${twin} NOT indexable`).toBe(false);
      // And the generator must not emit the twin (only the showcase form).
      expect(pairs, `twin ${twin} not emitted`).not.toContain(twin);
      expect(pairs, `showcase ${showcase} emitted`).toContain(showcase);
    }
  });

  // The CURATED builder is a second generator and had its own copy of this bug: it emitted the
  // alphabetical form unconditionally, so /weather-compare/doha-vs-dubai went into compare-picks
  // while the page canonicalises it to dubai-vs-doha and noindexes it (found live 06.09.2026).
  it("the curated builder emits the showcase form too, never its alphabetical twin", async () => {
    const curated = await curatedComparePairs();
    for (const twin of Object.keys(SHOWCASE_CANONICAL)) {
      expect(curated, `curated must not carry the twin ${twin}`).not.toContain(twin);
    }
  }, 120_000);
});

// ── The live-data gate on the SITEMAP list ──────────────────────────────────────────────────
//
// CompareDetailView's metadata gate turns a page `noindex, follow` when either city has no live
// brief (compareDataAvailable). The sitemap never asked that question, so it advertised the page
// regardless: measured on 2026-08-28 against production, 55 of 120 sampled compare URLs served
// `noindex` — ~46%, or 3.800–5.600 of the category's 10.283 URLs, every one of them a "Submitted
// URL marked noindex" row and a wasted crawl. These cases pin the filter AND the two guards that
// keep it from turning a throttled upstream into a de-indexed category.
describe("sitemapComparePairs — live-data gate", () => {
  it("advertises everything when every city has a brief", async () => {
    briefs.keep = 1;
    const [budgeted, advertised] = [await comparePairSlugs(), await sitemapComparePairs()];
    expect(advertised.length).toBeGreaterThan(0);
    // Curated pairs live in their own chunk, so the generic list is a subset of the generator's.
    expect(advertised.every((p) => budgeted.includes(p))).toBe(true);
  }, 120_000);

  it("drops pairs once a city is PROVEN to have no data", async () => {
    briefs.keep = 1;
    const all = await sitemapComparePairs();
    briefs.keep = 0.9; // a tenth of the cities dark → coverage 90%, well above the guard
    const filtered = await sitemapComparePairs();
    expect(filtered.length).toBeLessThan(all.length);
    expect(filtered.every((p) => all.includes(p)), "filtering must only REMOVE").toBe(true);
  }, 120_000);

  it("advertises everything when the probe comes back empty — 'we do not know' is not 'nothing'", async () => {
    briefs.keep = 1;
    const all = await sitemapComparePairs();
    briefs.keep = 0; // every city null: SKIP_DETAIL_PRERENDER during the image build, or a dead upstream
    expect((await sitemapComparePairs()).length).toBe(all.length);
  }, 120_000);

  it("advertises everything when the probe covers less than half — a 429 is not a shrunken category", async () => {
    briefs.keep = 1;
    const all = await sitemapComparePairs();
    briefs.keep = 0.3; // 70% of the cities dark → coverage 30%, below the guard
    expect((await sitemapComparePairs()).length).toBe(all.length);
    briefs.keep = 1;
  }, 120_000);

  // THE CURATED HALF RUNS THE SAME GATE. It did not until 06.09.2026, and the page never stopped
  // running it (compareDataAvailable), so the two disagreed for every curated pair whose city has
  // no brief: all 97 pairs carrying `schaan` (Liechtenstein) were self-canonical `noindex, follow`
  // and all 97 sat in compare-picks. Fixing the one city would have left the asymmetry in place to
  // produce the next one.
  //
  // WHAT THIS CAN AND CANNOT PIN. The fixture's curated corpus is EMPTY by construction — the
  // curated tiers key off real slugs (berlin, mallorca, …) and this mock's world is city0…cityN —
  // so the assertions below are structural: the advertised list is the curated corpus itself when
  // every city has a brief, and never something else. The filter's behaviour is pinned by the three
  // cases directly above; it is literally the same function on the same probe. What is NOT covered
  // here is a curated corpus large enough to shrink, which needs a fixture with real place slugs.
  it("advertises exactly the curated corpus while every city has a brief", async () => {
    briefs.keep = 1;
    const corpus = await curatedComparePairs();
    expect(await sitemapCuratedComparePairs()).toEqual(corpus);
    // Whatever the probe says, the result stays a subset of the corpus in its original order —
    // the filter may only ever REMOVE.
    for (const keep of [0, 0.3, 0.9]) {
      briefs.keep = keep;
      const listed = await sitemapCuratedComparePairs();
      expect(listed.length).toBeLessThanOrEqual(corpus.length);
      expect(listed).toEqual(corpus.filter((p) => listed.includes(p)));
    }
    briefs.keep = 1;
  }, 120_000);
});
