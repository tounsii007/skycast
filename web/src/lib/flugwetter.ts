// Flugwetter (aviation weather) — the pure, unit-tested aviation decode for the
// /aviation view: flight category (VFR/MVFR/IFR/LIFR), runway crosswind/
// headwind components, density altitude, icing/turbulence proxies, cloud oktas,
// plus the mapper that turns the /api/aviation payload into a typed brief.
//
// Every derived metric here is a PURE function with the exact aviation formula /
// threshold, so it is tested independently of React and shared with /pro's
// aviation card (flightCategory + estimateCeilingFt are imported there too, so
// the two views can never drift). NOT an operational product — the ceiling is an
// LCL estimate, not a ceilometer reading; the view labels it accordingly.
import { num } from "./weathervio-api";
import { ACCENTS } from "./colors";
import {
  PRESSURE_LEVELS,
  RH_LEVELS,
  type FwForecastResponse,
  type PressureLevel,
} from "./flugwetter-fields";

export type FlightCategory = "VFR" | "MVFR" | "IFR" | "LIFR";

/* ----------------------------- unit conversions ----------------------------- */

export const kmhToKt = (kmh: number) => kmh * 0.539957;
export const ktToKmh = (kt: number) => kt / 0.539957;
export const mToFt = (m: number) => m * 3.280840;
export const kmToSm = (km: number) => km * 0.621371;
export const mToSm = (m: number) => m / 1609.344;

/* --------------------------- flight category (shared) ----------------------- */

const RANK: Record<FlightCategory, number> = { VFR: 0, MVFR: 1, IFR: 2, LIFR: 3 };

/** Category from a CEILING band alone (ft AGL). LIFR <500, IFR <1000, MVFR ≤3000. */
export function ceilingCategory(ceilingFt: number): FlightCategory {
  return ceilingFt < 500 ? "LIFR" : ceilingFt < 1000 ? "IFR" : ceilingFt <= 3000 ? "MVFR" : "VFR";
}

/** Category from a VISIBILITY band alone (statute miles). LIFR <1, IFR <3, MVFR ≤5. */
export function visibilityCategory(visSm: number): FlightCategory {
  return visSm < 1 ? "LIFR" : visSm < 3 ? "IFR" : visSm <= 5 ? "MVFR" : "VFR";
}

/**
 * Canonical FAA flight category = the MORE restrictive of the ceiling and
 * visibility bands (LIFR<500ft|<1SM, IFR<1000ft|<3SM, MVFR≤3000ft|≤5SM, else
 * VFR). Extracted from professional.ts so the /pro aviation card and the
 * /aviation view share one tested rule.
 */
export function flightCategory(ceilingFt: number, visSm: number): FlightCategory {
  const c = ceilingCategory(ceilingFt);
  const v = visibilityCategory(visSm);
  return RANK[c] >= RANK[v] ? c : v;
}

/** Which factor drives the category — for the "IFR — limited by visibility" copy. */
export function categoryLimitedBy(ceilingFt: number, visSm: number): "ceiling" | "visibility" | "both" | "none" {
  const c = ceilingCategory(ceilingFt);
  const v = visibilityCategory(visSm);
  if (RANK[c] === 0 && RANK[v] === 0) return "none"; // VFR — nothing limiting
  if (RANK[c] === RANK[v]) return "both";
  return RANK[c] > RANK[v] ? "ceiling" : "visibility";
}

/**
 * Estimate the cloud-ceiling height (ft AGL) from the temperature–dew-point
 * spread via the Espy/LCL rule of thumb (~410 ft of cloud base per °C of spread),
 * gated on a broken/overcast LOW deck (cloud_cover_low ≥ 50% ≈ BKN). With little
 * low cloud the sky has no ceiling → Infinity. (Shared with professional.ts.)
 */
export function estimateCeilingFt(tempC: number, dewC: number, lowCloudPct: number): number {
  if (lowCloudPct < 50) return Infinity;
  return 410 * Math.max(0, tempC - dewC);
}

