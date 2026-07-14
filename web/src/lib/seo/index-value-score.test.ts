import { describe, it, expect } from "vitest";
import {
  populationScore,
  computeSignals,
  scoreFromSignals,
  tierForScore,
  indexDecision,
  DEFAULT_WEIGHTS,
  TIER_THRESHOLDS,
  type PlaceValueInput,
} from "./index-value-score";

describe("populationScore — log scale", () => {
  it("is 0 for empty, ~100 for a 5 M metro, monotonic in between", () => {
    expect(populationScore(0)).toBe(0);
    expect(populationScore(5_000_000)).toBeGreaterThanOrEqual(99);
    expect(populationScore(3_000_000)).toBeGreaterThan(populationScore(50_000));
    expect(populationScore(50_000)).toBeGreaterThan(populationScore(500));
  });
});

describe("weights + thresholds are configurable constants", () => {
  it("positive default weights sum to 1", () => {
    const sum = Object.values(DEFAULT_WEIGHTS).reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(1, 5);
  });
  it("tiers are ordered A > B > C", () => {
    expect(TIER_THRESHOLDS.A).toBeGreaterThan(TIER_THRESHOLDS.B);
    expect(TIER_THRESHOLDS.B).toBeGreaterThan(TIER_THRESHOLDS.C);
  });
});

describe("tierForScore", () => {
  it("bands the score into A/B/C/D", () => {
    expect(tierForScore(85)).toBe("A");
    expect(tierForScore(TIER_THRESHOLDS.A)).toBe("A");
    expect(tierForScore(50)).toBe("B");
    expect(tierForScore(30)).toBe("C");
    expect(tierForScore(10)).toBe("D");
  });
});

describe("indexDecision — real-world places", () => {
  const bigCapital: PlaceValueInput = { population: 3_000_000, featureCode: "PPLC" };
  const zermatt: PlaceValueInput = { population: 5_800, tourism: { ski: true } };
  const hamlet: PlaceValueInput = { population: 210 };
  const shadowed: PlaceValueInput = { population: 900_000, isShadowed: true };

  it("a large capital is Tier A — indexable, in sitemap, top link priority", () => {
    const d = indexDecision(bigCapital);
    expect(d.tier).toBe("A");
    expect(d.indexable).toBe(true);
    expect(d.includeInSitemap).toBe(true);
    expect(d.internalLinkPriority).toBe(1);
  });

  it("Zermatt (small population, ski resort) is NOT downgraded on population alone — Tier A/B", () => {
    const d = indexDecision(zermatt);
    expect(["A", "B"]).toContain(d.tier);
    expect(d.indexable).toBe(true);
    // tourism must be among the reasons it survives
    expect(d.reasons.join(" ")).toMatch(/tourism|seasonal|searchDemand/);
  });

  it("a tiny hamlet with no distinguishing signal is Tier C — noindex,follow, out of sitemap", () => {
    const d = indexDecision(hamlet);
    expect(d.tier).toBe("C");
    expect(d.indexable).toBe(false);
    expect(d.includeInSitemap).toBe(false);
    expect(d.internalLinkPriority).toBeGreaterThan(0); // still followed/linked lightly
  });

  it("a shadowed place is forced to Tier D regardless of population", () => {
    const d = indexDecision(shadowed);
    expect(d.tier).toBe("D");
    expect(d.indexable).toBe(false);
    expect(d.internalLinkPriority).toBe(0);
    expect(d.reasons).toContain("shadowed");
  });

  it("curation lifts a small place's tourism floor", () => {
    const plain = indexDecision({ population: 1_200 });
    const curated = indexDecision({ population: 1_200, curated: true });
    expect(curated.score).toBeGreaterThan(plain.score);
  });
});

describe("penalties + weighting", () => {
  it("duplication + low-demand penalties reduce the score", () => {
    const base: PlaceValueInput = { population: 120_000, featureCode: "PPLA" };
    const penalized: PlaceValueInput = { ...base, duplicationPenalty: 30, lowDemandPenalty: 20 };
    expect(indexDecision(penalized).score).toBeLessThan(indexDecision(base).score);
  });

  it("real GSC signals override the population proxy", () => {
    const proxy = computeSignals({ population: 5_000 });
    const withGsc = computeSignals({ population: 5_000, searchDemand: 95, historicalPerformance: 90 });
    expect(withGsc.searchDemandScore).toBe(95);
    expect(scoreFromSignals(withGsc)).toBeGreaterThan(scoreFromSignals(proxy));
  });
});
