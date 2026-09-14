import { describe, it, expect } from "vitest";
import { POPULAR_REGIONS, POPULAR_COUNT, pairSeed, popularPicks, rotate, type SuggestCity } from "./compare-popular-suggest";
import { slugify, countrySlugFromCode } from "@/lib/slug";

// Operator decision 14.09.2026: the comparison page suggests Western Europe, North America,
// Turkey, Japan and Dubai — three to six of them by screen width — instead of a block per continent.
const ALLOWED: Record<string, ReadonlySet<string>> = {
  "west-europe": new Set(["FR", "GB", "IE", "NL", "BE", "LU", "DE", "AT", "CH", "ES", "PT", "IT"]),
  "north-america": new Set(["US", "CA"]),
  turkey: new Set(["TR"]),
  japan: new Set(["JP"]),
  dubai: new Set(["AE"]),
};
const all: SuggestCity[] = POPULAR_REGIONS.flatMap((r) => [...r.cities]);
const tokOf = ([n, c]: SuggestCity) => `${countrySlugFromCode(c)}_${slugify(n)}`;

describe("compare 'top comparisons' suggestions", () => {
  it("covers exactly the five requested regions, each city in its own region's countries", () => {
    expect(POPULAR_REGIONS.map((r) => r.id)).toEqual(Object.keys(ALLOWED));
    const misfiled = POPULAR_REGIONS.flatMap((r) => r.cities.filter(([, cc]) => !ALLOWED[r.id].has(cc)).map(([n, cc]) => `${r.id}: ${n} (${cc})`));
    expect(misfiled).toEqual([]);
    // Dubai is the city, not the UAE: no Abu Dhabi riding along.
    expect(POPULAR_REGIONS.find((r) => r.id === "dubai")!.cities).toEqual([["Dubai", "AE"]]);
  });

  it("gives every city a resolvable country-scoped token, once", () => {
    const broken = all.filter(([n, c]) => !slugify(n) || !countrySlugFromCode(c) || /[^a-z0-9-]/.test(slugify(n)));
    expect(broken).toEqual([]);
    const toks = all.map(tokOf);
    expect(new Set(toks).size).toBe(toks.length);
  });

  it("renders six, and the first five come from five different regions", () => {
    const picks = popularPicks(pairSeed("germany_berlin", "spain_palma"), () => true);
    expect(picks).toHaveLength(POPULAR_COUNT);
    const regionOf = (c: SuggestCity) => POPULAR_REGIONS.find((r) => r.cities.some(([n, cc]) => n === c[0] && cc === c[1]))!.id;
    expect(new Set(picks.slice(0, 5).map(regionOf)).size).toBe(5);
    // So the three a phone shows are three different regions as well.
    expect(new Set(picks.slice(0, 3).map(regionOf)).size).toBe(3);
  });

  it("never offers a rejected city and still fills six from the same regions", () => {
    const banned = new Set(["Paris", "London", "Barcelona", "Rome", "Tokyo", "Dubai", "Istanbul"]);
    const picks = popularPicks(1234, ([n]) => !banned.has(n));
    expect(picks).toHaveLength(POPULAR_COUNT);
    expect(picks.filter(([n]) => banned.has(n))).toEqual([]);
  });

  it("is stable for one pair and rotates across pairs", () => {
    const seed = pairSeed("australia_byron-bay", "australia_gold-coast");
    expect(popularPicks(seed, () => true)).toEqual(popularPicks(seed, () => true));
    const firsts = new Set<string>();
    for (let i = 0; i < 60; i++) firsts.add(popularPicks(pairSeed(`a${i}`, `b${i}`), () => true)[0][0]);
    expect(firsts.size).toBeGreaterThan(4);
  });

  it("rotate keeps every element and handles an empty list", () => {
    expect(rotate([1, 2, 3, 4], 6).sort()).toEqual([1, 2, 3, 4]);
    expect(rotate([1, 2, 3], -1)).toEqual([3, 1, 2]);
    expect(rotate([], 5)).toEqual([]);
  });
});
