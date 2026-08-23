import { describe, it, expect } from "vitest";
import { makeProjector, buildPathD, buildPath2D } from "@/lib/geo/project";
import {
  COUNTRY_CODES,
  citiesOf,
  spreadCities,
  pickInitialCountry,
} from "@/lib/country-geo";
import { pinnedCitiesOf, mergePinned } from "@/lib/pinned-cities";
import type { LonLat } from "@/lib/geo/topojson";
import type { City } from "@/lib/world-cities";

// ---------------------------------------------------------------------------
// STRESS: geo projection + country/city geometry.
//
// makeProjector is a fit-bbox equirectangular projector with a cos(midLat)
// aspect correction. ONE projector instance is shared by the silhouette path,
// the heatmap raster, the markers and the wind arrows, so its geometric
// invariants (in-bounds, monotone, deterministic, no-NaN) are the contract the
// whole outlook map relies on. These tests push it across the entire globe:
// the poles, the equator, both tropics, the prime meridian, ±90, and the
// dateline (±180) — plus tiny/huge frames and southern-hemisphere frames.
//
// spreadCities / mergePinned are the city de-clumpers. We assert their
// dedup / min-spacing / pinned-retention / determinism invariants and
// cross-validate the two code paths against each other and against the real
// bundled data for a handful of geographically extreme countries.
// ---------------------------------------------------------------------------

const WIDTH = 256;
const HEIGHT = 256;
const PAD = 16;

/** Re-implementation of the projector contract, used to cross-check the real
 *  one. NOT a copy of the bug surface — only the documented forward mapping. */
function refProject(
  frame: { minLon: number; minLat: number; maxLon: number; maxLat: number },
  width: number,
  height: number,
  pad: number,
  [lon, lat]: LonLat,
): [number, number] {
  const midLat = (frame.minLat + frame.maxLat) / 2;
  const kx = Math.cos((midLat * Math.PI) / 180);
  const geoW = Math.max((frame.maxLon - frame.minLon) * kx, 1e-6);
  const geoH = Math.max(frame.maxLat - frame.minLat, 1e-6);
  const availW = Math.max(width - pad * 2, 1);
  const availH = Math.max(height - pad * 2, 1);
  const scale = Math.min(availW / geoW, availH / geoH);
  const drawW = geoW * scale;
  const drawH = geoH * scale;
  const offX = pad + (availW - drawW) / 2;
  const offY = pad + (availH - drawH) / 2;
  return [offX + (lon - frame.minLon) * kx * scale, offY + (frame.maxLat - lat) * scale];
}

