import type { CurrentBrief } from "./open-meteo";
import type { Destination } from "./travel-data";
import { weatherKind } from "./weather-codes";

/** A scored result plus the top contributing factors (i18n keys, strongest first). */
export interface ScoreResult {
  score: number;
  /** i18n keys (e.g. "factor.warm") describing why the score landed where it did. */
  factors: string[];
}

/** Internal: a candidate factor with the weight that justifies surfacing it. */
interface Factor {
  key: string;
  weight: number;
}

function topFactors(factors: Factor[], n = 3): string[] {
  return factors
    .filter((f) => f.weight > 0)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, n)
    .map((f) => f.key);
}

/**
 * Distance-from-ideal temperature penalty, shared by this ranking and the Explore
 * one so they cannot drift apart.
 *
 * It used to be `Math.min(45, |t - 22| * 2.4)`, which stops moving once the
 * temperature is more than 18.75 °C from the 22 °C ideal. Everything past that
 * scored the same: a 45 °C desert, a 60 °C furnace and a −30 °C plateau each took
 * exactly −45, so a "which of these is more pleasant" ranking rated them equal and
 * −20 °C came out at 61 out of 100. Past the knee the slope halves instead of
 * flattening, so the extremes stay ordered while every temperature inside the
 * comfortable range keeps precisely the score it had.
 */
export function tempPenalty(tempC: number): number {
  const d = Math.abs(tempC - 22);
  return d <= 18.75 ? d * 2.4 : 45 + (d - 18.75) * 1.2;
}

// 0–100 "pleasantness" score for general travel.
export function comfortScore(b: CurrentBrief): number {
  return comfortScoreWith(b).score;
}

export function comfortScoreWith(b: CurrentBrief): ScoreResult {
  let s = 100;
  const t = b.apparentTemperature;
  s -= tempPenalty(t); // ideal ~22 °C
  s -= b.precipProbMax * 0.4;
  const kind = weatherKind(b.weatherCode);
  if (kind === "thunder") s -= 30;
  else if (kind === "rain") s -= 18;
  else if (kind === "snow") s -= 16;
  else if (kind === "drizzle" || kind === "fog") s -= 10;
  else if (kind === "clear") s += 6;
  if (b.windSpeed > 35) s -= 12;

  const factors: Factor[] = [
    { key: tempFactor(t), weight: 30 - Math.min(30, Math.abs(t - 22) * 2.4) },
    { key: "factor.dry", weight: 26 - b.precipProbMax * 0.4 },
    { key: skyFactor(kind), weight: skyWeight(kind) },
    { key: "factor.lightWind", weight: 22 - Math.max(0, b.windSpeed - 8) },
  ];
  return { score: clamp(s), factors: topFactors(factors) };
}

// Beach suitability — warmth + sun + dry.
export function beachScore(b: CurrentBrief): number {
  return beachScoreWith(b).score;
}

export function beachScoreWith(b: CurrentBrief): ScoreResult {
  let s = 100;
  const t = b.tempMax;
  if (t < 22) s -= (22 - t) * 5;
  else if (t > 34) s -= (t - 34) * 3;
  s -= b.precipProbMax * 0.5;
  const kind = weatherKind(b.weatherCode);
  if (kind === "clear") s += 8;
  else if (kind === "rain" || kind === "thunder") s -= 35;
  else if (kind === "cloudy") s -= 8;
  if (b.windSpeed > 30) s -= 12;

  const warm = t >= 26 ? 30 : t >= 22 ? 22 : 22 - (22 - t) * 5;
  const factors: Factor[] = [
    { key: t > 34 ? "factor.hot" : "factor.warm", weight: warm },
    { key: "factor.dry", weight: 24 - b.precipProbMax * 0.5 },
    { key: kind === "clear" ? "factor.sunny" : skyFactor(kind), weight: kind === "clear" ? 26 : skyWeight(kind) },
    { key: "factor.calm", weight: 18 - Math.max(0, b.windSpeed - 6) },
  ];
  return { score: clamp(s), factors: topFactors(factors) };
}

