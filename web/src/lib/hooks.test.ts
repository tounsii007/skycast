// @vitest-environment jsdom
import { renderHook, waitFor, act } from "@testing-library/react";
import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { createElement, type ReactNode } from "react";
import { LegacyWeatherRequestsProvider } from "./legacy-weather-requests";

// The three data-fetch hooks lean on a MODULE-LEVEL, per-coordinate TTL cache
// (MEM_TTL_MS = 60_000) plus a stale-while-error fallback in localStorage. The
// upstream fetchers (getForecast / getAirQuality / getBriefsForCoords) are the
// only seam these hooks touch, so we stub them with vi.fn() and drive every
// branch deterministically. The cache is process-wide and survives between
// tests, so each test uses a UNIQUE coordinate and we advance fake time past the
// TTL in beforeEach — that guarantees no entry written by an earlier test is
// still "fresh" when the next one reads, keeping the suite order-independent.

const { getForecast, getAirQuality, getBriefsForCoords, getFlugwetter, getHistory, getLongrange } = vi.hoisted(() => ({
  getForecast: vi.fn(),
  getAirQuality: vi.fn(),
  getBriefsForCoords: vi.fn(),
  getFlugwetter: vi.fn(),
  getHistory: vi.fn(),
  getLongrange: vi.fn(),
}));

vi.mock("@/lib/open-meteo", () => ({
  getForecast,
  getAirQuality,
  getBriefsForCoords,
}));

vi.mock("@/lib/flugwetter", () => ({ getFlugwetter }));
vi.mock("@/lib/history", () => ({ getHistory }));
vi.mock("@/lib/longrange", () => ({ getLongrange }));

import {
  primeForecast,
  useForecast,
  useAirQuality,
  useDestinationBriefs,
  useFlugwetter,
  useHistory,
  useLongrange,
} from "./hooks";
import type { Destination } from "./travel-data";
import type { AirQuality, Forecast } from "./types";
import type { CurrentBrief } from "./open-meteo";
import { WeatherRateLimitError } from "./example-weather";

/* ------------------------------- fixtures -------------------------------- */

// A coordinate counter so every test (and every `it`) addresses a fresh cache
// key — the in-memory cache is module-level and namespaced by coordinate, so a
// unique lat/lon is its own isolated cache slot.
let coordSeq = 0;
function freshCoord(): { lat: number; lon: number } {
  coordSeq += 1;
  // Keep three decimals stable (the hook keys on `.toFixed(3)`).
  return { lat: 10 + coordSeq * 0.01, lon: 20 + coordSeq * 0.01 };
}

function makeBrief(temp: number): CurrentBrief {
  return {
    temperature: temp,
    apparentTemperature: temp,
    weatherCode: 1,
    isDay: true,
    windSpeed: 5,
    humidity: 50,
    cloudCover: 50,
    uvIndexMax: 3,
    precipProbMax: 10,
    tempMax: temp + 2,
    tempMin: temp - 2,
    timezone: "UTC",
  };
}

function makeDest(name: string, lat: number, lon: number): Destination {
  return { name, country: "X", countryCode: "XX", lat, lon };
}

function makeForecast(temp: number): Forecast {
  return {
    latitude: 1,
    longitude: 2,
    timezone: "UTC",
    current: {
      time: "2026-06-18T12:00",
      temperature: temp,
      apparentTemperature: temp,
      weatherCode: 1,
      isDay: true,
      windSpeed: 5,
      windDirection: 180,
      windGusts: 10,
      humidity: 50,
      pressure: 1013,
      precipitation: 0,
      cloudCover: 20,
      uvIndex: 3,
      visibility: 20000,
    },
    hourly: [],
    daily: [],
  };
}

function makeAir(aqi: number): AirQuality {
  return {
    time: "2026-06-18T12:00",
    aqi,
    euAqi: null,
    pm25: 5,
    pm10: 8,
    ozone: 30,
    no2: 10,
    so2: 2,
    co: 100,
    dust: 0,
    pollen: {},
  };
}

