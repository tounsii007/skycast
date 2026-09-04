// Pure solar geometry for a coordinate — the raw material for per-place EVERGREEN prose on the
// sun-driven verticals (/uv-index, /solar-weather).
//
// WHY THIS EXISTS. Those pages carry no place-specific text at all: measured live on 21.08.2026,
// two /uv-index pages shared 12 of 18 sentences verbatim and the only differences were the
// interpolated city name and today's numbers. Live numbers do not count as distinguishing
// content — they are different on the next crawl — so the pages read as one template applied to
// 56,912 cities.
//
// The fix has to be text that is (a) genuinely about THIS place, (b) stable across crawls and
// (c) true. Sun geometry is all three: it follows from latitude alone, it never changes, and on
// a UV or solar page it is the single most relevant fact there is — UV tracks the sun's angle
// far more closely than it tracks temperature, and a PV array's yield follows daylight hours.
//
// The formulas are the standard first-order astronomy used for daylight tables: a sinusoidal
// solar declination and the sunrise hour-angle equation. Accurate to a few minutes of day length
// and a few tenths of a degree of elevation — far inside what the prose claims.

/** Earth's axial tilt (degrees) — the declination extreme at either solstice. */
export const AXIAL_TILT = 23.44;

const RAD = Math.PI / 180;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export interface SunGeometry {
  /** Highest the midday sun gets, in degrees above the horizon (at the local summer solstice). */
  maxNoonElevation: number;
  /** Lowest midday sun, in degrees (at the local winter solstice). Negative = polar night. */
  minNoonElevation: number;
  /** Midday sun at the equinox, in degrees — the halfway reference. */
  equinoxNoonElevation: number;
  /** Longest day, in hours (24 where the sun does not set). */
  maxDaylightHours: number;
  /** Shortest day, in hours (0 where the sun does not rise). */
  minDaylightHours: number;
  /** True where the summer sun never sets / the winter sun never rises (|lat| > ~66.5°). */
  hasMidnightSun: boolean;
  hasPolarNight: boolean;
  /** Calendar month (1-12) of the LOCAL summer solstice — June north of the equator, December south. */
  summerSolsticeMonth: 6 | 12;
  /** Calendar month (1-12) of the local winter solstice. */
  winterSolsticeMonth: 6 | 12;
}

/** Day length in hours for a latitude at a given solar declination. */
function daylightHours(latDeg: number, declDeg: number): number {
  const lat = latDeg * RAD;
  const decl = declDeg * RAD;
  const cosH = -Math.tan(lat) * Math.tan(decl);
  if (cosH <= -1) return 24; // sun never sets
  if (cosH >= 1) return 0; // sun never rises
  return (2 * Math.acos(cosH) * (180 / Math.PI)) / 15;
}

/** Midday sun elevation in degrees for a latitude at a given solar declination. */
function noonElevation(latDeg: number, declDeg: number): number {
  return 90 - Math.abs(latDeg - declDeg);
}

/**
 * Solar geometry for a latitude. Everything here is a function of latitude alone — longitude
 * only shifts the CLOCK time of solar noon, which the prose deliberately does not claim.
 */
export function sunGeometry(latDeg: number): SunGeometry {
  const lat = clamp(latDeg, -90, 90);
  const north = lat >= 0;
  // The sun is highest when the declination is on the SAME side of the equator as the place.
  const summerDecl = north ? AXIAL_TILT : -AXIAL_TILT;
  const winterDecl = -summerDecl;
  return {
    maxNoonElevation: Math.min(90, noonElevation(lat, summerDecl)),
    minNoonElevation: noonElevation(lat, winterDecl),
    equinoxNoonElevation: noonElevation(lat, 0),
    maxDaylightHours: daylightHours(lat, summerDecl),
    minDaylightHours: daylightHours(lat, winterDecl),
    hasMidnightSun: Math.abs(lat) > 90 - AXIAL_TILT,
    hasPolarNight: Math.abs(lat) > 90 - AXIAL_TILT,
    summerSolsticeMonth: north ? 6 : 12,
    winterSolsticeMonth: north ? 12 : 6,
  };
}

/** Memoized solstice month names, keyed `<lang>|<month>`. There are exactly two months and
 *  35 locales, so the map tops out at 70 entries and never needs eviction.
 *
 *  WHY IT IS CACHED. `toLocaleDateString` builds a fresh `Intl.DateTimeFormat` on every call,
 *  and that construction — not the formatting — is the cost: measured 04.09.2026 at 116 µs a
 *  call, i.e. 6.5 s for the 55,692 renders the vertical-context sweep does, against 81 ms for
 *  the same number of (cached) number formats. Every one of the ~20 evergreen vertical
 *  paragraphs asks for this name on every server render of every city, summit, beach and break
 *  page, so the saving is the same per page as it is in the test. Exactly the lesson
 *  latin-number.ts already carries for `Intl.NumberFormat`. */
const monthNameCache = new Map<string, string>();

/** The localized name of a solstice month, e.g. "June" / "Juni" / "juin". */
export function solsticeMonthName(month: 6 | 12, lang: string): string {
  const key = `${lang}|${month}`;
  let name = monthNameCache.get(key);
  if (name === undefined) {
    name = new Date(Date.UTC(2001, month - 1, 15)).toLocaleDateString(lang, { month: "long", timeZone: "UTC" });
    monthNameCache.set(key, name);
  }
  return name;
}

/**
 * The prevailing-wind belt of the global circulation a latitude falls in. Textbook zonal
 * climatology — the same three-cell picture every meteorology course opens with — and, like the
 * sun angle, it follows from latitude alone and never changes:
 *
 *   |lat| < 5°   doldrums     the equatorial trough: light, shifting winds, convective calms
 *   5-30°        trades       the trade-wind belt, steady and easterly
 *   30-60°       westerlies   the mid-latitude westerlies, where the depressions track
 *   > 60°        polar        the polar easterlies
 *
 * Used by the /wind-energy paragraph, where "which wind system is this site actually in" is the
 * one evergreen fact that matters and is knowable without new data. Boundaries are the
 * conventional ones; they are seasonal in reality, which is why the prose says "belt", not
 * "always".
 */
export type WindBelt = "doldrums" | "trades" | "westerlies" | "polar";

export function windBelt(latDeg: number): WindBelt {
  const a = Math.abs(latDeg);
  if (a < 5) return "doldrums";
  if (a < 30) return "trades";
  if (a < 60) return "westerlies";
  return "polar";
}