// Ski suitability — cold, fresh snow, decent visibility.
export function skiScore(b: CurrentBrief): number {
  return skiScoreWith(b).score;
}

export function skiScoreWith(b: CurrentBrief): ScoreResult {
  let s = 60;
  const t = b.tempMax;
  if (t <= 0) s += 25;
  else if (t <= 3) s += 12;
  else if (t > 8) s -= (t - 8) * 6;
  const kind = weatherKind(b.weatherCode);
  if (kind === "snow") s += 25;
  else if (kind === "clear" || kind === "partly") s += 10;
  else if (kind === "rain" || kind === "thunder") s -= 30;
  if (b.windSpeed > 45) s -= 15;

  const factors: Factor[] = [
    { key: "factor.cold", weight: t <= 0 ? 30 : t <= 3 ? 20 : 12 - Math.max(0, t - 3) * 2 },
    { key: "factor.freshSnow", weight: kind === "snow" ? 28 : 0 },
    { key: kind === "clear" || kind === "partly" ? "factor.clear" : "", weight: kind === "clear" || kind === "partly" ? 16 : 0 },
    { key: "factor.calm", weight: 14 - Math.max(0, b.windSpeed - 20) },
  ];
  return { score: clamp(s), factors: topFactors(factors) };
}

function clamp(s: number): number {
  return Math.max(0, Math.min(100, Math.round(s)));
}

/**
 * Whether a ski destination is in its snow season for the given calendar month.
 *
 * Skiing only makes sense in the hemisphere's winter half — ranking summer
 * resorts (which all score ~0 with no snow and warm temps) is just noise. We gate
 * the whole Ski tab on the season, derived from the destination's hemisphere
 * (sign of its latitude) and the current month.
 *
 * Season windows (inclusive, 1-based month — Jan = 1 … Dec = 12):
 *   • Northern hemisphere (lat >= 0): Nov–Apr  → months 11, 12, 1, 2, 3, 4
 *   • Southern hemisphere (lat <  0): Jun–Oct  → months 6, 7, 8, 9, 10
 *
 * The equator (lat === 0) is treated as Northern. Pass a month read INSIDE a
 * component/effect (e.g. `new Date().getMonth() + 1`) — never at module scope,
 * which would freeze the value at build time and break SSR/hydration.
 */
export function skiSeasonActive(month: number, lat: number): boolean {
  const m = Math.round(month);
  if (lat < 0) {
    // Southern hemisphere winter: June through October.
    return m >= 6 && m <= 10;
  }
  // Northern hemisphere winter: November through April (wraps the year end).
  return m >= 11 || m <= 4;
}

/** Warmth bucket for the apparent/max temperature, as an i18n factor key. */
function tempFactor(t: number): string {
  if (t >= 28) return "factor.hot";
  if (t >= 18) return "factor.warm";
  if (t >= 8) return "factor.mild";
  if (t >= 0) return "factor.cool";
  return "factor.cold";
}

/** Sky-condition factor key for the positive case (clear/partly read as "sunny"/"clear"). */
function skyFactor(kind: ReturnType<typeof weatherKind>): string {
  if (kind === "clear") return "factor.sunny";
  if (kind === "partly") return "factor.clear";
  if (kind === "snow") return "factor.freshSnow";
  if (kind === "rain" || kind === "drizzle" || kind === "thunder") return "factor.wet";
  return "";
}

/** How strongly the sky condition argues for the score (only positives surface). */
function skyWeight(kind: ReturnType<typeof weatherKind>): number {
  if (kind === "clear") return 24;
  if (kind === "partly") return 16;
  return 0;
}

/**
 * A collision-resistant numeric id for a travel destination.
 *
 * The old `Math.round(lat * 1000 + lon)` scheme could collide (any two places
 * whose `lat*1000+lon` rounds to the same integer share an id) and overlapped
 * the IP-detected place id (same formula) — corrupting recents/favorites, which
 * dedupe on `GeoPlace.id`. Instead we hash `name+lat+lon` into a reserved
 * high range (≥ TRAVEL_ID_BASE) that real GeoNames ids (< 100M) and the
 * small IP-detected ids never reach, so a travel pick keys distinctly.
 */