// This environment's built-in localStorage (Node's --localstorage-file, started
// without a valid path) is non-functional — getItem/setItem/removeItem all throw
// or no-op, and the hooks' own try/catch swallows that. The stale-while-error
// branches need a REAL store to seed a fixture into, so install a tiny in-memory
// Storage stub for the duration of the suite. (The hooks read/write
// "weathervio.lastForecast" / "weathervio.lastAir".)
function makeStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (k: string) => (map.has(k) ? map.get(k)! : null),
    key: (i: number) => Array.from(map.keys())[i] ?? null,
    removeItem: (k: string) => void map.delete(k),
    setItem: (k: string, v: string) => void map.set(k, String(v)),
  } as Storage;
}

beforeEach(() => {
  getForecast.mockReset();
  getHistory.mockReset();
  getLongrange.mockReset();
  getAirQuality.mockReset();
  getBriefsForCoords.mockReset();
  getFlugwetter.mockReset();
  // Fresh, working localStorage per test so a prior test's persisted forecast/air
  // can't leak into the stale-while-error assertions.
  vi.stubGlobal("localStorage", makeStorage());
  // Real timers by default; cache isolation is provided by unique coordinates.
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/* --------------------------- useDestinationBriefs ------------------------ */

describe("useDestinationBriefs", () => {
  it("keeps secondary places browsable without requesting legacy weather in the controlled profile", async () => {
    const { lat, lon } = freshCoord();
    const wrapper = ({ children }: { children: ReactNode }) =>
      createElement(LegacyWeatherRequestsProvider, { enabled: false, children });
    const { result } = renderHook(() => ({
      briefs: useDestinationBriefs([{ name: "Fixture", country: "Germany", countryCode: "DE", lat, lon }]),
      air: useAirQuality(lat, lon),
    }), { wrapper });
    await act(async () => { result.current.air.retry(); });
    expect(result.current.briefs).toEqual({ data: [], loading: false, rateLimited: false });
    expect(result.current.air).toMatchObject({ data: null, loading: false, error: "air_data_unavailable", stale: null });
    expect(getBriefsForCoords).not.toHaveBeenCalled();
    expect(getAirQuality).not.toHaveBeenCalled();
  });
  it("retries throttled batches and reports recovery without exposing synthetic briefs", async () => {
    vi.useFakeTimers();
    const { lat, lon } = freshCoord();
    const dests = [makeDest("Berlin", lat, lon)];
    getBriefsForCoords.mockRejectedValueOnce(new WeatherRateLimitError("rate_limited", 30_000))
      .mockResolvedValueOnce([makeBrief(22)]);
    const { result } = renderHook(() => useDestinationBriefs(dests));
    await act(async () => { await vi.advanceTimersByTimeAsync(0); });
    expect(result.current).toMatchObject({ rateLimited: true, loading: false, data: [] });
    await act(async () => { await vi.advanceTimersByTimeAsync(30_000); });
    expect(result.current).toMatchObject({ rateLimited: false, data: [{ brief: { temperature: 22 } }] });
  });

  it("pairs each brief back to its destination by index, then exposes loading→data", async () => {
    const { lat, lon } = freshCoord();
    const dests = [
      makeDest("A", lat, lon),
      makeDest("B", lat + 1, lon + 1),
    ];
    getBriefsForCoords.mockResolvedValue([makeBrief(10), makeBrief(20)]);

    const { result } = renderHook(() => useDestinationBriefs(dests));

    // Initial render is loading with no rows.
    expect(result.current.loading).toBe(true);
    expect(result.current.data).toEqual([]);

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.data).toHaveLength(2);
    expect(result.current.data[0].dest.name).toBe("A");
    expect(result.current.data[0].brief.temperature).toBe(10);
    expect(result.current.data[1].dest.name).toBe("B");
    expect(result.current.data[1].brief.temperature).toBe(20);
    // Coordinates are forwarded as parallel lat/lon arrays.
    expect(getBriefsForCoords).toHaveBeenCalledWith(
      [lat, lat + 1],
      [lon, lon + 1],
      expect.any(Object),
    );
  });

  it("tolerates a SHORTER briefs array — only overlapping indices survive", async () => {
    const { lat, lon } = freshCoord();
    const dests = [
      makeDest("A", lat, lon),
      makeDest("B", lat + 1, lon + 1),
      makeDest("C", lat + 2, lon + 2),
    ];
    // Upstream returned only TWO briefs for THREE destinations.
    getBriefsForCoords.mockResolvedValue([makeBrief(10), makeBrief(20)]);

    const { result } = renderHook(() => useDestinationBriefs(dests));
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.data).toHaveLength(2);
    expect(result.current.data.map((r) => r.dest.name)).toEqual(["A", "B"]);
  });

  it("handles an empty dests list (still resolves to no rows, not loading)", async () => {
    getBriefsForCoords.mockResolvedValue([]);
    const { result } = renderHook(() => useDestinationBriefs([]));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data).toEqual([]);
    expect(getBriefsForCoords).not.toHaveBeenCalled();
  });

  it("reuses brief data with the current destination labels", async () => {
    const { lat, lon } = freshCoord();
    const original = makeDest("Vienna", lat, lon);
    getBriefsForCoords.mockResolvedValue([makeBrief(10)]);
    const { result, rerender } = renderHook(({ dest }) => useDestinationBriefs([dest]), { initialProps: { dest: original } });
    await waitFor(() => expect(result.current.data[0]?.dest.name).toBe("Vienna"));
    rerender({ dest: { ...original, name: "Wien" } });
    expect(result.current.data[0]?.dest.name).toBe("Wien");
    expect(getBriefsForCoords).toHaveBeenCalledOnce();
  });

  it("reuses the cached batch for the SAME coordinate key without refetching (within TTL)", async () => {
    const { lat, lon } = freshCoord();
    const dests = [makeDest("A", lat, lon), makeDest("B", lat + 1, lon + 1)];
    getBriefsForCoords.mockResolvedValue([makeBrief(10), makeBrief(20)]);

    const first = renderHook(() => useDestinationBriefs(dests));
    await waitFor(() => expect(first.result.current.loading).toBe(false));
    expect(getBriefsForCoords).toHaveBeenCalledTimes(1);

    // A SECOND hook with the identical destination set (same coord key) should
    // serve the module-level cache and NOT call the fetcher again.
    const second = renderHook(() => useDestinationBriefs(dests));
    await waitFor(() => expect(second.result.current.loading).toBe(false));

    expect(second.result.current.data).toHaveLength(2);
    expect(second.result.current.data[1].brief.temperature).toBe(20);
    expect(getBriefsForCoords).toHaveBeenCalledTimes(1); // still once
  });

  it("on fetch rejection, data becomes [] and loading false", async () => {
    const { lat, lon } = freshCoord();
    const dests = [makeDest("A", lat, lon)];
    getBriefsForCoords.mockRejectedValue(new Error("boom"));

    const { result } = renderHook(() => useDestinationBriefs(dests));
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.data).toEqual([]);
  });
});

