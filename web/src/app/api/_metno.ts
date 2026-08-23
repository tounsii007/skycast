// Second forecast provider — MET Norway (Yr) Locationforecast 2.0 *compact*.
//
// Open-Meteo is the app's primary upstream (see ../_upstream.ts + forecast/route.ts).
// MET Norway has historically been CONSENSUS-only inside the Weathervio backend; the
// audit flagged Open-Meteo as a single point of failure for the web app, so this
// module turns met.no into a real *fallback* the /api/forecast route can swap in
// when Open-Meteo is down/throttled.
//
// The route returns Open-Meteo's raw JSON VERBATIM today, and the client mapper
// (src/lib/open-meteo.ts → getForecast / RawForecast) consumes that exact snake_case
// shape: top-level latitude/longitude/timezone, a current{} object, and hourly{}/
// daily{} objects whose values are index-aligned arrays. So fetchMetNoForecast maps
// met.no's timeseries INTO that same shape — the client stays completely unchanged.
//
// met.no requirements honoured here:
//   - a descriptive User-Agent is MANDATORY (they 403 the default fetch UA).
//   - units are SI: air_temperature °C, wind_speed m/s (→ km/h here), pressure hPa,
//     humidity %, cloud %, precipitation mm.

/* ----------------------------- upstream URL ----------------------------- */

import { BACKEND } from "./_upstream";
import { SSR_UPSTREAM_TIMEOUT_MS } from "@/lib/server/upstream";

// Routed through the Java backend's passthrough when WEATHERVIO_BACKEND_ORIGIN is set
// (the backend sends met.no's mandatory contact User-Agent), else hit met.no directly.
const METNO_BASE = BACKEND
  ? `${BACKEND}/api/v1/ext/met-no`
  : "https://api.met.no/weatherapi/locationforecast/2.0/compact";

// met.no asks every client to identify itself with a contact; the default fetch
// User-Agent is rejected with 403. Set METNO_CONTACT (a URL or email) in
// .env.local to identify your deployment; falls back to a generic project URL.
const USER_AGENT = `Weathervio/1.0 ${(process.env.METNO_CONTACT ?? "github.com/weathervio").trim()}`;

/* --------------------------- symbol → WMO map --------------------------- */

// met.no encodes weather as a "symbol_code" (e.g. "partlycloudy_day",
// "heavyrainshowers_night", "lightsleet"). We collapse the day/night/polartwilight
// suffix and look the BASE symbol up in this table to get the closest WMO weather
// code (the vocabulary the rest of the app — icons, summaries, getForecast — speaks).
//
// WMO reference: 0 clear · 1 mainly clear · 2 partly cloudy · 3 overcast ·
// 45 fog · 51/53/55 drizzle · 61/63/65 rain · 66/67 freezing rain ·
// 71/73/75 snow · 80/81/82 rain showers · 85/86 snow showers · 95 thunder ·
// 96/99 thunder w/ hail. Sleet maps onto the freezing-rain band (66/67).
export const SYMBOL_TO_WMO: Readonly<Record<string, number>> = {
  // clear / cloud cover
  clearsky: 0,
  fair: 1,
  partlycloudy: 2,
  cloudy: 3,
  fog: 45,

  // drizzle / light–heavy rain
  lightrain: 51,
  rain: 63,
  heavyrain: 65,

  // rain showers
  lightrainshowers: 80,
  rainshowers: 81,
  heavyrainshowers: 82,

  // sleet (mixed) → freezing-rain band
  lightsleet: 66,
  sleet: 67,
  heavysleet: 67,
  lightsleetshowers: 66,
  sleetshowers: 67,
  heavysleetshowers: 67,

  // snow
  lightsnow: 71,
  snow: 73,
  heavysnow: 75,
  lightsnowshowers: 85,
  snowshowers: 86,
  heavysnowshowers: 86,

  // thunderstorms (met.no prefixes the precip type with the thunder variant)
  lightrainandthunder: 95,
  rainandthunder: 95,
  heavyrainandthunder: 95,
  lightrainshowersandthunder: 95,
  rainshowersandthunder: 95,
  heavyrainshowersandthunder: 95,
  lightsleetandthunder: 95,
  sleetandthunder: 95,
  heavysleetandthunder: 95,
  lightsleetshowersandthunder: 95,
  sleetshowersandthunder: 95,
  heavysleetshowersandthunder: 95,
  lightsnowandthunder: 95,
  snowandthunder: 95,
  heavysnowandthunder: 95,
  lightsnowshowersandthunder: 95,
  snowshowersandthunder: 95,
  heavysnowshowersandthunder: 95,
};

/** Strip met.no's `_day` / `_night` / `_polartwilight` suffix from a symbol_code. */
export function baseSymbol(symbolCode: string): string {
  return symbolCode.replace(/_(day|night|polartwilight)$/i, "");
}

