import { afterEach, describe, expect, it, vi } from "vitest";
import { ACCENTS } from "./colors";
import {
  bestRunwayEnd,
  categoryColor,
  categoryLimitedBy,
  ceilingCategory,
  crosswindKt,
  crosswindSide,
  densityAltitudeFt,
  estimateCeilingFt,
  flightCategory,
  freezingLevelFromProfile,
  getFlugwetter,
  gustFactorKt,
  headwindKt,
  icingRisk,
  isaTempC,
  kmhToKt,
  mapFlugwetter,
  mToFt,
  oktaColor,
  oktaLabel,
  pressureAltitudeFt,
  pressureTrend,
  visibilityCategory,
  windShearKtPer1000,
} from "./flugwetter";
import { FW_CURRENT_FIELDS, FW_HOURLY_FIELDS, type FwForecastResponse } from "./flugwetter-fields";

describe("unit conversions", () => {
  it("km/h↔kt, m→ft are exact to the standard factors", () => {
    expect(kmhToKt(100)).toBeCloseTo(53.9957, 3);
    expect(mToFt(1000)).toBeCloseTo(3280.84, 1);
  });
});

describe("flightCategory — canonical FAA bands (worse of ceiling/vis)", () => {
  it("classifies each ceiling band at its boundaries", () => {
    expect(ceilingCategory(400)).toBe("LIFR");
    expect(ceilingCategory(500)).toBe("IFR"); // 500 is NOT <500
    expect(ceilingCategory(999)).toBe("IFR");
    expect(ceilingCategory(1000)).toBe("MVFR");
    expect(ceilingCategory(3000)).toBe("MVFR");
    expect(ceilingCategory(3001)).toBe("VFR");
    expect(ceilingCategory(Infinity)).toBe("VFR");
  });
  it("classifies each visibility band (statute miles)", () => {
    expect(visibilityCategory(0.5)).toBe("LIFR");
    expect(visibilityCategory(1)).toBe("IFR");
    expect(visibilityCategory(2.9)).toBe("IFR");
    expect(visibilityCategory(3)).toBe("MVFR");
    expect(visibilityCategory(5)).toBe("MVFR");
    expect(visibilityCategory(5.1)).toBe("VFR");
  });
  it("returns the MORE restrictive of the two", () => {
    expect(flightCategory(Infinity, 10)).toBe("VFR");
    expect(flightCategory(800, 10)).toBe("IFR"); // ceiling limits
    expect(flightCategory(Infinity, 2)).toBe("IFR"); // vis limits
    expect(flightCategory(400, 0.5)).toBe("LIFR");
    expect(flightCategory(2000, 4)).toBe("MVFR");
  });
  it("reports the limiting factor", () => {
    expect(categoryLimitedBy(Infinity, 10)).toBe("none");
    expect(categoryLimitedBy(800, 10)).toBe("ceiling");
    expect(categoryLimitedBy(Infinity, 2)).toBe("visibility");
    expect(categoryLimitedBy(800, 2)).toBe("both"); // both IFR
  });
  it("colours are the standard aviation set and distinct", () => {
    const cols = new Set(["VFR", "MVFR", "IFR", "LIFR"].map((c) => categoryColor(c as never)));
    expect(cols.size).toBe(4);
  });
});

describe("estimateCeilingFt — Espy/LCL gated on a low deck", () => {
  it("is Infinity when the low deck is below BKN (<50%)", () => {
    expect(estimateCeilingFt(20, 10, 40)).toBe(Infinity);
  });
  it("is 410 ft per °C of spread when BKN+", () => {
    expect(estimateCeilingFt(20, 10, 60)).toBe(4100);
    expect(estimateCeilingFt(15, 14, 90)).toBe(410);
  });
  it("never negative (saturated air → 0 ft base)", () => {
    expect(estimateCeilingFt(10, 12, 100)).toBe(0);
  });
});

describe("runway wind components", () => {
  it("pure crosswind at 90°, pure headwind at 0°", () => {
    expect(crosswindKt(20, 90, 0)).toBeCloseTo(20, 6);
    expect(headwindKt(20, 90, 0)).toBeCloseTo(0, 6);
    expect(headwindKt(20, 0, 0)).toBeCloseTo(20, 6);
    expect(crosswindKt(20, 0, 0)).toBeCloseTo(0, 6);
  });
  it("45° splits the component ~0.707·V each", () => {
    expect(crosswindKt(20, 45, 0)).toBeCloseTo(14.142, 2);
    expect(headwindKt(20, 45, 0)).toBeCloseTo(14.142, 2);
  });
  it("a wind from behind is a NEGATIVE headwind (tailwind)", () => {
    expect(headwindKt(15, 180, 0)).toBeCloseTo(-15, 6);
  });
  it("bestRunwayEnd picks the into-wind end", () => {
    expect(bestRunwayEnd(10, 270)).toBe(90); // wind ~from N(10°) → use rwy 09 (heading 90)
    expect(bestRunwayEnd(190, 90)).toBe(270);
  });
  it("crosswindSide is left/right consistently", () => {
    expect(crosswindSide(45, 0)).toBe("right");
    expect(crosswindSide(315, 0)).toBe("left");
    expect(crosswindSide(0, 0)).toBe("none");
  });
});

