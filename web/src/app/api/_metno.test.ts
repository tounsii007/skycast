import { afterEach, describe, expect, it, vi } from "vitest";
import {
  SYMBOL_TO_WMO,
  apparentTemp,
  baseSymbol,
  estimateOffsetHours,
  estimateUvIndex,
  fetchMetNoBriefs,
  fetchMetNoForecast,
  isDaylight,
  mapMetNoToOpenMeteo,
  offsetLabel,
  safeTimeZone,
  symbolToWmo,
} from "./_metno";

vi.mock("@/lib/server/weather-egress", () => ({ legacyWeatherProxy: () => false }));

// Unit tests for the MET Norway fallback mapper: it must turn a met.no
// Locationforecast 2.0 compact response into the SAME Open-Meteo JSON shape the
// client mapper (src/lib/open-meteo.ts → getForecast) consumes, so the /api/forecast
// fallback is transparent. We assert the hourly/daily arrays, a couple of
// symbol→WMO mappings, the m/s→km/h conversion, and the fetch UA + error contract.

/** A tiny fixture: two consecutive hours on 2026-06-14 UTC, then one on 2026-06-15,
 *  exercising day bucketing, symbol mapping, precip sum, and wind conversion. */
function fixture() {
  return {
    geometry: { coordinates: [10.75, 59.91, 10] }, // [lon, lat, alt]
    properties: {
      timeseries: [
        {
          time: "2026-06-14T12:00:00Z",
          data: {
            instant: {
              details: {
                air_temperature: 18.4,
                relative_humidity: 55,
                wind_speed: 5, // m/s → 18 km/h
                wind_from_direction: 200,
                air_pressure_at_sea_level: 1013.2,
                cloud_area_fraction: 40,
              },
            },
            next_1_hours: {
              summary: { symbol_code: "partlycloudy_day" }, // → WMO 2
              details: { precipitation_amount: 0.2 },
            },
            next_6_hours: {
              summary: { symbol_code: "rain" },
              details: { probability_of_precipitation: 60 },
            },
          },
        },
        {
          time: "2026-06-14T13:00:00Z",
          data: {
            instant: {
              details: {
                air_temperature: 21.0, // daily max on the 14th
                relative_humidity: 50,
                wind_speed: 10, // m/s → 36 km/h (daily wind max)
                wind_from_direction: 210,
                air_pressure_at_sea_level: 1012.0,
                cloud_area_fraction: 90,
              },
            },
            next_1_hours: {
              summary: { symbol_code: "heavyrain" }, // → WMO 65 (day's worst)
              details: { precipitation_amount: 1.8, probability_of_precipitation: 80 },
            },
          },
        },
        {
          time: "2026-06-15T00:00:00Z",
          data: {
            instant: {
              details: {
                air_temperature: 12.5,
                relative_humidity: 70,
                wind_speed: 2, // m/s → 7.2 km/h
                wind_from_direction: 180,
                air_pressure_at_sea_level: 1015.0,
                cloud_area_fraction: 10,
              },
            },
            next_1_hours: {
              summary: { symbol_code: "clearsky_night" }, // → WMO 0
              details: { precipitation_amount: 0 },
            },
          },
        },
      ],
    },
  };
}

