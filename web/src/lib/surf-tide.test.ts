import { describe, expect, it } from "vitest";
import { computeTide } from "./surf-tide";

// Build a synthetic semidiurnal tide: a sine of ~12.4 h period sampled hourly.
function sineTide(hours: number, startHour = 0): { times: string[]; vals: number[] } {
  const times: string[] = [];
  const vals: number[] = [];
  for (let i = 0; i < hours; i++) {
    const h = startHour + i;
    times.push(`2026-07-25T${String(h % 24).padStart(2, "0")}:00`);
    vals.push(Number((1.2 * Math.sin((2 * Math.PI * i) / 12.4)).toFixed(3))); // ±1.2 m
  }
  return { times, vals };
}

describe("computeTide", () => {
  it("returns null on an empty or level-less series", () => {
    expect(computeTide([], [])).toBeNull();
    expect(computeTide(["2026-07-25T00:00"], [null])).toBeNull();
  });

  it("reads the level now from the current time", () => {
    const { times, vals } = sineTide(48);
    const t = computeTide(times, vals, "2026-07-25T03:00")!;
    expect(t).not.toBeNull();
    expect(t.levelM).toBeCloseTo(vals[3], 3);
  });

  it("finds the next high and next low, in the right order, and marks rising near the start", () => {
    const { times, vals } = sineTide(48);
    const t = computeTide(times, vals, "2026-07-25T00:00")!;
    // Sine rising from 0 → next high (~+1.2) comes before next low (~-1.2).
    expect(t.nextHigh).not.toBeNull();
    expect(t.nextLow).not.toBeNull();
    expect(t.nextHigh!.time < t.nextLow!.time).toBe(true);
    expect(t.nextHigh!.m).toBeGreaterThan(1);
    expect(t.nextLow!.m).toBeLessThan(-1);
    expect(t.trend).toBe("rising");
  });

  it("reports falling just after a high", () => {
    const { times, vals } = sineTide(48);
    // The first high is around hour 3 (12.4/4). At hour 4 the tide is ebbing.
    const t = computeTide(times, vals, "2026-07-25T04:00")!;
    expect(t.trend).toBe("falling");
  });

  it("caps the curve series at ~24 h and exposes min/max for scaling", () => {
    const { times, vals } = sineTide(72);
    const t = computeTide(times, vals, "2026-07-25T00:00")!;
    expect(t.series.length).toBeLessThanOrEqual(25);
    expect(t.series[0].time).toBe("2026-07-25T00:00");
    expect(t.maxM).toBeGreaterThan(t.minM);
  });
});