describe("density / pressure altitude", () => {
  it("pressure altitude is 0 at ISA QNH and rises as QNH falls", () => {
    expect(pressureAltitudeFt(1013.25)).toBeCloseTo(0, 6);
    expect(pressureAltitudeFt(983.25)).toBeCloseTo(900, 6); // 30 hPa low → +900 ft
  });
  it("ISA temp is 15°C at sea level, ~2°C at 6500 ft", () => {
    expect(isaTempC(0)).toBeCloseTo(15, 6);
    expect(isaTempC(6500)).toBeCloseTo(2.13, 1);
  });
  it("density altitude exceeds pressure altitude on a hot day", () => {
    const da = densityAltitudeFt(1013.25, 35, 0); // 35°C, +20 above ISA
    expect(da).toBeGreaterThan(2000);
    expect(densityAltitudeFt(1013.25, 15, 0)).toBeCloseTo(0, 0); // ISA day → DA≈PA
  });
});

describe("icing / turbulence / gust proxies", () => {
  it("icing is 'likely' in the supercooled band, 'none' when warm/dry", () => {
    expect(icingRisk(-5, 90)).toBe("likely");
    expect(icingRisk(-5, 50)).toBe("none");
    expect(icingRisk(10, 95)).toBe("none");
    expect(icingRisk(-1, 75)).toBe("possible");
  });
  it("wind shear bands light/moderate/strong from the vector difference", () => {
    // Same direction, +30 kt over 5000 ft → 6 kt/1000ft → light
    const a = windShearKtPer1000(20, 270, 50, 270, 5000);
    expect(a.shear).toBeCloseTo(6, 2);
    expect(a.band).toBe("light");
    // A 90° veer with speed jump over a thin layer → strong
    const b = windShearKtPer1000(10, 180, 60, 270, 3000);
    expect(b.band === "moderate" || b.band === "strong").toBe(true);
  });
  it("gust factor is non-negative", () => {
    expect(gustFactorKt(15, 28)).toBe(13);
    expect(gustFactorKt(20, 18)).toBe(0);
  });
});

describe("oktaLabel — METAR sky cover", () => {
  it("maps cover% to SKC/FEW/SCT/BKN/OVC", () => {
    expect(oktaLabel(0)).toBe("SKC");
    expect(oktaLabel(20)).toBe("FEW");
    expect(oktaLabel(40)).toBe("SCT");
    expect(oktaLabel(70)).toBe("BKN");
    expect(oktaLabel(100)).toBe("OVC");
  });
});

describe("pressureTrend", () => {
  it("detects rising/falling/steady over the window", () => {
    expect(pressureTrend([1010, 1010.5, 1011, 1011.6])).toBe("rising");
    expect(pressureTrend([1015, 1014, 1013, 1012])).toBe("falling");
    expect(pressureTrend([1013, 1013.1, 1013.0, 1013.2])).toBe("steady");
    expect(pressureTrend([1013])).toBe("steady"); // too few samples
  });
});

/* ------------------------------ mapper tests ------------------------------ */

/** Build a synthetic /api/aviation payload. All requested fields are present so
 *  the typed Record<Field,…> is satisfied; per-level values ramp with altitude. */