/** Map a met.no symbol_code (with or without day/night suffix) → a WMO code.
 *  Unknown/missing symbols fall back to 0 (clear) so a code is always present. */
export function symbolToWmo(symbolCode: string | undefined | null): number {
  if (!symbolCode) return 0;
  const code = SYMBOL_TO_WMO[baseSymbol(symbolCode)];
  return code ?? 0;
}

/* ----------------------- met.no response typings ------------------------ */

interface MetNoInstantDetails {
  air_temperature?: number;
  relative_humidity?: number;
  wind_speed?: number;
  wind_from_direction?: number;
  air_pressure_at_sea_level?: number;
  cloud_area_fraction?: number;
}

interface MetNoPeriodDetails {
  precipitation_amount?: number;
  probability_of_precipitation?: number;
  air_temperature_max?: number;
  air_temperature_min?: number;
}

interface MetNoNextHours {
  summary?: { symbol_code?: string };
  details?: MetNoPeriodDetails;
}

interface MetNoTimeseriesEntry {
  time: string;
  data?: {
    instant?: { details?: MetNoInstantDetails };
    next_1_hours?: MetNoNextHours;
    next_6_hours?: MetNoNextHours;
    next_12_hours?: MetNoNextHours;
  };
}

interface MetNoResponse {
  geometry?: { coordinates?: number[] };
  properties?: { timeseries?: MetNoTimeseriesEntry[] };
}

/* --------------------- the open-meteo-shaped result --------------------- */

// Mirrors the slice of Open-Meteo's payload that getForecast() reads (RawForecast
// in src/lib/open-meteo.ts). Optional UV/visibility are emitted as null-filled
// arrays since met.no's free compact product does not carry them.
export interface OpenMeteoShaped {
  latitude: number;
  longitude: number;
  timezone: string;
  current: Record<string, number | string>;
  hourly: Record<string, Array<number | string | null>>;
  daily: Record<string, Array<number | string | null>>;
}

/* ------------------------------ helpers --------------------------------- */

const MS_TO_KMH = 3.6;

/** m/s → km/h, rounded to 1 dp; null/undefined → 0. */
function msToKmh(v: number | undefined): number {
  if (v == null || !Number.isFinite(v)) return 0;
  return Math.round(v * MS_TO_KMH * 10) / 10;
}

/** Finite number or a fallback (default 0). */
function nz(v: number | undefined, fallback = 0): number {
  return v != null && Number.isFinite(v) ? v : fallback;
}

/**
 * Apparent ("feels like") temperature from dry-bulb temp, humidity and wind —
 * the Bureau of Meteorology formula, which captures both humid-heat discomfort
 * and wind chill in one expression (what Open-Meteo's apparent_temperature
 * approximates). met.no compact has no feels-like field, so the fallback used to
 * echo the dry-bulb temp; this gives a real estimate from the temp/humidity/wind
 * it DOES carry. `tempC` °C, `rh` %, `windMs` m/s. Rounded to 1 dp.
 */
export function apparentTemp(tempC: number, rh: number, windMs: number): number {
  if (!Number.isFinite(tempC)) return tempC;
  const h = Math.max(0, Math.min(100, Number.isFinite(rh) ? rh : 0));
  const ws = Number.isFinite(windMs) ? Math.max(0, windMs) : 0;
  // Water-vapour pressure (hPa) from temperature and relative humidity.
  const e = (h / 100) * 6.105 * Math.exp((17.27 * tempC) / (237.7 + tempC));
  return Math.round((tempC + 0.33 * e - 0.7 * ws - 4.0) * 10) / 10;
}

/** Local calendar day (YYYY-MM-DD) of an ISO instant in a given IANA zone. */
function localDay(iso: string, timeZone: string): string {
  // en-CA renders ISO-like YYYY-MM-DD; the explicit timeZone gives the *local* day.
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(iso));
  } catch {
    // Bad zone → fall back to the UTC date slice (never throws downstream).
    return iso.slice(0, 10);
  }
}

/**
 * Best-effort UTC offset (whole hours) estimated from longitude — 15° of
 * longitude ≈ 1 hour of solar time. Clamped to the real-world [-12, +14] band.
 *
 * met.no's compact product carries no timezone, so when the route falls back we
 * have no IANA zone to bucket the daily min/max by, and solar time is the best
 * a longitude alone can say. It is monotone in longitude and within a few hours
 * of legal time nearly everywhere — but NOT near the anti-meridian, where whole
 * countries keep a political offset a full day away from their solar one. Use
 * {@link utcOffsetHours}, which knows those, rather than calling this directly.
 */