/** Standard aviation category colours (VFR green, MVFR blue, IFR red, LIFR magenta). */
export function categoryColor(cat: FlightCategory): string {
  switch (cat) {
    case "VFR":
      return ACCENTS.good;
    case "MVFR":
      return ACCENTS.info;
    case "IFR":
      return ACCENTS.bad;
    case "LIFR":
      return ACCENTS.extreme;
  }
}

/* --------------------------- runway wind components -------------------------- */

const rad = (deg: number) => (deg * Math.PI) / 180;

/** Crosswind component (kt) for a wind on a runway heading. Δ = windDir − rwyHdg;
 *  crosswind = |V·sin Δ| (always ≥0; the magnitude across the runway). */
export function crosswindKt(windKt: number, windDirDeg: number, runwayHeadingDeg: number): number {
  return Math.abs(windKt * Math.sin(rad(windDirDeg - runwayHeadingDeg)));
}

/** Headwind component (kt). V·cos Δ; NEGATIVE = tailwind (the go/no-go cue). */
export function headwindKt(windKt: number, windDirDeg: number, runwayHeadingDeg: number): number {
  return windKt * Math.cos(rad(windDirDeg - runwayHeadingDeg));
}

/** Of the two reciprocal runway ends {hdg, hdg+180}, the one giving the most
 *  headwind (least tailwind) for the current wind — the end you'd actually use. */
export function bestRunwayEnd(windDirDeg: number, runwayHeadingDeg: number): number {
  const a = ((runwayHeadingDeg % 360) + 360) % 360;
  const b = (a + 180) % 360;
  return headwindKt(1, windDirDeg, a) >= headwindKt(1, windDirDeg, b) ? a : b;
}

/** Which side the crosswind blows FROM relative to the runway: left/right/none. */
export function crosswindSide(windDirDeg: number, runwayHeadingDeg: number): "left" | "right" | "none" {
  const s = Math.sin(rad(windDirDeg - runwayHeadingDeg));
  if (Math.abs(s) < 1e-9) return "none";
  return s > 0 ? "right" : "left";
}

/* --------------------------- density / pressure altitude -------------------- */

/** Pressure altitude (ft) = field elevation + (1013.25 − QNH)·30. */
export function pressureAltitudeFt(qnhHpa: number, fieldElevFt = 0): number {
  return fieldElevFt + (1013.25 - qnhHpa) * 30;
}

/** ISA temperature (°C) at an altitude (ft): 15 − 1.98·(alt/1000). */
export function isaTempC(altFt: number): number {
  return 15 - 1.98 * (altFt / 1000);
}

/** Density altitude (ft) = pressure altitude + 120·(OAT − ISA at that pressure alt).
 *  The takeoff/climb-performance number; high DA = degraded performance. */
export function densityAltitudeFt(qnhHpa: number, oatC: number, fieldElevFt = 0): number {
  const pa = pressureAltitudeFt(qnhHpa, fieldElevFt);
  return pa + 120 * (oatC - isaTempC(pa));
}

/* ------------------------------ icing / turbulence -------------------------- */

export type IcingRisk = "none" | "possible" | "likely";

/** Structural-icing risk for a layer from its temperature (°C) and RH (%). The
 *  classic band: supercooled liquid where RH is high and T is between 0 and −15. */
export function icingRisk(tC: number, rh: number): IcingRisk {
  if (rh >= 80 && tC <= 0 && tC >= -15) return "likely";
  if (rh >= 70 && tC <= 2 && tC >= -20) return "possible";
  return "none";
}

/** Wind vector (kt) from a met "from" direction — points the way the air MOVES. */
function windVec(speedKt: number, fromDeg: number): { u: number; v: number } {
  const r = rad(fromDeg);
  return { u: -speedKt * Math.sin(r), v: -speedKt * Math.cos(r) };
}

export type ShearBand = "light" | "moderate" | "strong";

/** Bulk wind-shear (turbulence proxy) between two levels: the vector wind
 *  difference per 1000 ft. Bands: <8 light, 8–16 moderate, ≥16 strong (kt/1000ft). */
