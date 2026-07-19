import { describe, it, expect } from "vitest";
import { seoRobots, cityIndexRobots } from "./robots";

describe("seoRobots — population-aware noindex gate", () => {
  it("returns undefined (indexable, inherits the site default) at/above the threshold", () => {
    expect(seoRobots(500)).toBeUndefined();
    expect(seoRobots(10_000)).toBeUndefined();
  });

  it("returns EXACTLY {index:false, follow:true} below the threshold", () => {
    // Guard against a catastrophic flip: index MUST stay false (don't flood the index
    // with thin pages) and follow MUST stay true (still crawl their internal links).
    expect(seoRobots(499)).toEqual({ index: false, follow: true });
    expect(seoRobots(0)).toEqual({ index: false, follow: true });
  });

  it("treats the threshold as INCLUSIVE (>=)", () => {
    expect(seoRobots(500, 500)).toBeUndefined(); // exactly at → indexed
    expect(seoRobots(499, 500)).toEqual({ index: false, follow: true });
  });

  it("primary /weather gate (threshold 1): every real-population place indexes, pop=0 gated", () => {
    expect(seoRobots(1, 1)).toBeUndefined(); // a 1-person village indexes
    expect(seoRobots(0, 1)).toEqual({ index: false, follow: true }); // placeholder gated
  });

  it("default threshold is 500 (secondary per-city pages)", () => {
    expect(seoRobots(500)).toBeUndefined();
    expect(seoRobots(499)).toEqual({ index: false, follow: true });
  });

  it("fails SAFE (noindex) for a NaN / negative population", () => {
    expect(seoRobots(Number.NaN)).toEqual({ index: false, follow: true });
    expect(seoRobots(-5)).toEqual({ index: false, follow: true });
  });
});

describe("cityIndexRobots — value-aware secondary-page gate (wires the Index Value Score)", () => {
  it("behaves EXACTLY like seoRobots for a NON-shadowed city (never de-indexes a normal city)", () => {
    // A big non-shadowed city indexes; a sub-threshold one is gated — same as the pop gate.
    expect(cityIndexRobots({ pop: 500_000 })).toBeUndefined();
    expect(cityIndexRobots({ pop: 500 })).toBeUndefined();
    expect(cityIndexRobots({ pop: 499 })).toEqual({ index: false, follow: true });
  });

  it("does NOT de-index the 500..33k band that the raw value-score tiers would (calibration guard)", () => {
    // The whole point: population-only tier D only fires far below the 500 floor, so mid-size
    // non-shadowed cities stay indexable. A regression here (score gate replacing the pop gate)
    // would flood noindex across ~500..33k pop and tank rankings.
    for (const pop of [500, 1_000, 5_000, 20_000, 32_000]) {
      expect(cityIndexRobots({ pop }), `pop ${pop} must stay indexable`).toBeUndefined();
    }
  });

  it("forces noindex,follow for a SHADOWED near-duplicate place regardless of population", () => {
    // Shadowed → Index Value Score tier D → out of the index (its /weather page canonicalizes
    // to a region-qualified URL; the secondary near-duplicates must not multiply into the index).
    expect(cityIndexRobots({ pop: 1_000_000, shadowed: true })).toEqual({ index: false, follow: true });
    expect(cityIndexRobots({ pop: 800, shadowed: true })).toEqual({ index: false, follow: true });
  });

  it("still gates a sub-threshold shadowed OR non-shadowed place (noindex)", () => {
    expect(cityIndexRobots({ pop: 100 })).toEqual({ index: false, follow: true });
    expect(cityIndexRobots({ pop: 100, shadowed: true })).toEqual({ index: false, follow: true });
  });
});
