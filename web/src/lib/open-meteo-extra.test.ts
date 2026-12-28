import { describe, it, expect, afterEach, vi } from "vitest";
import {
  geocode,
  getForecast,
  getCurrentBrief,
  buildGridCoords,
  getGridSample,
  getGridSampleWithDaily,
  getAirQuality,
  getMarine,
} from "@/lib/open-meteo";

// Open-Meteo client mappers reached through the SAME-ORIGIN /api/* proxy routes.
// The existing open-meteo.test.ts covers the getJSON backoff + the daily/current
// coord mappers; this file fills the untested public surface: geocode, the full
// single-coord forecast mapper, the brief, the grid builders, air + marine.
// Every external origin is mocked via a stubbed fetch — no network.
//
// NOTE: getForecast first consults the optional WEATHERVIO backend; with
// NEXT_PUBLIC_WEATHERVIO_API unset in the test env it returns null and falls
// through to /api/forecast, which is what we assert against here.

const ok = (json: unknown) =>
  new Response(JSON.stringify(json), { status: 200, headers: { "content-type": "application/json" } });

/** Stub fetch returning `json`, capturing the URL + parsed POST body. */
function stub(json: unknown) {
  const calls: { url: string; body?: unknown }[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
      calls.push({ url: String(input), body: init?.body ? JSON.parse(String(init.body)) : undefined });
      return ok(json);
    }),
  );
  return calls;
}

describe("geocode", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("maps Open-Meteo geocoding results to GeoPlace", async () => {
    const calls = stub({
      results: [
        {
          id: 2950159,
          name: "Berlin",
          latitude: 52.52,
          longitude: 13.41,
          country: "Germany",
          country_code: "DE",
          admin1: "Berlin",
          timezone: "Europe/Berlin",
          population: 3426354,
          feature_code: "PPLC",
        },
      ],
    });
    const res = await geocode("Berlin", undefined, "de");
    expect(res).toHaveLength(1);
    expect(res[0]).toMatchObject({
      id: 2950159,
      name: "Berlin",
      countryCode: "DE",
      population: 3426354,
      featureCode: "PPLC",
    });
    // Same-origin route, query + language forwarded & encoded.
    expect(calls[0].url).toContain("/api/geocode?q=Berlin&lang=de");
  });

  it("short-circuits queries shorter than 2 chars without fetching", async () => {
    const calls = stub({ results: [] });
    expect(await geocode("a")).toEqual([]);
    expect(await geocode("  ")).toEqual([]);
    expect(calls).toHaveLength(0);
  });

  it("returns [] when the payload has no results", async () => {
    stub({});
    expect(await geocode("Nowhereville")).toEqual([]);
  });
});

describe("getForecast (single-coordinate mapper)", () => {
  afterEach(() => vi.unstubAllGlobals());

  const payload = {
    latitude: 48.2,
    longitude: 16.37,
    timezone: "Europe/Vienna",
    current: {
      time: "2026-06-14T12:00",
      temperature_2m: 21,
      apparent_temperature: 20,
      weather_code: 2,
      is_day: 1,
      wind_speed_10m: 9,
      wind_direction_10m: 180,
      wind_gusts_10m: 18,
      relative_humidity_2m: 55,
      pressure_msl: 1015,
      precipitation: 0,
      cloud_cover: 40,
    },
    hourly: {
      time: ["2026-06-14T11:00", "2026-06-14T12:00", "2026-06-14T13:00"],
      temperature_2m: [20, 21, 22],
      weather_code: [1, 2, 3],
      precipitation_probability: [5, 10, 15],
      is_day: [1, 1, 1],
      wind_speed_10m: [8, 9, 10],
      apparent_temperature: [19, 20, 21],
      wind_gusts_10m: [16, 18, 20],
      relative_humidity_2m: [60, 55, 50],
      precipitation: [0, 0, 0],
      uv_index: [3, 5, 6],
      cloud_cover: [30, 40, 60],
      visibility: [20000, 24000, 25000],
    },
    daily: {
      time: ["2026-06-14"],
      weather_code: [2],
      temperature_2m_max: [24],
      temperature_2m_min: [14],
      precipitation_probability_max: [20],
      precipitation_sum: [0.2],
      sunrise: ["2026-06-14T04:55"],
      sunset: ["2026-06-14T20:55"],
      uv_index_max: [6],
      wind_speed_10m_max: [22],
    },
  };

  it("aligns UV + visibility to the current hour and maps the series", async () => {
    const calls = stub(payload);
    const fc = await getForecast(48.2, 16.37);

    expect(calls.some((c) => c.url.includes("/api/forecast?lat=48.2&lon=16.37"))).toBe(true);
    expect(fc.timezone).toBe("Europe/Vienna");
    // current is at 12:00 → index 1 of the hourly arrays → uv 5, vis 24000.
    expect(fc.current).toMatchObject({ temperature: 21, isDay: true, uvIndex: 5, visibility: 24000 });
    expect(fc.hourly).toHaveLength(3);
    expect(fc.hourly[2]).toMatchObject({ temperature: 22, weatherCode: 3, cloudCover: 60 });
    expect(fc.daily[0]).toMatchObject({ date: "2026-06-14", tempMax: 24, tempMin: 14, windSpeedMax: 22 });
  });

  it("defaults UV/visibility to hour 0 when the current time isn't in the hourly grid", async () => {
    const p = { ...payload, current: { ...payload.current, time: "2026-06-14T99:00" } };
    stub(p);
    const fc = await getForecast(0, 0);
    expect(fc.current.uvIndex).toBe(3); // hour 0 fallback
    expect(fc.current.visibility).toBe(20000);
  });
});

