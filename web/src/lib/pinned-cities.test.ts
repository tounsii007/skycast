import { describe, it, expect } from "vitest";
import { pinnedCitiesOf, mergePinned } from "./pinned-cities";
import type { City } from "./world-cities";

describe("pinned-cities", () => {
  it("pins Djerba, Tataouine and Douz for Tunisia", () => {
    const names = pinnedCitiesOf("TN").map((c) => c.name);
    expect(names).toEqual(expect.arrayContaining(["Djerba", "Tataouine", "Douz"]));
  });

  it("is case-insensitive and empty for countries with no pins", () => {
    expect(pinnedCitiesOf("tn").length).toBe(3);
    expect(pinnedCitiesOf("XX")).toEqual([]);
  });

  it("pins Saharan Algeria and spread-out Canada (incl. the north)", () => {
    const dz = pinnedCitiesOf("DZ").map((c) => c.name);
    expect(dz).toEqual(expect.arrayContaining(["Tamanrasset", "Adrar", "Ouargla", "Ghardaïa"]));
    const ca = pinnedCitiesOf("CA").map((c) => c.name);
    expect(ca).toEqual(expect.arrayContaining(["Vancouver", "Halifax", "Yellowknife", "Iqaluit"]));
  });

  it("fills the empty southern tail of Morocco", () => {
    const ma = pinnedCitiesOf("MA").map((c) => c.name);
    expect(ma).toEqual(
      expect.arrayContaining([
        "Guelmim",
        "Tan-Tan",
        "Laâyoune",
        "Dakhla",
        "Smara",
        "Tarfaya",
        "Ouarzazate",
        "Zagora",
        "Errachidia",
      ]),
    );
  });

  it("keeps every pinned city's coordinates inside its country's rough bounds", () => {
    // Guards against a transposed lat/lon typo placing a pill in the ocean.
    // [country, minLat, maxLat, minLon, maxLon] — generous boxes around each.
    const boxes: Array<[string, number, number, number, number]> = [
      ["DZ", 18, 38, -9, 12],
      ["CA", 41, 70, -141, -52],
      // Morocco incl. the Saharan provinces — extends to ~21°N and lon ~-17.
      ["MA", 21, 36, -17, -1],
      ["EG", 21, 32, 24, 37],
      ["AU", -55, -10, 112, 154], // southern hemisphere
      ["BR", -34, 6, -74, -34],
      ["AR", -56, -21, -74, -53], // far south + west
      ["CL", -56, -17, -76, -66], // long thin ribbon
      ["KZ", 40, 56, 46, 88],
    ];
    for (const [cc, minLat, maxLat, minLon, maxLon] of boxes) {
      const pins = pinnedCitiesOf(cc);
      expect(pins.length).toBeGreaterThan(0);
      for (const c of pins) {
        expect(c.lat, `${cc} ${c.name} lat`).toBeGreaterThanOrEqual(minLat);
        expect(c.lat, `${cc} ${c.name} lat`).toBeLessThanOrEqual(maxLat);
        expect(c.lon, `${cc} ${c.name} lon`).toBeGreaterThanOrEqual(minLon);
        expect(c.lon, `${cc} ${c.name} lon`).toBeLessThanOrEqual(maxLon);
      }
    }
  });

  it("places pinned cities first and drops duplicate/colocated fill", () => {
    const pinned = pinnedCitiesOf("TN");
    const fill: City[] = [
      { name: "Tunis", countryCode: "TN", lat: 36.8, lon: 10.18, pop: 700000 }, // far → kept
      { name: "Tataouine", countryCode: "TN", lat: 32.93, lon: 10.45, pop: 62000 }, // same name → dropped
      { name: "Houmt Souk", countryCode: "TN", lat: 33.875, lon: 10.857, pop: 75000 }, // on top of Djerba → dropped
    ];
    const merged = mergePinned(pinned, fill, 0.5);

    expect(merged.slice(0, pinned.length)).toEqual(pinned); // pinned come first
    const names = merged.map((c) => c.name);
    expect(names).toContain("Tunis");
    expect(names.filter((n) => n === "Tataouine")).toHaveLength(1); // no duplicate
    expect(names).not.toContain("Houmt Souk"); // colocated fill dropped
  });

  it("returns only the pinned cities when there is no fill", () => {
    const pinned = pinnedCitiesOf("TN");
    expect(mergePinned(pinned, [], 0.5)).toEqual(pinned);
  });
});
