import { describe, it, expect, vi } from "vitest";

// Tiny, deterministic stand-ins for the worldwide datasets so the logic is tested
// directly (not against the real multi-MB files). selectCitiesInView reads
// WORLD_PLACES; countryAnchors reads WORLD_CITIES. (Arrays inlined in each factory
// because vi.mock is hoisted above module-level consts.)
vi.mock("@/lib/seo/world-places", () => ({
  WORLD_PLACES: [
    { name: "Big", countryCode: "AA", lat: 10, lon: 10, pop: 5_000_000 },
    { name: "Big", countryCode: "AA", lat: 10, lon: 10, pop: 5_000_000 }, // exact duplicate
    { name: "Mid", countryCode: "AA", lat: 11, lon: 11, pop: 800_000 },
    { name: "Small", countryCode: "AA", lat: 12, lon: 12, pop: 40_000 },
    { name: "Tiny", countryCode: "BB", lat: 13, lon: 20, pop: 5_000 },
    { name: "DatelineW", countryCode: "CC", lat: 0, lon: 179, pop: 2_000_000 },
    { name: "DatelineE", countryCode: "CC", lat: 0, lon: -179, pop: 2_000_000 },
  ],
}));
vi.mock("@/lib/world-cities", () => ({
  WORLD_CITIES: [
    { name: "Big", countryCode: "AA", lat: 10, lon: 10, pop: 5_000_000 },
    { name: "Mid", countryCode: "AA", lat: 11, lon: 11, pop: 800_000 },
    { name: "Small", countryCode: "AA", lat: 12, lon: 12, pop: 40_000 },
    { name: "Tiny", countryCode: "BB", lat: 13, lon: 20, pop: 5_000 },
    { name: "DatelineW", countryCode: "CC", lat: 0, lon: 179, pop: 2_000_000 },
    { name: "DatelineE", countryCode: "CC", lat: 0, lon: -179, pop: 2_000_000 },
  ],
}));

import { popFloor, selectCitiesInView, countryAnchors, type MapBBox } from "./map-cities";

// bbox around the AA cluster (Big/Mid/Small at lon/lat 10–12); Tiny (lon 20) is out.
const AA_BBOX: MapBBox = { w: 9, s: 9, e: 12.5, n: 12.5 };

describe("popFloor", () => {
  it("eases the population floor down as zoom increases", () => {
    expect(popFloor(3)).toBe(3_000_000);
    expect(popFloor(4)).toBe(1_200_000);
    expect(popFloor(5)).toBe(500_000);
    expect(popFloor(6)).toBe(50_000);
    expect(popFloor(7)).toBe(0);
    expect(popFloor(12)).toBe(0);
  });
});

describe("selectCitiesInView", () => {
  it("returns in-bbox cities above the zoom floor, most-populous first", () => {
    const out = selectCitiesInView(AA_BBOX, 8, 50); // floor 0 → all three AA cities
    expect(out.map((c) => c.name)).toEqual(["Big", "Mid", "Small"]);
  });

  it("applies the zoom population floor", () => {
    const out = selectCitiesInView(AA_BBOX, 5, 50); // floor 500k → drops Small (40k)
    expect(out.map((c) => c.name)).toEqual(["Big", "Mid"]);
  });

  it("honours the cap (top-N by population)", () => {
    expect(selectCitiesInView(AA_BBOX, 8, 1).map((c) => c.name)).toEqual(["Big"]);
    expect(selectCitiesInView(AA_BBOX, 8, 0)).toEqual([]);
  });

  it("excludes cities outside the bbox", () => {
    const justBig: MapBBox = { w: 9, s: 9, e: 10.5, n: 10.5 };
    expect(selectCitiesInView(justBig, 8, 50).map((c) => c.name)).toEqual(["Big"]);
  });

  it("de-duplicates an exact repeat of the same place", () => {
    // WORLD_PLACES lists "Big" twice at the same spot — it must appear once.
    expect(selectCitiesInView(AA_BBOX, 8, 50).filter((c) => c.name === "Big")).toHaveLength(1);
  });

  it("handles an antimeridian-straddling bbox (e < w)", () => {
    const straddle: MapBBox = { w: 178, s: -1, e: -178, n: 1 };
    const names = selectCitiesInView(straddle, 8, 50).map((c) => c.name).sort();
    expect(names).toEqual(["DatelineE", "DatelineW"]);
  });
});

describe("countryAnchors", () => {
  it("yields one pop-weighted anchor per country above 400k total, pop-sorted", () => {
    const anchors = countryAnchors();
    const ccs = anchors.map((a) => a.cc);
    expect(ccs).toContain("AA"); // 5.84M total
    expect(ccs).toContain("CC"); // 4M total
    expect(ccs).not.toContain("BB"); // 5k total → below the 400k floor
    // Population-sorted: AA (5.84M) before CC (4M).
    expect(ccs.indexOf("AA")).toBeLessThan(ccs.indexOf("CC"));
  });

  it("places a country's anchor at the population-weighted centroid of its cities", () => {
    const aa = countryAnchors().find((a) => a.cc === "AA")!;
    // Weighted lat = (10·5M + 11·0.8M + 12·0.04M) / 5.84M ≈ 10.151
    expect(aa.lat).toBeCloseTo(10.151, 2);
    expect(aa.pop).toBe(5_840_000);
  });
});