describe("offsetLabel (Intl-safe fallback zone)", () => {
  // The whole point: every label this produces must be accepted by
  // Intl.DateTimeFormat. A "UTC+01:00" string throws RangeError and used to
  // crash every dashboard time-format when the met.no fallback was active.
  it("returns a zone Intl.DateTimeFormat accepts for the whole [-12,14] range", () => {
    for (let h = -12; h <= 14; h++) {
      const zone = offsetLabel(h);
      expect(() => new Intl.DateTimeFormat("en", { timeZone: zone }).format(new Date())).not.toThrow();
    }
  });

  it("maps 0 to UTC and uses inverted POSIX signs (UTC+1 → Etc/GMT-1)", () => {
    expect(offsetLabel(0)).toBe("UTC");
    expect(offsetLabel(1)).toBe("Etc/GMT-1");
    expect(offsetLabel(-5)).toBe("Etc/GMT+5");
    expect(offsetLabel(14)).toBe("Etc/GMT-14");
  });

  it("represents the intended offset: a UTC noon reads as local noon+offset", () => {
    const noonUtc = new Date("2026-06-18T12:00:00Z");
    const hourIn = (zone: string) =>
      new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", hour12: false }).format(noonUtc);
    expect(hourIn(offsetLabel(1))).toBe("13"); // UTC+1
    expect(hourIn(offsetLabel(-5))).toBe("07"); // UTC-5
  });

  it("is exercised end-to-end: the mapper's longitude fallback yields an Intl-safe timezone", () => {
    // estimateOffsetHours(15°) ≈ +1h → the produced forecast timezone must format cleanly.
    expect(estimateOffsetHours(15)).toBe(1);
    const tz = offsetLabel(estimateOffsetHours(15));
    expect(() => new Intl.DateTimeFormat("en", { timeZone: tz }).format(new Date())).not.toThrow();
  });
});

describe("apparentTemp (feels-like for the fallback)", () => {
  it("reads hotter than dry-bulb in humid heat, colder in wind", () => {
    expect(apparentTemp(35, 70, 1)).toBeGreaterThan(35); // humid heat
    expect(apparentTemp(0, 50, 12)).toBeLessThan(0); // wind chill
  });

  it("is finite and not a bare copy of the dry-bulb temp", () => {
    const at = apparentTemp(18.4, 55, 5); // fixture-like inputs
    expect(Number.isFinite(at)).toBe(true);
    expect(at).not.toBe(18.4);
    expect(at).toBeCloseTo(14.7, 1); // 5 m/s wind cools it ~3.7°C below dry-bulb
  });

  it("returns the input unchanged when temperature is non-finite", () => {
    expect(apparentTemp(NaN, 50, 2)).toBeNaN();
  });
});

describe("isDaylight (solar-position day/night for the fallback)", () => {
  it("is day at local noon and night at local midnight (London, summer)", () => {
    expect(isDaylight(51.5, -0.13, new Date("2026-06-21T12:00:00Z"))).toBe(true);
    expect(isDaylight(51.5, -0.13, new Date("2026-06-21T00:00:00Z"))).toBe(false);
  });

  it("handles polar extremes: Tromso midnight sun (day) and polar night (dark noon)", () => {
    expect(isDaylight(69.65, 18.96, new Date("2026-06-21T00:00:00Z"))).toBe(true); // midnight sun
    expect(isDaylight(69.65, 18.96, new Date("2026-12-21T11:00:00Z"))).toBe(false); // polar night
  });

  it("respects longitude: Tokyo is day at its local noon and night at its local midnight", () => {
    // Tokyo is ~UTC+9: 03:00 UTC ≈ 12:00 local (day), 15:00 UTC ≈ 00:00 local (night).
    expect(isDaylight(35.68, 139.69, new Date("2026-03-21T03:00:00Z"))).toBe(true);
    expect(isDaylight(35.68, 139.69, new Date("2026-03-21T15:00:00Z"))).toBe(false);
  });

  it("falls back to day on an unparseable date", () => {
    expect(isDaylight(50, 8, new Date("not-a-date"))).toBe(true);
  });
});

