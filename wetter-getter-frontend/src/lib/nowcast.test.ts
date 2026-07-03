import { describe, it, expect } from "vitest";
import { nowcastSummary } from "./nowcast";
import type { NowcastPoint } from "./types";

const pt = (precipitation: number, precipitationProbability = 0, time = "2026-07-03T09:00"): NowcastPoint => ({
  time,
  precipitation,
  precipitationProbability,
});

describe("nowcastSummary", () => {
  it("returns null for missing/empty input", () => {
    expect(nowcastSummary(undefined)).toBeNull();
    expect(nowcastSummary([])).toBeNull();
  });

  it("reports dry when nothing is wet", () => {
    const s = nowcastSummary([pt(0), pt(0), pt(0.05, 10)])!;
    expect(s.kind).toBe("dry");
  });

  it("reports starts with the transition time when dry now then rain", () => {
    const s = nowcastSummary([
      pt(0, 0, "2026-07-03T09:00"),
      pt(0, 20, "2026-07-03T09:15"),
      pt(0.8, 80, "2026-07-03T09:30"),
    ])!;
    expect(s.kind).toBe("starts");
    expect(s.at).toBe("2026-07-03T09:30");
  });

  it("reports stops with the transition time when raining now then dry", () => {
    const s = nowcastSummary([
      pt(1.2, 90, "2026-07-03T09:00"),
      pt(0.5, 70, "2026-07-03T09:15"),
      pt(0, 10, "2026-07-03T09:30"),
    ])!;
    expect(s.kind).toBe("stops");
    expect(s.at).toBe("2026-07-03T09:30");
    expect(s.peak).toBeCloseTo(1.2);
  });

  it("reports ongoing when it rains through the whole window", () => {
    const s = nowcastSummary([pt(0.5, 80), pt(0.6, 85), pt(0.7, 90)])!;
    expect(s.kind).toBe("ongoing");
  });

  it("treats high probability as wet even without measurable precip", () => {
    const s = nowcastSummary([pt(0, 0, "2026-07-03T09:00"), pt(0, 70, "2026-07-03T09:15")])!;
    expect(s.kind).toBe("starts");
  });
});