function payload(opts: {
  lat: number;
  lon: number;
  tz: string;
  tempC: number;
  dewC: number;
  qnh: number;
  visM: number;
  cloudLow: number;
  windKmh: number;
  windDir: number;
  hours?: number;
  elevation?: number;
}): FwForecastResponse {
  const n = opts.hours ?? 25;
  const time: string[] = [];
  const base = Date.UTC(2026, 5, 19, 0, 0, 0);
  for (let i = 0; i < n; i++) time.push(new Date(base + i * 3600_000).toISOString().slice(0, 16));
  const fill = (v: number) => Array.from({ length: n }, () => v as number | null);
  const hourly: Record<string, unknown> = { time };
  for (const f of FW_HOURLY_FIELDS) hourly[f] = fill(0);
  // surface hourly series the timeline + trend read
  hourly.temperature_2m = fill(opts.tempC);
  hourly.dew_point_2m = fill(opts.dewC);
  hourly.visibility = fill(opts.visM);
  hourly.cloud_cover_low = fill(opts.cloudLow);
  hourly.is_day = fill(1);
  hourly.freezing_level_height = fill(2500); // m
  hourly.surface_pressure = [opts.qnh, opts.qnh + 0.3, opts.qnh + 0.7, opts.qnh + 1.1, ...fill(opts.qnh + 1.1).slice(4)];
  // pressure levels: speed ramps with altitude, heights set so 925<850<700<500<300
  const heights: Record<number, number> = { 925: 760, 850: 1500, 700: 3000, 500: 5600, 300: 9200 };
  for (const p of [925, 850, 700, 500, 300]) {
    hourly[`wind_speed_${p}hPa`] = fill(opts.windKmh + (925 - p) / 10);
    hourly[`wind_direction_${p}hPa`] = fill((opts.windDir + (925 - p) / 12) % 360);
    hourly[`temperature_${p}hPa`] = fill(opts.tempC - (heights[p] / 1000) * 6.5);
    hourly[`geopotential_height_${p}hPa`] = fill(heights[p]);
  }
  for (const p of [925, 850, 700, 500]) hourly[`relative_humidity_${p}hPa`] = fill(85);

  const current: Record<string, unknown> = { time: time[0] };
  for (const f of FW_CURRENT_FIELDS) current[f] = 0;
  current.temperature_2m = opts.tempC;
  current.dew_point_2m = opts.dewC;
  current.pressure_msl = opts.qnh;
  current.surface_pressure = opts.qnh;
  current.wind_speed_10m = opts.windKmh;
  current.wind_direction_10m = opts.windDir;
  current.wind_gusts_10m = opts.windKmh * 1.4;
  current.cloud_cover_low = opts.cloudLow;
  current.visibility = opts.visM;

  return {
    latitude: opts.lat,
    longitude: opts.lon,
    timezone: opts.tz,
    utc_offset_seconds: 0,
    elevation: opts.elevation ?? 100,
    current: current as FwForecastResponse["current"],
    hourly: hourly as FwForecastResponse["hourly"],
  };
}

describe("mapFlugwetter — across conditions & locations", () => {
  it("decodes a clear VFR day with a full winds-aloft stack", () => {
    const fw = mapFlugwetter(
      payload({ lat: 48.35, lon: 11.79, tz: "Europe/Berlin", tempC: 24, dewC: 8, qnh: 1018, visM: 30000, cloudLow: 10, windKmh: 18, windDir: 270 }),
    );
    expect(fw.category).toBe("VFR");
    expect(fw.limitedBy).toBe("none");
    expect(fw.levels).toHaveLength(5);
    // altitudes strictly increase with height (geopotential → ft)
    expect(fw.levels.every((l, i) => i === 0 || l.altitudeFt > fw.levels[i - 1].altitudeFt)).toBe(true);
    // each level carries ITS OWN temperature (decreasing with altitude), not the
    // surface temp — guards the tempC/tC mapper regression.
    expect(fw.levels.every((l, i) => i === 0 || l.tempC < fw.levels[i - 1].tempC)).toBe(true);
    expect(fw.levels[fw.levels.length - 1].tempC).toBeLessThan(fw.surface.tempC - 10);
    expect(fw.surface.windKt).toBeCloseTo(kmhToKt(18), 3);
    expect(fw.hours.length).toBeGreaterThanOrEqual(24);
    expect(fw.hours.every((h) => h.category === "VFR")).toBe(true);
  });

  it("decodes a low-ceiling IFR/LIFR morning (small spread + overcast low)", () => {
    const fw = mapFlugwetter(
      payload({ lat: 51.5, lon: -0.1, tz: "Europe/London", tempC: 9, dewC: 8.5, qnh: 1004, visM: 2500, cloudLow: 95, windKmh: 12, windDir: 200 }),
    );
    // ceiling ≈ 410*0.5 = 205 ft → LIFR; vis 2500 m ≈ 1.55 SM → IFR; worse = LIFR
    expect(fw.ceilingFt).toBeLessThan(500);
    expect(fw.category).toBe("LIFR");
    expect(["ceiling", "both"]).toContain(fw.limitedBy);
  });

  it("density altitude is high on a hot high-elevation field", () => {
    const fw = mapFlugwetter(
      payload({ lat: 39.6, lon: -106.9, tz: "America/Denver", tempC: 30, dewC: 2, qnh: 1013.25, visM: 40000, cloudLow: 0, windKmh: 10, windDir: 240, elevation: 2900 }),
    );
    expect(fw.elevationFt).toBeCloseTo(mToFt(2900), 0);
    expect(fw.densityAltitudeFt).toBeGreaterThan(fw.elevationFt + 2000);
  });

  it("tolerates a model with NO pressure-level data (degrades to empty levels)", () => {
    const p = payload({ lat: 0, lon: 0, tz: "UTC", tempC: 25, dewC: 20, qnh: 1010, visM: 12000, cloudLow: 30, windKmh: 8, windDir: 90 });
    for (const lvl of [925, 850, 700, 500, 300]) (p.hourly as Record<string, Array<number | null>>)[`geopotential_height_${lvl}hPa`] = (p.hourly.time as string[]).map(() => null);
    const fw = mapFlugwetter(p);
    expect(fw.levels).toEqual([]);
    expect(fw.category).toBe("VFR"); // surface decode still works
  });

  it("icing flags the supercooled mid-levels (RH 85%, sub-zero temps aloft)", () => {
    const fw = mapFlugwetter(
      payload({ lat: 60, lon: 10, tz: "Europe/Oslo", tempC: 2, dewC: 1, qnh: 1000, visM: 8000, cloudLow: 80, windKmh: 30, windDir: 300 }),
    );
    // 700/500 hPa temps are well below 0 with RH 85 → at least one icing flag
    expect(fw.levels.some((l) => l.icing === "likely")).toBe(true);
  });
});