export const TRAVEL_ID_BASE = 900_000_000;

export function destinationId(name: string, lat: number, lon: number): number {
  // FNV-1a over a stable discriminator string, folded into a 30-bit space so
  // the result stays a safe integer well clear of other id sources.
  const seed = `travel:${name}@${lat.toFixed(4)},${lon.toFixed(4)}`;
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return TRAVEL_ID_BASE + ((h >>> 0) % 1_000_000_000);
}

/** A stable i18n KEY for the score band (resolve with t() at the call site). */
export function scoreLabel(s: number): { label: string; color: string } {
  // Farben als Token, nicht als Hex — siehe scoreColor() in ExploreSection.tsx: die
  // Literale hier waren die Dunkelmodus-Töne und standen im hellen Modus unverändert
  // auf weißem Glas.
  if (s >= 80) return { label: "score.excellent", color: "var(--color-good)" };
  if (s >= 65) return { label: "score.great", color: "color-mix(in srgb, var(--color-good) 55%, var(--color-mod))" };
  if (s >= 50) return { label: "score.good", color: "var(--color-mod)" };
  if (s >= 35) return { label: "score.fair", color: "var(--color-warn)" };
  return { label: "score.poor", color: "var(--color-bad)" };
}

/* ----------------------------- proximity ---------------------------------- */

/** Great-circle distance between two lat/lon points, in kilometres (haversine). */
export function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}

/**
 * The closest destinations to a point, de-duplicated by name. Prefers those
 * within `radiusKm`; if too few qualify (a sparse region) it widens to the
 * nearest `min`, so the "Nearby" list is never empty. Result capped at `max`,
 * ordered nearest-first (the caller re-ranks by weather).
 */
export function nearestDestinations(
  pool: Destination[],
  lat: number,
  lon: number,
  opts: { radiusKm?: number; min?: number; max?: number; excludeSelf?: boolean } = {},
): Destination[] {
  const radiusKm = opts.radiusKm ?? 800;
  const min = opts.min ?? 8;
  const max = opts.max ?? 12;
  // Drop a destination that IS the current location (≈0 km away) — you don't
  // travel to the city you're already in; "nearby" should be the towns around you.
  const excludeSelf = opts.excludeSelf ?? false;
  const seen = new Set<string>();
  const sorted = pool
    .map((d) => ({ d, km: distanceKm(lat, lon, d.lat, d.lon) }))
    .sort((a, b) => a.km - b.km)
    .filter((x) => {
      if (excludeSelf && x.km < 1.5) return false;
      if (seen.has(x.d.name)) return false;
      seen.add(x.d.name);
      return true;
    });
  const within = sorted.filter((x) => x.km <= radiusKm);
  const chosen = within.length >= Math.min(min, sorted.length) ? within : sorted.slice(0, min);
  return chosen.slice(0, max).map((x) => x.d);
}

/* ------------------------------ warnings ---------------------------------- */

/** A lightweight, per-destination weather WARNING derived from the current brief
 *  (no extra network call). `sev` 2 = severe, 1 = notable; null = nothing to
 *  flag. Drives the warning badge on travel cards ("warnungen je nach Stadt"). */
/** What drove the warning — lets the UI show the concrete cause + value in a
 *  tooltip instead of a bare "Warning". */
export type WarnReason = "storm" | "wind" | "heat" | "cold" | "precip";
export interface BriefWarn {
  sev: 1 | 2;
  reason: WarnReason;
}
export function briefWarning(b: CurrentBrief): BriefWarn | null {
  const kind = weatherKind(b.weatherCode);
  // Severe: thunderstorm, gale-force wind, extreme heat / cold.
  if (kind === "thunder") return { sev: 2, reason: "storm" };
  if (b.windSpeed >= 60) return { sev: 2, reason: "wind" };
  if (b.tempMax >= 38) return { sev: 2, reason: "heat" };
  if (b.apparentTemperature <= -15) return { sev: 2, reason: "cold" };
  // Notable: heavy precip, strong wind, hot / cold.
  if ((kind === "rain" || kind === "snow") && b.precipProbMax >= 70) return { sev: 1, reason: "precip" };
  if (b.windSpeed >= 40) return { sev: 1, reason: "wind" };
  if (b.tempMax >= 34) return { sev: 1, reason: "heat" };
  if (b.apparentTemperature <= -8) return { sev: 1, reason: "cold" };
  return null;
}

