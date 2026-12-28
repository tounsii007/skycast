// PURE, dependency-free solar-PV analysis — the SINGLE source of truth for the
// /solar-weather view's numbers. It turns raw Open-Meteo irradiance series (global
// horizontal, direct-normal, diffuse, tilted and CLEAR-SKY irradiance) into the
// figures a PV owner actually reads: expected production, the loss clouds are
// costing today, the peak-output window to time self-consumption, and a 7-day
// outlook. No server or React imports here, so it is unit-testable in isolation
// and safe to import from either a server component or a test.
//
// Irradiance units follow Open-Meteo: instantaneous/​mean W/m² for the hourly
// series; daily sums arrive as MJ/m² and are converted here. Production is
// normalised PER kWp (the "specific yield", kWh/kWp) so it scales to any array
// size, with a household example derived by multiplying through.

/** One hour of the irradiance series, place-local. Any field may be null (no model sample). */
export interface SolarHour {
  time: string; // ISO local, e.g. "2026-07-24T13:00"
  ghi: number | null; // global horizontal irradiance, W/m² (shortwave_radiation)
  ghiClear: number | null; // clear-sky GHI, W/m² (shortwave_radiation_clear_sky)
  dni: number | null; // direct normal irradiance, W/m²
  dhi: number | null; // diffuse horizontal irradiance, W/m²
  gti: number | null; // global tilted irradiance on the array plane, W/m²
  cloudCover: number | null; // %
  temperature: number | null; // °C (air, 2 m) — for the cell-temperature derate
  isDay: boolean; // model daylight flag
}

/** One day of daily aggregates, place-local. */
export interface SolarDay {
  date: string; // ISO date "2026-07-24"
  shortwaveSumMj: number | null; // daily GHI sum, MJ/m² (shortwave_radiation_sum)
  sunshineSeconds: number | null; // sunshine_duration, s
  daylightSeconds: number | null; // daylight_duration, s
}

/** A recent satellite-observed reading (Satellite Radiation API), where covered. */
export interface SolarSatelliteObs {
  time: string; // latest observed hour, ISO local
  ghi: number | null; // observed GHI, W/m²
  ghiClear: number | null; // clear-sky GHI at that time, W/m²
  forecastGhi: number | null; // the forecast GHI at the same timestamp (for the bias read)
}

/** Everything getSolarDirect returns for a coordinate, before analysis. */
export interface SolarData {
  latitude: number;
  longitude: number;
  timezone: string;
  elevationM: number | null;
  hours: SolarHour[];
  days: SolarDay[];
  /** Satellite-observed recent hours (null in regions without satellite coverage, e.g. North America). */
  satellite: SolarSatelliteObs[] | null;
}

/** The modelled PV array. Defaults are an optimally-oriented fixed 1 kWp system. */
export interface SolarSystem {
  kWp: number; // nameplate DC power
  performanceRatio: number; // 0–1, losses (inverter, wiring, soiling, mismatch)
  tilt: number; // degrees from horizontal
  azimuth: number; // Open-Meteo convention: 0 = equator-facing, ± toward E/W
}

export type SkyClass = "clear" | "partly" | "cloudy" | "overcast";

export interface SolarHourPoint {
  time: string;
  hour: number; // local hour 0–23
  ghi: number; // W/m²
  ghiClear: number; // W/m²
  powerKwPerKwp: number; // instantaneous AC output per kWp
  isDay: boolean;
}

export interface SolarDayPoint {
  date: string;
  productionKwhPerKwp: number;
  clearSkyKwhPerKwp: number;
  sunshineHours: number;
  cloudLossPct: number;
}

export interface SolarAnalysis {
  system: SolarSystem;
  hasData: boolean;
  current: {
    time: string | null;
    ghi: number | null; // W/m²
    powerKwPerKwp: number | null;
    cloudCover: number | null;
    isDay: boolean;
    clearSkyIndex: number | null; // kt = ghi / ghiClear, 0–1
    skyClass: SkyClass | null;
    dni: number | null;
    dhi: number | null;
    gti: number | null;
  };
  today: {
    date: string | null;
    productionKwhPerKwp: number;
    clearSkyKwhPerKwp: number;
    cloudLossPct: number; // how much clouds cut today's yield vs a clear sky
    sunshineHours: number;
    peakPowerKwPerKwp: number;
    peakTime: string | null;
    /** Contiguous highest-output block, for timing self-consumption. */
    bestWindow: { startTime: string; endTime: string; kwhPerKwp: number; sharePct: number } | null;
    hours: SolarHourPoint[]; // daylight-padded curve for the chart
  };
  daily: SolarDayPoint[];
  satellite: {
    time: string;
    ghi: number;
    clearSkyIndex: number;
    skyClass: SkyClass;
    /** Mean signed deviation of observed vs forecast GHI over the overlap, %. +ve = sunnier than forecast. */
    forecastDeviationPct: number | null;
  } | null;
}