export function windShearKtPer1000(
  vLowKt: number,
  dirLow: number,
  vHighKt: number,
  dirHigh: number,
  dzFt: number,
): { shear: number; band: ShearBand } {
  const a = windVec(vLowKt, dirLow);
  const b = windVec(vHighKt, dirHigh);
  const mag = Math.hypot(b.u - a.u, b.v - a.v);
  const dz = Math.max(100, Math.abs(dzFt)); // guard against div-by-~0
  const shear = (mag / dz) * 1000;
  const band: ShearBand = shear < 8 ? "light" : shear < 16 ? "moderate" : "strong";
  return { shear, band };
}

/** Gust factor (kt) = gust − steady, floored at 0; ≥10 kt is a handling caution. */
export function gustFactorKt(steadyKt: number, gustKt: number): number {
  return Math.max(0, gustKt - steadyKt);
}

/* ------------------------------- cloud oktas -------------------------------- */

export type Okta = "SKC" | "FEW" | "SCT" | "BKN" | "OVC";

/** Sky-cover fraction (%) → METAR okta group. 0 SKC, 1–2 FEW, 3–4 SCT, 5–7 BKN, 8 OVC. */
export function oktaLabel(coverPct: number): Okta {
  const oktas = Math.round(Math.max(0, Math.min(100, coverPct)) / 12.5);
  if (oktas <= 0) return "SKC";
  if (oktas <= 2) return "FEW";
  if (oktas <= 4) return "SCT";
  if (oktas <= 7) return "BKN";
  return "OVC";
}

/** Farbe einer Bedeckung nach ihrer METAR-Gruppe. Eine durchbrochene Decke (BKN) ist die
 *  Schwelle, ab der eine Schicht als Untergrenze zaehlt - genau darauf stuetzt sich auch
 *  estimateCeilingFt (>= 50 % tiefe Bewoelkung). Vorher trugen alle drei Schichten dieselbe
 *  Farbe, egal ob 5 % oder 100 %. */
export function oktaColor(coverPct: number): string {
  const g = oktaLabel(coverPct);
  if (g === "OVC") return ACCENTS.warn;
  if (g === "BKN") return ACCENTS.mod;
  if (g === "SCT") return ACCENTS.info;
  return ACCENTS.good;
}

/**
 * Nullgradgrenze aus dem Temperaturprofil, wenn das Modell das Feld nicht liefert.
 *
 * `freezing_level_height` fehlt bei manchen Modellen ganz (in Bergen kam die Reihe am
 * 24.09.2026 komplett als null zurueck). num() machte daraus 0, und die Kachel behauptete
 * "0 ft" - Frostgrenze auf Meereshoehe bei +15 Grad am Boden. Das Profil weiss es besser:
 * zwischen den beiden Niveaus, die 0 Grad einschliessen, linear interpoliert.
 *
 * `null`, wenn keine Schicht unter 0 Grad liegt - dann gibt es im abgedeckten Bereich keine
 * Nullgradgrenze, und eine Zahl waere erfunden.
 */
export function freezingLevelFromProfile(
  levels: ReadonlyArray<{ altitudeFt: number; tempC: number }>,
  surfaceTempC: number,
  elevationFt: number,
): number | null {
  const pts = [{ altitudeFt: elevationFt, tempC: surfaceTempC }, ...levels]
    .filter((p) => Number.isFinite(p.altitudeFt) && Number.isFinite(p.tempC))
    .sort((a, b) => a.altitudeFt - b.altitudeFt);
  if (pts.length === 0) return null;
  if (pts[0].tempC <= 0) return pts[0].altitudeFt; // friert schon am Boden
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    if (b.tempC > 0) continue;
    const span = a.tempC - b.tempC;
    if (span <= 0) return b.altitudeFt;
    return a.altitudeFt + (a.tempC / span) * (b.altitudeFt - a.altitudeFt);
  }
  return null;
}

export type Trend = "rising" | "falling" | "steady";

/** QNH/pressure trend over the leading samples (±0.5 hPa over the window → trend). */
export function pressureTrend(series: Array<number | null | undefined>, hours = 3): Trend {
  const vals = series.slice(0, hours + 1).map((x) => num(x)).filter((x) => Number.isFinite(x) && x > 0);
  if (vals.length < 2) return "steady";
  const delta = vals[vals.length - 1] - vals[0];
  return delta >= 0.5 ? "rising" : delta <= -0.5 ? "falling" : "steady";
}

