import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { City } from "@/lib/world-cities";
import { cityLabelWithRegion, collidesWithRegionName } from "./place-disambiguation";
import { REGION_NAME_SLUGS, REGION_COLLISION_MAX_POP } from "./region-name-slugs";

/**
 * Measured live 25.08.2026: /weather/germany/sachsen answered 200 with the heading "Weather in
 * Sachsen, Germany" and the title "Sachsen Weather — Today, Hourly & 16-Day Forecast". It is a
 * Bavarian village of ~1,700; "Wetter Sachsen" is a query about the federal state, whose hub sits
 * at /weather/germany/saxony. Same shape at /weather/germany/bayern.
 */

const place = (over: Partial<City>): City => ({
  name: "Sachsen",
  countryCode: "DE",
  lat: 49.3,
  lon: 10.5,
  pop: 1700,
  slug: "sachsen",
  region: "bavaria",
  regionName: "Bavaria",
  ...over,
} as City);

describe("a place whose name is also a region's", () => {
  it("says which one it is", () => {
    expect(cityLabelWithRegion("Sachsen", place({}), "en")).toBe("Sachsen (Bavaria)");
    expect(cityLabelWithRegion("Bayern", place({ name: "Bayern", slug: "bayern" }), "en")).toBe("Bayern (Bavaria)");
  });

  it("leaves a big namesake city alone — it IS the intent for its own name", () => {
    // Madrid, Valencia, Tokyo, Osaka, Rio, São Paulo all share their name with their region.
    // Appending "(Comunidad de Madrid)" to Madrid would make the title worse, not clearer.
    const madrid = place({ name: "Madrid", slug: "madrid", countryCode: "ES", pop: 3_300_000, region: "comunidad-de-madrid", regionName: "Comunidad de Madrid" });
    expect(collidesWithRegionName(madrid)).toBe(false);
    expect(cityLabelWithRegion("Madrid", madrid, "en")).toBe("Madrid");
  });

  it("leaves a place that sits in the region it is named after alone", () => {
    // Hamburg the city in region Hamburg: there is nothing to disambiguate from.
    const hh = place({ name: "Hamburg", slug: "hamburg", pop: 1_800_000, region: "hamburg", regionName: "Hamburg" });
    expect(collidesWithRegionName(hh)).toBe(false);
  });

  it("does not fire for a country with no region list", () => {
    expect(collidesWithRegionName(place({ countryCode: "ZZ" }))).toBe(false);
  });

  it("uses a threshold that separates the two cases by a wide margin", () => {
    expect(REGION_COLLISION_MAX_POP).toBe(100_000);
    expect(collidesWithRegionName(place({ pop: REGION_COLLISION_MAX_POP - 1 }))).toBe(true);
    expect(collidesWithRegionName(place({ pop: REGION_COLLISION_MAX_POP }))).toBe(false);
  });
});

describe("REGION_NAME_SLUGS stays in sync with the regional news topics it was derived from", () => {
  // The list is a snapshot of bundesland-news.ts. If a regional topic is added for a region that
  // is not in it, the collision goes unnoticed again — which is exactly how this shipped.
  it("covers every regionSlug / regionSlugAlt of every REGIONAL news topic", () => {
    const src = readFileSync(resolve(process.cwd(), "src/lib/seo/bundesland-news.ts"), "utf8");
    const body = src.slice(src.indexOf("export const BUNDESLAND_TOPICS"));
    const missing: string[] = [];
    for (const m of body.matchAll(/slug: "([^"]+)"/g)) {
      const head = body.slice(m.index ?? 0, (m.index ?? 0) + 700).split("copy:")[0];
      if (/wholeCountry: true/.test(head)) continue; // country-level topic — no admin1 region
      const cc = (/country: "([A-Z]{2})"/.exec(head) ?? [, "DE"])[1] as string;
      for (const r of head.matchAll(/regionSlug(?:Alt)?: "([^"]+)"/g)) {
        if (!REGION_NAME_SLUGS[cc]?.includes(r[1])) missing.push(`${cc}/${r[1]}`);
      }
    }
    expect([...new Set(missing)], "re-derive src/lib/seo/region-name-slugs.ts").toEqual([]);
  });

  it("is non-trivial (a broken derivation would empty it silently)", () => {
    const total = Object.values(REGION_NAME_SLUGS).reduce((n, v) => n + v.length, 0);
    expect(total).toBeGreaterThan(80);
    expect(REGION_NAME_SLUGS.DE).toContain("sachsen");
    expect(REGION_NAME_SLUGS.DE).toContain("saxony");
  });
});
