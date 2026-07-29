import { describe, expect, it } from "vitest";
import { SURF_SEASONS, peakSeason, seasonArc } from "./surfspot-season";
import { resolveSurfSpot } from "./surf-spots";

describe("surf-spot seasons", () => {
  it("every season key resolves to a real curated break (no slug drift)", () => {
    const bad = Object.keys(SURF_SEASONS).filter((slug) => !resolveSurfSpot(slug));
    expect(bad).toEqual([]);
  });

  it("every month is in 1..12 and each list is non-empty", () => {
    for (const [slug, months] of Object.entries(SURF_SEASONS)) {
      expect(months.length, slug).toBeGreaterThan(0);
      for (const m of months) {
        expect(m, slug).toBeGreaterThanOrEqual(1);
        expect(m, slug).toBeLessThanOrEqual(12);
      }
    }
  });

  it("peakSeason returns the months or null for an unknown break", () => {
    expect(peakSeason("uluwatu")).toEqual(SURF_SEASONS["uluwatu"]);
    expect(peakSeason("not-a-break")).toBeNull();
  });

  describe("seasonArc", () => {
    it("returns start/end for a contiguous run", () => {
      expect(seasonArc([4, 5, 6, 7, 8, 9, 10])).toEqual({ start: 4, end: 10 });
    });
    it("handles a run that wraps around the year", () => {
      expect(seasonArc([11, 12, 1, 2])).toEqual({ start: 11, end: 2 });
    });
    it("returns null for scattered months", () => {
      expect(seasonArc([3, 4, 5, 9, 10])).toBeNull();
    });
    it("returns null for empty or all-year", () => {
      expect(seasonArc([])).toBeNull();
      expect(seasonArc([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])).toBeNull();
    });
  });
});