/* -------------------------------- the mapper -------------------------------- */

export interface AloftLevel {
  hPa: PressureLevel;
  altitudeFt: number; // geopotential height → ft (real, not ISA-assumed)
  windKt: number;
  windDir: number;
  tempC: number;
  rh: number | null; // only the lower/mid levels carry RH
  icing: IcingRisk;
}

export interface FwHour {
  time: string;
  category: FlightCategory;
  ceilingFt: number;
  visibilitySm: number;
  isDay: boolean;
  /** Bodenwind der Stunde — die Seitenwindkomponente einer Piste haengt daran. Die Reihen
   *  wurden schon immer geholt (FW_HOURLY_FIELDS), aber nur fuer die aktuelle Stunde gelesen. */
  windKt: number;
  gustKt: number;
  windDir: number;
}

export interface Flugwetter {
  latitude: number;
  longitude: number;
  timezone: string;
  elevationFt: number;
  surface: {
    tempC: number;
    dewC: number;
    spreadC: number;
    qnhHpa: number; // pressure_msl (altimeter setting)
    stationHpa: number; // surface_pressure
    windKt: number;
    windDir: number;
    gustKt: number;
    visibilityM: number;
    cloudLow: number;
    cloudMid: number;
    cloudHigh: number;
  };
  ceilingFt: number;
  category: FlightCategory;
  limitedBy: "ceiling" | "visibility" | "both" | "none";
  freezingLevelFt: number;
  densityAltitudeFt: number;
  qnhTrend: Trend;
  pressureSeriesHpa: number[]; // next ~12h surface pressure (QNH trend sparkline)
  levels: AloftLevel[];
  hours: FwHour[]; // next ~24h flight-category + ceiling/vis timeline
}

/** Find the hourly index aligned to the `current.time` hour (nearest, else 0). */
function currentHourIndex(times: string[], currentTime: string): number {
  if (!times.length) return 0;
  const key = currentTime.slice(0, 13); // YYYY-MM-DDTHH
  const i = times.findIndex((t) => t.slice(0, 13) === key);
  return i >= 0 ? i : 0;
}

/**
 * Map the /api/aviation payload into a typed aviation brief. Tolerates ragged /
 * null upstream samples (each field guarded) so a partial response never throws;
 * pressure-level data that a model omits degrades to an empty `levels` list rather
 * than crashing (the view keeps surface category + crosswind).
 */