export function estimateOffsetHours(lon: number): number {
  if (!Number.isFinite(lon)) return 0;
  return Math.max(-12, Math.min(14, Math.round(lon / 15)));
}

/**
 * The inhabited places whose legal UTC offset is roughly a DAY away from their
 * solar one. All of them sit just east of the anti-meridian on longitude yet keep
 * the calendar of the west Pacific, so `round(lon / 15)` puts them 23–26 h out —
 * far enough to file every reading under the wrong date. Elsewhere on Earth
 * politics moves the clock by at most a few hours, which cannot flip a day, so
 * this table is deliberately confined to that one meridian.
 *
 * Longitude alone cannot separate them: Kiritimati (UTC+14) and Penrhyn in the
 * Cook Islands (UTC−10) are 1.5° apart, so the boxes are keyed on latitude too.
 * Ordered most-specific first; the first box containing the point wins.
 */
const ANTIMERIDIAN_ZONES: ReadonlyArray<{
  readonly name: string;
  readonly lat: readonly [number, number];
  readonly lon: readonly [number, number];
  readonly offset: number;
}> = [
  // Kiribati, Line Islands (UTC+14) — split north/south of the equator so the
  // southern box can stop east of the Cook Islands' northern atolls.
  { name: "Pacific/Kiritimati (north)", lat: [0, 7], lon: [-162, -149], offset: 14 },
  { name: "Pacific/Kiritimati (south)", lat: [-12, 0], lon: [-157, -149], offset: 14 },
  // Kiribati, Phoenix Islands (UTC+13).
  { name: "Pacific/Kanton", lat: [-5.2, -2.4], lon: [-175, -170.4], offset: 13 },
  // Samoa (UTC+13) — American Samoa next door stayed on UTC−11 in 2011 and is
  // east of −171.3, so the eastern edge here is what keeps the two apart.
  { name: "Pacific/Apia", lat: [-14.2, -13.3], lon: [-173, -171.3], offset: 13 },
  { name: "Pacific/Fakaofo (Tokelau)", lat: [-9.6, -8.3], lon: [-172.7, -170.9], offset: 13 },
  { name: "Pacific/Tongatapu", lat: [-22.5, -15.3], lon: [-176.5, -173.5], offset: 13 },
  { name: "Pacific/Wallis", lat: [-14.5, -13.1], lon: [-178.4, -175.9], offset: 12 },
  { name: "Pacific/Fiji (eastern Lau)", lat: [-21, -15], lon: [-180, -177.5], offset: 12 },
  // Chatham Islands run UTC+12:45; whole hours are all this fallback can carry,
  // so 13 leaves it 15 minutes out instead of a day.
  { name: "Pacific/Chatham", lat: [-44.5, -43.5], lon: [-177.2, -176], offset: 13 },
];

/**
 * Best-effort UTC offset (whole hours) for a coordinate: the political offset
 * where it is known to differ from solar time by about a day, else the solar
 * estimate. This is the LAST resort — every caller should thread the place's real
 * IANA zone (see timezoneForCoords), which is DST-correct and can express the
 * half-hour zones this cannot.
 */
export function utcOffsetHours(lat: number, lon: number): number {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return estimateOffsetHours(lon);
  for (const z of ANTIMERIDIAN_ZONES) {
    if (lat >= z.lat[0] && lat <= z.lat[1] && lon >= z.lon[0] && lon <= z.lon[1]) return z.offset;
  }
  return estimateOffsetHours(lon);
}

/**
 * Sun elevation angle (degrees above the horizon) at a coordinate + instant, via
 * the standard NOAA solar-position math. The shared core behind {@link isDaylight}
 * and {@link estimateUvIndex}. Returns NaN on a bad date so callers fall back.
 */
export function solarElevationDeg(lat: number, lon: number, date: Date): number {
  const t = date.getTime();
  if (!Number.isFinite(t) || !Number.isFinite(lat) || !Number.isFinite(lon)) return NaN;
  const rad = Math.PI / 180;
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const dayOfYear = Math.floor((t - start) / 86_400_000);
  const hoursUtc = date.getUTCHours() + date.getUTCMinutes() / 60;
  // Fractional-year angle γ (radians).
  const g = ((2 * Math.PI) / 365) * (dayOfYear - 1 + (hoursUtc - 12) / 24);
  // Equation of time (minutes) and solar declination (radians).
  const eqTime =
    229.18 *
    (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) -
      0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const decl =
    0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) -
    0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) -
    0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  // True solar time → hour angle (degrees). lon is east-positive; we work in UTC.
  const tst = (hoursUtc * 60 + eqTime + 4 * lon) % 1440;
  const ha = tst / 4 - 180;
  const latR = lat * rad;
  const cosZenith =
    Math.sin(latR) * Math.sin(decl) +
    Math.cos(latR) * Math.cos(decl) * Math.cos(ha * rad);
  return 90 - Math.acos(Math.max(-1, Math.min(1, cosZenith))) / rad;
}

