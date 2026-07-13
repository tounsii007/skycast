import { describe, it, expect } from "vitest";
import { pollenRank, RANK_COLOR } from "./pollen-rank";

describe("pollenRank — grains/m³ → 0–4 risk band", () => {
  it("returns 0 for missing / non-positive values", () => {
    expect(pollenRank(null)).toBe(0);
    expect(pollenRank(undefined)).toBe(0);
    expect(pollenRank(0)).toBe(0);
    expect(pollenRank(-5)).toBe(0);
  });

  it("maps the bands with correct boundaries", () => {
    expect(pollenRank(5)).toBe(1);
    expect(pollenRank(9.99)).toBe(1);
    expect(pollenRank(10)).toBe(2); // 10 is NOT < 10 → next band
    expect(pollenRank(29.99)).toBe(2);
    expect(pollenRank(30)).toBe(3);
    expect(pollenRank(99)).toBe(3);
    expect(pollenRank(100)).toBe(4);
    expect(pollenRank(5000)).toBe(4);
  });

  it("treats a NaN reading as 0 (no data) — NOT as maximum risk", () => {
    // Regression guard: a chain of `<` comparisons all return false for NaN, so an
    // unguarded implementation would fall through to `return 4` and paint a missing
    // pollen value as bright-red "very high".
    expect(pollenRank(NaN)).toBe(0);
  });

  it("has a colour for every rank 0–4", () => {
    expect(RANK_COLOR).toHaveLength(5);
    for (let r = 0; r <= 4; r++) expect(typeof RANK_COLOR[r]).toBe("string");
  });
});