export function mapFlugwetter(raw: FwForecastResponse): Flugwetter {
  const cur = raw.current ?? ({} as FwForecastResponse["current"]);
  const hr = raw.hourly ?? ({ time: [] } as unknown as FwForecastResponse["hourly"]);
  const times = (hr.time as string[] | undefined) ?? [];
  const idx = currentHourIndex(times, String(cur.time ?? ""));

  const at = (key: string): number => num((hr as Record<string, unknown>)[key] && (hr as Record<string, Array<number | null>>)[key]?.[idx]);

  const elevationFt = mToFt(num(raw.elevation));
  const tempC = num(cur.temperature_2m);
  const dewC = num(cur.dew_point_2m);
  const qnhHpa = num(cur.pressure_msl) || num(cur.surface_pressure);
  const windKt = kmhToKt(num(cur.wind_speed_10m));
  const gustKt = kmhToKt(num(cur.wind_gusts_10m));
  const visM = num(cur.visibility);
  const cloudLow = num(cur.cloud_cover_low);

  const ceilingFt = estimateCeilingFt(tempC, dewC, cloudLow);
  const visSm = mToSm(visM);
  const category = flightCategory(ceilingFt, visSm);

  // Winds aloft at the current hour — one row per pressure level present.
  const levels: AloftLevel[] = [];
  for (const p of PRESSURE_LEVELS) {
    const ws = at(`wind_speed_${p}hPa`);
    const gh = at(`geopotential_height_${p}hPa`);
    if (!Number.isFinite(gh) || gh <= 0) continue; // level absent for this model
    const tC = at(`temperature_${p}hPa`);
    const rh = (RH_LEVELS as readonly number[]).includes(p) ? at(`relative_humidity_${p}hPa`) : null;
    levels.push({
      hPa: p,
      altitudeFt: mToFt(gh),
      windKt: kmhToKt(ws),
      windDir: at(`wind_direction_${p}hPa`),
      tempC: tC, // the LEVEL's temperature, not the surface temp
      rh,
      icing: rh != null ? icingRisk(tC, rh) : "none",
    });
  }

  // Next ~24h category + ceiling/vis timeline from the hourly surface series.
  const hours: FwHour[] = [];
  const tArr = (hr.temperature_2m as Array<number | null>) ?? [];
  const dArr = (hr.dew_point_2m as Array<number | null>) ?? [];
  const vArr = (hr.visibility as Array<number | null>) ?? [];
  const lcArr = (hr.cloud_cover_low as Array<number | null>) ?? [];
  const dayArr = (hr.is_day as Array<number | null>) ?? [];
  const wsArr = (hr.wind_speed_10m as Array<number | null>) ?? [];
  const wgArr = (hr.wind_gusts_10m as Array<number | null>) ?? [];
  const wdArr = (hr.wind_direction_10m as Array<number | null>) ?? [];
  for (let i = idx; i < Math.min(idx + 24, times.length); i++) {
    const ceil = estimateCeilingFt(num(tArr[i]), num(dArr[i]), num(lcArr[i]));
    const vsm = mToSm(num(vArr[i]));
    hours.push({
      time: String(times[i] ?? ""),
      category: flightCategory(ceil, vsm),
      ceilingFt: Number.isFinite(ceil) ? ceil : 12000, // cap "unlimited" for charts
      visibilitySm: vsm,
      isDay: num(dayArr[i]) === 1,
      windKt: kmhToKt(num(wsArr[i])),
      gustKt: kmhToKt(num(wgArr[i])),
      windDir: num(wdArr[i]),
    });
  }

  return {
    latitude: num(raw.latitude),
    longitude: num(raw.longitude),
    timezone: raw.timezone ?? "UTC",
    elevationFt,
    surface: {
      tempC,
      dewC,
      spreadC: Math.max(0, tempC - dewC),
      qnhHpa,
      stationHpa: num(cur.surface_pressure),
      windKt,
      windDir: num(cur.wind_direction_10m),
      gustKt,
      visibilityM: visM,
      cloudLow,
      cloudMid: num(cur.cloud_cover_mid),
      cloudHigh: num(cur.cloud_cover_high),
    },
    ceilingFt,
    category,
    limitedBy: categoryLimitedBy(ceilingFt, visSm),
    // Fehlt das Modellfeld (manche Modelle liefern die Reihe gar nicht), tritt das
    // Temperaturprofil an seine Stelle; gibt auch das nichts her, bleibt es NaN und die
    // Ansicht schreibt einen Strich statt einer erfundenen Zahl.
    freezingLevelFt: (() => {
      const raw = mToFt(num((hr.freezing_level_height as Array<number | null>)?.[idx]));
      if (raw > 0) return raw;
      return freezingLevelFromProfile(levels, tempC, elevationFt) ?? Number.NaN;
    })(),
    densityAltitudeFt: densityAltitudeFt(qnhHpa, tempC, elevationFt),
    qnhTrend: pressureTrend((hr.surface_pressure as Array<number | null>)?.slice(idx) ?? []),
    pressureSeriesHpa: ((hr.surface_pressure as Array<number | null>) ?? [])
      .slice(idx, idx + 12)
      .map((x) => num(x))
      .filter((x) => Number.isFinite(x) && x > 0),
    levels,
    hours,
  };
}

const API_FLUGWETTER = "/api/aviation";

/** Fetch + map the aviation brief for a coordinate. Throws `flugwetter_<status>`
 *  on a non-ok upstream so the view can show a recoverable error state. */
export async function getFlugwetter(lat: number, lon: number, signal?: AbortSignal): Promise<Flugwetter> {
  const res = await fetch(`${API_FLUGWETTER}?lat=${lat}&lon=${lon}`, { signal });
  if (!res.ok) throw new Error(`flugwetter_${res.status}`);
  return mapFlugwetter((await res.json()) as FwForecastResponse);
}