/**
 * Is the sun above the horizon at this coordinate and instant? met.no's compact
 * product carries no day/night flag and no sunrise/sunset, so the fallback used
 * to hard-code `is_day = 1` — painting daytime icons and a day sky at night.
 * Uses the sun's elevation so night correctly reads as night, and it stays right
 * at high latitudes (polar day/night, midnight sun). Refraction is approximated
 * with the usual −0.833° horizon dip. Falls back to `true` on a bad date.
 */
export function isDaylight(lat: number, lon: number, date: Date): boolean {
  const elevation = solarElevationDeg(lat, lon, date);
  return !Number.isFinite(elevation) || elevation > -0.833;
}

/**
 * Clear-sky UV index estimate from the sun's elevation, attenuated by cloud
 * cover. met.no's free compact product carries NO uv_index, so the fallback used
 * to emit 0 — which the dashboard rendered as a misleading "UV 0" on a sunny
 * afternoon (other apps showed ~5). Open-Meteo's UV is itself a model output, so
 * estimating it from solar geometry (the same NOAA position math day/night uses)
 * keeps the fallback close to reality. Clear-sky UVI ≈ 10.5·sin(elev)^2.5 — ~10
 * with the sun overhead, ~7–8 at a mid-latitude summer noon, 0 at/below the
 * horizon. UV penetrates thin/partial cloud well; only thick cloud cuts it much
 * (the standard 1 − 0.56·c^3.4 transmission relation, c = cloud fraction).
 * Rounded to the nearest integer like a reported UV index. `cloudPct` is 0..100.
 */
export function estimateUvIndex(lat: number, lon: number, date: Date, cloudPct = 0): number {
  const elevation = solarElevationDeg(lat, lon, date);
  if (!Number.isFinite(elevation) || elevation <= 0) return 0;
  const clear = 10.5 * Math.pow(Math.sin((elevation * Math.PI) / 180), 2.5);
  const c = Math.max(0, Math.min(1, (Number.isFinite(cloudPct) ? cloudPct : 0) / 100));
  const transmission = 1 - 0.56 * Math.pow(c, 3.4);
  return Math.max(0, Math.round(clear * transmission));
}

/** Render a whole-hour UTC offset as a zone that `Intl.DateTimeFormat` actually
 *  accepts. A "UTC+01:00"-style label is NOT a valid Intl time zone and throws
 *  `RangeError: Invalid time zone specified` — which previously crashed every
 *  dashboard card that formats a time whenever this met.no fallback was active.
 *  The POSIX `Etc/GMT±N` zones are valid and represent fixed offsets, but their
 *  SIGN IS INVERTED relative to UTC (Etc/GMT-1 is UTC+1). Our offsets are whole
 *  hours clamped to [-12, +14], which map exactly onto the valid Etc/GMT[+12..-14]
 *  range. 0 → "UTC". */
export function offsetLabel(offsetHours: number): string {
  if (!offsetHours) return "UTC";
  // POSIX/Etc sign is the reverse of the UTC offset: UTC+1 → "Etc/GMT-1".
  const sign = offsetHours > 0 ? "-" : "+";
  return `Etc/GMT${sign}${Math.abs(offsetHours)}`;
}

/** Local calendar day (YYYY-MM-DD) of an ISO instant shifted by a fixed UTC
 *  offset (whole hours). Used for the longitude-derived fallback bucketing when
 *  no IANA zone is available. */
function localDayFromOffset(iso: string, offsetHours: number): string {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return iso.slice(0, 10);
  // Shift the instant into local solar time, then read the UTC date of the
  // shifted moment (its calendar fields now reflect the local day).
  return new Date(t + offsetHours * 3_600_000).toISOString().slice(0, 10);
}

/* --------------------------- the core mapper ---------------------------- */

/**
 * Map a met.no Locationforecast 2.0 compact response into the Open-Meteo JSON
 * shape getForecast() consumes. Exported (separately from the fetch) so it can be
 * unit-tested against a fixture without touching the network.
 *
 * @param raw      parsed met.no JSON
 * @param lat/lon  the requested coordinates (echoed at top level like Open-Meteo)
 * @param timezone IANA zone used to bucket the daily aggregation; defaults to UTC
 * @param offsetHours optional fixed UTC offset (whole hours). When provided it
 *   OVERRIDES `timezone` for the daily bucketing — this is how the fetch path
 *   threads a longitude-derived solar offset so the daily min/max land on the
 *   correct local-day boundary even though met.no compact carries no zone.
 * @param nowMs optional "now" (epoch ms). met.no's data is issued with a lag, so
 *   its timeseries often STARTS an hour or more in the past — `series[0]` would
 *   then surface a stale "current" reading (e.g. an earlier shower) for the hero.
 *   When provided, the CURRENT block is derived from the entry nearest to now (the
 *   actual current hour) instead of blindly series[0]. Omitted in unit tests →
 *   series[0], preserving deterministic fixtures.
 */
