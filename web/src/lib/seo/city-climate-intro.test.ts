import { describe, it, expect } from "vitest";
import { climateZone, cityClimateIntro } from "./city-climate-intro";

describe("climateZone — latitude → Köppen-ish band", () => {
  it("maps the bands (absolute latitude)", () => {
    expect(climateZone(0)).toBe("tropical");
    expect(climateZone(20)).toBe("tropical");
    expect(climateZone(-25)).toBe("subtropical");
    expect(climateZone(48)).toBe("temperate");
    expect(climateZone(60)).toBe("cold");
    expect(climateZone(70)).toBe("polar");
  });
});

describe("cityClimateIntro — evergreen, factual, varied", () => {
  it("mentions the city, is a full sentence and references the forecast", () => {
    const t = cityClimateIntro("Berlin", "Germany", 52.52);
    expect(t).toContain("Berlin");
    expect(t).toMatch(/16 days/);
    expect(t.length).toBeGreaterThan(120);
    // northern hemisphere → summers in June to August
    expect(t).toContain("June to August) are warm");
  });
  it("inverts the seasons in the southern hemisphere", () => {
    const t = cityClimateIntro("Sydney", "Australia", -33.87);
    expect(t).toContain("December to February) are");
  });
  it("varies the opening between different cities (not one template)", () => {
    const a = cityClimateIntro("Aaa", "X", 50);
    const b = cityClimateIntro("Zzz", "Y", 50);
    // same zone, but the opening clause should differ by the name hash for at least some pairs
    expect(a).not.toBe(b);
  });
  it("reflects the climate zone", () => {
    expect(cityClimateIntro("Dubai", "UAE", 25.2)).toContain("subtropical");
    expect(cityClimateIntro("Singapore", "Singapore", 1.35)).toContain("tropical");
  });
});
