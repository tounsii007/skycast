import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { makeProjector, buildPathD, buildPath2D } from "@/lib/geo/project";
import type { LonLat } from "@/lib/geo/topojson";

// Fit-bbox equirectangular projector with cos(lat) aspect correction. ONE shared
// transform aligns the silhouette, heatmap, markers and arrows pixel-for-pixel,
// so the geometric invariants asserted here (corners, centering, padding, north
// at the top) are the contract the whole outlook map depends on.

const frame = { minLon: 0, minLat: 0, maxLon: 10, maxLat: 10 };

describe("makeProjector", () => {
  it("keeps the projection inside the padded box", () => {
    const proj = makeProjector(frame, 200, 200, 16);
    for (const p of [[0, 0], [10, 10], [5, 5], [0, 10], [10, 0]] as LonLat[]) {
      const [x, y] = proj.project(p);
      expect(x).toBeGreaterThanOrEqual(16 - 1e-6);
      expect(x).toBeLessThanOrEqual(200 - 16 + 1e-6);
      expect(y).toBeGreaterThanOrEqual(16 - 1e-6);
      expect(y).toBeLessThanOrEqual(200 - 16 + 1e-6);
    }
  });

  it("puts north at the top (max latitude → smallest y)", () => {
    const proj = makeProjector(frame, 200, 200);
    const [, yTop] = proj.project([5, 10]); // northernmost
    const [, yBottom] = proj.project([5, 0]); // southernmost
    expect(yTop).toBeLessThan(yBottom);
  });

  it("increases x with longitude (east is right)", () => {
    const proj = makeProjector(frame, 200, 200);
    const [xWest] = proj.project([0, 5]);
    const [xEast] = proj.project([10, 5]);
    expect(xEast).toBeGreaterThan(xWest);
  });

  it("applies cos(lat) so longitude is squeezed at high latitude", () => {
    // A high-latitude frame of equal degree-span is wider in degrees than pixels.
    const hi = makeProjector({ minLon: 0, minLat: 60, maxLon: 10, maxLat: 70 }, 200, 200);
    const widthHi = hi.project([10, 65])[0] - hi.project([0, 65])[0];
    const lo = makeProjector({ minLon: 0, minLat: 0, maxLon: 10, maxLat: 10 }, 200, 200);
    const widthLo = lo.project([10, 5])[0] - lo.project([0, 5])[0];
    // At 65°N cos≈0.42, so the same lon span draws much narrower than near 0°.
    expect(widthHi).toBeLessThan(widthLo);
  });

  it("centers a non-square frame within the available area", () => {
    // A wide-but-short frame fits to width, leaving symmetric vertical padding.
    const proj = makeProjector({ minLon: 0, minLat: 0, maxLon: 20, maxLat: 2 }, 200, 200, 16);
    const yTop = proj.project([10, 2])[1];
    const yBottom = proj.project([10, 0])[1];
    const topGap = yTop - 16;
    const bottomGap = 200 - 16 - yBottom;
    expect(topGap).toBeGreaterThan(0);
    expect(topGap).toBeCloseTo(bottomGap, 4); // centered
  });

  it("does not divide by zero for a degenerate (single-point) frame", () => {
    const proj = makeProjector({ minLon: 5, minLat: 5, maxLon: 5, maxLat: 5 }, 100, 100);
    const [x, y] = proj.project([5, 5]);
    expect(Number.isFinite(x)).toBe(true);
    expect(Number.isFinite(y)).toBe(true);
  });
});

describe("buildPathD (SVG path string)", () => {
  it("emits an M/L/Z ring with 1-decimal coordinates", () => {
    const proj = makeProjector(frame, 200, 200);
    const d = buildPathD([[[0, 0], [10, 0], [10, 10]]], proj);
    expect(d.startsWith("M")).toBe(true);
    expect(d.endsWith("Z")).toBe(true);
    expect(d).toMatch(/^M[\d.-]+ [\d.-]+L/); // first command is a move
    expect((d.match(/Z/g) ?? []).length).toBe(1);
    // Coordinates carry exactly one decimal place.
    expect(d).toMatch(/\.\d(?!\d)/);
  });

  it("emits one closed sub-path per ring", () => {
    const proj = makeProjector(frame, 200, 200);
    const d = buildPathD(
      [
        [[0, 0], [10, 0], [10, 10]],
        [[2, 2], [4, 2], [4, 4]],
      ],
      proj,
    );
    expect((d.match(/M/g) ?? []).length).toBe(2);
    expect((d.match(/Z/g) ?? []).length).toBe(2);
  });

  it("returns an empty string for no rings", () => {
    const proj = makeProjector(frame, 200, 200);
    expect(buildPathD([], proj)).toBe("");
  });
});

describe("buildPath2D (canvas Path2D)", () => {
  // Path2D is a browser API absent from Node — a minimal recording stub is
  // enough to prove buildPath2D issues moveTo/lineTo/closePath in the right order.
  type Op = ["M" | "L" | "Z", ...number[]];
  let ops: Op[];

  beforeEach(() => {
    ops = [];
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
  });
  afterEach(() => {
    delete (globalThis as unknown as { Path2D?: unknown }).Path2D;
  });

  it("issues moveTo for the first vertex, lineTo for the rest, then closePath", () => {
    const proj = makeProjector(frame, 200, 200);
    buildPath2D([[[0, 0], [10, 0], [10, 10]]], proj);
    expect(ops.map((o) => o[0])).toEqual(["M", "L", "L", "Z"]);
  });

  it("handles multiple rings", () => {
    const proj = makeProjector(frame, 200, 200);
    buildPath2D(
      [
        [[0, 0], [10, 0]],
        [[2, 2], [4, 4]],
      ],
      proj,
    );
    expect(ops.map((o) => o[0])).toEqual(["M", "L", "Z", "M", "L", "Z"]);
  });
});