const MJ_TO_KWH = 1 / 3.6; // 1 MJ = 0.2778 kWh

/** Optimal-ish fixed tilt/azimuth for a latitude, and a standard 1 kWp reference array.
 *  Tilt tracks |latitude| (clamped to a sane roof range); azimuth faces the equator. */
export function defaultSolarSystem(latitude: number, kWp = 1, performanceRatio = 0.8): SolarSystem {
  const tilt = Math.min(55, Math.max(10, Math.round(Math.abs(latitude))));
  const azimuth = latitude >= 0 ? 0 : 180; // face south in the N hemisphere, north in the S
  return { kWp, performanceRatio, tilt, azimuth };
}

const num = (v: number | null | undefined): number | null =>
  typeof v === "number" && Number.isFinite(v) ? v : null;

/** Cell-temperature efficiency derate: modules lose ~0.4 %/°C above 25 °C STC.
 *  Cell temp ≈ air + irradiance-driven heating (a compact NOCT-style estimate). */
function tempDerate(airC: number | null, gtiWm2: number): number {
  if (airC == null) return 1;
  const cellC = airC + (gtiWm2 / 800) * 25; // ~25 °C rise at 800 W/m²
  const d = 1 - 0.004 * (cellC - 25);
  return Math.max(0.7, Math.min(1.02, d));
}

/** Instantaneous AC output per kWp for one hour, from the plane-of-array irradiance. */
function hourPowerKwPerKwp(sys: SolarSystem, gti: number | null, ghi: number | null, air: number | null): number {
  // Prefer tilted irradiance (what the panel actually sees); fall back to GHI if the
  // tilted series is missing for this point.
  const plane = gti != null ? gti : ghi != null ? ghi : 0;
  if (plane <= 0) return 0;
  return (plane / 1000) * sys.performanceRatio * tempDerate(air, plane);
}

function classifySky(kt: number | null): SkyClass | null {
  if (kt == null) return null;
  if (kt >= 0.75) return "clear";
  if (kt >= 0.5) return "partly";
  if (kt >= 0.25) return "cloudy";
  return "overcast";
}

const dateOf = (iso: string): string => iso.slice(0, 10);
const hourOf = (iso: string): number => Number(iso.slice(11, 13)) || 0;

/** Highest-output contiguous window of `width` hours within a day's hourly points. */
export function bestWindow(
  points: SolarHourPoint[],
  width: number,
  dayTotalKwh: number,
): SolarAnalysis["today"]["bestWindow"] {
  if (points.length < width || dayTotalKwh <= 0) return null;
  let best = -1;
  let bestSum = -1;
  for (let i = 0; i + width <= points.length; i++) {
    let s = 0;
    for (let j = i; j < i + width; j++) s += points[j].powerKwPerKwp;
    if (s > bestSum) {
      bestSum = s;
      best = i;
    }
  }
  if (best < 0 || bestSum <= 0) return null;
  const start = points[best];
  const end = points[best + width - 1];
  return {
    startTime: start.time,
    endTime: end.time,
    kwhPerKwp: round2(bestSum),
    sharePct: Math.round((bestSum / dayTotalKwh) * 100),
  };
}

const round2 = (n: number) => Math.round(n * 100) / 100;
const round1 = (n: number) => Math.round(n * 10) / 10;

