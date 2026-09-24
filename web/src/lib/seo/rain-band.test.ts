import { describe, it, expect } from "vitest";
import { rainBandOf, RAIN_BAND_FLOOR_MM } from "./rain-band";

describe("rainBandOf", () => {
  it("bands a month against its own year's wettest month", () => {
    const max = 200;
    expect(rainBandOf(200, max)).toBe("wettest");
    expect(rainBandOf(150, max)).toBe("wettest"); // exactly 75 %
    expect(rainBandOf(120, max)).toBe("wet");
    expect(rainBandOf(60, max)).toBe("light");
    expect(rainBandOf(10, max)).toBe("dry");
  });

  it("gives the same word to the same POSITION in two very different climates", () => {
    // This is the whole reason the scale is relative. 80 mm is a downpour in a dry-summer
    // Mediterranean city and a quiet month in a monsoon one; a fixed millimetre scale would have
    // described the latitude instead of the month.
    expect(rainBandOf(80, 100)).toBe(rainBandOf(800, 1000));
    expect(rainBandOf(20, 100)).toBe(rainBandOf(200, 1000));
  });

  it("refuses to invent a wet season where there is none", () => {
    // A place seeing 6 mm across the whole year has twelve dry months, not a wettest one.
    expect(rainBandOf(6, 6)).toBe("dry");
    expect(rainBandOf(RAIN_BAND_FLOOR_MM - 1, RAIN_BAND_FLOOR_MM - 1)).toBe("dry");
    // Just above the floor the ranking starts working again.
    expect(rainBandOf(RAIN_BAND_FLOOR_MM, RAIN_BAND_FLOOR_MM)).toBe("wettest");
  });

  it("treats a missing or broken reading as dry rather than throwing", () => {
    expect(rainBandOf(null, 200)).toBe("dry");
    expect(rainBandOf(undefined, 200)).toBe("dry");
    expect(rainBandOf(NaN, 200)).toBe("dry");
    expect(rainBandOf(50, NaN)).toBe("dry");
  });
});