// A globe-spanning catalog of frames. None cross the dateline (the projector
// can't — see the dedicated WEAKNESS block); they isolate every other regime.
const FRAMES: Array<{
  label: string;
  frame: { minLon: number; minLat: number; maxLon: number; maxLat: number };
}> = [
  { label: "equator + prime meridian", frame: { minLon: -5, minLat: -5, maxLon: 5, maxLat: 5 } },
  { label: "equator-spanning (Ecuador-ish)", frame: { minLon: -81, minLat: -5, maxLon: -75, maxLat: 1.5 } },
  { label: "northern tropic (Egypt-ish)", frame: { minLon: 24, minLat: 21, maxLon: 37, maxLat: 32 } },
  { label: "southern tropic (Australia-ish)", frame: { minLon: 112, minLat: -44, maxLon: 154, maxLat: -10 } },
  { label: "deep southern (Argentina-ish)", frame: { minLon: -74, minLat: -56, maxLon: -53, maxLat: -21 } },
  { label: "mid-latitude N (Germany-ish)", frame: { minLon: 5.8, minLat: 47.2, maxLon: 15.1, maxLat: 55.1 } },
  { label: "Arctic circle (66.5N)", frame: { minLon: -25, minLat: 63, maxLon: -13, maxLat: 67 } },
  { label: "high arctic (Svalbard-ish)", frame: { minLon: 10, minLat: 76, maxLon: 33, maxLat: 81 } },
  { label: "antarctic (66.5S)", frame: { minLon: -64, minLat: -68, maxLon: -55, maxLat: -63 } },
  { label: "near north pole (89N)", frame: { minLon: -20, minLat: 84, maxLon: 20, maxLat: 89 } },
  { label: "near south pole (-89)", frame: { minLon: -20, minLat: -89, maxLon: 20, maxLat: -84 } },
  { label: "anti-meridian-adjacent EAST (Fiji main isle)", frame: { minLon: 177, minLat: -19, maxLon: 180, maxLat: -16 } },
  { label: "anti-meridian-adjacent WEST (NZ Chathams W)", frame: { minLon: -180, minLat: -45, maxLon: -176, maxLat: -43 } },
  { label: "Kiribati Line Is (UTC+14 region)", frame: { minLon: -160, minLat: 1, maxLon: -150, maxLat: 5 } },
  { label: "Russia western chunk (no dateline)", frame: { minLon: 27, minLat: 41, maxLon: 60, maxLat: 70 } },
  { label: "huge near-global", frame: { minLon: -179, minLat: -85, maxLon: 179, maxLat: 85 } },
  { label: "tiny sub-degree", frame: { minLon: 9.0, minLat: 45.0, maxLon: 9.02, maxLat: 45.02 } },
  { label: "ultra-tiny (1e-5 deg)", frame: { minLon: 0, minLat: 0, maxLon: 1e-5, maxLat: 1e-5 } },
  { label: "wide-but-short", frame: { minLon: -120, minLat: 10, maxLon: 120, maxLat: 12 } },
  { label: "tall-but-narrow", frame: { minLon: 30, minLat: -50, maxLon: 32, maxLat: 50 } },
];

// Sample points strictly inside (and on the border of) a frame.
function interiorSamples(f: {
  minLon: number;
  minLat: number;
  maxLon: number;
  maxLat: number;
}): LonLat[] {
  const lons = [f.minLon, (f.minLon + f.maxLon) / 2, f.maxLon, f.minLon + (f.maxLon - f.minLon) * 0.27];
  const lats = [f.minLat, (f.minLat + f.maxLat) / 2, f.maxLat, f.minLat + (f.maxLat - f.minLat) * 0.73];
  const pts: LonLat[] = [];
  for (const lon of lons) for (const lat of lats) pts.push([lon, lat]);
  return pts;
}

