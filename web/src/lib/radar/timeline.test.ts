import { describe, it, expect } from "vitest";
import { buildRadarTimeline, radarProviderInView } from "./timeline";
import type { RadarFrame } from "./client";
import type { RadarProviderId } from "./providers";

const T0 = Date.parse("2026-09-16T22:10:00Z");
const series = (provider: RadarProviderId, stepMin: number, count: number, endOffsetMin = 0): RadarFrame[] =>
  Array.from({ length: count }, (_, i) => {
    const time = T0 + endOffsetMin * 60_000 - (count - 1 - i) * stepMin * 60_000;
    return { provider, time, tiles: `/t/${provider}/${time}` };
  });

describe("shared radar timeline", () => {
  it("steps back from the newest observation in 10-min slots, at most 13", () => {
    const slots = buildRadarTimeline([series("dwd", 5, 30), series("msc", 6, 25, 2)]);
    expect(slots).toHaveLength(13);
    expect(slots.at(-1)!.time).toBe(T0 + 2 * 60_000);
    for (let i = 1; i < slots.length; i++) expect(slots[i].time - slots[i - 1].time).toBe(600_000);
    // DWD's newest (22:10) serves the 22:12 slot; MSC's 22:12 frame too.
    expect(slots.at(-1)!.frames.dwd!.time).toBe(T0);
    expect(slots.at(-1)!.frames.msc!.time).toBe(T0 + 2 * 60_000);
  });
  it("hides a provider whose newest frame is stale for a slot", () => {
    const slots = buildRadarTimeline([series("noaa", 2, 60), series("fmi", 5, 10, -40)]);
    expect(slots.at(-1)!.frames.noaa).toBeDefined();
    expect(slots.at(-1)!.frames.fmi).toBeUndefined();
  });
  it("is empty without frames", () => {
    expect(buildRadarTimeline([])).toEqual([]);
    expect(buildRadarTimeline([[], []])).toEqual([]);
  });
});

describe("legend provider in view", () => {
  const cov = (lat: number, lon: number): RadarProviderId | null => (lat > 50 && lon > 10 && lon < 15 ? "dwd" : null);
  it("prefers the composite under the centre, then any box in view, else none", () => {
    expect(radarProviderInView({ lat: 52.5, lon: 13.4 }, { west: 5, south: 45, east: 20, north: 56 }, cov)).toBe("dwd");
    expect(radarProviderInView({ lat: 48.8, lon: 2.3 }, { west: -2, south: 45, east: 8, north: 52 }, cov)).toBe("dwd");
    expect(radarProviderInView({ lat: 35.7, lon: 139.7 }, { west: 130, south: 30, east: 145, north: 40 }, cov)).toBeNull();
  });
});
