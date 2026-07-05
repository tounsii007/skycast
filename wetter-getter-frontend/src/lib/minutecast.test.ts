import { describe, it, expect } from "vitest";
import {
  interpolateMinutes,
  liveMinutecast,
  wallClockPlus,
  subQuarterOffset,
  WET_THRESHOLD,
} from "./minutecast";
import type { DetailedMinute } from "./types";

const bucket = (precipitation: number, precipitationProbability = 0, time = "2026-07-05T10:00"): DetailedMinute => ({
  time,
  precipitation,
  precipitationProbability,
});

describe("interpolateMinutes", () => {
  it("returns an empty series for no buckets", () => {
    expect(interpolateMinutes([])).toEqual([]);
  });

  it("spans the full window inclusive (0..120 => 121 points)", () => {
    const s = interpolateMinutes([bucket(0), bucket(1)]);
    expect(s).toHaveLength(121);
    expect(s[0].offset).toBe(0);
    expect(s[120].offset).toBe(120);
  });

  it("linearly interpolates between two adjacent 15-min buckets", () => {
    const s = interpolateMinutes([bucket(0, 0), bucket(1.2, 100)]);
    // minute 0 = first bucket, minute 15 = second bucket, minute 7.5 ≈ halfway
    expect(s[0].precipitation).toBeCloseTo(0);
    expect(s[15].precipitation).toBeCloseTo(1.2);
    expect(s[7].precipitation).toBeCloseTo((1.2 * 7) / 15, 5);
    expect(s[8].probability).toBeCloseTo((100 * 8) / 15, 5);
  });

  it("holds the last bucket flat beyond the provided data", () => {
    const s = interpolateMinutes([bucket(0.4), bucket(0.8)]);
    // only 2 buckets (30 min of data) but the window runs to 120 — tail stays at the last value
    expect(s[30].precipitation).toBeCloseTo(0.8);
    expect(s[120].precipitation).toBeCloseTo(0.8);
  });
});

describe("liveMinutecast", () => {
  it("returns null for an empty series", () => {
    expect(liveMinutecast([], 0)).toBeNull();
  });

  it("reports raining now with an mm/h rate (bucket mm × 4)", () => {
    const s = interpolateMinutes([bucket(0.5, 90), bucket(0.5, 90)]);
    const live = liveMinutecast(s, 0)!;
    expect(live.state).toBe("raining");
    expect(live.rateNow).toBeCloseTo(2.0); // 0.5 mm/15min → 2.0 mm/h
    expect(live.probabilityNow).toBe(90);
  });

  it("counts down the minutes until rain stops", () => {
    // raining for the first bucket, dry from the second on
    const s = interpolateMinutes([bucket(1.0, 80), bucket(0, 10), bucket(0, 0)]);
    const live = liveMinutecast(s, 0)!;
    expect(live.state).toBe("raining");
    // crosses below the wet threshold within the first 15 minutes
    expect(live.changeInMin).toBeGreaterThan(0);
    expect(live.changeInMin).toBeLessThanOrEqual(15);
  });

  it("counts down the minutes until rain starts when currently dry", () => {
    const s = interpolateMinutes([bucket(0, 10), bucket(1.0, 90)]);
    const live = liveMinutecast(s, 0)!;
    expect(live.state).toBe("dry");
    expect(live.changeInMin).toBeGreaterThan(0);
  });

  it("reports no change when the whole window stays dry", () => {
    const s = interpolateMinutes([bucket(0), bucket(0), bucket(0)]);
    const live = liveMinutecast(s, 0)!;
    expect(live.state).toBe("dry");
    expect(live.changeInMin).toBeNull();
    expect(live.rateNow).toBe(0);
  });

  it("tracks 'now' as it advances across the window", () => {
    // dry first 15 min, then raining
    const s = interpolateMinutes([bucket(0, 0), bucket(1.0, 90), bucket(1.0, 90)]);
    expect(liveMinutecast(s, 0)!.state).toBe("dry");
    expect(liveMinutecast(s, 20)!.state).toBe("raining");
  });

  it("exposes the window peak intensity in mm/h", () => {
    const s = interpolateMinutes([bucket(0.25), bucket(0.75)]);
    expect(liveMinutecast(s, 0)!.peakRate).toBeCloseTo(3.0); // 0.75 × 4
  });

  it("uses WET_THRESHOLD as the raining boundary", () => {
    const justWet = interpolateMinutes([bucket(WET_THRESHOLD), bucket(WET_THRESHOLD)]);
    const justDry = interpolateMinutes([bucket(WET_THRESHOLD - 0.001), bucket(WET_THRESHOLD - 0.001)]);
    expect(liveMinutecast(justWet, 0)!.state).toBe("raining");
    expect(liveMinutecast(justDry, 0)!.state).toBe("dry");
  });
});

describe("wallClockPlus", () => {
  it("adds minutes within the hour", () => {
    expect(wallClockPlus("2026-07-05T10:00", 30)).toBe("10:30");
  });
  it("rolls over the hour", () => {
    expect(wallClockPlus("2026-07-05T10:45", 30)).toBe("11:15");
  });
  it("does not shift with the viewer's timezone (pure wall-clock math)", () => {
    expect(wallClockPlus("2026-07-05T23:50", 20)).toBe("00:10");
  });
});

describe("subQuarterOffset", () => {
  it("is 0 exactly on a quarter-hour boundary", () => {
    expect(subQuarterOffset(new Date("2026-07-05T10:00:00Z"))).toBeCloseTo(0);
  });
  it("measures minutes (plus seconds) past the last boundary", () => {
    // 10:07:30 → 7.5 minutes past 10:00
    expect(subQuarterOffset(new Date("2026-07-05T10:07:30Z"))).toBeCloseTo(7.5);
    // 10:22:00 → 7 minutes past 10:15
    expect(subQuarterOffset(new Date("2026-07-05T10:22:00Z"))).toBeCloseTo(7);
  });
  it("stays within [0, 15)", () => {
    const v = subQuarterOffset(new Date("2026-07-05T10:14:59Z"));
    expect(v).toBeGreaterThanOrEqual(0);
    expect(v).toBeLessThan(15);
  });
});
