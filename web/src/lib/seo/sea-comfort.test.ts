import { describe, it, expect } from "vitest";
import { seaComfortOf } from "./sea-comfort";

describe("seaComfortOf", () => {
  it("names the four waters a swimmer distinguishes", () => {
    expect(seaComfortOf(28)).toBe("warm");
    expect(seaComfortOf(25)).toBe("warm"); // on the cut
    expect(seaComfortOf(22)).toBe("pleasant");
    expect(seaComfortOf(20)).toBe("pleasant"); // on the cut
    expect(seaComfortOf(17)).toBe("bracing");
    expect(seaComfortOf(15)).toBe("bracing"); // on the cut
    expect(seaComfortOf(12)).toBe("cold");
    expect(seaComfortOf(4)).toBe("cold");
  });

  it("puts the cold cut where the safety boundary is, not at a tidy fraction", () => {
    // Below 15 °C is cold-water swimming: it wants a wetsuit or acclimatisation, and
    // unacclimatised people lose useful muscle control quickly. 14.9 must not read as "bracing".
    expect(seaComfortOf(14.9)).toBe("cold");
    expect(seaComfortOf(15.0)).toBe("bracing");
  });

  it("returns null instead of guessing where the marine model has no reading", () => {
    // Plenty of beaches sit outside marine coverage, and the page already has copy for that.
    // Inventing "pleasant" for an uncovered coordinate is the one failure that matters here,
    // because somebody decides to swim on it.
    expect(seaComfortOf(null)).toBeNull();
    expect(seaComfortOf(undefined)).toBeNull();
    expect(seaComfortOf(NaN)).toBeNull();
  });

  it("handles sub-zero brine without falling through the table", () => {
    expect(seaComfortOf(-1.8)).toBe("cold");
  });
});