describe("estimateUvIndex (solar-geometry UV for the fallback)", () => {
  it("is 0 at night / below the horizon", () => {
    expect(estimateUvIndex(51.5, -0.13, new Date("2026-06-21T00:00:00Z"))).toBe(0); // London midnight
    expect(estimateUvIndex(69.65, 18.96, new Date("2026-12-21T11:00:00Z"))).toBe(0); // polar night
  });

  it("is a realistic moderate-to-high value at a mid-latitude summer noon", () => {
    const uv = estimateUvIndex(50.8, 8.78, new Date("2026-06-21T11:30:00Z"), 0); // ~Marburg solar noon
    expect(uv).toBeGreaterThanOrEqual(5);
    expect(uv).toBeLessThanOrEqual(9);
  });

  it("rises with the sun: higher near noon than mid-afternoon", () => {
    const noon = estimateUvIndex(50.8, 8.78, new Date("2026-06-21T11:30:00Z"), 0);
    const late = estimateUvIndex(50.8, 8.78, new Date("2026-06-21T16:30:00Z"), 0);
    expect(noon).toBeGreaterThan(late);
  });

  it("is barely cut by thin cloud but noticeably by thick cloud", () => {
    const clear = estimateUvIndex(50.8, 8.78, new Date("2026-06-21T11:30:00Z"), 0);
    const partly = estimateUvIndex(50.8, 8.78, new Date("2026-06-21T11:30:00Z"), 30);
    const overcast = estimateUvIndex(50.8, 8.78, new Date("2026-06-21T11:30:00Z"), 100);
    expect(partly).toBeGreaterThanOrEqual(clear - 1); // UV penetrates partial cloud well
    expect(overcast).toBeLessThan(clear); // thick cloud cuts it
    expect(overcast).toBeGreaterThan(0); // but not to zero
  });

  it("returns 0 (never NaN/negative) on a bad date", () => {
    expect(estimateUvIndex(50, 8, new Date("not-a-date"))).toBe(0);
  });
});

describe("symbolToWmo / baseSymbol", () => {
  it("strips the day/night/polartwilight suffix", () => {
    expect(baseSymbol("partlycloudy_day")).toBe("partlycloudy");
    expect(baseSymbol("clearsky_night")).toBe("clearsky");
    expect(baseSymbol("fair_polartwilight")).toBe("fair");
    expect(baseSymbol("cloudy")).toBe("cloudy");
  });

  it("maps representative symbols to the right WMO codes", () => {
    expect(symbolToWmo("clearsky_day")).toBe(0);
    expect(symbolToWmo("partlycloudy_day")).toBe(2);
    expect(symbolToWmo("cloudy")).toBe(3);
    expect(symbolToWmo("fog")).toBe(45);
    expect(symbolToWmo("lightrain")).toBe(51);
    expect(symbolToWmo("heavyrain")).toBe(65);
    expect(symbolToWmo("lightsnow")).toBe(71);
    expect(symbolToWmo("rainshowers_night")).toBe(81);
    expect(symbolToWmo("rainandthunder")).toBe(95);
  });

  it("falls back to 0 for unknown or missing symbols", () => {
    expect(symbolToWmo(undefined)).toBe(0);
    expect(symbolToWmo(null)).toBe(0);
    expect(symbolToWmo("")).toBe(0);
    expect(symbolToWmo("definitely_not_a_symbol")).toBe(0);
  });

  it("exports a non-trivial symbol→WMO table", () => {
    expect(SYMBOL_TO_WMO.clearsky).toBe(0);
    expect(SYMBOL_TO_WMO.heavyrainshowers).toBe(82);
    expect(Object.keys(SYMBOL_TO_WMO).length).toBeGreaterThan(20);
  });
});