describe("getFlugwetter — fetch contract (mocked)", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("forwards lat/lon to /api/aviation and maps a 200", async () => {
    let seen = "";
    vi.stubGlobal("fetch", vi.fn(async (u: string | URL) => {
      seen = String(u);
      return new Response(JSON.stringify(payload({ lat: 48.2, lon: 16.37, tz: "Europe/Vienna", tempC: 20, dewC: 6, qnh: 1016, visM: 40000, cloudLow: 5, windKmh: 14, windDir: 280 })), { status: 200, headers: { "content-type": "application/json" } });
    }));
    const fw = await getFlugwetter(48.2, 16.37);
    expect(seen).toContain("/api/aviation?lat=48.2&lon=16.37");
    expect(fw.timezone).toBe("Europe/Vienna");
    expect(fw.category).toBe("VFR");
  });

  it("throws flugwetter_<status> on a non-ok upstream", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("rate", { status: 429 })));
    await expect(getFlugwetter(0, 0)).rejects.toThrow(/flugwetter_429/);
  });
});

describe("oktaColor", () => {
  it("faerbt nach METAR-Gruppe, nicht linear nach Prozent", () => {
    expect(oktaColor(0)).toBe(ACCENTS.good); // SKC
    expect(oktaColor(20)).toBe(ACCENTS.good); // FEW
    expect(oktaColor(40)).toBe(ACCENTS.info); // SCT
    expect(oktaColor(70)).toBe(ACCENTS.mod); // BKN — ab hier entsteht eine Untergrenze
    expect(oktaColor(100)).toBe(ACCENTS.warn); // OVC
  });

  it("nimmt dieselbe Grenze wie oktaLabel", () => {
    expect(oktaColor(60)).toBe(oktaColor(70));
  });
});

describe("freezingLevelFromProfile", () => {
  const lv = (altitudeFt: number, tempC: number) => ({ altitudeFt, tempC });

  it("interpoliert zwischen den Niveaus, die 0 Grad einschliessen", () => {
    // +10 auf 2000 ft, -10 auf 6000 ft → die Grenze liegt in der Mitte.
    expect(freezingLevelFromProfile([lv(2000, 10), lv(6000, -10)], 15, 0)).toBeCloseTo(4000, 0);
  });

  it("nimmt den Boden, wenn es dort schon friert", () => {
    expect(freezingLevelFromProfile([lv(5000, -5)], -2, 600)).toBe(600);
  });

  it("gibt null zurueck, wenn keine Schicht unter 0 Grad liegt - eine Zahl waere erfunden", () => {
    expect(freezingLevelFromProfile([lv(5000, 3)], 20, 0)).toBeNull();
    expect(freezingLevelFromProfile([], 20, 0)).toBeNull();
  });

  it("uebergeht Niveaus ohne Zahl", () => {
    expect(freezingLevelFromProfile([lv(Number.NaN, -5), lv(4000, -4)], 4, 0)).toBeCloseTo(2000, 0);
  });
});