/* -------------------------------- useForecast ---------------------------- */

describe("useForecast", () => {
  it("keeps local examples until live weather returns and honors the provider retry time", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-23T23:05:00Z"));
    const { lat, lon } = freshCoord();
    getForecast.mockRejectedValueOnce(new WeatherRateLimitError("rate_limited", 75_000))
      .mockRejectedValueOnce(new Error("upstream_timeout"))
      .mockResolvedValueOnce(makeForecast(29));
    const { result } = renderHook(() => useForecast(lat, lon, "Europe/Berlin"));

    await act(async () => { await vi.advanceTimersByTimeAsync(0); });
    expect(result.current.data).toMatchObject({ example: true, latitude: lat, longitude: lon, timezone: "Europe/Berlin" });
    expect(result.current.data?.daily[0].date).toBe("2026-11-24");
    const sample = result.current.data;
    expect(localStorage.getItem("weathervio.lastForecast")).toBeNull();

    await act(async () => { await vi.advanceTimersByTimeAsync(74_999); });
    expect(getForecast).toHaveBeenCalledTimes(1);
    await act(async () => { await vi.advanceTimersByTimeAsync(1); });
    expect(getForecast).toHaveBeenCalledTimes(2);
    expect(result.current.data).toBe(sample);
    expect(localStorage.getItem("weathervio.lastForecast")).toBeNull();

    await act(async () => { await vi.advanceTimersByTimeAsync(60_000); });
    expect(getForecast).toHaveBeenCalledTimes(3);
    expect(result.current.data?.example).toBeUndefined();
    expect(result.current.data?.current.temperature).toBe(29);
  });

  it("auto-retries after a normal upstream failure, not only rate limits", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-23T23:05:00Z"));
    const { lat, lon } = freshCoord();
    getForecast.mockRejectedValueOnce(new Error("upstream_timeout"))
      .mockResolvedValueOnce(makeForecast(21));
    const { result } = renderHook(() => useForecast(lat, lon, "Europe/Berlin"));
    await act(async () => { await vi.advanceTimersByTimeAsync(0); });
    expect(result.current.error).toBe("upstream_timeout");
    expect(result.current.errorKind).toBe("timeout");
    expect(result.current.retryAt).toBe(Date.now() + 60_000);
    await act(async () => { await vi.advanceTimersByTimeAsync(59_999); });
    expect(getForecast).toHaveBeenCalledTimes(1);
    await act(async () => { await vi.advanceTimersByTimeAsync(1); });
    expect(getForecast).toHaveBeenCalledTimes(2);
    expect(result.current.error).toBeNull();
    expect(result.current.data?.current.temperature).toBe(21);
  });

  it("shows coordinate-specific examples when throttling is reported with a stale forecast", async () => {
    const first = freshCoord(), second = freshCoord();
    getForecast.mockResolvedValue({
      ...makeForecast(99),
      provenance: { status: "stale", checkedAt: "2026-11-23T12:00:00Z", rateLimitedForMs: 60_000 },
    });
    const { result, rerender } = renderHook(({ lat, lon }) => useForecast(lat, lon), { initialProps: first });
    await waitFor(() => expect(result.current.data).toMatchObject({ example: true, latitude: first.lat, longitude: first.lon }));
    rerender(second);
    expect(result.current.data).toBeNull();
    await waitFor(() => expect(result.current.data).toMatchObject({ example: true, latitude: second.lat, longitude: second.lon }));
    expect(result.current.stale).toBeNull();
  });

  it("does not show the previous city's forecast while a new city is loading", async () => {
    const first = freshCoord(), second = freshCoord();
    let provideNext!: (value: Forecast) => void;
    getForecast.mockResolvedValueOnce(makeForecast(15))
      .mockImplementationOnce(() => new Promise<Forecast>(resolve => { provideNext = resolve; }));
    const { result, rerender } = renderHook(({ lat, lon }) => useForecast(lat, lon), { initialProps: first });
    await waitFor(() => expect(result.current.data?.current.temperature).toBe(15));
    rerender(second);
    expect(result.current).toMatchObject({ data: null, loading: true, stale: null });
    await waitFor(() => expect(getForecast).toHaveBeenCalledTimes(2));
    await act(async () => provideNext(makeForecast(22)));
    expect(result.current.data?.current.temperature).toBe(22);
  });

  it("requests the forecast again when the location's time zone becomes known", async () => {
    const { lat, lon } = freshCoord();
    getForecast.mockResolvedValueOnce(makeForecast(15)).mockResolvedValueOnce({ ...makeForecast(15), timezone: "America/New_York" });
    const { result, rerender } = renderHook(({ zone }) => useForecast(lat, lon, zone), { initialProps: { zone: "auto" } });
    await waitFor(() => expect(result.current.data?.timezone).toBe("UTC"));
    rerender({ zone: "America/New_York" });
    await waitFor(() => expect(result.current.data?.timezone).toBe("America/New_York"));
    expect(getForecast).toHaveBeenLastCalledWith(lat, lon, expect.any(AbortSignal), "America/New_York");
  });

  it("shows server fallback data with its original timestamp and leaves local persistence alone", async () => {
    const { lat, lon } = freshCoord();
    const checkedAt = "2026-06-18T12:00:00Z";
    getForecast.mockResolvedValue({ ...makeForecast(15), provenance: { status: "stale", checkedAt } });
    const { result } = renderHook(() => useForecast(lat, lon));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data).toBeNull();
    expect(result.current.error).toBe("upstream_unavailable");
    expect(result.current.stale?.ts).toBe(Date.parse(checkedAt));
    expect(localStorage.getItem("weathervio.lastForecast")).toBeNull();
  });

  it("success path: returns data, clears loading, no error", async () => {
    const { lat, lon } = freshCoord();
    getForecast.mockResolvedValue(makeForecast(15));

    const { result } = renderHook(() => useForecast(lat, lon));

    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.data?.current.temperature).toBe(15);
    expect(result.current.error).toBeNull();
    expect(result.current.stale).toBeNull();
    expect(getForecast).toHaveBeenCalledTimes(1);
  });

  it("a remount within the TTL serves the cache (getForecast called once)", async () => {
    const { lat, lon } = freshCoord();
    getForecast.mockResolvedValue(makeForecast(15));

    const first = renderHook(() => useForecast(lat, lon));
    await waitFor(() => expect(first.result.current.loading).toBe(false));
    expect(getForecast).toHaveBeenCalledTimes(1);
    first.unmount();

    // Remount at the same coordinate within 60s → cache hit, no second fetch.
    const second = renderHook(() => useForecast(lat, lon));
    await waitFor(() => expect(second.result.current.loading).toBe(false));

    expect(second.result.current.data?.current.temperature).toBe(15);
    expect(getForecast).toHaveBeenCalledTimes(1);
  });

  it("retry() evicts the cache and refetches (call count increases)", async () => {
    const { lat, lon } = freshCoord();
    getForecast
      .mockResolvedValueOnce(makeForecast(15))
      .mockResolvedValueOnce(makeForecast(99));

    const { result } = renderHook(() => useForecast(lat, lon));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data?.current.temperature).toBe(15);
    expect(getForecast).toHaveBeenCalledTimes(1);

    act(() => result.current.retry());

    await waitFor(() => expect(result.current.data?.current.temperature).toBe(99));
    expect(getForecast).toHaveBeenCalledTimes(2);
  });

  it("expired cache (past TTL) is evicted on read and refetched", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
    const { lat, lon } = freshCoord();
    getForecast.mockResolvedValue(makeForecast(15));

    const first = renderHook(() => useForecast(lat, lon));
    await act(async () => {
      await vi.runAllTimersAsync();
    });
    expect(first.result.current.data?.current.temperature).toBe(15);
    expect(getForecast).toHaveBeenCalledTimes(1);
    first.unmount();

    // Advance well past the 60s freshness window — the cache entry is now stale
    // and is evicted on read, forcing a fresh fetch on the next mount.
    vi.setSystemTime(61_000);
    renderHook(() => useForecast(lat, lon));
    await act(async () => {
      await vi.runAllTimersAsync();
    });
    expect(getForecast).toHaveBeenCalledTimes(2);
  });

  it("bounds the memory cache across many recently viewed locations", async () => {
    getForecast.mockResolvedValue(makeForecast(15));
    for (let i = 0; i < 97; i++) await primeForecast(-70 + i * 0.003, 5);
    expect(getForecast).toHaveBeenCalledTimes(97);
    await primeForecast(-70, 5);
    expect(getForecast).toHaveBeenCalledTimes(98);
  });

  it("on error WITH a matching localStorage entry, stale is populated and error is set", async () => {
    const { lat, lon } = freshCoord();
    const coordKey = `${lat.toFixed(3)},${lon.toFixed(3)}`;
    const staleForecast = makeForecast(7);
    const ts = Date.now() - 3_600_000;
    localStorage.setItem(
      "weathervio.lastForecast",
      JSON.stringify({ coordKey, forecast: staleForecast, ts }),
    );
    getForecast.mockRejectedValue(new Error("offline"));

    const { result } = renderHook(() => useForecast(lat, lon));
    await waitFor(() => expect(result.current.error).not.toBeNull());

    expect(result.current.error).toBe("offline");
    expect(result.current.data).toBeNull();
    expect(result.current.stale).not.toBeNull();
    expect(result.current.stale?.forecast.current.temperature).toBe(7);
    expect(result.current.stale?.ts).toBe(ts);
  });

  it("expires the persisted forecast after 24 hours", async () => {
    const { lat, lon } = freshCoord();
    const coordKey = `${lat.toFixed(3)},${lon.toFixed(3)}`;
    localStorage.setItem("weathervio.lastForecast", JSON.stringify({
      coordKey, forecast: makeForecast(7), ts: Date.now() - 25 * 60 * 60 * 1000,
    }));
    getForecast.mockRejectedValue(new Error("offline"));
    const { result } = renderHook(() => useForecast(lat, lon));
    await waitFor(() => expect(result.current.error).toBe("offline"));
    expect(result.current.stale).toBeNull();
  });

  it("rejects a saved forecast with missing display fields", async () => {
    const { lat, lon } = freshCoord();
    const coordKey = `${lat.toFixed(3)},${lon.toFixed(3)}`;
    localStorage.setItem("weathervio.lastForecast", JSON.stringify({ coordKey, forecast: {}, ts: Date.now() }));
    getForecast.mockRejectedValue(new Error("offline"));
    const { result } = renderHook(() => useForecast(lat, lon));
    await waitFor(() => expect(result.current.error).toBe("offline"));
    expect(result.current.stale).toBeNull();
  });

  it("on error WITHOUT a matching localStorage entry, stale stays null", async () => {
    const { lat, lon } = freshCoord();
    // localStorage holds a DIFFERENT coordinate's forecast → must not be served.
    localStorage.setItem(
      "weathervio.lastForecast",
      JSON.stringify({ coordKey: "0.000,0.000", forecast: makeForecast(7), ts: 1 }),
    );
    getForecast.mockRejectedValue(new Error("offline"));

    const { result } = renderHook(() => useForecast(lat, lon));
    await waitFor(() => expect(result.current.error).not.toBeNull());

    expect(result.current.stale).toBeNull();
  });
});