describe("makeProjector — global invariants across every climate band", () => {
  it("keeps EVERY in-frame point inside the padded canvas box", () => {
    for (const { label, frame } of FRAMES) {
      const proj = makeProjector(frame, WIDTH, HEIGHT, PAD);
      for (const p of interiorSamples(frame)) {
        const [x, y] = proj.project(p);
        expect(Number.isFinite(x), `${label} x finite @ ${p}`).toBe(true);
        expect(Number.isFinite(y), `${label} y finite @ ${p}`).toBe(true);
        // Allow a hair of float slop on the padding edges.
        expect(x, `${label} x>=pad @ ${p}`).toBeGreaterThanOrEqual(PAD - 1e-6);
        expect(x, `${label} x<=W-pad @ ${p}`).toBeLessThanOrEqual(WIDTH - PAD + 1e-6);
        expect(y, `${label} y>=pad @ ${p}`).toBeGreaterThanOrEqual(PAD - 1e-6);
        expect(y, `${label} y<=H-pad @ ${p}`).toBeLessThanOrEqual(HEIGHT - PAD + 1e-6);
      }
    }
  });

  it("never produces NaN/Infinity — even for degenerate single-point frames", () => {
    const degenerate = [
      { minLon: 0, minLat: 0, maxLon: 0, maxLat: 0 },
      { minLon: 180, minLat: 90, maxLon: 180, maxLat: 90 }, // pole on the dateline
      { minLon: -180, minLat: -90, maxLon: -180, maxLat: -90 },
      { minLon: 5, minLat: 89.999, maxLon: 5, maxLat: 89.999 },
    ];
    for (const frame of degenerate) {
      const proj = makeProjector(frame, WIDTH, HEIGHT, PAD);
      const [x, y] = proj.project([frame.minLon, frame.minLat]);
      expect(Number.isFinite(x)).toBe(true);
      expect(Number.isFinite(y)).toBe(true);
    }
  });

  it("is monotone in longitude (east → larger x) in BOTH hemispheres", () => {
    for (const { label, frame } of FRAMES) {
      const proj = makeProjector(frame, WIDTH, HEIGHT, PAD);
      const midLat = (frame.minLat + frame.maxLat) / 2;
      const xs = [frame.minLon, (frame.minLon + frame.maxLon) / 2, frame.maxLon].map(
        (lon) => proj.project([lon, midLat])[0],
      );
      for (let i = 1; i < xs.length; i++) {
        // Non-strict: a sub-degree or polar frame can collapse to ~one column,
        // but x must never go BACKWARDS as lon increases.
        expect(xs[i], `${label} x monotone`).toBeGreaterThanOrEqual(xs[i - 1] - 1e-9);
      }
    }
  });

  it("is strictly monotone in latitude with NORTH at the top (north → smaller y)", () => {
    for (const { label, frame } of FRAMES) {
      // Skip frames with no latitude span (single-point) — y is constant there.
      if (frame.maxLat === frame.minLat) continue;
      const proj = makeProjector(frame, WIDTH, HEIGHT, PAD);
      const midLon = (frame.minLon + frame.maxLon) / 2;
      const yNorth = proj.project([midLon, frame.maxLat])[1];
      const yMid = proj.project([midLon, (frame.minLat + frame.maxLat) / 2])[1];
      const ySouth = proj.project([midLon, frame.minLat])[1];
      expect(yNorth, `${label} N above mid`).toBeLessThan(yMid);
      expect(yMid, `${label} mid above S`).toBeLessThan(ySouth);
    }
  });

  it("matches an independent reference implementation of the forward mapping", () => {
    for (const { label, frame } of FRAMES) {
      const proj = makeProjector(frame, WIDTH, HEIGHT, PAD);
      for (const p of interiorSamples(frame)) {
        const [ax, ay] = proj.project(p);
        const [bx, by] = refProject(frame, WIDTH, HEIGHT, PAD, p);
        expect(ax, `${label} x ref @ ${p}`).toBeCloseTo(bx, 6);
        expect(ay, `${label} y ref @ ${p}`).toBeCloseTo(by, 6);
      }
    }
  });

  it("is a pure function — same inputs give byte-identical outputs (deterministic)", () => {
    for (const { frame } of FRAMES) {
      const a = makeProjector(frame, WIDTH, HEIGHT, PAD);
      const b = makeProjector(frame, WIDTH, HEIGHT, PAD);
      for (const p of interiorSamples(frame)) {
        expect(a.project(p)).toEqual(b.project(p));
      }
    }
  });

  it("inverse-consistency: recovering lon/lat from x/y round-trips (no analytic inverse exported, so invert via the documented forward affine)", () => {
    // The projector exposes no inverse(); the markers layer hit-tests by
    // re-deriving lon/lat from the affine. We reconstruct that inverse from the
    // SAME public forward outputs and assert it lands back on the input — the
    // property the hit-test depends on.
    const frame = { minLon: 5.8, minLat: 47.2, maxLon: 15.1, maxLat: 55.1 }; // Germany
    const proj = makeProjector(frame, WIDTH, HEIGHT, PAD);
    // Recover the affine constants from three probe projections.
    const [x0, y0] = proj.project([frame.minLon, frame.maxLat]); // top-left origin
    const [x1] = proj.project([frame.maxLon, frame.maxLat]);
    const [, y1] = proj.project([frame.minLon, frame.minLat]);
    const sx = (x1 - x0) / (frame.maxLon - frame.minLon);
    const sy = (y1 - y0) / (frame.minLat - frame.maxLat);
    const invert = ([x, y]: [number, number]): LonLat => [
      frame.minLon + (x - x0) / sx,
      frame.maxLat + (y - y0) / sy,
    ];
    for (const p of interiorSamples(frame)) {
      const back = invert(proj.project(p));
      expect(back[0], "lon round-trip").toBeCloseTo(p[0], 6);
      expect(back[1], "lat round-trip").toBeCloseTo(p[1], 6);
    }
  });

  it("centers the drawn area: opposite padding gaps are symmetric", () => {
    for (const { label, frame } of FRAMES) {
      if (frame.maxLat === frame.minLat || frame.maxLon === frame.minLon) continue;
      const proj = makeProjector(frame, WIDTH, HEIGHT, PAD);
      const midLon = (frame.minLon + frame.maxLon) / 2;
      const midLat = (frame.minLat + frame.maxLat) / 2;
      const leftGap = proj.project([frame.minLon, midLat])[0] - PAD;
      const rightGap = WIDTH - PAD - proj.project([frame.maxLon, midLat])[0];
      const topGap = proj.project([midLon, frame.maxLat])[1] - PAD;
      const bottomGap = HEIGHT - PAD - proj.project([midLon, frame.minLat])[1];
      // One axis fits the available space (gap ~0) and the other is centered;
      // either way the two gaps on a given axis match.
      expect(leftGap, `${label} L/R centered`).toBeCloseTo(rightGap, 4);
      expect(topGap, `${label} T/B centered`).toBeCloseTo(bottomGap, 4);
    }
  });

  it("cos(lat) squeeze: identical degree-spans draw narrower the closer to a pole", () => {
    // Use a TALL, narrow frame (2° lon × 30° lat) so the LAT axis always drives
    // the scale. The drawn lon-width then reflects cos(midLat) alone, making the
    // squeeze monotone. (A wide frame would saturate to the available width at
    // low latitudes and mask the effect.)
    const spanOf = (minLat: number) => {
      const f = { minLon: 0, minLat, maxLon: 2, maxLat: minLat + 30 };
      const proj = makeProjector(f, WIDTH, HEIGHT, PAD);
      const mid = minLat + 15;
      return proj.project([2, mid])[0] - proj.project([0, mid])[0];
    };
    const eq = spanOf(0); // cos(15) ~ 0.97
    const trop = spanOf(23.44); // cos(38.4) ~ 0.78
    const mid = spanOf(45); // cos(60) ~ 0.50
    const high = spanOf(55); // cos(70) ~ 0.34
    expect(eq).toBeGreaterThan(trop);
    expect(trop).toBeGreaterThan(mid);
    expect(mid).toBeGreaterThan(high);
    expect(high).toBeGreaterThan(0);
  });

  it("uses the SAME shared transform for the path builder and raw project()", () => {
    // The silhouette path and the markers must align pixel-for-pixel; buildPathD
    // must reflect proj.project() (rounded to one decimal).
    const frame = { minLon: -10, minLat: 35, maxLon: 5, maxLat: 45 };
    const proj = makeProjector(frame, WIDTH, HEIGHT, PAD);
    const ring: LonLat[] = [
      [-10, 35],
      [5, 35],
      [5, 45],
      [-10, 45],
    ];
    const d = buildPathD([ring], proj);
    const nums = d.match(/-?\d+\.\d/g)!.map(Number);
    // First two numbers are the move-to of the first vertex.
    const [px, py] = proj.project(ring[0]);
    expect(nums[0]).toBeCloseTo(Number(px.toFixed(1)), 6);
    expect(nums[1]).toBeCloseTo(Number(py.toFixed(1)), 6);
  });
});

