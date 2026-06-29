import { describe, expect, it } from "vitest";
import { hasGeometry, parseCircle, parsePolygon, pointInArea, pointInRing } from "./match";

// CAP geometry matching — point-in-polygon / point-in-circle for OFFICIAL warnings
// that carry real <polygon>/<circle> geometry, so a user's lat/lon is tested against
// the warned area directly (no name-string matching).

describe("parsePolygon", () => {
  it("parses a closed CAP ring of lat,lon vertices", () => {
    const ring = parsePolygon("47.0,11.0 47.0,12.0 48.0,12.0 48.0,11.0 47.0,11.0");
    expect(ring).toHaveLength(5);
    expect(ring[0]).toEqual([47, 11]);
    expect(ring[2]).toEqual([48, 12]);
  });

  it("tolerates extra whitespace and drops malformed vertices", () => {
    const ring = parsePolygon("  47.0,11.0   bad  48.0,12.0\n48.0,11.0  ");
    expect(ring).toEqual([
      [47, 11],
      [48, 12],
      [48, 11],
    ]);
  });
});

describe("parseCircle", () => {
  it("parses 'lat,lon radiusKm'", () => {
    expect(parseCircle("48.2,16.4 25")).toEqual({ lat: 48.2, lon: 16.4, radiusKm: 25 });
  });
  it("returns null on malformed input", () => {
    expect(parseCircle("not a circle")).toBeNull();
    expect(parseCircle("48.2,16.4")).toBeNull();
  });
});

describe("pointInRing", () => {
  // A unit square from (47,11) to (48,12) in (lat,lon).
  const square: Array<[number, number]> = [
    [47, 11],
    [47, 12],
    [48, 12],
    [48, 11],
    [47, 11],
  ];

  it("returns true for an interior point", () => {
    expect(pointInRing(47.5, 11.5, square)).toBe(true);
  });
  it("returns false for an exterior point", () => {
    expect(pointInRing(46.5, 11.5, square)).toBe(false);
    expect(pointInRing(47.5, 13, square)).toBe(false);
  });
  it("returns false for a degenerate ring (<3 vertices)", () => {
    expect(pointInRing(47.5, 11.5, [[47, 11]])).toBe(false);
  });
});

describe("pointInArea", () => {
  const square: Array<[number, number]> = [
    [47, 11],
    [47, 12],
    [48, 12],
    [48, 11],
    [47, 11],
  ];

  it("matches a point inside a polygon", () => {
    expect(pointInArea(47.5, 11.5, { polygons: [square], circles: [] })).toBe(true);
  });

  it("matches a point inside a circle (≤ radius)", () => {
    // Vienna centre, 25 km circle; a point ~10 km away is inside.
    expect(pointInArea(48.3, 16.4, { polygons: [], circles: [{ lat: 48.2, lon: 16.4, radiusKm: 25 }] })).toBe(true);
  });

  it("rejects a point outside both polygon and circle", () => {
    expect(
      pointInArea(40, 0, { polygons: [square], circles: [{ lat: 48.2, lon: 16.4, radiusKm: 25 }] }),
    ).toBe(false);
  });

  it("rejects non-finite coordinates and empty geometry", () => {
    expect(pointInArea(Number.NaN, 11.5, { polygons: [square], circles: [] })).toBe(false);
    expect(pointInArea(47.5, 11.5, { polygons: [], circles: [] })).toBe(false);
  });
});

describe("hasGeometry", () => {
  it("is true when any polygon or circle is present, false otherwise", () => {
    expect(hasGeometry({ polygons: [[[0, 0]]], circles: [] })).toBe(true);
    expect(hasGeometry({ polygons: [], circles: [{ lat: 0, lon: 0, radiusKm: 1 }] })).toBe(true);
    expect(hasGeometry({ polygons: [], circles: [] })).toBe(false);
  });
});
