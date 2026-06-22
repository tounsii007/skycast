import { describe, it, expect } from "vitest";
import { weatherScore, scoreLabel } from "./weather-score";

describe("seo/weather-score", () => {
  it("scores a perfect day at ~100 and a cold wet day low", () => {
    expect(weatherScore({ tempMax: 24, precipProbMax: 0, weatherCode: 0 })).toBe(100);
    expect(weatherScore({ tempMax: 5, precipProbMax: 90, weatherCode: 61 })).toBeLessThan(35);
  });

  it("penalises heat, rain and clouds monotonically", () => {
    const perfect = weatherScore({ tempMax: 24, precipProbMax: 0, weatherCode: 0 });
    const hot = weatherScore({ tempMax: 38, precipProbMax: 0, weatherCode: 0 });
    const rainy = weatherScore({ tempMax: 24, precipProbMax: 80, weatherCode: 0 });
    const cloudy = weatherScore({ tempMax: 24, precipProbMax: 0, weatherCode: 3 });
    expect(hot).toBeLessThan(perfect);
    expect(rainy).toBeLessThan(perfect);
    expect(cloudy).toBeLessThan(perfect);
  });

  it("clamps to 0-100 and labels bands", () => {
    const s = weatherScore({ tempMax: -20, precipProbMax: 100, weatherCode: 95 });
    expect(s).toBeGreaterThanOrEqual(0);
    expect(s).toBeLessThanOrEqual(100);
    expect(scoreLabel(85)).toBe("Excellent");
    expect(scoreLabel(40)).toBe("Fair");
    expect(scoreLabel(10)).toBe("Poor");
  });
});