/* ------------------------------- useAirQuality --------------------------- */

describe("useAirQuality", () => {
  it("keeps valid cache data when a successful response has no air readings", async () => {
    const { lat, lon } = freshCoord();
    getAirQuality.mockResolvedValueOnce(makeAir(80)).mockResolvedValueOnce({
      ...makeAir(0), availability: { aqi: false, pollen: false },
    });
    const { result } = renderHook(() => useAirQuality(lat, lon));
    await waitFor(() => expect(result.current.data?.aqi).toBe(80));
    const saved = localStorage.getItem("weathervio.lastAir");
    act(() => result.current.retry());
    await waitFor(() => expect(result.current.stale?.air.aqi).toBe(80));
    expect(localStorage.getItem("weathervio.lastAir")).toBe(saved);
  });

  it("clears the previous location's air readings before the new request finishes", async () => {
    const first = freshCoord(), second = freshCoord();
    let provideNext!: (value: AirQuality) => void;
    getAirQuality.mockResolvedValueOnce(makeAir(80))
      .mockImplementationOnce(() => new Promise<AirQuality>(resolve => { provideNext = resolve; }));
    const { result, rerender } = renderHook(({ lat, lon }) => useAirQuality(lat, lon), { initialProps: first });
    await waitFor(() => expect(result.current.data?.aqi).toBe(80));
    rerender(second);
    expect(result.current).toMatchObject({ data: null, loading: true, stale: null });
    await waitFor(() => expect(getAirQuality).toHaveBeenCalledTimes(2));
    await act(async () => provideNext(makeAir(15)));
    expect(result.current.data?.aqi).toBe(15);
  });

  it("surfaces a server-side last-good response with its original timestamp instead of persisting it as fresh", async () => {
    const { lat, lon } = freshCoord();
    const checkedAt = '2026-11-22T07:00:00Z';
    getAirQuality.mockResolvedValue({...makeAir(0), provenance:{status:'stale',checkedAt}});
    const { result } = renderHook(() => useAirQuality(lat, lon));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data).toBeNull();
    expect(result.current.stale?.ts).toBe(Date.parse(checkedAt));
    expect(localStorage.getItem('weathervio.lastAir')).toBeNull();
  });
  it("success path: returns data, clears loading, no error", async () => {
    const { lat, lon } = freshCoord();
    getAirQuality.mockResolvedValue(makeAir(42));

    const { result } = renderHook(() => useAirQuality(lat, lon));

    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.data?.aqi).toBe(42);
    expect(result.current.error).toBeNull();
    expect(result.current.stale).toBeNull();
    expect(getAirQuality).toHaveBeenCalledTimes(1);
  });

  it("a remount within the TTL serves the cache (getAirQuality called once)", async () => {
    const { lat, lon } = freshCoord();
    getAirQuality.mockResolvedValue(makeAir(42));

    const first = renderHook(() => useAirQuality(lat, lon));
    await waitFor(() => expect(first.result.current.loading).toBe(false));
    expect(getAirQuality).toHaveBeenCalledTimes(1);
    first.unmount();

    const second = renderHook(() => useAirQuality(lat, lon));
    await waitFor(() => expect(second.result.current.loading).toBe(false));

    expect(second.result.current.data?.aqi).toBe(42);
    expect(getAirQuality).toHaveBeenCalledTimes(1);
  });

  it("retry() evicts the cache and refetches (call count increases)", async () => {
    const { lat, lon } = freshCoord();
    getAirQuality
      .mockResolvedValueOnce(makeAir(42))
      .mockResolvedValueOnce(makeAir(7));

    const { result } = renderHook(() => useAirQuality(lat, lon));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data?.aqi).toBe(42);

    act(() => result.current.retry());

    await waitFor(() => expect(result.current.data?.aqi).toBe(7));
    expect(getAirQuality).toHaveBeenCalledTimes(2);
  });

  it("on error WITH a matching localStorage entry, stale is populated and error is set", async () => {
    const { lat, lon } = freshCoord();
    const coordKey = `${lat.toFixed(3)},${lon.toFixed(3)}`;
    const ts = Date.now() - 3_600_000;
    localStorage.setItem(
      "weathervio.lastAir",
      JSON.stringify({ coordKey, air: makeAir(88), ts }),
    );
    getAirQuality.mockRejectedValue(new Error("air offline"));

    const { result } = renderHook(() => useAirQuality(lat, lon));
    await waitFor(() => expect(result.current.error).not.toBeNull());

    expect(result.current.error).toBe("air offline");
    expect(result.current.data).toBeNull();
    expect(result.current.stale?.air.aqi).toBe(88);
    expect(result.current.stale?.ts).toBe(ts);
  });
});

