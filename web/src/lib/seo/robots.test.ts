import { describe, it, expect } from "vitest";
import { seoRobots } from "./robots";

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