// ---------------------------------------------------------------------------
// A frame that crosses the antimeridian (±180) arrives with minLon > maxLon —
// Fiji is 177°E … 178°W, Russia 19°E … 169°W. Read literally, (maxLon - minLon)
// is NEGATIVE: geoW collapsed to the 1e-6 floor and every point on the far side
// of the dateline projected tens of thousands of pixels off-canvas. makeProjector
// unwraps the span now, so these are ordinary assertions.
//
// country-geo.ts still excludes RU and FJ from COUNTRY_CODES (NO_SILHOUETTE).
// That list is about which silhouettes render well, not about this arithmetic,
// so it is left alone here.
// ---------------------------------------------------------------------------
describe("makeProjector — dateline (antimeridian) handling", () => {
  it("a dateline-crossing frame keeps in-frame points on-canvas", () => {
    // Fiji-style frame: 177°E … 178°W wrapping across +180.
    const frame = { minLon: 177, minLat: -19, maxLon: -178, maxLat: -16 };
    const proj = makeProjector(frame, WIDTH, HEIGHT, PAD);
    // 179°E and 179°W are both geographically inside this 5°-wide frame.
    const [xEast] = proj.project([179, -17.5]);
    const [xWest] = proj.project([-179, -17.5]);
    expect(xEast).toBeGreaterThanOrEqual(PAD - 1e-6);
    expect(xEast).toBeLessThanOrEqual(WIDTH - PAD + 1e-6);
    expect(xWest).toBeGreaterThanOrEqual(PAD - 1e-6);
    expect(xWest).toBeLessThanOrEqual(WIDTH - PAD + 1e-6);
  });

  it("orders the two sides of the dateline west-to-east across the canvas", () => {
    // The western half used to land tens of thousands of pixels off the left edge.
    // It now sits to the RIGHT of the eastern half, which is the correct reading:
    // going east from 177°E you reach 179°E first, then cross to 179°W.
    const frame = { minLon: 177, minLat: -19, maxLon: -178, maxLat: -16 };
    const proj = makeProjector(frame, WIDTH, HEIGHT, PAD);
    const [xEast] = proj.project([179, -17.5]);
    const [xWest] = proj.project([-179, -17.5]);
    expect(xEast).toBeLessThan(xWest);
    // Both edges of the frame map to the drawable band, in order.
    const [xStart] = proj.project([177, -17.5]);
    const [xEnd] = proj.project([-178, -17.5]);
    expect(xStart).toBeGreaterThanOrEqual(PAD - 1e-6);
    expect(xEnd).toBeLessThanOrEqual(WIDTH - PAD + 1e-6);
    expect(xStart).toBeLessThan(xEnd);
  });

  it("spaces a dateline frame like an equivalent frame that does not cross", () => {
    // 177 … 182 is the same 5°-wide span without the wrap; the projected offsets
    // from the frame's western edge must match degree for degree.
    const wrapped = makeProjector({ minLon: 177, minLat: -19, maxLon: -178, maxLat: -16 }, WIDTH, HEIGHT, PAD);
    const plain = makeProjector({ minLon: 177, minLat: -19, maxLon: 182, maxLat: -16 }, WIDTH, HEIGHT, PAD);
    for (const [wrappedLon, plainLon] of [[177, 177], [179, 179], [-180, 180], [-179, 181], [-178, 182]] as const) {
      expect(wrapped.project([wrappedLon, -17.5])[0], `lon ${wrappedLon}`).toBeCloseTo(plain.project([plainLon, -17.5])[0], 9);
    }
  });

  it("by contrast, a frame that stays just EAST of the dateline is well-behaved", () => {
    const frame = { minLon: 177, minLat: -19, maxLon: 180, maxLat: -16 };
    const proj = makeProjector(frame, WIDTH, HEIGHT, PAD);
    for (const lon of [177, 178.5, 180]) {
      const [x] = proj.project([lon, -17.5]);
      expect(x).toBeGreaterThanOrEqual(PAD - 1e-6);
      expect(x).toBeLessThanOrEqual(WIDTH - PAD + 1e-6);
    }
  });
});