describe("getCurrentBrief", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("maps the compact ranking payload", async () => {
    const calls = stub({
      timezone: "Europe/Lisbon",
      current: {
        temperature_2m: 25,
        apparent_temperature: 26,
        weather_code: 0,
        is_day: 1,
        wind_speed_10m: 12,
        relative_humidity_2m: 45,
        cloud_cover: 40,
      },
      daily: {
        uv_index_max: [8],
        precipitation_probability_max: [5],
        temperature_2m_max: [28],
        temperature_2m_min: [18],
      },
    });
    const brief = await getCurrentBrief(38.72, -9.14);
    expect(calls[0].url).toContain("/api/brief?lat=38.72&lon=-9.14");
    expect(brief).toEqual({
      temperature: 25,
      apparentTemperature: 26,
      weatherCode: 0,
      isDay: true,
      windSpeed: 12,
      humidity: 45,
      cloudCover: 40,
      uvIndexMax: 8,
      precipProbMax: 5,
      tempMax: 28,
      tempMin: 18,
      timezone: "Europe/Lisbon",
    });
  });
});

describe("buildGridCoords", () => {
  it("builds an n×n row-major (lat outer, lon inner) coordinate grid", () => {
    const { lats, lons } = buildGridCoords(0, 10, 0, 20, 3);
    expect(lats).toHaveLength(9);
    expect(lons).toHaveLength(9);
    // Row-major: first three share lat 0, lon steps 0/10/20.
    expect(lats.slice(0, 3)).toEqual([0, 0, 0]);
    expect(lons.slice(0, 3)).toEqual([0, 10, 20]);
    // Corners.
    expect([lats[0], lons[0]]).toEqual([0, 0]);
    expect([lats[8], lons[8]]).toEqual([10, 20]);
    // Center cell.
    expect([lats[4], lons[4]]).toEqual([5, 10]);
  });
});

describe("getGridSample / getGridSampleWithDaily", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("maps a multi-coordinate ARRAY response to grid points and POSTs the coord lists", async () => {
    const calls = stub([
      { latitude: 0, longitude: 0, current: { temperature_2m: 10, wind_speed_10m: 5, wind_direction_10m: 90, weather_code: 1, cloud_cover: 20 } },
      { latitude: 1, longitude: 1, current: { temperature_2m: 12, wind_speed_10m: 6, wind_direction_10m: 180, weather_code: 3, cloud_cover: 80 } },
    ]);
    const grid = await getGridSample(0, 1, 0, 1, 2);
    expect(grid).toHaveLength(2);
    expect(grid[0]).toMatchObject({ lat: 0, lon: 0, temperature: 10, windDirection: 90 });
    // /api/grid is a POST carrying the coordinate lists + current flag.
    expect(calls[0].url).toContain("/api/grid");
    expect(calls[0].body).toMatchObject({ current: true });
    expect(Array.isArray((calls[0].body as { lats: number[] }).lats)).toBe(true);
  });

  it("wraps a single-object response into a one-element grid", async () => {
    stub({ latitude: 5, longitude: 5, current: { temperature_2m: 9 } });
    const grid = await getGridSample(5, 5, 5, 5, 1);
    expect(grid).toHaveLength(1);
    expect(grid[0].temperature).toBe(9);
  });

  it("returns index-aligned grid + daily series in one request", async () => {
    const calls = stub([
      {
        latitude: 0,
        longitude: 0,
        current: { temperature_2m: 10, wind_speed_10m: 5, wind_direction_10m: 0, weather_code: 1, cloud_cover: 0 },
        daily: { time: ["2026-06-14", "2026-06-15"], temperature_2m_min: [10, 11], temperature_2m_max: [20, 21], weather_code: [1, 2] },
      },
    ]);
    const { grid, daily } = await getGridSampleWithDaily(0, 0, 0, 0, 1, 2);
    expect(grid).toHaveLength(1);
    expect(daily[0]).toHaveLength(2);
    expect(daily[0][0]).toEqual({ date: "2026-06-14", tempMin: 10, tempMax: 20, weatherCode: 1, precipProb: 0, windMax: 0 });
    expect(calls[0].body).toMatchObject({ current: true, daily: true, days: 2 });
  });

  it("reports a genuine data gap as null (not 0) in the daily series", async () => {
    stub([
      {
        latitude: 0,
        longitude: 0,
        current: {},
        daily: { time: ["2026-06-14"], temperature_2m_min: [null], temperature_2m_max: [null], weather_code: [0] },
      },
    ]);
    const { daily } = await getGridSampleWithDaily(0, 0, 0, 0, 1, 1);
    expect(daily[0][0].tempMin).toBeNull();
    expect(daily[0][0].tempMax).toBeNull();
  });
});