/* ------------------------------ useFlugwetter ---------------------------- */
// Representative of the four aggregate hooks (aviation/severe/climate/long-range)
// that share the generic last-known-good (lkg) layer: a rate-limited upstream now
// degrades to the last successful payload (flagged via `staleTs`) instead of
// blanking the whole view to an error.

describe("useFlugwetter stale-while-error", () => {
  const lkgKey = (lat: number, lon: number) => `weathervio.lkg:flugwetter:${lat.toFixed(3)},${lon.toFixed(3)}`;

  it("on success, persists the payload to last-known-good and reports fresh (staleTs null)", async () => {
    const { lat, lon } = freshCoord();
    getFlugwetter.mockResolvedValueOnce({ marker: 7 });

    const { result } = renderHook(() => useFlugwetter(lat, lon));
    await waitFor(() => expect(result.current.data).not.toBeNull());

    expect(result.current.staleTs).toBeNull();
    expect((result.current.data as unknown as { marker: number }).marker).toBe(7);
    const stored = JSON.parse(localStorage.getItem(lkgKey(lat, lon))!);
    expect(stored.data.marker).toBe(7);
  });

  it("on error WITH a last-known-good entry, serves the stale payload and sets staleTs (no error)", async () => {
    const { lat, lon } = freshCoord();
    const ts = Date.now() - 60_000; // 1 min ago — well within the 24h lkg window
    localStorage.setItem(lkgKey(lat, lon), JSON.stringify({ data: { marker: 42 }, ts }));
    getFlugwetter.mockRejectedValueOnce(new Error("429"));

    const { result } = renderHook(() => useFlugwetter(lat, lon));
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.error).toBeNull();
    expect(result.current.staleTs).toBe(ts);
    expect((result.current.data as unknown as { marker: number }).marker).toBe(42);
  });

  it("on error WITHOUT a last-known-good entry, surfaces the error (staleTs null)", async () => {
    const { lat, lon } = freshCoord();
    getFlugwetter.mockRejectedValueOnce(new Error("429"));

    const { result } = renderHook(() => useFlugwetter(lat, lon));
    await waitFor(() => expect(result.current.error).not.toBeNull());

    expect(result.current.data).toBeNull();
    expect(result.current.staleTs).toBeNull();
  });
});


