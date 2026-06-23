import { describe, it, expect } from "vitest";
import { prunePillOverlaps, prunePillOverlapsBrute, type Pill } from "./pill-overlap";

// Deterministic LCG so the property test is reproducible.
function lcg(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function randomLayout(rng: () => number, n: number, spread: number): Pill[] {
  const pills: Pill[] = [];
  for (let i = 0; i < n; i++) {
    pills.push({
      x: Math.round(rng() * spread),
      y: Math.round(rng() * spread),
      w: 20 + Math.round(rng() * 90), // 20–110 px wide (varied, like real labels)
      h: 16 + Math.round(rng() * 18), // 16–34 px tall
      onScreen: rng() > 0.1, // ~10% off-screen
    });
  }
  return pills;
}

describe("pill-overlap spatial hash ≡ brute force", () => {
  it("matches the O(n²) reference on many random layouts", () => {
    const rng = lcg(12345);
    for (let trial = 0; trial < 400; trial++) {
      const n = 1 + Math.floor(rng() * 160);
      // Vary density: tight clusters (lots of collisions) and sparse fields.
      const spread = 120 + Math.floor(rng() * 1600);
      const pills = randomLayout(rng, n, spread);
      expect(prunePillOverlaps(pills)).toEqual(prunePillOverlapsBrute(pills));
    }
  });

  it("handles the degenerate cases", () => {
    expect(prunePillOverlaps([])).toEqual([]);
    // All stacked on one point → only the first survives.
    const stacked: Pill[] = Array.from({ length: 8 }, () => ({ x: 50, y: 50, w: 40, h: 20, onScreen: true }));
    const out = prunePillOverlaps(stacked);
    expect(out).toEqual(prunePillOverlapsBrute(stacked));
    expect(out[0]).toBe(false);
    expect(out.slice(1).every((h) => h)).toBe(true);
    // Off-screen pills are always hidden and never block on-screen ones.
    const mixed: Pill[] = [
      { x: 0, y: 0, w: 40, h: 20, onScreen: false },
      { x: 0, y: 0, w: 40, h: 20, onScreen: true },
    ];
    expect(prunePillOverlaps(mixed)).toEqual([true, false]);
  });

  it("keeps non-overlapping pills (far apart) all visible", () => {
    const pills: Pill[] = Array.from({ length: 20 }, (_, i) => ({ x: i * 500, y: 0, w: 40, h: 20, onScreen: true }));
    expect(prunePillOverlaps(pills).every((h) => !h)).toBe(true);
  });
});
