import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the heavy climate layer so the server module's CACHE + RETRY control flow is
// testable without real ERA5 pulls. ClimateFetchError must be a real class (the retry
// check uses `instanceof`); getClimate/getClimateTrend/mapClimate are stubs.
vi.mock("./climate", () => ({
  getClimate: vi.fn(),
  getClimateTrend: vi.fn(),
  mapClimate: vi.fn(),
  ClimateFetchError: class ClimateFetchError extends Error {
    status: number;
    constructor(status: number) {
      super(`climate_${status}`);
      this.status = status;
    }
  },
}));

import { getClimate, getClimateTrend, ClimateFetchError } from "./climate";
import { getClimateBrief, getClimateBriefDirect, getClimateTrendBrief, __clearClimateBriefCache } from "./climate-server";
import { __clearKvMem, cacheSet } from "@/lib/server/kv-cache";

const gc = vi.mocked(getClimate);
const gt = vi.mocked(getClimateTrend);
const CLIMATE = { marker: "clim" } as never;
const PAST = 2000; // safely < current year
const CUR = new Date().getUTCFullYear();

beforeEach(() => {
  __clearClimateBriefCache(); // L1 in-process Map
  __clearKvMem(); // L2 shared kv-cache — else a prior test's brief (same rounded key) leaks in
  gc.mockReset();
  gt.mockReset();
});

describe("getClimateBrief — warm cache", () => {
  it("computes once, then serves the cached brief for the same key", async () => {
    gc.mockResolvedValue(CLIMATE);
    const a = await getClimateBrief("o", 52.5, 13.4, PAST);
    const b = await getClimateBrief("o", 52.5, 13.4, PAST);
    expect(gc).toHaveBeenCalledTimes(1);
    expect(b).toBe(a);
    expect(a.computedAt).toBeTruthy();
  });

  it("`force` bypasses the cache and recomputes (fresh computedAt)", async () => {
    gc.mockResolvedValue(CLIMATE);
    await getClimateBrief("o", 1, 1, PAST);
    await getClimateBrief("o", 1, 1, PAST, undefined, true);
    expect(gc).toHaveBeenCalledTimes(2);
  });

  it("caches the `core` fast brief under a SEPARATE key (never overwrites the full one)", async () => {
    gc.mockResolvedValue(CLIMATE);
    await getClimateBrief("o", 5, 5, PAST, undefined, false, false); // full
    await getClimateBrief("o", 5, 5, PAST, undefined, false, true); // core
    expect(gc).toHaveBeenCalledTimes(2); // distinct keys → two computes
    // both are now cached independently
    gc.mockClear();
    await getClimateBrief("o", 5, 5, PAST, undefined, false, false);
    await getClimateBrief("o", 5, 5, PAST, undefined, false, true);
    expect(gc).not.toHaveBeenCalled();
  });

  it("rounds the coordinate to 3 dp for the cache key (near-identical coords share a brief)", async () => {
    gc.mockResolvedValue(CLIMATE);
    await getClimateBrief("o", 52.50041, 13.40012, PAST);
    await getClimateBrief("o", 52.50038, 13.39985, PAST); // same to 3dp
    expect(gc).toHaveBeenCalledTimes(1);
  });
});

