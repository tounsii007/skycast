import { describe, it, expect, vi, beforeEach } from "vitest";

// The multi-year air-quality history is ~2.7 MB of raw hourly values per coordinate — over Next's
// 2 MB fetch-cache limit — so before v1.26.63 every ISR regeneration re-downloaded it. The
// aggregate now sits in the shared kv cache. These tests go through that cache on purpose with
// DIFFERENT arguments that round to the same key, so React's per-request `cache` cannot fake a hit.
const AIR_EXT_GOOD = {
  current: { aqi: 42, pm25: 8, pm10: 14 },
  hours: Array.from({ length: 12 }, (_, i) => ({ t: `2026-09-17T0${i % 10}:00`, usAqi: 40 + i, pm25: 7 })),
};
const FC_GOOD = {
  current: { temperature: 18, weatherCode: 1 },
  hourly: Array.from({ length: 12 }, (_, i) => ({ time: `2026-09-17T0${i % 10}:00`, temperature: 15 + i, weatherCode: 1 })),
  daily: Array.from({ length: 5 }, (_, i) => ({ date: `2026-09-1${i}`, tempMax: 20, tempMin: 10, weatherCode: 1 })),
};
const up = vi.hoisted(() => ({ calls: 0, next: null as unknown, fail: false, extFail: false, ext: null as unknown, fcFail: false, fc: null as unknown }));
vi.mock("@/lib/forecast-server", () => ({
  getAirHistoryDirect: async () => {
    up.calls++;
    if (up.fail) throw new Error("429");
    return up.next;
  },
  getAirQualityExtended: async () => {
    if (up.extFail) throw new Error("429");
    return up.ext;
  },
  getForecastDirect: async () => {
    if (up.fcFail) throw new Error("both upstreams down");
    return up.fc;
  },
  getHistoryDirect: async () => null,
  getSnowDirect: async () => null,
}));
vi.mock("@/lib/flood-server", () => ({ getFloodData: async () => null, getFloodMembers: async () => null, getFloodDrivers: async () => null }));
vi.mock("@/lib/warnings/dispatch", () => ({ resolveWarnings: async () => [] }));

import { getAirExtCached, getForecastCached, getAirHistoryCached, airHistoryKey } from "./air-cached";
import { hasAirQualityData, hasForecastData } from "./data-quality";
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

// ── upstream blip must not de-index a city ──────────────────────────────────────────────────
// Measured live 17.09.2026: 79 of 80 sampled /air-quality/* URLs answered noindex, and 4 of 12 a
// few minutes later. The ISR entry freezes whatever the gate decided for 30 minutes, so a crawl
// during an Open-Meteo blip costs the index slot. getAirExtCached therefore mirrors a good
// reading into the kv cache and serves it when the fetch throws.
describe("getAirExtCached — an upstream blip must not de-index the city", () => {
  beforeEach(() => {
    __clearKvMem();
    up.extFail = false;
    up.ext = AIR_EXT_GOOD;
  });

  it("serves the last good reading when the fetch throws, so the gate stays indexable", async () => {
    expect(hasAirQualityData(await getAirExtCached(52.1, 13.1))).toBe(true);
    up.extFail = true;
    // Different coordinates → its own React-cache entry AND its own kv key: nothing to fall back on.
    expect(await getAirExtCached(52.2, 13.2), "no last-good value for these coordinates yet").toBeNull();
    expect(hasAirQualityData(await getAirExtCached(52.1, 13.1)), "a blip must not turn a known-good city thin").toBe(true);
  });

  it("returns null for a city that never produced a reading — the permanent no-coverage case", async () => {
    up.extFail = true;
    expect(await getAirExtCached(-70.5, 12.5)).toBeNull();
  });
});

// The same rule on the family that matters most: live audit 17.09.2026 found 31 of 340 sampled
// /weather URLs noindex — Aix-en-Provence, Tyler, Deerfield Beach — because both forecast upstreams
// blipped while the page was regenerating.
describe("getForecastCached — a blip must not de-index a city page", () => {
  beforeEach(() => {
    __clearKvMem();
    up.fcFail = false;
    up.fc = FC_GOOD;
  });

  it("serves the last good forecast when both upstreams fail", async () => {
    expect(hasForecastData(await getForecastCached(48.1, 11.1))).toBe(true);
    up.fcFail = true;
    expect(await getForecastCached(48.2, 11.2), "nothing cached for these coordinates").toBeNull();
    expect(hasForecastData(await getForecastCached(48.1, 11.1)), "a blip must not de-index the city").toBe(true);
  });

  it("never caches an incomplete forecast as the last good one", async () => {
    up.fc = { current: { temperature: 18, weatherCode: 1 }, hourly: [], daily: [] };
    expect(hasForecastData(await getForecastCached(49.5, 9.5))).toBe(false);
    up.fcFail = true;
    expect(await getForecastCached(49.5, 9.5)).toBeNull();
  });
});
