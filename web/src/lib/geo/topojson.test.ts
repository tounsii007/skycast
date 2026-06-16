import { describe, it, expect, afterEach, vi } from "vitest";
import { resolveCountry } from "@/lib/geo/topojson";

// Minimal dependency-free TopoJSON country extractor. It fetches the world-atlas
// file ONCE from /api/atlas (cached at module scope for the whole process),
// decodes one country's rings via delta-decoded arcs, and frames on the largest
// landmass. The module cache means the FIRST successful fetch in this file wins
// for every later call — the tests are ordered around that single shared load.

const okJson = (obj: unknown) => ({ ok: true, json: async () => obj });

// A hand-built atlas: two countries via the world-atlas numeric ISO ids.
//   id "276" = Germany, id "250" = France (per ISO-3166 numeric).
// Identity transform (scale 1 / translate 0) keeps the delta math readable: each
// arc is a list of [dx, dy] deltas from the running cursor.
const atlas = {
  transform: { scale: [1, 1] as [number, number], translate: [0, 0] as [number, number] },
  // arc 0: a unit square mainland (lon/lat 0..10).
  // arc 1: a small FAR island (lon/lat 50..52) — an overseas-territory stand-in.
  // arc 2: a small NEAR island (lon/lat 12..14) — a coastal-cluster stand-in,
  //        2° east of the mainland's maxLon (well inside the proximity band).
  arcs: [
    [
      [0, 0],
      [10, 0],
      [0, 10],
      [-10, 0],
      [0, -10],
    ],
    [
      [50, 50],
      [2, 0],
      [0, 2],
      [-2, 0],
      [0, -2],
    ],
    [
      [12, 4],
      [2, 0],
      [0, 2],
      [-2, 0],
      [0, -2],
    ],
  ],
  objects: {
    countries: {
      geometries: [
        { type: "Polygon", id: "276", properties: { name: "Germany" }, arcs: [[0]] },
        {
          type: "MultiPolygon",
          id: "250",
          properties: { name: "France" },
          // mainland (arc 0, big bbox) + a FAR island (arc 1, small bbox)
          arcs: [[[0]], [[1]]],
        },
        {
          type: "MultiPolygon",
          id: "300",
          properties: { name: "Greece" },
          // mainland (arc 0) + a NEAR coastal island (arc 2)
          arcs: [[[0]], [[2]]],
        },
        { type: "Polygon", id: "788", properties: { name: "Tunisia" }, arcs: [[0]] },
      ],
    },
  },
};

describe("resolveCountry", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("decodes a Polygon country's ring and frames its bbox", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => okJson(atlas)));
    const shape = await resolveCountry("DE");
    expect(shape).not.toBeNull();
    expect(shape!.name).toBe("Germany");
    expect(shape!.rings).toHaveLength(1);
    // The delta-decoded square spans lon 0..10, lat 0..10.
    expect(shape!.frame).toEqual({ minLon: 0, minLat: 0, maxLon: 10, maxLat: 10 });
    // Ring vertices are absolute lon/lat after delta decoding.
    expect(shape!.rings[0]).toContainEqual([10, 0]);
    expect(shape!.rings[0]).toContainEqual([10, 10]);
  });

  it("keeps the frame on the mainland for a FAR island (overseas territory excluded)", async () => {
    // The atlas is already cached from the first test, so fetch isn't re-hit.
    const shape = await resolveCountry("FR");
    expect(shape).not.toBeNull();
    expect(shape!.rings).toHaveLength(2); // mainland + island both drawn
    // The island at 50..52 is far (40° gap) — frame stays the 0..10 mainland.
    expect(shape!.frame).toEqual({ minLon: 0, minLat: 0, maxLon: 10, maxLat: 10 });
  });

  it("EXPANDS the frame to include a NEAR coastal island (cluster framing)", async () => {
    const shape = await resolveCountry("GR");
    expect(shape).not.toBeNull();
    expect(shape!.rings).toHaveLength(2); // mainland + near island both drawn
    // Near island at lon 12..14 (2° gap) is within the proximity band, so the
    // frame unions it: maxLon grows 10 → 14, lat unchanged (island lat 4..6 ⊂ 0..10).
    expect(shape!.frame).toEqual({ minLon: 0, minLat: 0, maxLon: 14, maxLat: 10 });
  });

  it("appends the curated EXTRA_ISLANDS ring for a country that has one (TN → Djerba)", async () => {
    const shape = await resolveCountry("TN");
    expect(shape).not.toBeNull();
    // The synthetic fixture mainland is the 0..10 square; the curated Djerba ring
    // is appended, so a second ring now exists and is DRAWN. (Real Tunisia's
    // mainland reaches up to Djerba's latitude, so the proximity rule frames it
    // in live — see the /outlook verification; this synthetic 10° mainland is too
    // far south for that, so we assert only that the curated ring is present.)
    expect(shape!.rings).toHaveLength(2);
    const djerba = shape!.rings[1];
    expect(djerba.some(([lon, lat]) => lon > 10.7 && lat > 33.6)).toBe(true);
  });

  it("falls back to a name match when the numeric id is unknown", async () => {
    // "ZZ" has no ISO-numeric mapping → match by countryName against properties.
    const shape = await resolveCountry("ZZ", "Germany");
    expect(shape?.name).toBe("Germany");
  });

  it("returns null for a country absent from the atlas", async () => {
    expect(await resolveCountry("JP")).toBeNull(); // id 392 not in our fixture
  });

  it("returns null when neither id nor name resolves a geometry", async () => {
    expect(await resolveCountry("ZZ", "Atlantis")).toBeNull();
  });
});

describe("resolveCountry — load failure (separate module instance)", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("returns null when /api/atlas is unavailable (fresh, un-cached module)", async () => {
    // Reset modules so this gets its OWN topoCache that has never loaded.
    vi.resetModules();
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, status: 503, json: async () => ({}) })));
    const fresh = await import("@/lib/geo/topojson");
    expect(await fresh.resolveCountry("DE")).toBeNull();
  });

  it("returns null when the atlas fetch rejects", async () => {
    vi.resetModules();
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new Error("network"))));
    const fresh = await import("@/lib/geo/topojson");
    expect(await fresh.resolveCountry("DE")).toBeNull();
  });
});
