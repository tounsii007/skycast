import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { curatedDestSegments, curatedDestCount } from "./curated-dest-place";
import { HOLIDAY_DESTS } from "./compare-pairs";

/**
 * The four destinations whose bare slug the place store answers with a different place, measured
 * against the live store on 01.09.2026. They are pinned by name because each one is a distinct
 * shape and a future data change that "fixes" one of them upstream should be noticed, not
 * silently absorbed:
 *
 *   bridgetown  the CAPITAL of Barbados (98.511 — 1.489 under the alias-beating threshold) lost
 *               to "Bridgetown", the nickname the gazetteer carries for Portland, Oregon
 *   kemer       small Turkish resort lost to Kemerovo (RU, 558.973)
 *   kos         Greek island lost to Sihanoukville (KH, 73.036)
 *   nadi        Fiji lost to Na Di (TH, 57.466) — a plain same-slug collision, no alias involved
 */
const KNOWN_AMBIGUOUS: Array<[slug: string, country: string]> = [
  ["bridgetown", "barbados"],
  ["kemer", "turkiye"],
  ["kos", "greece"],
  ["nadi", "fiji"],
];

describe("curated destinations resolve within their own country", () => {
  it("the table is populated — an empty one would silently restore the guess", () => {
    expect(curatedDestCount()).toBeGreaterThan(200);
    expect(curatedDestCount()).toBe(HOLIDAY_DESTS.length);
  });

  for (const [slug, country] of KNOWN_AMBIGUOUS) {
    it(`${slug} → ${country}/${slug}`, () => {
      expect(curatedDestSegments(slug)).toEqual([country, slug]);
    });
  }

  it("every curated destination gets segments, not just the four", () => {
    const missing = HOLIDAY_DESTS.filter((d) => !curatedDestSegments(d.slug));
    expect(missing.map((d) => `${d.slug} (${d.cc})`), "no country slug derived").toEqual([]);
  });

  it("leaves a slug that is not a curated destination alone", () => {
    // The overwhelming majority. Returning segments here would re-route ordinary compare tokens
    // through a country the table never claimed.
    expect(curatedDestSegments("marburg")).toBeNull();
    expect(curatedDestSegments("")).toBeNull();
    expect(curatedDestSegments("not-a-place")).toBeNull();
  });

  it("the country slug is the CANONICAL one, so the resolver and the proxy agree", () => {
    // turkiye, not turkey — a store-form slug here would be 301'd by the proxy and the lookup
    // would go to the wrong place a second way. See lib/seo/country-canonical.
    expect(curatedDestSegments("kemer")?.[0]).toBe("turkiye");
  });
});

describe("both surfaces that resolve a bare destination slug use it", () => {
  const SRC = "src";
  for (const f of ["components/seo/CompareDetailView.tsx", "components/seo/BestTimeView.tsx"]) {
    it(`${f} consults the curated table`, () => {
      const src = readFileSync(join(SRC, f), "utf8");
      expect(src).toMatch(/curatedDestSegments\(/);
    });
  }

  it("CompareDetailView asks BEFORE the bare lookup", () => {
    // Order is the whole point: after the bare lookup it would never run.
    const src = readFileSync(join(SRC, "components/seo/CompareDetailView.tsx"), "utf8");
    const curated = src.indexOf("curatedDestSegments(token)");
    const bare = src.indexOf("return resolveCityServer([token]);");
    expect(curated).toBeGreaterThan(-1);
    expect(bare).toBeGreaterThan(curated);
  });

  it("BestTimeView asks BEFORE resolvePlaceLoose", () => {
    const src = readFileSync(join(SRC, "components/seo/BestTimeView.tsx"), "utf8");
    const curated = src.indexOf("curatedDestSegments(slug)");
    const loose = src.indexOf("await resolvePlaceLoose(slug)");
    expect(curated).toBeGreaterThan(-1);
    expect(loose).toBeGreaterThan(curated);
  });
});