export function mapMetNoToOpenMeteo(
  raw: MetNoResponse,
  lat: number,
  lon: number,
  timezone = "UTC",
  offsetHours?: number,
  nowMs?: number,
): OpenMeteoShaped {
  const series = raw.properties?.timeseries ?? [];

  // Index of the timeseries entry that best represents "now" — the one nearest to
  // nowMs (met.no data can lag, so series[0] may be an hour-old analysis step).
  // Defaults to 0 when nowMs is absent (unit-test fixtures stay deterministic).
  let curIdx = 0;
  if (nowMs != null && series.length > 0) {
    let best = Infinity;
    for (let k = 0; k < series.length; k++) {
      const tt = Date.parse(series[k].time);
      if (!Number.isFinite(tt)) continue;
      const d = Math.abs(tt - nowMs);
      if (d < best) {
        best = d;
        curIdx = k;
      }
    }
  }

  // Bucket each timeseries instant by local day: prefer the explicit numeric
  // offset (longitude-derived fallback), else the IANA zone (e.g. unit tests).
  const dayOf =
    offsetHours != null
      ? (iso: string) => localDayFromOffset(iso, offsetHours)
      : (iso: string) => localDay(iso, timezone);

  // ---- hourly: one entry per timeseries step met.no returns ----
  const time: string[] = [];
  const temperature_2m: Array<number | null> = [];
  const weather_code: Array<number | null> = [];
  const precipitation_probability: Array<number | null> = [];
  const precipitation: Array<number | null> = [];
  const wind_speed_10m: Array<number | null> = [];
  const wind_direction_10m: Array<number | null> = [];
  const wind_gusts_10m: Array<number | null> = [];
  const relative_humidity_2m: Array<number | null> = [];
  const cloud_cover: Array<number | null> = [];
  const pressure_msl: Array<number | null> = [];
  const apparent_temperature: Array<number | null> = [];
  // uv_index isn't in the compact product, so it's ESTIMATED per hour from the
  // sun's elevation + cloud cover (see estimateUvIndex) rather than left 0/null —
  // otherwise the dashboard shows a misleading "UV 0" on a sunny afternoon.
  // visibility genuinely has no estimate → null (client `num()` → 0, UI shows "—").
  const uv_index: Array<number | null> = [];
  const visibility: Array<number | null> = [];
  const is_day: Array<number | null> = [];

  for (const entry of series) {
    const instant = entry.data?.instant?.details ?? {};
    const next1 = entry.data?.next_1_hours;
    const next6 = entry.data?.next_6_hours;
    // met.no times are UTC instants ("...:00:00Z"). KEEP the Z (trim only the
    // seconds) so the client reads them as the absolute UTC instant they are and
    // formats them in the location's zone. Dropping the Z made `new Date()` parse
    // them as browser-LOCAL time, shifting the whole hourly strip by the browser
    // offset (≈2 h in CEST) — hours rendered ~3 h stale once the wrong fallback
    // timezone was layered on top.
    time.push(entry.time.slice(0, 16) + "Z");
    temperature_2m.push(nz(instant.air_temperature));
    // compact has no feels-like → estimate it from temp/humidity/wind.
    apparent_temperature.push(
      apparentTemp(nz(instant.air_temperature), nz(instant.relative_humidity), instant.wind_speed ?? 0),
    );
    relative_humidity_2m.push(nz(instant.relative_humidity));
    const wkmh = msToKmh(instant.wind_speed);
    wind_speed_10m.push(wkmh);
    wind_direction_10m.push(nz(instant.wind_from_direction));
    // Compact carries no gusts. Use the sustained wind as the physical floor
    // (a gust is never below the sustained speed) rather than 0, which would
    // render an impossible "gusts < wind" / a flat 0 alongside a non-zero wind.
    wind_gusts_10m.push(wkmh);
    cloud_cover.push(nz(instant.cloud_area_fraction));
    pressure_msl.push(nz(instant.air_pressure_at_sea_level));

    // Symbol + precip prefer the 1-hour block, falling back to the 6-hour one for
    // the long tail of the forecast where met.no thins to coarser steps.
    const sym = next1?.summary?.symbol_code ?? next6?.summary?.symbol_code;
    weather_code.push(symbolToWmo(sym));
    precipitation.push(
      nz(next1?.details?.precipitation_amount ?? next6?.details?.precipitation_amount),
    );
    // probability_of_precipitation only ships in the 6/12-hour blocks.
    const pop =
      next1?.details?.probability_of_precipitation ??
      next6?.details?.probability_of_precipitation;
    precipitation_probability.push(pop != null && Number.isFinite(pop) ? pop : 0);

    // Estimate UV from the sun's elevation + this hour's cloud cover (compact has
    // no UV); visibility has no estimate so stays null.
    uv_index.push(estimateUvIndex(lat, lon, new Date(entry.time), nz(instant.cloud_area_fraction)));
    visibility.push(null);
    // Derive day/night from the sun's position (compact has no flag) so night
    // hours render night icons/sky instead of always-day.
    is_day.push(isDaylight(lat, lon, new Date(entry.time)) ? 1 : 0);
  }

  // ---- daily: bucket the hourly steps by LOCAL calendar day ----
  interface DayAccum {
    date: string;
    tmax: number;
    tmin: number;
    precip: number;
    pops: number[];
    // representative code = the most "significant" (max) WMO code seen that day,
    // a cheap proxy for "worst weather of the day".
    code: number;
  }
  const byDay = new Map<string, DayAccum>();
  const dayOrder: string[] = [];
  for (let i = 0; i < series.length; i++) {
    const day = dayOf(series[i].time);
    const t = temperature_2m[i];
    const tn = typeof t === "number" ? t : 0;
    let acc = byDay.get(day);
    if (!acc) {
      acc = { date: day, tmax: tn, tmin: tn, precip: 0, pops: [], code: 0 };
      byDay.set(day, acc);
      dayOrder.push(day);
    }
    acc.tmax = Math.max(acc.tmax, tn);
    acc.tmin = Math.min(acc.tmin, tn);
    const p = precipitation[i];
    if (typeof p === "number") acc.precip += p;
    const pp = precipitation_probability[i];
    if (typeof pp === "number" && pp > 0) acc.pops.push(pp);
    const wc = weather_code[i];
    if (typeof wc === "number") acc.code = Math.max(acc.code, wc);
  }

  // Open-Meteo's `daily` always starts at TODAY in the place's zone. met.no's timeseries
  // instead starts at its ISSUE time, which lags the wall clock by an hour or more — so in
  // the first hour after local midnight the leading bucket is YESTERDAY, and the overview
  // labels yesterday "today". Drop the buckets that lie before the local current day so the
  // fallback's day strip lines up with the primary source. (Without nowMs — unit-test
  // fixtures — curIdx is 0 and nothing is dropped, keeping those deterministic.)
  {
    const anchorMs = nowMs ?? Date.parse(series[curIdx]?.time ?? "");
    if (Number.isFinite(anchorMs)) {
      const todayLocal = dayOf(new Date(anchorMs).toISOString());
      const firstIdx = dayOrder.findIndex((d) => d >= todayLocal);
      if (firstIdx > 0) dayOrder.splice(0, firstIdx);
    }
  }

  const dTime: string[] = [];
  const dCode: Array<number | null> = [];
  const dMax: Array<number | null> = [];
  const dMin: Array<number | null> = [];
  const dPrecipSum: Array<number | null> = [];
  const dPopMax: Array<number | null> = [];
  const dSunrise: string[] = [];
  const dSunset: string[] = [];
  const dUvMax: Array<number | null> = [];
  const dWindMax: Array<number | null> = [];

  for (const day of dayOrder) {
    const acc = byDay.get(day)!;
    dTime.push(acc.date);
    dCode.push(acc.code);
    dMax.push(Math.round(acc.tmax * 10) / 10);
    dMin.push(Math.round(acc.tmin * 10) / 10);
    dPrecipSum.push(Math.round(acc.precip * 10) / 10);
    dPopMax.push(acc.pops.length ? Math.max(...acc.pops) : 0);
    // compact has no astronomy — getForecast tolerates "" sunrise/sunset.
    dSunrise.push("");
    dSunset.push("");
    dUvMax.push(0);
    // daily max wind over the day's hourly steps.
    dWindMax.push(0);
  }
  // Second pass for daily wind + UV max (need the per-day hourly arrays built above).
  {
    const windByDay = new Map<string, number>();
    const uvByDay = new Map<string, number>();
    for (let i = 0; i < series.length; i++) {
      const day = dayOf(series[i].time);
      const w = wind_speed_10m[i];
      const wn = typeof w === "number" ? w : 0;
      windByDay.set(day, Math.max(windByDay.get(day) ?? 0, wn));
      const u = uv_index[i];
      const un = typeof u === "number" ? u : 0;
      uvByDay.set(day, Math.max(uvByDay.get(day) ?? 0, un));
    }
    for (let k = 0; k < dayOrder.length; k++) {
      dWindMax[k] = Math.round((windByDay.get(dayOrder[k]) ?? 0) * 10) / 10;
      dUvMax[k] = uvByDay.get(dayOrder[k]) ?? 0;
    }
  }

  // ---- current: derived from the entry nearest to "now" (curIdx) ----
  // Not blindly series[0]: met.no data can be issued an hour late, so series[0]
  // may be a stale analysis step. curIdx aligns "current" to the actual hour.
  const first = series[curIdx];
  const fi = first?.data?.instant?.details ?? {};
  const fSym =
    first?.data?.next_1_hours?.summary?.symbol_code ??
    first?.data?.next_6_hours?.summary?.symbol_code;
  const current: Record<string, number | string> = {
    // Keep the Z (UTC) for the same reason as the hourly times above.
    time: first ? first.time.slice(0, 16) + "Z" : "",
    temperature_2m: nz(fi.air_temperature),
    apparent_temperature: apparentTemp(nz(fi.air_temperature), nz(fi.relative_humidity), fi.wind_speed ?? 0),
    weather_code: symbolToWmo(fSym),
    // Compact carries no day/night flag — derive it from the sun's position so
    // the hero shows a night sky/icon after dark instead of always-day.
    is_day: first && isDaylight(lat, lon, new Date(first.time)) ? 1 : 0,
    relative_humidity_2m: nz(fi.relative_humidity),
    wind_speed_10m: msToKmh(fi.wind_speed),
    wind_direction_10m: nz(fi.wind_from_direction),
    wind_gusts_10m: msToKmh(fi.wind_speed), // no gusts in compact; floor at the sustained wind

    precipitation: nz(first?.data?.next_1_hours?.details?.precipitation_amount),
    cloud_cover: nz(fi.cloud_area_fraction),
    pressure_msl: nz(fi.air_pressure_at_sea_level),
  };

  // Prefer the coordinates met.no echoes back; fall back to the requested ones.
  const coords = raw.geometry?.coordinates;
  const outLat = coords && Number.isFinite(coords[1]) ? coords[1] : lat;
  const outLon = coords && Number.isFinite(coords[0]) ? coords[0] : lon;

  // When bucketing by a longitude-derived offset (no IANA zone available), report
  // a deterministic Intl-safe fixed-offset zone (e.g. "Etc/GMT-9") so the client's
  // local-clock display is closer than a bare "UTC". Explicit-zone callers keep
  // their IANA string unchanged.
  const outTimezone = offsetHours != null ? offsetLabel(offsetHours) : timezone;

  return {
    latitude: outLat,
    longitude: outLon,
    timezone: outTimezone,
    current,
    hourly: {
      time,
      temperature_2m,
      weather_code,
      precipitation_probability,
      is_day,
      wind_speed_10m,
      uv_index,
      visibility,
      apparent_temperature,
      relative_humidity_2m,
      wind_gusts_10m,
      precipitation,
      cloud_cover,
      // Not read by getForecast(), but emitted (as Open-Meteo does when requested)
      // so the mapped hourly block is internally consistent and self-describing.
      wind_direction_10m,
      pressure_msl,
    },
    daily: {
      time: dTime,
      weather_code: dCode,
      temperature_2m_max: dMax,
      temperature_2m_min: dMin,
      sunrise: dSunrise,
      sunset: dSunset,
      uv_index_max: dUvMax,
      precipitation_probability_max: dPopMax,
      precipitation_sum: dPrecipSum,
      wind_speed_10m_max: dWindMax,
    },
  };
}