describe("getAirQuality", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("maps pollutants and includes pollen only when present", async () => {
    stub({
      current: {
        time: "2026-06-14T12:00",
        us_aqi: 42,
        pm2_5: 8.1,
        pm10: 14,
        ozone: 60,
        nitrogen_dioxide: 12,
        sulphur_dioxide: 3,
        carbon_monoxide: 100,
        dust: 1,
        grass_pollen: 25,
        // birch_pollen omitted → should be undefined
      },
    });
    const aq = await getAirQuality(52, 13);
    expect(aq).toMatchObject({ aqi: 42, pm25: 8.1, pm10: 14, no2: 12, so2: 3, co: 100 });
    expect(aq.pollen.grass).toBe(25);
    expect(aq.pollen.birch).toBeUndefined();
  });
});

describe("getMarine", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("reports available + wave data when present", async () => {
    stub({ current: { wave_height: 1.4, wave_direction: 220, wave_period: 7 } });
    const m = await getMarine(36, -5);
    expect(m).toEqual({ waveHeight: 1.4, waveDirection: 220, wavePeriod: 7, series: [], available: true });
  });

  it("reports unavailable (height null) for an inland point", async () => {
    stub({ current: {} });
    const m = await getMarine(48, 11);
    expect(m).toEqual({ waveHeight: 0, waveDirection: 0, wavePeriod: 0, series: [], available: false });
  });

  // Die stuendliche Reihe beginnt bei der laufenden Stunde der QUELLE, nicht bei der des
  // Rechners: mit `timezone=auto` liefert Open-Meteo Ortszeit ohne Zeitzonenangabe, und ein
  // Anker aus `new Date().toISOString()` haette die Reihe in jeder Zeitzone ausser UTC um
  // Stunden verschoben.
  it("schneidet die Stundenreihe an der Ortszeit der Quelle an", async () => {
    stub({
      current: { time: "2026-09-30T14:00", wave_height: 1.4, wave_direction: 220, wave_period: 7 },
      hourly: {
        time: ["2026-09-30T12:00", "2026-09-30T13:00", "2026-09-30T14:00", "2026-09-30T15:00"],
        wave_height: [0.9, 1.1, 1.4, 1.6],
      },
    });
    const m = await getMarine(36, -5);
    expect(m.series).toEqual([1.4, 1.6]);
  });

  // Luecken der Quelle (null) werden zu 0, damit die Kurve nicht auf undefined laeuft; eine
  // ganz fehlende Reihe bleibt LEER, damit die Karte gar kein Diagramm zeichnet statt einer
  // Nullreihe, die eine glatte See behauptet.
  it("fuellt Luecken mit 0, laesst eine fehlende Reihe aber leer", async () => {
    stub({
      current: { time: "2026-09-30T00:00", wave_height: 1 },
      hourly: { time: ["2026-09-30T00:00", "2026-09-30T01:00"], wave_height: [1.2, null] },
    });
    expect((await getMarine(36, -5)).series).toEqual([1.2, 0]);

    stub({ current: { time: "2026-09-30T00:00", wave_height: 1 } });
    expect((await getMarine(36, -5)).series).toEqual([]);
  });

  it("degrades gracefully to unavailable when the marine route errors", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("nope", { status: 400 })));
    const m = await getMarine(48, 11);
    expect(m.available).toBe(false);
  });
});