describe("mapMetNoToOpenMeteo", () => {
  const mapped = mapMetNoToOpenMeteo(fixture(), 59.91, 10.75, "UTC");

  it("echoes coordinates from met.no geometry and the requested timezone", () => {
    expect(mapped.latitude).toBe(59.91);
    expect(mapped.longitude).toBe(10.75);
    expect(mapped.timezone).toBe("UTC");
  });

  it("builds index-aligned hourly arrays of equal length", () => {
    const h = mapped.hourly;
    expect(h.time).toHaveLength(3);
    expect(h.temperature_2m).toHaveLength(3);
    expect(h.weather_code).toHaveLength(3);
    expect(h.wind_speed_10m).toHaveLength(3);
    // UTC instant kept to minute precision WITH the Z (so the client parses it as
    // an absolute instant, not browser-local time).
    expect(h.time[0]).toBe("2026-06-14T12:00Z");
  });

  it("maps hourly fields, symbol→WMO, and m/s→km/h", () => {
    const h = mapped.hourly;
    expect(h.temperature_2m[0]).toBe(18.4);
    expect(h.relative_humidity_2m[0]).toBe(55);
    expect(h.cloud_cover[1]).toBe(90);
    expect(h.wind_direction_10m[0]).toBe(200);
    expect(h.pressure_msl[0]).toBe(1013.2);
    // 5 m/s → 18 km/h, 10 m/s → 36 km/h, 2 m/s → 7.2 km/h.
    expect(h.wind_speed_10m[0]).toBe(18);
    expect(h.wind_speed_10m[1]).toBe(36);
    expect(h.wind_speed_10m[2]).toBe(7.2);
    // partlycloudy_day → 2, heavyrain → 65, clearsky_night → 0.
    expect(h.weather_code[0]).toBe(2);
    expect(h.weather_code[1]).toBe(65);
    expect(h.weather_code[2]).toBe(0);
    // precipitation prefers the 1-hour block.
    expect(h.precipitation[1]).toBe(1.8);
  });

  it("estimates UV from the sun (compact has none) for hourly + daily, leaves visibility null", () => {
    // visibility genuinely has no estimate → null.
    expect(mapped.hourly.visibility).toEqual([null, null, null]);
    // uv is estimated per hour: numbers, never null, never negative.
    expect(mapped.hourly.uv_index.every((v) => typeof v === "number" && (v as number) >= 0)).toBe(true);
    // fixture entries 0 & 1 are Oslo midday (UV > 0); entry 2 is local night (UV 0).
    expect(Number(mapped.hourly.uv_index[0])).toBeGreaterThan(0);
    expect(mapped.hourly.uv_index[2]).toBe(0);
    // daily uv max = the day's peak estimate: day 1 (daytime) > 0, day 2 (night) = 0.
    expect(Number(mapped.daily.uv_index_max[0])).toBeGreaterThan(0);
    expect(mapped.daily.uv_index_max[1]).toBe(0);
  });

  it("floors absent gusts at the sustained wind (never an impossible gusts < wind, never a bare 0)", () => {
    const h = mapped.hourly;
    // compact has no gusts → mirror the sustained wind so the UI never shows a
    // physically impossible gust below the wind, nor a misleading flat 0.
    expect(h.wind_gusts_10m).toEqual(h.wind_speed_10m);
    h.wind_gusts_10m.forEach((g, i) => expect(Number(g)).toBeGreaterThanOrEqual(Number(h.wind_speed_10m[i])));
    expect(mapped.current.wind_gusts_10m).toBe(mapped.current.wind_speed_10m);
    expect(Number(mapped.current.wind_gusts_10m)).toBeGreaterThan(0); // wind is 5 m/s in the fixture
  });

  it("derives current{} from the first timeseries entry (no nowMs)", () => {
    const c = mapped.current;
    expect(c.time).toBe("2026-06-14T12:00Z");
    expect(c.temperature_2m).toBe(18.4);
    expect(c.weather_code).toBe(2); // partlycloudy_day
    expect(c.wind_speed_10m).toBe(18); // 5 m/s
    expect(c.pressure_msl).toBe(1013.2);
    expect(c.precipitation).toBe(0.2);
  });

  it("aligns current{} to the entry nearest 'now' when nowMs is given (met.no issuance lag)", () => {
    // now ≈ the 2nd entry (13:00) → current derives from THAT step, not the older
    // series[0] (12:00). This is what stops a hero stuck an hour behind reality.
    const at13 = mapMetNoToOpenMeteo(fixture(), 59.91, 10.75, "UTC", undefined, Date.parse("2026-06-14T13:05:00Z"));
    expect(at13.current.time).toBe("2026-06-14T13:00Z");
    expect(at13.current.temperature_2m).toBe(21);
    expect(at13.current.weather_code).toBe(65); // the 13:00 step (heavyrain), not 12:00's partlycloudy
    // Omitting nowMs keeps the deterministic series[0] behaviour.
    expect(mapped.current.time).toBe("2026-06-14T12:00Z");
  });

  it("aggregates daily buckets per LOCAL day with max/min/sum/code/wind", () => {
    const d = mapped.daily;
    // Two distinct local days: 2026-06-14 (2 hours) and 2026-06-15 (1 hour).
    expect(d.time).toEqual(["2026-06-14", "2026-06-15"]);
    // Day 1 max/min across 18.4 & 21.0.
    expect(d.temperature_2m_max[0]).toBe(21);
    expect(d.temperature_2m_min[0]).toBe(18.4);
    // Day 1 worst-of-day code = max(2, 65) = 65.
    expect(d.weather_code[0]).toBe(65);
    // Day 1 precip sum = 0.2 + 1.8 = 2.0.
    expect(d.precipitation_sum[0]).toBe(2);
    // Day 1 probability max = max(60, 80) = 80.
    expect(d.precipitation_probability_max[0]).toBe(80);
    // Day 1 wind max = 36 km/h (10 m/s).
    expect(d.wind_speed_10m_max[0]).toBe(36);
    // Day 2 single entry.
    expect(d.temperature_2m_max[1]).toBe(12.5);
    expect(d.weather_code[1]).toBe(0);
  });

  it("leaves sunrise/sunset empty (compact has no astronomy)", () => {
    expect(mapped.daily.sunrise).toEqual(["", ""]);
    expect(mapped.daily.sunset).toEqual(["", ""]);
  });

  it("handles an empty timeseries without throwing", () => {
    const empty = mapMetNoToOpenMeteo({ properties: { timeseries: [] } }, 1, 2, "UTC");
    expect(empty.hourly.time).toEqual([]);
    expect(empty.daily.time).toEqual([]);
    expect(empty.current.time).toBe("");
    expect(empty.latitude).toBe(1);
    expect(empty.longitude).toBe(2);
  });
});