describe("obsolete location responses", () => {
  it.each([
    { name: "forecast", useData: useForecast, fetcher: getForecast },
    { name: "history", useData: useHistory, fetcher: getHistory },
    { name: "aviation", useData: useFlugwetter, fetcher: getFlugwetter },
    { name: "long-range", useData: useLongrange, fetcher: getLongrange },
  ])("keeps the current city's $name when a cancelled request finishes late", async ({ useData, fetcher }) => {
    const first = freshCoord(), second = freshCoord();
    const previous = makeForecast(5), current = makeForecast(22);
    let resolveOld!: (value: Forecast) => void;
    const old = new Promise<Forecast>(resolve => { resolveOld = resolve; });
    fetcher.mockReturnValueOnce(old).mockResolvedValueOnce(current);
    const { result, rerender, unmount } = renderHook(({ lat, lon }) => useData(lat, lon), { initialProps: first });
    try {
      await waitFor(() => expect(fetcher).toHaveBeenCalledOnce());
      rerender(second);
      await waitFor(() => expect(result.current.data).toEqual(current));
      await act(async () => { resolveOld(previous); await old; });
      expect(result.current.data).toEqual(current);
      if (fetcher === getForecast) {
        expect(JSON.parse(localStorage.getItem("weathervio.lastForecast")!).coordKey)
          .toBe(`${second.lat.toFixed(3)},${second.lon.toFixed(3)}`);
      }
    } finally { unmount(); }
  });
});