/** A sortable severity magnitude for the live "Warnungen" category: 0 when there
 *  is nothing to warn about, otherwise the severity band (×1000) plus a finer
 *  intra-band gradient (wind / heat / cold / precip extremes) so the most
 *  dangerous cities rank first. Higher = more severe. */
export function warningScore(b: CurrentBrief): number {
  const w = briefWarning(b);
  if (!w) return 0;
  let s = w.sev * 1000;
  s += Math.max(0, b.windSpeed); // windier = worse
  s += Math.max(0, b.tempMax - 30) * 3; // hotter extreme
  s += Math.max(0, -b.apparentTemperature) * 3; // colder extreme (feels-like below 0)
  s += b.precipProbMax * 0.2; // wetter = worse
  if (weatherKind(b.weatherCode) === "thunder") s += 50; // storms top the band
  return s;
}

/* ---------------------------- World-Cup editions -------------------------- */

// Every FIFA World Cup edition (incl. the awarded future ones). Restricting to
// these keeps a stray 4-digit number in a blurb (a stadium opening year, etc.)
// from showing up as a bogus "edition" in the year filter.
const WORLD_CUP_YEARS = new Set([
  1930, 1934, 1938, 1950, 1954, 1958, 1962, 1966, 1970, 1974, 1978, 1982, 1986,
  1990, 1994, 1998, 2002, 2006, 2010, 2014, 2018, 2022, 2026, 2030, 2034,
]);

/** Extract the World-Cup edition year(s) encoded in a WORLDCUP destination's
 *  blurb (e.g. "1994 & 2026" → [1994, 2026]; "2014 host" → [2014]). Only real
 *  World-Cup years are returned. */
export function worldCupYears(blurb: string): number[] {
  const out: number[] = [];
  for (const m of blurb.match(/\b(?:19|20)\d{2}\b/g) ?? []) {
    const y = Number(m);
    if (WORLD_CUP_YEARS.has(y) && !out.includes(y)) out.push(y);
  }
  return out;
}

/** All distinct World-Cup years present across a destination list, newest first. */
export function worldCupEditions(list: Destination[]): number[] {
  const set = new Set<number>();
  for (const d of list) for (const y of worldCupYears(d.blurb ?? "")) set.add(y);
  return [...set].sort((a, b) => b - a);
}

/* ------------------------------- regions ---------------------------------- */

