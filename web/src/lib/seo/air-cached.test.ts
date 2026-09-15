import { describe, it, expect, vi, beforeEach } from "vitest";

// The multi-year air-quality history is ~2.7 MB of raw hourly values per coordinate — over Next's
// 2 MB fetch-cache limit — so before v1.26.63 every ISR regeneration re-downloaded it. The
// aggregate now sits in the shared kv cache. These tests go through that cache on purpose with
// DIFFERENT arguments that round to the same key, so React's per-request `cache` cannot fake a hit.
const up = vi.hoisted(() => ({ calls: 0, next: null as unknown, fail: false }));
vi.mock("@/lib/forecast-server", () => ({
  getAirHistoryDirect: async () => {
    up.calls++;
    if (up.fail) throw new Error("429");
    return up.next;
  },
  getAirQualityExtended: async () => null,
  getForecastDirect: async () => null,
  getHistoryDirect: async () => null,
  getSnowDirect: async () => null,
}));
vi.mock("@/lib/flood-server", () => ({ getFloodData: async () => null, getFloodMembers: async () => null, getFloodDrivers: async () => null }));
vi.mock("@/lib/warnings/dispatch", () => ({ resolveWarnings: async () => [] }));

import { getAirHistoryCached, airHistoryKey } from "./air-cached";
import { __clearKvMem } from "@/lib/server/kv-cache";

const full = { hoursSampled: 43_000, startDate: "2021-01-01", endDate: "2026-09-14" };
const empty = { hoursSampled: 0, startDate: "2021-01-01", endDate: "2026-09-14" };

describe("getAirHistoryCached", () => {
  beforeEach(() => {
    __clearKvMem();
    up.calls = 0;
    up.fail = false;
    up.next = full;
  });

  it("keys a coordinate to three decimals", () => {
    expect(airHistoryKey(52.52, 13.405)).toBe("airhist:v1:52.520,13.405");
    expect(airHistoryKey(52.52004, 13.40496)).toBe("airhist:v1:52.520,13.405");
  });

  it("downloads the window once and serves the aggregate from the shared cache after that", async () => {
    expect(await getAirHistoryCached(52.52, 13.405)).toEqual(full);
    expect(await getAirHistoryCached(52.52004, 13.40496)).toEqual(full);
    expect(up.calls).toBe(1);
  });

  it("a different place is its own entry", async () => {
    await getAirHistoryCached(52.52, 13.405);
    await getAirHistoryCached(48.137, 11.575);
    expect(up.calls).toBe(2);
  });

  it("does not keep an empty aggregate — a transient gap must not stick for a week", async () => {
    up.next = empty;
    await getAirHistoryCached(40.1, 20.1);
    up.next = full;
    expect(await getAirHistoryCached(40.10001, 20.10001)).toEqual(full);
    expect(up.calls).toBe(2);
  });

  it("an upstream failure is null for the page and is not cached", async () => {
    up.fail = true;
    expect(await getAirHistoryCached(30.1, 10.1)).toBeNull();
    up.fail = false;
    expect(await getAirHistoryCached(30.10001, 10.10001)).toEqual(full);
    expect(up.calls).toBe(2);
  });
});
