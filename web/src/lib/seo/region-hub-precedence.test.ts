import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cityHitMatchesSlug, cityHitYieldsToRegion } from "./place-format";
import { APP_DIR } from "@/test/app-tree";
import type { City } from "@/lib/world-cities";

/**
 * ── A prefecture must not be hidden by a neighbourhood of the same name ───────────────────────
 *
 * Google ranks the HOMEPAGE for "weather izumo" at position 11 and rewrites its title to "Izumo
 * Weekend Weather Forecast" (Ahrefs, 31.08.2026). That is not a title problem — it is what the
 * SERP does when the page that should answer the query is not in the index.
 *
 * /weather/japan/izumo itself is fine: 200, indexable, self-canonical, in cities-0.xml. What it
 * has no path TO is the point. The country hub lists only the biggest cities (Tokyo, Yokohama,
 * Osaka, Nagoya, Sapporo, Fukuoka, Kawasaki — measured live), so a city of 172.775 depends on its
 * REGION hub for an internal link. And that hub did not exist at any URL:
 *
 *   /weather/japan/shimane   served a CITY page, "Weather in Shimane, Japan", noindex, whose
 *                            nearby-city strip listed Adachi, Arakawa, Asakusa, Katsushika,
 *                            Sumida, Tokyo — 700 km from the prefecture it is named after
 *   resolve japan/shimane    → a place in TOKYO, population 0, feature PPL
 *   region  japan/shimane    → resolves perfectly: regionSlug "shimane", regionName "Shimane"
 *
 * The region resolver was never asked. cityHitMatchesSlug guards this precedence, but it only
 * catches the LOOSE match — a city that merely resembled the region slug (Kuala Selangor for
 * /malaysia/selangor). Here both slugs are literally "shimane", so it answered "yes, this is the
 * city you asked for" and the hub lost.
 */

const place = (o: Partial<City> & { pop: number; featureCode?: string }): City =>
  ({ name: "X", countryCode: "JP", lat: 0, lon: 0, ...o }) as City;

/** The Tokyo neighbourhood that captured a prefecture's URL. */
const SHIMANE_NEIGHBOURHOOD = place({ name: "Shimane", slug: "shimane", pop: 0, featureCode: "PPL" });

describe("cityHitYieldsToRegion", () => {
  it("a nothing-place steps aside", () => {
    expect(cityHitYieldsToRegion(SHIMANE_NEIGHBOURHOOD)).toBe(true);
  });

  it("a place with no population figure at all steps aside too", () => {
    expect(cityHitYieldsToRegion(place({ pop: undefined as unknown as number, featureCode: "PPL" }))).toBe(true);
  });

  it("a real town keeps precedence, however small", () => {
    // 900 inhabitants is below every index floor, but it is a PLACE — its page is the right answer
    // for its own slug, and the region hub is not.
    expect(cityHitYieldsToRegion(place({ pop: 900, featureCode: "PPL" }))).toBe(false);
    expect(cityHitYieldsToRegion(place({ pop: 172_775, featureCode: "PPLA2" }))).toBe(false);
  });

  it("an ADMINISTRATIVE SEAT keeps precedence even with no population recorded", () => {
    // GeoNames records no population for 12.048 seats; they are notable by definition, and the
    // index gate already exempts them (isAdminSeat). This must not undo that.
    for (const fc of ["PPLC", "PPLA", "PPLA2", "PPLA3"]) {
      expect(cityHitYieldsToRegion(place({ pop: 0, featureCode: fc })), fc).toBe(false);
    }
  });
});

describe("the two guards together decide the precedence", () => {
  const asked = ["japan", "shimane"];

  it("the exact-match case the old guard could not see", () => {
    // Old rule alone: "slug matches → it is the city" → the region hub is never consulted.
    expect(cityHitMatchesSlug(SHIMANE_NEIGHBOURHOOD, asked)).toBe(true);
    // New rule: ask the region resolver anyway, because this city is nothing.
    expect(!cityHitMatchesSlug(SHIMANE_NEIGHBOURHOOD, asked) || cityHitYieldsToRegion(SHIMANE_NEIGHBOURHOOD)).toBe(true);
  });

  it("a real city of the same slug still wins outright", () => {
    const izumo = place({ name: "Izumo", slug: "izumo", pop: 172_775, featureCode: "PPLA2" });
    const askedIzumo = ["japan", "izumo"];
    expect(!cityHitMatchesSlug(izumo, askedIzumo) || cityHitYieldsToRegion(izumo)).toBe(false);
  });
});

describe("both weather routes apply it", () => {
  for (const f of [
    join(APP_DIR, "(en)", "weather", "[...slug]", "page.tsx"),
    join(APP_DIR, "(intl)", "[lang]", "weather", "[...slug]", "page.tsx"),
  ]) {
    it(`${f.replace(/\\/g, "/")} consults the region resolver for a nothing-place`, () => {
      const src = readFileSync(f, "utf8");
      // Both the metadata and the render path decide precedence; neither may be left behind.
      const hits = src.match(/cityHitYieldsToRegion\(r\.city\)/g) ?? [];
      expect(hits.length, "metadata and render must agree on the precedence").toBe(2);
    });
  }
});