describe("safeTimeZone", () => {
  it("accepts real IANA / Etc / UTC zones", () => {
    expect(safeTimeZone("Europe/Berlin")).toBe("Europe/Berlin");
    expect(safeTimeZone("America/New_York")).toBe("America/New_York");
    expect(safeTimeZone("Etc/GMT-2")).toBe("Etc/GMT-2");
    expect(safeTimeZone("UTC")).toBe("UTC");
  });

  it("rejects empty / malformed / non-existent zones (→ undefined)", () => {
    expect(safeTimeZone(null)).toBeUndefined();
    expect(safeTimeZone("")).toBeUndefined();
    expect(safeTimeZone("Not A Zone")).toBeUndefined(); // space → fails the charset guard
    expect(safeTimeZone("Europe/Nowhere")).toBeUndefined(); // well-formed but Intl rejects it
    expect(safeTimeZone("../../etc/passwd")).toBeUndefined();
  });
});

describe("fetchMetNoForecast", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("uses a valid IANA tz for the reported timezone; falls back to a longitude Etc/GMT otherwise", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (): Promise<Response> =>
        new Response(JSON.stringify(fixture()), { status: 200, headers: { "content-type": "application/json" } }),
      ),
    );
    // lon 10.75 → estimateOffsetHours = +1 → "Etc/GMT-1" when no/garbage tz is given.
    expect((await fetchMetNoForecast(59.91, 10.75)).timezone).toBe("Etc/GMT-1");
    expect((await fetchMetNoForecast(59.91, 10.75, undefined, "Europe/Oslo")).timezone).toBe("Europe/Oslo");
    expect((await fetchMetNoForecast(59.91, 10.75, undefined, "garbage zone")).timezone).toBe("Etc/GMT-1");
  });

  it("sends a descriptive User-Agent and rounded coords, returns the mapped shape", async () => {
    let seenUrl = "";
    let seenUa: string | undefined;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
        seenUrl = String(input);
        seenUa = new Headers(init?.headers).get("user-agent") ?? undefined;
        return new Response(JSON.stringify(fixture()), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }),
    );

    const out = await fetchMetNoForecast(59.913456, 10.752221);
    expect(seenUrl).toContain("api.met.no/weatherapi/locationforecast/2.0/compact");
    // coords rounded to 4 dp per met.no's request.
    expect(seenUrl).toContain("lat=59.9135");
    expect(seenUrl).toContain("lon=10.7522");
    expect(seenUa).toBeTruthy();
    expect(seenUa).toContain("Weathervio");
    expect(out.hourly.temperature_2m[0]).toBe(18.4);
  });

  it("throws on a non-ok upstream so the route can fall through to 502/504", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (): Promise<Response> => new Response("nope", { status: 503 })),
    );
    await expect(fetchMetNoForecast(1, 2)).rejects.toThrow(/metno_upstream_503/);
  });
});

