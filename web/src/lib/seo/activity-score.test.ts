import { describe, it, expect } from "vitest";
import { activityScore, activityBand, ACTIVITIES } from "./activity-score";

const perfectFor = (temp: number) => ({ temp, windSpeed: 4, precipProb: 0, cloudCover: 5, weatherCode: 0 });

describe("seo/activity-score", () => {
  it("scores each activity high in its ideal band", () => {
    expect(activityScore("running", perfectFor(12))).toBeGreaterThan(90);
    expect(activityScore("cycling", perfectFor(20))).toBeGreaterThan(90);
    expect(activityScore("grilling", perfectFor(25))).toBeGreaterThan(90);
  });

  it("penalises rain, wind and cold/heat", () => {
    const base = activityScore("hiking", perfectFor(16));
    expect(activityScore("hiking", { ...perfectFor(16), precipProb: 90 })).toBeLessThan(base);
    expect(activityScore("hiking", { ...perfectFor(16), windSpeed: 40 })).toBeLessThan(base);
    expect(activityScore("hiking", perfectFor(-5))).toBeLessThan(base);
    expect(activityScore("hiking", perfectFor(38))).toBeLessThan(base);
  });

  it("cycling weights wind more than running does", () => {
    const windy = { temp: 18, windSpeed: 35, precipProb: 0, cloudCover: 10, weatherCode: 0 };
    const cyc = activityScore("cycling", windy);
    const run = activityScore("running", windy);
    // both drop, but cycling drops more for the same wind
    expect(cyc).toBeLessThan(run);
  });

  it("thunderstorms crater every activity", () => {
    for (const a of ACTIVITIES) {
      expect(activityScore(a, { temp: 22, windSpeed: 5, precipProb: 80, cloudCover: 90, weatherCode: 95 })).toBeLessThan(35);
    }
  });

  it("clamps to 0-100 and bands sensibly", () => {
    const s = activityScore("camping", { temp: -30, windSpeed: 80, precipProb: 100, cloudCover: 100, weatherCode: 99 });
    expect(s).toBeGreaterThanOrEqual(0);
    expect(s).toBeLessThanOrEqual(100);
    expect(activityBand(85)).toBe("excellent");
    expect(activityBand(45)).toBe("fair");
    expect(activityBand(10)).toBe("poor");
  });
});