describe("getClimateBrief — retry / error handling", () => {
  it("always gives the climate layer a hard-deadline signal", async () => {
    gc.mockImplementation(async (_lat, _lon, _year, signal) => {
      expect(signal).toBeInstanceOf(AbortSignal);
      expect(signal?.aborted).toBe(false);
      return CLIMATE;
    });

    await getClimateBrief("o", 14, 14, PAST);
    expect(gc).toHaveBeenCalledTimes(1);
  });

  it("composes the caller abort signal with its own deadline", async () => {
    const caller = new AbortController();
    gc.mockImplementation(async (_lat, _lon, _year, signal) => {
      caller.abort();
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(signal?.aborted).toBe(true);
      throw signal?.reason;
    });

    await expect(getClimateBrief("o", 15, 15, PAST, caller.signal)).rejects.toThrow(/abort/i);
    expect(gc).toHaveBeenCalledTimes(1);
  });

  it("retries a transient 429 and succeeds", async () => {
    gc.mockRejectedValueOnce(new ClimateFetchError(429)).mockResolvedValueOnce(CLIMATE);
    const brief = await getClimateBrief("o", 10, 10, PAST);
    expect(brief.computedAt).toBeTruthy();
    expect(gc).toHaveBeenCalledTimes(2);
  });

  it("retries 5xx too, then gives up after the last attempt", async () => {
    gc.mockRejectedValue(new ClimateFetchError(503));
    await expect(getClimateBrief("o", 11, 11, PAST)).rejects.toThrow(/climate_503/);
    expect(gc).toHaveBeenCalledTimes(3); // delays = [0,700,1800] → 3 attempts
  });

  it("does NOT retry a non-retriable error (e.g. 400 bad coords)", async () => {
    gc.mockRejectedValue(new ClimateFetchError(400));
    await expect(getClimateBrief("o", 12, 12, PAST)).rejects.toThrow(/climate_400/);
    expect(gc).toHaveBeenCalledTimes(1);
  });

  it("throws AbortError and never calls getClimate when the signal is already aborted", async () => {
    gc.mockResolvedValue(CLIMATE);
    const ac = new AbortController();
    ac.abort();
    await expect(getClimateBrief("o", 13, 13, PAST, ac.signal)).rejects.toThrow(/abort/i);
    expect(gc).not.toHaveBeenCalled();
  });

  it("caches the current-year brief too (short TTL, still a warm hit within the window)", async () => {
    gc.mockResolvedValue(CLIMATE);
    await getClimateBrief("o", 9, 9, CUR);
    await getClimateBrief("o", 9, 9, CUR);
    expect(gc).toHaveBeenCalledTimes(1);
  });
});

describe("getClimateTrendBrief", () => {
  it("caches a real trend and reuses it", async () => {
    gt.mockResolvedValue({ slope: 0.02 } as never);
    const a = await getClimateTrendBrief("o", 1, 2);
    const b = await getClimateTrendBrief("o", 1, 2);
    expect(gt).toHaveBeenCalledTimes(1);
    expect(b).toBe(a);
    expect(a.trend).toEqual({ slope: 0.02 });
  });

  it("still returns (trend=null) when the upstream throttles the pull", async () => {
    gt.mockResolvedValue(null as never);
    const brief = await getClimateTrendBrief("o", 3, 4);
    expect(brief.trend).toBeNull();
    expect(brief.computedAt).toBeTruthy();
  });
});

describe("climate brief — negative cache (throttle protection)", () => {
  it("getClimateBrief negative-caches a transient 429 so the NEXT render skips the retry storm", async () => {
    gc.mockRejectedValue(new ClimateFetchError(429));
    await expect(getClimateBrief("o", 50, 10, PAST)).rejects.toThrow(); // exhausts retries → sets the marker
    expect(gc).toHaveBeenCalledTimes(3);
    gc.mockClear();
    // Second streamed render during the same throttle window: fast-fail via the marker, NO retry storm.
    await expect(getClimateBrief("o", 50, 10, PAST)).rejects.toBeInstanceOf(ClimateFetchError);
    expect(gc).not.toHaveBeenCalled();
  });

  it("getClimateBriefDirect (best-time path) fast-fails on a negative-cached coord — no upstream pull", async () => {
    // getClimateBriefDirect keys as `${lat}...,${year}:d`. Seed a recent transient failure for it.
    await cacheSet("clim-miss:40.000,25.000,2020:d", 1, 120);
    await expect(getClimateBriefDirect(40, 25, 2020)).rejects.toBeInstanceOf(ClimateFetchError);
  });
});
