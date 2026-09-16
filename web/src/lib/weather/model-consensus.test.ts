import { describe, it, expect } from "vitest";
import { circularSpread, classifyConsensus, consensusFromForecast, modelLabels } from "./model-consensus";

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

  // Until 16.09.2026 the score was a weighted mean, and a dry hour scores precipitation 100. So
  // models 4 °C apart on temperature still read "high": (0.4·33 + 0.35·100 + 0.2·100) / 0.95 = 72.
  it("lets the WEAKEST metric set score and level — a dry hour no longer lifts it", () => {
    const c = classifyConsensus({ tempSpread: 4, windSpread: 0, precipSpread: 0, models: MODELS });
    expect(c.metrics.find((m) => m.key === "temperature")!.score).toBe(33);
    expect(c.overallScore).toBe(33);
    expect(c.level).toBe("low");
    // Wind decides when wind is the weakest.
    const windy = classifyConsensus({ tempSpread: 0.5, windSpread: 15, precipSpread: 0, models: MODELS });
    expect(windy.overallScore).toBe(50);
    expect(windy.level).toBe("medium");
  });

  it("bands the score at 70 and 45, temperature alone included", () => {
    expect(classifyConsensus({ tempSpread: 1.8, models: MODELS }).level).toBe("high"); // 70
    expect(classifyConsensus({ tempSpread: 1.9, models: MODELS }).level).toBe("medium"); // 68
    expect(classifyConsensus({ tempSpread: 3.3, models: MODELS }).level).toBe("medium"); // 45
    expect(classifyConsensus({ tempSpread: 3.4, models: MODELS }).level).toBe("low"); // 43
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

describe("consensusFromForecast — what the city page shows", () => {
  const ALL = ["best_match", "ecmwf_ifs025", "icon_seamless", "gfs_seamless", "gem_seamless"];

  it("names the models the spreads came from; best_match has no name of its own", () => {
    expect(modelLabels(ALL)).toEqual(["ECMWF", "ICON", "GFS", "GEM"]);
    expect(modelLabels(["icon_seamless", "gfs_seamless"])).toEqual(["ICON", "GFS"]);
    expect(modelLabels(undefined)).toEqual([]);
    const c = consensusFromForecast({ tempSpread: 1.3, windSpread: 11.5, precipSpread: 2.5, spreadModels: ["ecmwf_ifs025", "gem_seamless"] });
    expect(c.availableModels).toEqual(["ECMWF", "GEM"]);
  });

  // The page used to pass a fixed model list only when tempSpread was truthy: at exactly 0 — the
  // models agreeing best — it became ["Open-Meteo"], one model, and the card disappeared.
  it("keeps the card at a spread of exactly 0", () => {
    const c = consensusFromForecast({ tempSpread: 0, windSpread: 0, precipSpread: 0, spreadModels: ALL });
    expect(c.level).toBe("high");
    expect(c.overallScore).toBe(100);
    expect(consensusFromForecast({ tempSpread: 0, spreadModels: ALL }).level).toBe("high");
  });

  it("is unknown without spreads or with fewer than two named models (MET Norway fallback)", () => {
    expect(consensusFromForecast({}).level).toBe("unknown");
    expect(consensusFromForecast({ tempSpread: 1, spreadModels: ["icon_seamless"] }).level).toBe("unknown");
    expect(consensusFromForecast({ spreadModels: ALL }).level).toBe("unknown");
  });
});
