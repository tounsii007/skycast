import { describe, it, expect, afterEach, vi } from "vitest";

// Optional WEATHERVIO Spring Boot backend client. When NEXT_PUBLIC_WEATHERVIO_API
// is set (read at module load) the backend is the PRIMARY source; any failure
// returns null so callers fall back transparently to the same-origin /api/* routes.
// BASE is captured at import, so the configured cases re-import the module under a
// stubbed env to exercise the mapper.

const sample = {
  latitude: 48.2,
  longitude: 16.37,
  timezone: "Europe/Vienna",
  current: {
    time: "2026-06-14T12:00",
    temperature: 21.4,
    apparentTemperature: 20.1,
    weatherCode: 2,
    isDay: true,
    windSpeed: 9,
    windDirection: 180,
    windGusts: 18,
    humidity: 55,
    pressure: 1015,
    precipitation: 0,
    cloudCover: 40,
    uvIndex: 5,
    visibility: 24000,
  },
  hourly: [
    {
      time: "2026-06-14T13:00",
      temperature: "22.0", // string → coerced
      weatherCode: 3,
      precipitationProbability: 10,
      isDay: true,
      windSpeed: 10,
      apparentTemperature: 21,
      windGusts: 20,
      humidity: 50,
      precipitation: 0,
      uvIndex: 6,
      cloudCover: 60,
      pressure: 1014.5,
      visibility: 25000,
    },
  ],
  daily: [
    {
      date: "2026-06-14",
      weatherCode: 2,
      tempMax: 24,
      tempMin: 14,
      precipitationProbability: 20,
      precipitationSum: 0.2,
      sunrise: "2026-06-14T04:55",
      sunset: "2026-06-14T20:55",
      uvIndexMax: 6,
      windSpeedMax: 22,
      windGustsMax: 35,
    },
  ],
  modelComparison: { deltaC: 0.6, agreement: "tight" },
};

async function loadConfigured() {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_WEATHERVIO_API", "https://backend.test/api");
  return import("@/lib/weathervio-api");
}

describe("backendForecast — unconfigured (default build)", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it("returns null without fetching when NEXT_PUBLIC_WEATHERVIO_API is unset", async () => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_WEATHERVIO_API", "");
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    const { backendForecast } = await import("@/lib/weathervio-api");
    expect(await backendForecast(1, 2)).toBeNull();
    expect(f).not.toHaveBeenCalled();
  });
});

describe("backendForecast — configured", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it("maps the backend payload into a Forecast, coercing numeric strings", async () => {
    let url = "";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        url = String(input);
        return { ok: true, json: async () => sample } as Response;
      }),
    );
    const { backendForecast } = await loadConfigured();
    const fc = await backendForecast(48.2, 16.37);

    expect(url).toBe("https://backend.test/api/forecast?lat=48.2&lon=16.37");
    expect(fc).not.toBeNull();
    expect(fc!.timezone).toBe("Europe/Vienna");
    expect(fc!.current).toMatchObject({ temperature: 21.4, isDay: true, weatherCode: 2 });
    // string "22.0" coerced to a number; isDay strictly === true.
    expect(fc!.hourly[0].temperature).toBe(22);
    expect(fc!.hourly[0].isDay).toBe(true);
    // The extended hourly/daily union (backend is now the primary source).
    expect(fc!.hourly[0]).toMatchObject({ pressure: 1014.5, visibility: 25000 });
    expect(fc!.daily[0]).toMatchObject({ date: "2026-06-14", tempMax: 24, tempMin: 14, windGustsMax: 35 });
    // Cross-model spread feeds the confidence signal.
    expect(fc!.tempSpread).toBe(0.6);
  });

  it("omits tempSpread when modelComparison is absent or deltaC is null", async () => {
    const single = { ...sample, modelComparison: { deltaC: null, agreement: "single-source" } };
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => single } as Response)));
    const { backendForecast } = await loadConfigured();
    const fc = await backendForecast(1, 2);
    expect(fc!.tempSpread).toBeUndefined();
  });

  it("coerces non-numeric / missing fields to 0 and isDay falsy → false", async () => {
    const weird = {
      ...sample,
      current: { ...sample.current, temperature: "n/a", isDay: false },
    };
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => weird } as Response)));
    const { backendForecast } = await loadConfigured();
    const fc = await backendForecast(0, 0);
    expect(fc!.current.temperature).toBe(0); // unparseable → 0
    expect(fc!.current.isDay).toBe(false);
  });

  it("returns null on a non-ok backend response", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, json: async () => ({}) } as Response)));
    const { backendForecast } = await loadConfigured();
    expect(await backendForecast(1, 2)).toBeNull();
  });

  it("returns null when the request throws (network / abort)", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new Error("ECONNREFUSED"))));
    const { backendForecast } = await loadConfigured();
    expect(await backendForecast(1, 2)).toBeNull();
  });
});

describe("backendAirQuality", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  const airSample = {
    time: "2026-06-14T12:00",
    aqi: 42,
    category: "Good",
    pm25: 8,
    pm10: 12,
    ozone: 30,
    no2: 10,
    so2: 4,
    co: 0.2,
    dust: 1,
    pollen: { grass: 5, birch: 2 },
    aqiForecast: [40, 42],
  };

  it("returns null without fetching when unconfigured", async () => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_WEATHERVIO_API", "");
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    const { backendAirQuality } = await import("@/lib/weathervio-api");
    expect(await backendAirQuality(1, 2)).toBeNull();
    expect(f).not.toHaveBeenCalled();
  });

  it("maps the backend payload into an AirQuality; absent pollen species stay undefined", async () => {
    let url = "";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        url = String(input);
        return { ok: true, json: async () => airSample } as Response;
      }),
    );
    const { backendAirQuality } = await loadConfigured();
    const aq = await backendAirQuality(48.2, 16.37);

    expect(url).toBe("https://backend.test/api/air-quality?lat=48.2&lon=16.37");
    expect(aq).toMatchObject({ time: "2026-06-14T12:00", aqi: 42, pm25: 8, dust: 1 });
    expect(aq!.pollen.grass).toBe(5);
    expect(aq!.pollen.birch).toBe(2);
    // "no data" must remain distinguishable from a zero reading.
    expect(aq!.pollen.ragweed).toBeUndefined();
  });

  it("returns null on a non-ok response and on a thrown request", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, json: async () => ({}) } as Response)));
    let mod = await loadConfigured();
    expect(await mod.backendAirQuality(1, 2)).toBeNull();

    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new Error("ECONNREFUSED"))));
    mod = await loadConfigured();
    expect(await mod.backendAirQuality(1, 2)).toBeNull();
  });
});