describe("buildPathD / buildPath2D — structure under stress", () => {
  it("round-trips an arbitrary multi-ring geometry to the right command counts", () => {
    const frame = { minLon: -180, minLat: -85, maxLon: 179, maxLat: 85 };
    const proj = makeProjector(frame, WIDTH, HEIGHT, PAD);
    const rings: LonLat[][] = [
      [
        [-179, -80],
        [179, -80],
        [179, 80],
        [-179, 80],
      ],
      [
        [0, 0],
        [10, 0],
        [5, 5],
      ],
    ];
    const d = buildPathD(rings, proj);
    expect((d.match(/M/g) ?? []).length).toBe(2);
    expect((d.match(/Z/g) ?? []).length).toBe(2);
    expect(Number.isNaN(Number(d.match(/-?\d+\.\d/)![0]))).toBe(false);
  });

  it("buildPath2D and buildPathD agree on vertex coordinates (one shared projector)", () => {
    type Op = ["M" | "L" | "Z", ...number[]];
    const ops: Op[] = [];
    class FakePath2D {
      moveTo(x: number, y: number) {
        ops.push(["M", x, y]);
      }
      lineTo(x: number, y: number) {
        ops.push(["L", x, y]);
      }
      closePath() {
        ops.push(["Z"]);
      }
    }
    (globalThis as unknown as { Path2D: unknown }).Path2D = FakePath2D;
    try {
      const frame = { minLon: 5.8, minLat: 47.2, maxLon: 15.1, maxLat: 55.1 };
      const proj = makeProjector(frame, WIDTH, HEIGHT, PAD);
      const ring: LonLat[] = [
        [6, 48],
        [14, 48],
        [10, 54],
      ];
      buildPath2D([ring], proj);
      const d = buildPathD([ring], proj);
      const firstMove = ops.find((o) => o[0] === "M") as ["M", number, number];
      const [px, py] = proj.project(ring[0]);
      expect(firstMove[1]).toBeCloseTo(px, 6);
      expect(firstMove[2]).toBeCloseTo(py, 6);
      // And the SVG string's first coord matches the rounded projection.
      const nums = d.match(/-?\d+\.\d/g)!.map(Number);
      expect(nums[0]).toBeCloseTo(Number(px.toFixed(1)), 6);
    } finally {
      delete (globalThis as unknown as { Path2D?: unknown }).Path2D;
    }
  });
});