describe("fetchMetNoBriefs (bounded multi-coord fallback)", () => {
  afterEach(() => vi.unstubAllGlobals());

  const ok = () =>
    vi.fn(async (): Promise<Response> =>
      new Response(JSON.stringify(fixture()), { status: 200, headers: { "content-type": "application/json" } }),
    );

  it("maps each coordinate into an Open-Meteo-shaped brief (current + daily present)", async () => {
    vi.stubGlobal("fetch", ok());
    const out = await fetchMetNoBriefs([59.9, 48.2, 51.5], [10.7, 16.4, -0.1], 12, 4);
    expect(out).toHaveLength(3);
    // current temp is one of the fixture's entries (which one depends on the
    // now-alignment vs the run date — assert membership, not a pinned value).
    expect([18.4, 21, 12.5]).toContain(out[0].current.temperature_2m);
    expect(Array.isArray(out[0].daily.temperature_2m_max)).toBe(true);
  });

  it("caps the number of points fetched at `max` (met.no fair-use)", async () => {
    const f = ok();
    vi.stubGlobal("fetch", f);
    const out = await fetchMetNoBriefs([1, 2, 3, 4, 5], [1, 2, 3, 4, 5], 2, 4);
    expect(out).toHaveLength(2);
    expect(f).toHaveBeenCalledTimes(2); // only 2 upstream calls, not 5
  });

  it("returns the leading contiguous successes so the array stays index-aligned", async () => {
    let call = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (): Promise<Response> => {
        call += 1;
        // first point ok, second errors → only the first survives (contiguous prefix)
        return call === 2
          ? new Response("err", { status: 500 })
          : new Response(JSON.stringify(fixture()), { status: 200 });
      }),
    );
    const out = await fetchMetNoBriefs([1, 2, 3], [1, 2, 3], 12, 1); // concurrency 1 → deterministic order
    expect(out).toHaveLength(1);
  });

  it("threads index-aligned IANA zones; missing entries keep the Etc/GMT estimate", async () => {
    vi.stubGlobal("fetch", ok());
    // Valencia (lon -0.38 → Etc/GMT estimate would be UTC) + Porto (lon -8.61 →
    // Etc/GMT+1): both read an hour off without their real zone (DST).
    const out = await fetchMetNoBriefs(
      [39.47, 41.16, 59.9],
      [-0.38, -8.61, 10.7],
      12,
      4,
      undefined,
      ["Europe/Madrid", "Europe/Lisbon", undefined],
    );
    expect(out.map((b) => b.timezone)).toEqual(["Europe/Madrid", "Europe/Lisbon", "Etc/GMT-1"]);
  });

  it("returns [] for an empty coordinate list (caller keeps its 429)", async () => {
    vi.stubGlobal("fetch", ok());
    expect(await fetchMetNoBriefs([], [], 12, 4)).toEqual([]);
  });
});