/* ------------------------------ the fetch ------------------------------- */

/**
 * Accept a client-supplied IANA/Etc time zone only if it's well-formed AND one
 * `Intl.DateTimeFormat` actually accepts (it throws RangeError on bad zones, so
 * Intl is the authority). Returns the zone, or undefined to fall back to the
 * longitude offset. Guards against arbitrary strings reaching Intl downstream.
 */
export function safeTimeZone(tz: string | null | undefined): string | undefined {
  if (!tz || !/^[A-Za-z][A-Za-z0-9_+\-/]{0,63}$/.test(tz)) return undefined;
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
    return tz;
  } catch {
    return undefined;
  }
}

/**
 * Fetch MET Norway's compact forecast for (lat, lon) and return it already mapped
 * into the Open-Meteo shape. Throws on a non-ok upstream / network error so the
 * route's outer catch can map it to the existing 502/504 when BOTH providers fail.
 *
 * @param signal optional caller AbortSignal (composed with no internal timeout —
 *               the route owns the wall-clock budget for the fallback leg).
 * @param tz optional IANA zone (the location's real timezone, threaded from the
 *   client's `place.timezone`). met.no compact carries NO zone, so without this
 *   the fallback could only derive a whole-hour offset from longitude — which
 *   ignores DST (e.g. Germany reads UTC+1 instead of CEST UTC+2, shifting every
 *   displayed hour by 1). When a valid zone is given it's used for both the daily
 *   local-day bucketing AND the reported timezone, so times render correctly.
 */
