import { describe, expect, it } from "vitest";
import { computeSstClimatology } from "./surf-climate";

// Build a daily series across N years with a seasonal SST sine (warmest ~Feb in the S hemisphere).
function series(years: number, base = 24, amp = 3, peakMonth = 2): { times: string[]; vals: number[] } {
  const times: string[] = [];
  const vals: number[] = [];
  for (let y = 2021; y < 2021 + years; y++) {
    for (let mo = 1; mo <= 12; mo++) {
      for (let d = 1; d <= 28; d++) {
        times.push(`${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
        vals.push(base + amp * Math.cos((2 * Math.PI * (mo - peakMonth)) / 12));
      }
    }
  }
  return { times, vals };
}

describe("computeSstClimatology", () => {
  it("returns 12 monthly means with the warmest/coldest months identified", () => {
    const { times, vals } = series(3, 24, 3, 2); // peak Feb, trough Aug
    const c = computeSstClimatology(times, vals)!;
    expect(c.monthly).toHaveLength(12);
    expect(c.warmMonth).toBe(2);
    expect(c.coldMonth).toBe(8);
    expect(c.maxM).toBeGreaterThan(c.minM);
    expect(c.monthly[1]).toBeCloseTo(27, 0); // Feb ≈ base+amp
  });

  it("returns null when a calendar month has no samples", () => {
    // Only Jan–Nov present.
    const times: string[] = [], vals: number[] = [];
    for (let mo = 1; mo <= 11; mo++) { times.push(`2022-${String(mo).padStart(2, "0")}-15`); vals.push(20); }
    expect(computeSstClimatology(times, vals)).toBeNull();
  });

  it("ignores null / non-finite readings but still needs every month covered", () => {
    const { times, vals } = series(1);
    (vals as Array<number | null>)[0] = null; // one null day, month still covered by others
    const c = computeSstClimatology(times, vals as number[]);
    expect(c).not.toBeNull();
    expect(c!.monthly).toHaveLength(12);
  });

  it("returns null on an empty series", () => {
    expect(computeSstClimatology([], [])).toBeNull();
  });
});