// Continent buckets for the travel-explorer region filter, keyed by ISO 3166-1
// alpha-2 country code. The five continents PARTITION every country into exactly
// one bucket; "arab" (below) is a CROSS-CONTINENT overlay, so a country can match
// both its continent and "arab" — the filters are independent views, not a
// partition. Transcontinental calls follow tourism convention, not strict
// geography: Russia / Turkey / Cyprus → Europe; Kazakhstan / Georgia / Armenia →
// Asia; Egypt → Africa (+ Arab); Greenland → Americas.
const EUROPE_CC = new Set([
  "AD", "AL", "AT", "AX", "BA", "BE", "BG", "BY", "CH", "CY", "CZ", "DE", "DK", "EE", "ES", "FI", "FO",
  "FR", "GB", "GG", "GI", "GR", "HR", "HU", "IE", "IM", "IS", "IT", "JE", "LI", "LT", "LU", "LV",
  "MC", "MD", "ME", "MK", "MT", "NL", "NO", "PL", "PT", "RO", "RS", "RU", "SE", "SI", "SK", "SM",
  "TR", "UA", "VA", "XK",
]);
const ASIA_CC = new Set([
  "AE", "AF", "AM", "AZ", "BD", "BH", "BN", "BT", "CN", "GE", "HK", "ID", "IL", "IN", "IQ", "IR",
  "JO", "JP", "KG", "KH", "KP", "KR", "KW", "KZ", "LA", "LB", "LK", "MM", "MN", "MO", "MV", "MY",
  "NP", "OM", "PH", "PK", "PS", "QA", "SA", "SG", "SY", "TH", "TJ", "TL", "TM", "TW", "UZ", "VN",
  "YE",
]);
const AFRICA_CC = new Set([
  "AO", "BF", "BI", "BJ", "BW", "CD", "CF", "CG", "CI", "CM", "CV", "DJ", "DZ", "EG", "EH", "ER",
  "ET", "GA", "GH", "GM", "GN", "GQ", "GW", "KE", "KM", "LR", "LS", "LY", "MA", "MG", "ML", "MR",
  "MU", "MW", "MZ", "NA", "NE", "NG", "RE", "RW", "SC", "SD", "SL", "SN", "SO", "SS", "ST", "SZ", "TD",
  "TG", "TN", "TZ", "UG", "YT", "ZA", "ZM", "ZW",
]);
const AMERICAS_CC = new Set([
  "AG", "AI", "AR", "AW", "BB", "BL", "BM", "BO", "BQ", "BR", "BS", "BZ", "CA", "CL", "CO", "CR",
  "CU", "CW", "DM", "DO", "EC", "FK", "GD", "GF", "GL", "GP", "GT", "GY", "HN", "HT", "JM", "KN",
  "KY", "LC", "MF", "MQ", "MS", "MX", "NI", "PA", "PE", "PM", "PR", "PY", "SR", "SV", "SX", "TC",
  "TT", "US", "UY", "VC", "VE", "VG", "VI",
]);
const OCEANIA_CC = new Set([
  "AS", "AU", "CC", "CK", "CX", "FJ", "FM", "GU", "KI", "MH", "MP", "NC", "NF", "NR", "NU", "NZ", "PF", "PG",
  "PW", "SB", "TK", "TO", "TV", "VU", "WF", "WS",
]);

// The 22 Arab League members — a cross-continent overlay spanning Western Asia
// and North Africa. Israel (IL) is not an Arab-League member, so it is absent
// here even though it now appears in the travel data (it maps to Asia via
// continentOf). Palestine (PS) is included for correctness.
const ARAB_CC = new Set([
  "AE", "BH", "DJ", "DZ", "EG", "IQ", "JO", "KM", "KW", "LB", "LY", "MA", "MR", "OM", "PS", "QA",
  "SA", "SD", "SO", "SY", "TN", "YE",
]);

/** The travel-explorer region filters. "worldwide" is the default (no filter);
 *  "arab" is the Arab-League overlay, the rest are continents. */
export type TravelRegion = "worldwide" | "europe" | "americas" | "asia" | "arab" | "africa" | "oceania";

/** The continent bucket for a country code, or null if unmapped. ("arab" is an
 *  overlay, not a continent, and is deliberately not returned here.) Exported so
 *  a data test can assert every Destination maps to a known continent. */
export function continentOf(cc: string): "EU" | "AS" | "AF" | "AMER" | "OC" | null {
  const c = cc.toUpperCase();
  if (EUROPE_CC.has(c)) return "EU";
  if (ASIA_CC.has(c)) return "AS";
  if (AFRICA_CC.has(c)) return "AF";
  if (AMERICAS_CC.has(c)) return "AMER";
  if (OCEANIA_CC.has(c)) return "OC";
  return null;
}

/** Whether a country code belongs to a travel-explorer region. "worldwide"
 *  always matches; "arab" tests the Arab-League overlay; the rest test the
 *  continent partition. */
export function inRegion(cc: string, region: TravelRegion): boolean {
  if (region === "worldwide") return true;
  const c = cc.toUpperCase();
  switch (region) {
    case "europe":
      return EUROPE_CC.has(c);
    case "asia":
      return ASIA_CC.has(c);
    case "africa":
      return AFRICA_CC.has(c);
    case "americas":
      return AMERICAS_CC.has(c);
    case "oceania":
      return OCEANIA_CC.has(c);
    case "arab":
      return ARAB_CC.has(c);
  }
}