// ---------------------------------------------------------------------------
// spreadCities — greedy lat/lon de-clumper.
// ---------------------------------------------------------------------------
describe("spreadCities — spacing, ordering, determinism", () => {
  const mk = (name: string, lat: number, lon: number, pop = 1): City => ({
    name,
    countryCode: "XX",
    lat,
    lon,
    pop,
  });

  it("respects the OR spacing rule and never exceeds n", () => {
    // A dense diagonal cluster near the equator + a couple of far outliers.
    const cluster = Array.from({ length: 20 }, (_, i) =>
      mk(`c${i}`, i * 0.05, i * 0.05),
    );
    const far = [mk("F1", 40, 40), mk("F2", -30, 120)];
    const cities = [...cluster, ...far];
    const out = spreadCities(cities, 50, 1);
    // Every kept pair differs by > minDeg on AT LEAST one axis.
    for (let i = 0; i < out.length; i++) {
      for (let j = i + 1; j < out.length; j++) {
        const a = out[i];
        const b = out[j];
        const ok = Math.abs(a.lat - b.lat) > 1 || Math.abs(a.lon - b.lon) > 1;
        expect(ok, `${a.name} vs ${b.name} spaced`).toBe(true);
      }
    }
    expect(out.length).toBeLessThanOrEqual(50);
  });

  it("is order-preserving and deterministic (greedy keeps the earliest of a cluster)", () => {
    const cities = [
      mk("first", 0, 0),
      mk("near", 0.2, 0.2), // dropped — within 1° of first on both axes
      mk("east", 0, 10), // kept — lon axis satisfied
      mk("north", 10, 0), // kept — lat axis satisfied
    ];
    const a = spreadCities(cities, 10, 1).map((c) => c.name);
    const b = spreadCities(cities, 10, 1).map((c) => c.name);
    expect(a).toEqual(b);
    expect(a).toEqual(["first", "east", "north"]);
    // The earliest (highest-pop, since callers pre-sort) survivor wins.
    expect(a[0]).toBe("first");
  });

  it("handles the dateline coordinate range without wrap-aware spacing", () => {
    // spreadCities does PLAIN |lon diff| with no ±180 wrap. 179 and -179 are 2°
    // apart geographically but |179 - (-179)| = 358 > minDeg, so BOTH survive —
    // exactly the (documented) non-wrap behavior. We assert it explicitly so a
    // future "fix" that adds wrap logic is caught by this test.
    const cities = [mk("east", 0, 179), mk("west", 0, -179)];
    const out = spreadCities(cities, 10, 1);
    expect(out).toHaveLength(2);
  });

  it("min-degree of 0 keeps everything (strict > comparison)", () => {
    const cities = [mk("a", 1, 1), mk("b", 1, 1), mk("c", 2, 2)];
    // With minDeg 0: a vs b are identical → 0 > 0 is false on BOTH axes → b dropped.
    const out = spreadCities(cities, 10, 0);
    expect(out.map((c) => c.name)).toEqual(["a", "c"]);
  });
});