/** Turn raw irradiance series into the full PV analysis for the page. */
export function analyzeSolar(data: SolarData, system?: SolarSystem): SolarAnalysis {
  const sys = system ?? defaultSolarSystem(data.latitude);
  const hours = data.hours ?? [];

  // Group hours by local date so "today" and the 7-day outlook fall out of the same pass.
  const byDate = new Map<string, SolarHour[]>();
  for (const h of hours) {
    const d = dateOf(h.time);
    (byDate.get(d) ?? byDate.set(d, []).get(d)!).push(h);
  }
  const orderedDates = Array.from(byDate.keys()).sort();

  const dayPoint = (date: string): { point: SolarDayPoint; hourPoints: SolarHourPoint[] } => {
    const hs = byDate.get(date) ?? [];
    let prod = 0;
    let ghiSum = 0;
    let ghiClearSum = 0;
    const hourPoints: SolarHourPoint[] = [];
    for (const h of hs) {
      const ghi = num(h.ghi) ?? 0;
      const ghiClear = num(h.ghiClear) ?? 0;
      const gti = num(h.gti);
      const p = hourPowerKwPerKwp(sys, gti, num(h.ghi), num(h.temperature));
      prod += p;
      if (h.isDay || ghi > 0) {
        ghiSum += ghi;
        ghiClearSum += ghiClear;
      }
      hourPoints.push({
        time: h.time,
        hour: hourOf(h.time),
        ghi: Math.round(ghi),
        ghiClear: Math.round(ghiClear),
        powerKwPerKwp: round2(p),
        isDay: h.isDay,
      });
    }
    // Clear-sky potential: scale the actual production up by the clear/actual GHI ratio.
    const ratio = ghiSum > 0 && ghiClearSum > 0 ? ghiSum / ghiClearSum : 1;
    const clearSky = ratio > 0 ? prod / ratio : prod;
    const cloudLossPct = ghiClearSum > 0 ? Math.max(0, Math.round((1 - ghiSum / ghiClearSum) * 100)) : 0;
    // Daily sunshine from the matching daily aggregate (seconds → hours).
    const daily = data.days?.find((d) => d.date === date);
    const sunshineHours = daily?.sunshineSeconds != null ? round1(daily.sunshineSeconds / 3600) : 0;
    return {
      point: {
        date,
        productionKwhPerKwp: round2(prod),
        clearSkyKwhPerKwp: round2(clearSky),
        sunshineHours,
        cloudLossPct,
      },
      hourPoints,
    };
  };

  const daily = orderedDates.slice(0, 7).map((d) => dayPoint(d).point);

  // Today = the first modelled date (the series starts at local midnight today).
  const todayDate = orderedDates[0] ?? null;
  const todayCalc = todayDate ? dayPoint(todayDate) : null;
  const todayHours = todayCalc?.hourPoints ?? [];
  const todayPoint = todayCalc?.point;
  // Restrict the charted curve + peak/window search to daylight for a clean, dense plot.
  const daylight = todayHours.filter((h) => h.isDay || h.ghiClear > 0);
  let peak = { p: 0, time: null as string | null };
  for (const h of daylight) if (h.powerKwPerKwp > peak.p) peak = { p: h.powerKwPerKwp, time: h.time };
  const window = bestWindow(daylight, 3, todayPoint?.productionKwhPerKwp ?? 0);

  // Current reading = the most recent hour at/behind "now" within the series. Without a
  // clock we take the last daytime hour with irradiance in the first day, else the first hour.
  const current = pickCurrent(hours);
  const curGhi = current ? num(current.ghi) : null;
  const curGhiClear = current ? num(current.ghiClear) : null;
  const kt = curGhi != null && curGhiClear != null && curGhiClear > 0 ? Math.min(1, curGhi / curGhiClear) : null;

  // Satellite observed nowcast + forecast bias, where covered.
  const sat = summariseSatellite(data.satellite);

  const hasData = daily.some((d) => d.clearSkyKwhPerKwp > 0) && hours.some((h) => num(h.ghiClear) != null);

  return {
    system: sys,
    hasData,
    current: {
      time: current?.time ?? null,
      ghi: curGhi != null ? Math.round(curGhi) : null,
      powerKwPerKwp: current ? round2(hourPowerKwPerKwp(sys, num(current.gti), curGhi, num(current.temperature))) : null,
      cloudCover: current ? num(current.cloudCover) : null,
      isDay: current?.isDay ?? false,
      clearSkyIndex: kt != null ? round2(kt) : null,
      skyClass: classifySky(kt),
      dni: current ? numRound(current.dni) : null,
      dhi: current ? numRound(current.dhi) : null,
      gti: current ? numRound(current.gti) : null,
    },
    today: {
      date: todayDate,
      productionKwhPerKwp: todayPoint?.productionKwhPerKwp ?? 0,
      clearSkyKwhPerKwp: todayPoint?.clearSkyKwhPerKwp ?? 0,
      cloudLossPct: todayPoint?.cloudLossPct ?? 0,
      sunshineHours: todayPoint?.sunshineHours ?? 0,
      peakPowerKwPerKwp: round2(peak.p),
      peakTime: peak.time,
      bestWindow: window,
      hours: daylight,
    },
    daily,
    satellite: sat,
  };
}

