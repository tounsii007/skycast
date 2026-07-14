import { describe, it, expect } from "vitest";
import { circularSpread, classifyConsensus } from "./model-consensus";
import { confidenceFromSpread } from "@/lib/forecast-confidence";

const MODELS = ["ECMWF", "ICON", "GFS"];

describe("circularSpread — wrap-around aware", () => {
  it("treats 350° and 10° as 20° apart, not 340°", () => {
    expect(circularSpread([350, 10])).toBe(20);
  });
  it("handles a tight cluster across the wrap", () => {
    expect(circularSpread([340, 350, 5])).toBe(25);
  });
  it("0 and 90 span 90°", () => {
    expect(circularSpread([0, 90])).toBe(90);
  });
  it("caps antipodal at 180", () => {
    expect(circularSpread([0, 180])).toBe(180);
  });
  it("returns 0 for fewer than two finite bearings", () => {
    expect(circularSpread([42])).toBe(0);
    expect(circularSpread([])).toBe(0);
  });
});

describe("classifyConsensus", () => {
  it("is 'unknown' with fewer than two models", () => {
    const c = classifyConsensus({ tempSpread: 1, models: ["Open-Meteo"] });
    expect(c.level).toBe("unknown");
    expect(c.metrics).toHaveLength(0);
  });

  it("is 'unknown' when no spread signal is present", () => {
    expect(classifyConsensus({ models: MODELS }).level).toBe("unknown");
  });

  it("temperature-only defers to the shared confidenceFromSpread classifier", () => {
    for (const s of [0.8, 2, 5]) {
      expect(classifyConsensus({ tempSpread: s, models: MODELS }).level).toBe(confidenceFromSpread(s));
    }
  });

  it("produces a composite score in [0,100] with per-metric breakdown + units", () => {
    const c = classifyConsensus({ tempSpread: 1, windSpread: 6, precipSpread: 1, models: MODELS });
    expect(c.overallScore).toBeGreaterThanOrEqual(0);
    expect(c.overallScore).toBeLessThanOrEqual(100);
    expect(c.metrics.map((m) => m.key).sort()).toEqual(["precipitation", "temperature", "wind"]);
    expect(c.metrics.find((m) => m.key === "temperature")!.unit).toBe("°C");
    expect(c.metrics.every((m) => m.score >= 0 && m.score <= 100)).toBe(true);
  });

  it("tight agreement → high, wide disagreement → low", () => {
    expect(classifyConsensus({ tempSpread: 0.5, windSpread: 2, precipSpread: 0.2, models: MODELS }).level).toBe("high");
    expect(classifyConsensus({ tempSpread: 5, windSpread: 25, precipSpread: 9, models: MODELS }).level).toBe("low");
  });

  it("the forecast horizon lowers the score (penalty applied, clamped)", () => {
    const now = classifyConsensus({ tempSpread: 1, windSpread: 4, models: MODELS, horizonHours: 0 });
    const ahead = classifyConsensus({ tempSpread: 1, windSpread: 4, models: MODELS, horizonHours: 240 });
    expect(ahead.horizonPenalty).toBeGreaterThan(now.horizonPenalty);
    expect(ahead.overallScore).toBeLessThan(now.overallScore);
    expect(ahead.horizonPenalty).toBeLessThanOrEqual(40);
  });

  it("the score is agreement out of 100 — never presented as a probability", () => {
    // Guard the contract: field is overallScore on a 0–100 scale, no 'probability' field.
    const c = classifyConsensus({ tempSpread: 1, models: MODELS });
    expect(Object.keys(c)).not.toContain("probability");
    expect(c.overallScore).toBeLessThanOrEqual(100);
  });
});