export async function fetchMetNoForecast(
  lat: number,
  lon: number,
  signal?: AbortSignal,
  tz?: string,
): Promise<OpenMeteoShaped> {
  // met.no rounds coordinates to 4 dp and asks callers NOT to send more precision.
  const url = `${METNO_BASE}?lat=${lat.toFixed(4)}&lon=${lon.toFixed(4)}`;
  // When a caller signal is given (the /api/forecast route) it OWNS the wall-clock budget and
  // ties both upstream legs to one shared signal — so we must NOT compose our own timeout onto it.
  // Only when NO signal is passed (the SSR getForecastDirect fallback) do we impose a tight default
  // timeout, so the render-path fallback leg can't stall for 30 s (latency-audit rec.).
  const res = await fetch(url, {
    signal: signal ?? AbortSignal.timeout(SSR_UPSTREAM_TIMEOUT_MS),
    headers: { accept: "application/json", "user-agent": USER_AGENT },
  });
  if (!res.ok) {
    throw new Error(`metno_upstream_${res.status}`);
  }
  const raw = (await res.json()) as MetNoResponse;
  // Pass "now" so the CURRENT block aligns to the actual current hour rather than
  // met.no's possibly-lagged series[0] (an hour-old analysis step).
  const zone = safeTimeZone(tz);
  return zone
    // Real IANA zone available → DST-correct daily bucketing + reported timezone.
    ? mapMetNoToOpenMeteo(raw, lat, lon, zone, undefined, Date.now())
    // No zone → best-effort whole-hour offset for the coordinate: solar time from
    // longitude, except on the anti-meridian where the legal offset is a day away.
    : mapMetNoToOpenMeteo(raw, lat, lon, "UTC", utcOffsetHours(lat, lon), Date.now());
}