function numRound(v: number | null | undefined): number | null {
  const n = num(v ?? null);
  return n == null ? null : Math.round(n);
}

/** The "current" hour: the last daytime hour carrying irradiance in the first ~24 h, so a
 *  cached page still shows a representative live-ish reading without a wall clock. */
function pickCurrent(hours: SolarHour[]): SolarHour | null {
  if (!hours.length) return null;
  const firstDay = hours.slice(0, 24);
  let pick: SolarHour | null = null;
  for (const h of firstDay) if ((h.isDay || (num(h.ghi) ?? 0) > 0)) pick = h;
  return pick ?? hours[0];
}

function summariseSatellite(obs: SolarSatelliteObs[] | null): SolarAnalysis["satellite"] {
  if (!obs || !obs.length) return null;
  // Latest observed hour with a real GHI.
  let latest: SolarSatelliteObs | null = null;
  for (const o of obs) if (num(o.ghi) != null) latest = o;
  if (!latest) return null;
  const ghi = num(latest.ghi)!;
  const ghiClear = num(latest.ghiClear);
  const kt = ghiClear != null && ghiClear > 0 ? Math.min(1, ghi / ghiClear) : null;
  // Forecast bias: mean signed % difference (observed − forecast)/forecast over daytime overlap.
  let devSum = 0;
  let devN = 0;
  for (const o of obs) {
    const ob = num(o.ghi);
    const fc = num(o.forecastGhi);
    if (ob != null && fc != null && fc > 50) {
      devSum += (ob - fc) / fc;
      devN++;
    }
  }
  return {
    time: latest.time,
    ghi: Math.round(ghi),
    clearSkyIndex: kt != null ? round2(kt) : 0,
    skyClass: classifySky(kt) ?? "cloudy",
    forecastDeviationPct: devN >= 3 ? Math.round((devSum / devN) * 100) : null,
  };
}

/** Convert a daily MJ/m² GHI sum to kWh/m² (for display of the raw resource). */
export function mjToKwh(mj: number | null): number | null {
  return mj == null ? null : round2(mj * MJ_TO_KWH);
}

/** Approximate world-average grid carbon intensity, kg CO₂ per kWh of grid electricity
 *  displaced by self-generated solar. A round, defensible figure (real value varies widely
 *  by country and time of day) used only for the indicative "CO₂ avoided" context. */
export const GRID_CO2_KG_PER_KWH = 0.42;

/** Indicative CO₂ (kg) avoided by generating `kwh` of solar instead of drawing from the grid. */
export function co2AvoidedKg(kwh: number): number {
  if (!Number.isFinite(kwh) || kwh <= 0) return 0;
  return round1(kwh * GRID_CO2_KG_PER_KWH);
}

/** Long-run solar CLIMATOLOGY for a site — the typical monthly resource + an annual-yield estimate,
 *  from a multi-year ERA5 archive of daily GHI. This is what turns a 7-day forecast into an
 *  investment-relevant view ("what does this roof yield in a normal year, and how does today
 *  compare to a typical day this month"). */
export interface SolarClimatology {
  years: number; // distinct calendar years the average is built from
  monthlyGhiKwh: number[]; // 12, typical daily GHI (kWh/m²/day), index 0 = Jan
  monthlyYieldKwhPerKwp: number[]; // 12, typical daily specific yield (kWh/kWp/day)
  annualGhiKwh: number; // typical annual GHI resource (kWh/m²/yr)
  annualYieldKwhPerKwp: number; // estimated annual specific yield (kWh/kWp/yr)
}

/** Annual plane-of-array gain of a well-oriented tilted array over a horizontal plane, and a
 *  nominal year-round thermal derate — used ONLY for the indicative annual-yield ESTIMATE from
 *  the GHI climatology (the daily forecast model uses the true tilted irradiance + hourly derate). */
