import { describe, it, expect, vi, beforeEach } from "vitest";

// Open-Meteo down (circuit-open / 429) is the common production state (its keyless daily quota is
// easily exhausted). getForecastDirect must then fall back to MET Norway — and RETRY it, so a lone
// transient blip under render-burst concurrency can't ISR-cache an empty city page ("only the title
// renders"). These lock that: OM failing → met.no retried until it yields a populated forecast.

const ssrFetch = vi.fn();
const fetchMetNoForecast = vi.fn();

vi.mock("@/lib/server/upstream", () => ({ ssrFetch: (...a: unknown[]) => ssrFetch(...a) }));
vi.mock("@/app/api/_metno", () => ({
  fetchMetNoForecast: (...a: unknown[]) => fetchMetNoForecast(...a),
  fetchMetNoBriefs: vi.fn(),
  fetchMetNoBriefsSparse: vi.fn(),
}));

import { getForecastDirect } from "./forecast-server";

// A minimal but valid OpenMeteo-shaped payload (what fetchMetNoForecast returns) that mapRawForecast
// can consume into a Forecast.
const metnoShaped = {
  latitude: 7.4, longitude: 3.9, timezone: "Africa/Lagos",
  current: {
    time: "2026-07-16T12:00", temperature_2m: 27, apparent_temperature: 30, weather_code: 3,
    is_day: 1, wind_speed_10m: 10, wind_direction_10m: 200, wind_gusts_10m: 15,
    relative_humidity_2m: 80, pressure_msl: 1010, precipitation: 0, cloud_cover: 75,
  },
  hourly: {
    time: ["2026-07-16T12:00", "2026-07-16T13:00"], temperature_2m: [27, 28],
    weather_code: [3, 3], precipitation_probability: [10, 10], is_day: [1, 1],
    wind_speed_10m: [10, 11], wind_gusts_10m: [15, 16], relative_humidity_2m: [80, 78],
    precipitation: [0, 0], uv_index: [6, 7], cloud_cover: [75, 70], pressure_msl: [1010, 1010],
    visibility: [24000, 24000], apparent_temperature: [30, 31],
  },
  daily: {
    time: ["2026-07-16"], weather_code: [3], temperature_2m_max: [31], temperature_2m_min: [23],
    precipitation_probability_max: [40], precipitation_sum: [1], sunrise: ["2026-07-16T06:00"],
    sunset: ["2026-07-16T18:00"], uv_index_max: [8], wind_speed_10m_max: [18], wind_gusts_10m_max: [25],
  },
};

beforeEach(() => {
  ssrFetch.mockReset();
  fetchMetNoForecast.mockReset();
});

describe("getForecastDirect — MET Norway fallback resilience", () => {
  it("uses Open-Meteo when it is available (no met.no call)", async () => {
    ssrFetch.mockResolvedValue({ ok: true, json: async () => metnoShaped });
    const fc = await getForecastDirect(7.4, 3.9);
    expect(Number.isFinite(fc.current.temperature)).toBe(true);
    expect(fetchMetNoForecast).not.toHaveBeenCalled();
  });

  it("falls back to met.no when Open-Meteo throws (circuit open)", async () => {
    ssrFetch.mockRejectedValue(new Error("circuit_open"));
    fetchMetNoForecast.mockResolvedValue(metnoShaped);
    const fc = await getForecastDirect(7.4, 3.9);
    expect(fc.current.temperature).toBe(27);
    expect(fetchMetNoForecast).toHaveBeenCalledTimes(1);
  });

  it("RETRIES met.no on a transient failure instead of caching an empty page", async () => {
    ssrFetch.mockResolvedValue({ ok: false, status: 429 }); // OM throttled
    fetchMetNoForecast
      .mockRejectedValueOnce(new Error("timeout"))
      .mockRejectedValueOnce(new Error("timeout"))
      .mockResolvedValueOnce(metnoShaped); // 3rd attempt succeeds
    const fc = await getForecastDirect(7.4, 3.9);
    expect(fc.current.temperature).toBe(27);
    expect(fetchMetNoForecast).toHaveBeenCalledTimes(3);
  });

  it("throws only when BOTH sources are exhausted (caller degrades gracefully)", async () => {
    ssrFetch.mockRejectedValue(new Error("circuit_open"));
    fetchMetNoForecast.mockRejectedValue(new Error("down"));
    await expect(getForecastDirect(7.4, 3.9)).rejects.toBeTruthy();
    expect(fetchMetNoForecast).toHaveBeenCalledTimes(4); // all retries used (METNO_FALLBACK_TRIES default)
  });

  it("gives the met.no fallback its OWN (longer) timeout signal, not the tight interactive cap", async () => {
    ssrFetch.mockRejectedValue(new Error("circuit_open"));
    fetchMetNoForecast.mockResolvedValue(metnoShaped);
    await getForecastDirect(7.4, 3.9);
    // 4th arg unused; 3rd arg is the AbortSignal we now pass so met.no isn't killed at 4.5 s under burst.
    const signalArg = fetchMetNoForecast.mock.calls[0][2];
    expect(signalArg).toBeInstanceOf(AbortSignal);
  });
});