/**
 * Bounded MET Norway fallback for the MULTI-coordinate /api/briefs route. When
 * Open-Meteo is throttled with a cold cache, the Travel ranking would otherwise
 * show "no cities" — but met.no has no batch API, so we fetch it per point for
 * only the FIRST `max` coordinates, concurrency-limited (`limit`), to stay within
 * met.no's fair-use. Returns the leading CONTIGUOUS run of successes mapped into
 * the Open-Meteo array shape the brief mapper reads, so the result stays
 * index-aligned with the caller's destinations (met.no is reliable, so in
 * practice this is the full `max`). Empty array ⇒ caller keeps its original 429.
 */
export async function fetchMetNoBriefs(
  lats: number[],
  lons: number[],
  max: number,
  limit: number,
  signal?: AbortSignal,
): Promise<OpenMeteoShaped[]> {
  const n = Math.min(lats.length, lons.length, Math.max(0, max));
  if (n === 0) return [];
  const results: (OpenMeteoShaped | null)[] = new Array(n).fill(null);
  let next = 0;
  const worker = async () => {
    while (next < n) {
      const i = next++;
      try {
        results[i] = await fetchMetNoForecast(lats[i], lons[i], signal);
      } catch {
        results[i] = null; // a single flaky point shouldn't kill the whole list
      }
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(limit, n)) }, worker));
  // Keep the leading contiguous successes so the array stays index-aligned with
  // dests[0..k-1] (a gap would mis-pair every city after it).
  const out: OpenMeteoShaped[] = [];
  for (let i = 0; i < n; i++) {
    if (!results[i]) break;
    out.push(results[i]!);
  }
  return out;
}

/**
 * Like fetchMetNoBriefs, but for INDEPENDENT points (e.g. one per country/city in a
 * grid) where a single flaky point must NOT truncate the rest. Returns a full-length
 * array with `null` for any point that failed — the caller pairs by position and simply
 * skips the gaps. Lets the /countries + /country grids populate ~every tile under an
 * Open-Meteo 429 instead of stopping at the first MET Norway hiccup.
 */
export async function fetchMetNoBriefsSparse(
  lats: number[],
  lons: number[],
  max: number,
  limit: number,
  signal?: AbortSignal,
): Promise<(OpenMeteoShaped | null)[]> {
  const n = Math.min(lats.length, lons.length, Math.max(0, max));
  if (n === 0) return [];
  const results: (OpenMeteoShaped | null)[] = new Array(n).fill(null);
  let next = 0;
  const worker = async () => {
    while (next < n) {
      const i = next++;
      try {
        results[i] = await fetchMetNoForecast(lats[i], lons[i], signal);
      } catch {
        results[i] = null; // gaps are tolerated by the grid callers
      }
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(limit, n)) }, worker));
  return results;
}