const POA_TILT_GAIN = 1.12;
const NOMINAL_TEMP_FACTOR = 0.95;
const DAYS_IN_MONTH = [31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/** MJ/m² → kWh/m². Open-Meteo gibt `shortwave_radiation_sum` in MJ/m², die PV-Rechnung laeuft
 *  in kWh. Eine Kilowattstunde sind 3,6 Megajoule. */
export const MJ_PER_KWH = 3.6;

/**
 * Indikativer Tagesertrag (kWh/kWp) aus der TAGESSUMME der Globalstrahlung.
 *
 * Fuer den Werteblock der /solar-weather-Einstiegsseite: dort stehen 24 Orte, und deren
 * Stundenreihen einzeln zu holen waeren 24 Anfragen je Zwischenspeicher-Fenster. Eine gebuendelte
 * Mehrpunkt-Anfrage liefert `shortwave_radiation_sum` (MJ/m²) fuer alle 24 in EINER — und daraus
 * rechnet diese Funktion mit DENSELBEN Faktoren wie estimateClimatology.
 *
 * Bewusst dieselben Faktoren und NICHT das Tagesmodell der Ortsseite: das rechnet mit der echten
 * geneigten Einstrahlung und einem stuendlichen Temperatur-Abschlag, was eine Stundenreihe
 * braucht. Der Wert hier ist deshalb eine Schaetzung in derselben Groessenordnung, nicht derselbe
 * Wert — er steht auf der Uebersicht neben einem Ortsnamen, nicht als Ertragsprognose. Wer die
 * genaue Zahl will, folgt dem Verweis; genau dafuer ist der Block da.
 *
 * `null` bei fehlender oder unsinniger Eingabe — eine Zeile ohne Wert, nie eine Null.
 */
export function dailyYieldFromGhiSumMj(shortwaveSumMj: number | null | undefined, performanceRatio = 0.8): number | null {
  if (typeof shortwaveSumMj !== "number" || !Number.isFinite(shortwaveSumMj) || shortwaveSumMj < 0) return null;
  const ghiKwh = shortwaveSumMj / MJ_PER_KWH;
  return round2(ghiKwh * POA_TILT_GAIN * performanceRatio * NOMINAL_TEMP_FACTOR);
}

/**
 * Turn a 12-month typical daily GHI climatology (kWh/m²/day) into typical PV specific yield —
 * per month and per year — for the given system. Approximate but defensible; surfaced as an
 * estimate. Returns null unless all twelve months carry data.
 */
export function estimateClimatology(
  monthlyGhiKwh: (number | null)[],
  sys: SolarSystem,
  years: number,
): SolarClimatology | null {
  if (!monthlyGhiKwh || monthlyGhiKwh.length !== 12) return null;
  if (!monthlyGhiKwh.every((v): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0)) return null;
  const yieldFactor = POA_TILT_GAIN * sys.performanceRatio * NOMINAL_TEMP_FACTOR;
  const monthlyYield = monthlyGhiKwh.map((g) => round2(g * yieldFactor));
  const annualGhi = monthlyGhiKwh.reduce((s, g, i) => s + g * DAYS_IN_MONTH[i], 0);
  const annualYield = monthlyYield.reduce((s, y, i) => s + y * DAYS_IN_MONTH[i], 0);
  return {
    years,
    monthlyGhiKwh: monthlyGhiKwh.map(round2),
    monthlyYieldKwhPerKwp: monthlyYield,
    annualGhiKwh: Math.round(annualGhi),
    annualYieldKwhPerKwp: Math.round(annualYield),
  };
}

// ── Day quality ───────────────────────────────────────────────────────────────────────────
/** How much of a day's OWN clear-sky potential actually arrived, expressed as the sky class the
 *  rest of this file already speaks in.
 *
 *  Rating a day by kWh/kWp on a fixed scale makes every northern winter day "poor" and every
 *  tropical day "excellent", which says something about the latitude and nothing about the day.
 *  The clear-sky envelope already carries latitude, season and day length, so the ratio against it
 *  is what is left over: the sky. A December day in Tromsø that delivers everything the sun
 *  offered scores like a cloudless July day in Seville — both are the best that place can do on
 *  that date, and both mean "no point waiting for better".
 *
 *  It reuses classifySky() rather than inventing a parallel set of grade words, for two reasons.
 *  The obvious one: a page should not carry two vocabularies for the same measurement. The
 *  practical one: "Clear / Partly cloudy / Cloudy / Overcast" is what the ratio LITERALLY
 *  measures — a day at 90 % of its clear-sky potential was a clear day — so the existing,
 *  already-translated labels are not an approximation of the grade, they are the grade.
 *
 *  Returns null below a floor where the ratio is numerically meaningless: a polar day yielding
 *  0.05 kWh/kWp out of a possible 0.06 is not a "clear" solar day worth reporting. */
export function solarDaySky(productionKwhPerKwp: number, clearSkyKwhPerKwp: number): SkyClass | null {
  if (!Number.isFinite(productionKwhPerKwp) || !Number.isFinite(clearSkyKwhPerKwp)) return null;
  if (clearSkyKwhPerKwp < 0.3) return null;
  return classifySky(productionKwhPerKwp / clearSkyKwhPerKwp);
}