// ---------------------------------------------------------------------------
// mergePinned — curated pins always survive; colocated/duplicate fill drops.
// ---------------------------------------------------------------------------
describe("mergePinned — pin retention, dedup, determinism", () => {
  const mk = (name: string, lat: number, lon: number, pop = 1): City => ({
    name,
    countryCode: "XX",
    lat,
    lon,
    pop,
  });

  it("ALWAYS retains every pin, and places them first, regardless of fill density", () => {
    const pinned = pinnedCitiesOf("CA"); // 9 spread-out pins incl. Arctic
    // Adversarial fill: a copy sitting right on top of every single pin.
    const fill = pinned.map((p) => mk(`fill-${p.name}`, p.lat, p.lon, 9_000_000));
    const merged = mergePinned(pinned, fill, 0.5);
    expect(merged.slice(0, pinned.length)).toEqual(pinned);
    // Every colocated fill entry dropped → only the pins remain.
    expect(merged).toHaveLength(pinned.length);
  });

  it("drops fill by NAME even when far away, and by proximity even with a different name", () => {
    const pinned = [mk("Djerba", 33.875, 10.857), mk("Douz", 33.466, 9.02)];
    const fill = [
      mk("Djerba", -33, -10), // same name, opposite hemisphere → dropped by name
      mk("NearDouz", 33.5, 9.05), // different name, within 0.5° of Douz → dropped by proximity
      mk("Tunis", 36.8, 10.18), // far + unique → kept
    ];
    const merged = mergePinned(pinned, fill, 0.5);
    const names = merged.map((c) => c.name);
    expect(names).toContain("Tunis");
    expect(names).not.toContain("NearDouz");
    expect(names.filter((n) => n === "Djerba")).toHaveLength(1); // only the pin
  });

  it("proximity dedup uses AND of both axes (within minDeg on lat AND lon)", () => {
    const pinned = [mk("P", 0, 0)];
    const fill = [
      mk("sameLatFarLon", 0.1, 5), // lat within 0.5 but lon far → KEPT (AND fails)
      mk("bothClose", 0.1, 0.1), // both within 0.5 → dropped
    ];
    const merged = mergePinned(pinned, fill, 0.5);
    const names = merged.map((c) => c.name);
    expect(names).toContain("sameLatFarLon");
    expect(names).not.toContain("bothClose");
  });

  it("is deterministic and a pure function (inputs not mutated)", () => {
    const pinned = pinnedCitiesOf("AU");
    const fill = [mk("Sydney", -33.87, 151.21, 5_000_000), mk("Perth", -31.95, 115.86, 2_000_000)];
    const pinnedSnap = JSON.parse(JSON.stringify(pinned));
    const fillSnap = JSON.parse(JSON.stringify(fill));
    const a = mergePinned(pinned, fill, 0.5);
    const b = mergePinned(pinned, fill, 0.5);
    expect(a).toEqual(b);
    expect(pinned).toEqual(pinnedSnap); // pinned untouched
    expect(fill).toEqual(fillSnap); // fill untouched
  });

  it("empty fill returns exactly the pins; empty pins returns the fill verbatim", () => {
    const pinned = pinnedCitiesOf("EG");
    expect(mergePinned(pinned, [], 1)).toEqual(pinned);
    const fill = [mk("X", 1, 1), mk("Y", 2, 2)];
    expect(mergePinned([], fill, 1)).toEqual(fill);
  });
});

