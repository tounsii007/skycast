import { describe, it, expect } from "vitest";
import { kindForScore, comfortScore, beachScore, skiScore, scoreLabel, type RankedDestination } from "./explore";

// Fill only the weather fields the scorers read; the rest are placeholders.
const mk = (p: Partial<RankedDestination>): RankedDestination => ({
  name: "X", country: "Y", countryCode: "ZZ", lat: 0, lon: 0,
  temperature: 20, tempMax: 20, tempMin: 10, weatherCode: 0, isDay: true,
  precipProbMax: 0, windSpeed: 0, score: 0, scoreLabel: "", blurb: null, ...p,
});

describe("kindForScore — WMO code → scoring kind (mirrors backend WeatherCodes.kind)", () => {
  it("maps the code ranges", () => {
    expect(kindForScore(0)).toBe("clear");
    expect(kindForScore(1)).toBe("clear");
    expect(kindForScore(2)).toBe("partly");
    expect(kindForScore(3)).toBe("cloudy");
    expect(kindForScore(45)).toBe("fog");
    expect(kindForScore(51)).toBe("drizzle");
    expect(kindForScore(61)).toBe("rain");
    expect(kindForScore(80)).toBe("rain");
    expect(kindForScore(71)).toBe("snow");
    expect(kindForScore(86)).toBe("snow");
    expect(kindForScore(95)).toBe("thunder");
    expect(kindForScore(99)).toBe("thunder");
  });
});

describe("comfortScore (cities)", () => {
  it("rewards mild, dry, clear weather", () => {
    expect(comfortScore(mk({ temperature: 22, weatherCode: 0, precipProbMax: 0, windSpeed: 10 }))).toBe(100);
  });
  it("punishes a hot thunderstorm with high rain + wind", () => {
    expect(comfortScore(mk({ temperature: 22, weatherCode: 95, precipProbMax: 100, windSpeed: 40 }))).toBe(18);
  });
  it("clamps into 0..100", () => {
    const s = comfortScore(mk({ temperature: -20, weatherCode: 71, precipProbMax: 100, windSpeed: 60 }));
    expect(s).toBeGreaterThanOrEqual(0);
    expect(s).toBeLessThanOrEqual(100);
  });
});

describe("beachScore", () => {
  it("rewards warm & sunny", () => {
    expect(beachScore(mk({ tempMax: 30, weatherCode: 0, precipProbMax: 0, windSpeed: 10 }))).toBe(100);
  });
  it("punishes cold, wet, rainy, windy", () => {
    expect(beachScore(mk({ tempMax: 15, weatherCode: 61, precipProbMax: 80, windSpeed: 35 }))).toBe(0);
  });
});

describe("skiScore", () => {
  it("rewards sub-zero snow", () => {
    expect(skiScore(mk({ tempMax: -2, weatherCode: 71, windSpeed: 10 }))).toBe(100);
  });
  it("punishes warm rain with a gale", () => {
    expect(skiScore(mk({ tempMax: 15, weatherCode: 61, windSpeed: 50 }))).toBe(0);
  });
});

describe("scoreLabel — buckets match the backend", () => {
  it("maps score to label at the boundaries", () => {
    expect(scoreLabel(80)).toBe("Excellent");
    expect(scoreLabel(79)).toBe("Great");
    expect(scoreLabel(65)).toBe("Great");
    expect(scoreLabel(64)).toBe("Good");
    expect(scoreLabel(50)).toBe("Good");
    expect(scoreLabel(49)).toBe("Fair");
    expect(scoreLabel(35)).toBe("Fair");
    expect(scoreLabel(34)).toBe("Poor");
  });
});