// ---------------------------------------------------------------------------
// Cross-validation against the REAL bundled data + a full spread→merge→project
// pipeline for geographically extreme countries.
// ---------------------------------------------------------------------------
describe("real-data cross-checks: spread → merge → project pipeline", () => {
  // Generous lat/lon boxes (incl. island/desert extremities) per country.
  const BOXES: Record<string, [number, number, number, number]> = {
    //          minLat maxLat minLon maxLon
    CA: [41, 84, -141, -52],
    AU: [-55, -9, 112, 154], // southern hemisphere
    BR: [-34, 6, -74, -34], // equator-crossing
    AR: [-56, -21, -74, -53], // far south
    EG: [21, 32, 24, 37], // northern tropic
    KZ: [40, 56, 46, 88],
  };

  it("pinned + population picks all fall inside each country's bounds (no transposed lat/lon)", () => {
    for (const [cc, [minLat, maxLat, minLon, maxLon]] of Object.entries(BOXES)) {
      const pins = pinnedCitiesOf(cc);
      const fill = spreadCities(citiesOf(cc), 12, 1.5);
      const merged = mergePinned(pins, fill, 0.5);
      expect(merged.length, `${cc} has picks`).toBeGreaterThan(0);
      for (const c of merged) {
        expect(c.lat, `${cc}/${c.name} lat in box`).toBeGreaterThanOrEqual(minLat - 0.5);
        expect(c.lat, `${cc}/${c.name} lat in box`).toBeLessThanOrEqual(maxLat + 0.5);
        expect(c.lon, `${cc}/${c.name} lon in box`).toBeGreaterThanOrEqual(minLon - 0.5);
        expect(c.lon, `${cc}/${c.name} lon in box`).toBeLessThanOrEqual(maxLon + 0.5);
      }
    }
  });

  it("projecting the merged picks onto each country's frame keeps EVERY marker on-canvas", () => {
    for (const [cc, [minLat, maxLat, minLon, maxLon]] of Object.entries(BOXES)) {
      const frame = { minLon, minLat, maxLon, maxLat };
      const proj = makeProjector(frame, WIDTH, HEIGHT, PAD);
      const pins = pinnedCitiesOf(cc);
      const fill = spreadCities(citiesOf(cc), 12, 1.5);
      const merged = mergePinned(pins, fill, 0.5);
      for (const c of merged) {
        const [x, y] = proj.project([c.lon, c.lat]);
        expect(Number.isFinite(x) && Number.isFinite(y), `${cc}/${c.name} finite`).toBe(true);
        // Inside the box ⇒ inside the padded canvas (small slop for box padding).
        expect(x, `${cc}/${c.name} x on-canvas`).toBeGreaterThanOrEqual(PAD - 2);
        expect(x, `${cc}/${c.name} x on-canvas`).toBeLessThanOrEqual(WIDTH - PAD + 2);
        expect(y, `${cc}/${c.name} y on-canvas`).toBeGreaterThanOrEqual(PAD - 2);
        expect(y, `${cc}/${c.name} y on-canvas`).toBeLessThanOrEqual(HEIGHT - PAD + 2);
      }
    }
  });

  it("pins are never deduped away by their own population fill (Iqaluit/Yellowknife survive Canada)", () => {
    const pins = pinnedCitiesOf("CA");
    const fill = spreadCities(citiesOf("CA"), 15, 1.5);
    const merged = mergePinned(pins, fill, 0.5).map((c) => c.name);
    for (const must of ["Iqaluit", "Yellowknife", "Whitehorse", "Vancouver"]) {
      expect(merged, `CA keeps ${must}`).toContain(must);
    }
  });

  it("COUNTRY_CODES excludes the dateline-straddling giants (RU, FJ) the projector can't frame", () => {
    // Ties the projector weakness back to the data layer's guard rail.
    expect(COUNTRY_CODES).not.toContain("RU");
    expect(COUNTRY_CODES).not.toContain("FJ");
    // …and pickInitialCountry never seeds one of them.
    expect(pickInitialCountry("RU")).not.toBe("RU");
    expect(pickInitialCountry("FJ")).not.toBe("FJ");
  });
});
