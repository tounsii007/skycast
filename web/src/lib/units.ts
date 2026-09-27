import type { UnitSystem, Units } from "./types";
import { AQI_LABELS, UV_LABELS } from "./weather-i18n";
import { stableCalendarTag, clockOptions } from "./intl-cache";
import { uvBandIndexOf } from "./weather/uv-scale";
import { ACCENTS, inkSafe } from "./colors";

// The AQI / UV band ramps, as THEME TOKENS rather than raw hex.
//
// They were literals, and literals do not flip with the theme: these colours are used as TEXT
// (the gauge sublabel, and the AQI value painted on a 12% tint of itself), so on the light glass
// the bright dark-theme green rendered at ~1.7:1 — measured live 30.08.2026 on the AQI badge.
// The tokens carry an AA-cleared value per theme and are pinned by src/test/contrast*.test.ts.
// Band 6 ("Hazardous", AQI > 300) has no counterpart in the status ramp, hence --color-hazard.
//
// Safe as `var()` because these two arrays never reach a <canvas>, which cannot resolve them —
// the map raster uses TEMP_RAMP_HEX instead. Keep it that way.
const AQI_COLORS = [ACCENTS.good, ACCENTS.mod, ACCENTS.warn, ACCENTS.bad, ACCENTS.extreme, "var(--color-hazard)"];
const UV_COLORS = [ACCENTS.good, ACCENTS.mod, ACCENTS.warn, ACCENTS.bad, ACCENTS.extreme];

/**
 * Metric unit LABELS per language.
 *
 * The prose is already native — a Russian summary says "15 км/ч", a Danish one
 * "15 km/t" — so a measurement chip rendering "15 km/h" right above it breaks the
 * page in two. Every entry below is read OFF the reviewed corpus rather than
 * invented; the counts are the house form against the outliers at the time of
 * writing (units survey, v1.23.17):
 *
 *   ru  км/ч 47:0   uk  км/год 47:0   bg  км/ч 44:3
 *   da  km/t 27:19  nb  km/t   29:18  is  km/klst 32:15
 *
 * A language ABSENT here writes the SI symbol, and that is a positive finding, not
 * a gap: el reads km/h 40:7 over χλμ/ώρα, nl 46:1 over km/u, ar 46:0 for speed, fa
 * 32:11 for mm/cm. Do not add a language on the strength of a dictionary — add it
 * when its own prose votes for it, and fix the prose outliers in the same pass.
 *
 * Imperial stays Latin (mph / in / mi) in every language: it is an anglophone
 * system and the corpus carries no native spelling of it to read off.
 */
const METRIC_UNIT_LABELS: Record<string, { speed?: string; distance?: string; precip?: string; snow?: string; length?: string }> = {
  ru: { speed: "км/ч", distance: "км", precip: "мм", snow: "см", length: "м" },
  uk: { speed: "км/год", distance: "км", precip: "мм", snow: "см", length: "м" },
  bg: { speed: "км/ч", distance: "км", precip: "мм", snow: "см", length: "м" },
  da: { speed: "km/t" },
  nb: { speed: "km/t" },
  is: { speed: "km/klst" },
  // Griechisch steht hier NUR mit der Entfernung, und das ist der Punkt: die Tabelle ist je
  // Einheit gebaut (vier Felder), die Erhebung oben hat aber nur die GESCHWINDIGKEIT gezaehlt
  // und daraus "el schreibt das SI-Symbol" verallgemeinert. Fuer die Geschwindigkeit stimmt
  // das (40:7 fuer km/h, χλμ./ώρα wirkt altmodisch) und bleibt so. Die Entfernung stimmt
  // dagegen 32:24 fuer "χλμ." — in compare-context-locales.ts sogar 6:0 —, und Niederschlag
  // und Schnee sind in der griechischen Meteorologie ohnehin mm und cm.
  // Nachgetragen am 27.09.2026 nach zwei Muttersprachler-Toren; `distanceUnit` wird heute
  // nirgends aufgerufen, die Festlegung kostet also nichts und haelt die Drift auf.
  el: { distance: "χλμ." },
  // Persisch nur mit der Laenge: 26:18 fuer "متر" im eigenen Korpus, und die Ski-Vorlage
  // schreibt "خط برف {m} متر" laengst so. Geschwindigkeit, Niederschlag und Schnee bleiben
  // beim SI-Zeichen, dort stimmt die Prosa dafuer.
  fa: { length: "متر" },
};

// `length` ist am 27.09.2026 dazugekommen, und zwar als BEHOBENER FEHLER, nicht als Vorrat:
// die Ski-Kachel rendert `${freezingLevelM} m` fest verdrahtet, waehrend die Vorlage daneben
// in ar, fa, ru und uk "م" bzw. "м" schreibt — dieselbe Zahl, zwei Einheiten, ein Bild.
// Dasselbe an der Gezeitenkarte (bg, ru, uk schreiben "м" in `chartRange`).
// Die Abstimmung des Korpus, gezaehlt ueber alle Meter-Token hinter Zahl oder Platzhalter:
//   ru 33:11   uk 33:11   fa 26:18   bg 23:21   |   ar 12:17   zh 11:23   el 2:42   ja 0:7
// Die vier links bekommen einen Eintrag, die vier rechts nicht. ar ist der Grenzfall: seine
// Ski-Vorlage schreibt "م", seine Gesamtabstimmung sagt lateinisch — das entscheidet ein
// arabischer Leser, nicht diese Tabelle.

/** Accepts a bare code ("ru") or a BCP-47 tag ("ru-RU") — both name one language. */
function langKey(lang?: string): string {
  return lang ? lang.slice(0, 2).toLowerCase() : "";
}

/** Metric speed label ("km/h", "км/ч", "km/t"); imperial is always "mph". */
export function speedUnit(system: UnitSystem, lang?: string): string {
  if (system === "imperial") return "mph";
  return METRIC_UNIT_LABELS[langKey(lang)]?.speed ?? "km/h";
}

/** Metric distance label ("km", "км"); imperial is always "mi". */
export function distanceUnit(system: UnitSystem, lang?: string): string {
  if (system === "imperial") return "mi";
  return METRIC_UNIT_LABELS[langKey(lang)]?.distance ?? "km";
}

/**
 * Metric length label ("m", "м", "متر") for a height or a wave that is SHOWN IN METRES.
 *
 * Nimmt ABSICHTLICH kein `system`: die Aufrufer (Schneegrenze, Stationshoehe, Wellenhoehe,
 * Gezeitenhub) rechnen nicht auf Fuss um, sie zeigen den Metermesswert unveraendert. Gaebe
 * diese Funktion fuer `imperial` ein "ft" zurueck, stuende die falsche Einheit an einer
 * richtigen Zahl — schlimmer als das lateinische "m", das sie ersetzt.
 */
export function lengthUnit(lang?: string): string {
  return METRIC_UNIT_LABELS[langKey(lang)]?.length ?? "m";
}

/** Metric precipitation label ("mm", "мм"); imperial is always "in". */
export function precipUnit(system: UnitSystem, lang?: string): string {
  if (system === "imperial") return "in";
  return METRIC_UNIT_LABELS[langKey(lang)]?.precip ?? "mm";
}

/** Metric snow-depth label ("cm", "см"); imperial is always "in". */
export function snowUnit(system: UnitSystem, lang?: string): string {
  if (system === "imperial") return "in";
  return METRIC_UNIT_LABELS[langKey(lang)]?.snow ?? "cm";
}

export function unitsFor(system: UnitSystem, lang?: string): Units {
  return system === "imperial"
    ? { system, temp: "°F", speed: "mph", distance: "mi" }
    : { system, temp: "°C", speed: speedUnit(system, lang), distance: distanceUnit(system, lang) };
}

export function toTemp(celsius: number, system: UnitSystem): number {
  return system === "imperial" ? celsius * 1.8 + 32 : celsius;
}

export function toSpeed(kmh: number, system: UnitSystem): number {
  return system === "imperial" ? kmh * 0.621371 : kmh;
}

export function toDistance(km: number, system: UnitSystem): number {
  return system === "imperial" ? km * 0.621371 : km;
}

/** Precipitation amount mm → mm (metric) or inches (imperial). */
export function toPrecip(mm: number, system: UnitSystem): number {
  return system === "imperial" ? mm * 0.0393701 : mm;
}

/** Localised precipitation amount WITH its unit label ("12 mm" / "12 мм" / "0.5 in").
 *  Imperial gets 2 decimals (inches are small); metric uses `maxFrac`.
 *  `tag` doubles as the language for the unit label — a caller that already passes
 *  it for the digits gets the localized label for free, and one that omits it keeps
 *  the SI symbol, which is exactly the old behaviour. */
export function fmtPrecip(mm: number, system: UnitSystem, tag?: string, maxFrac = 1): string {
  if (system === "imperial") {
    const v = Math.round(mm * 0.0393701 * 100) / 100;
    return `${tag ? fmtNum(v, tag, { maximumFractionDigits: 2 }) : v} in`;
  }
  const p = 10 ** maxFrac;
  const v = Math.round(mm * p) / p;
  return `${tag ? fmtNum(v, tag, { maximumFractionDigits: maxFrac }) : v} ${precipUnit(system, tag)}`;
}

// Intl.NumberFormat construction is expensive, so cache one formatter per
// (tag + options) key. Keyed by the BCP-47 tag plus a stable JSON of the opts so
// callers that pass e.g. { maximumFractionDigits: 1 } get their own instance.
const NUM_FMT = new Map<string, Intl.NumberFormat>();

/**
 * Format a number in Western (Latin 0-9) digits for EVERY locale — including the
 * RTL languages `ar` and `fa`. Weather values are small integers, so the default
 * caps fraction digits at 0 and disables grouping — no thousands separators
 * creeping into a wind speed or temperature.
 */
// Pin the numbering system to Western (latn) for the RTL locales: by product
// decision Arabic/Persian views render Western numerals (not Arabic-Indic
// ٠١٢٣ / Persian ۰۱۲۳), so we request `-u-nu-latn` explicitly — some ICU builds
// default bare `ar`/`fa` to their script's digits, and the explicit extension
// overrides that deterministically. LTR locales are already Western, so they are
// left untouched. A tag that already carries an explicit `-u-nu-` extension is
// honoured verbatim (lets a caller still opt into a specific numbering system).
// Delegates to lib/intl-cache so BOTH formatting paths agree on one policy: Western digits,
// the Gregorian calendar, and (for clock readouts) a 24-hour cycle. Two separate copies of this
// rule is exactly how the overview's clock drifted apart from the hourly labels per language.
function withDigits(tag: string): string {
  return stableCalendarTag(tag);
}

export function fmtNum(value: number, tag: string, opts?: Intl.NumberFormatOptions): string {
  const key = opts ? `${tag}\u0000${JSON.stringify(opts)}` : tag;
  let fmt = NUM_FMT.get(key);
  if (!fmt) {
    fmt = new Intl.NumberFormat(withDigits(tag), { maximumFractionDigits: 0, useGrouping: false, ...opts });
    NUM_FMT.set(key, fmt);
  }
  return fmt.format(value);
}

// Digit normalization for already-assembled strings (seoDict summary / FAQ /
// peak-rain text where numbers are baked in before fmtNum can reach them). By
// product decision every locale — including `ar`/`fa` — renders Western (Latin)
// digits, which is exactly what the source templates already carry, so this is a
// pass-through. Kept as a seam (rather than deleting call sites) so the policy
// lives in one place: flip it here if native digits are ever wanted again.
export function localizeDigits(s: string, lang: string): string {
  void lang;
  return s;
}

// `tag` is optional: when present the rounded value is rendered in the locale's
// native digits via fmtNum; when absent the legacy `${v}` path keeps every
// existing call site byte-identical (Latin digits, no formatter cost).
export function fmtTemp(celsius: number, system: UnitSystem, withDeg = true, tag?: string): string {
  // `+ 0` collapses a negative-zero (Math.round(-0.4) === -0) to +0 so the
  // localized fmtNum path never renders a misleading "-0°" that the untagged
  // `${v}` path would print as "0°".
  const v = Math.round(toTemp(celsius, system)) + 0;
  const s = tag ? fmtNum(v, tag) : `${v}`;
  return withDeg ? `${s}°` : s;
}

export function fmtSpeed(kmh: number, system: UnitSystem, tag?: string): string {
  const v = Math.round(toSpeed(kmh, system)) + 0; // collapse -0 → 0 (see fmtTemp)
  return tag ? fmtNum(v, tag) : `${v}`;
}

/**
 * Languages that set the percent sign TIGHT against the number. Everyone else takes a NO-BREAK
 * space, per ISO 31-0 (% is a unit like any other). This is the house rule that
 * `seo/typography.guard.test.ts` enforces across the translated corpus — but that gate can only
 * see percent signs written INSIDE a locale string. Where the sign is glued on in code, as the
 * compare page's key-question answers did, it stayed tight in all 34 languages: measured live on
 * 26.08.2026 the German page read "92% statt 100%" where its own prose rule says "92 %".
 */
const PERCENT_TIGHT = new Set(["en", "ja", "ko", "zh", "ar", "fa"]);

/** A percentage written the way `tag`'s language writes it — "45%" or "45 %" with a NO-BREAK space. */
export function fmtPercent(value: number, tag: string, maxFrac = 0): string {
  const n = fmtNum(value, tag, maxFrac > 0 ? { maximumFractionDigits: maxFrac } : undefined);
  const lang = (tag.split("-")[0] || "en").toLowerCase();
  return PERCENT_TIGHT.has(lang) ? `${n}%` : `${n}\u00a0%`;
}

// One cached time formatter per locale tag.
const CLOCK_FMT = new Map<string, Intl.DateTimeFormat>();

/**
 * Wall-clock label ("14:00") for a naive-local ISO time
 * string ("2026-06-19T14:00") — the shape Open-Meteo returns under
 * `timezone=auto`. The time is ALREADY local to the place, so re-interpreting it
 * in the browser's zone (via `new Date(str)` + a `timeZone` option) would shift
 * it. Instead we pull HH:MM straight out and format a UTC-pinned Date, which
 * renders a 24-hour clock with zero offset drift. Western digits + Gregorian
 * calendar via withDigits (see intl-cache). Empty string for an unparseable input.
 */
export function fmtClock(isoLocal: string, tag: string): string {
  const m = /T(\d{2}):(\d{2})/.exec(isoLocal);
  if (!m) return "";
  let fmt = CLOCK_FMT.get(tag);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat(withDigits(tag), clockOptions({ hour: "2-digit", minute: "2-digit", timeZone: "UTC" }));
    CLOCK_FMT.set(tag, fmt);
  }
  return fmt.format(new Date(Date.UTC(2000, 0, 1, Number(m[1]), Number(m[2]))));
}

const UNIX_CLOCK_FMT = new Map<string, Intl.DateTimeFormat>();

/**
 * Localized wall-clock label for a real UNIX timestamp (seconds) — e.g. radar
 * frame times. Unlike fmtClock this is a true epoch, so it renders in the
 * BROWSER's local zone (no timeZone pin). Western digits + 24-hour cycle via
 * withDigits/clockOptions, so every language reads the same clock.
 */
export function fmtUnixClock(unixSeconds: number, tag: string): string {
  let fmt = UNIX_CLOCK_FMT.get(tag);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat(withDigits(tag), clockOptions({ hour: "numeric", minute: "2-digit" }));
    UNIX_CLOCK_FMT.set(tag, fmt);
  }
  return fmt.format(new Date(unixSeconds * 1000));
}

/**
 * Render a forecast timestamp in the LOCATION's local clock/day, correctly for
 * BOTH providers and INDEPENDENT of the viewer's browser timezone — the single
 * fix for the cross-zone "double-shift" bug:
 *  • Open-Meteo (timezone=auto) returns NAIVE-LOCAL strings ("2026-06-21T14:00",
 *    no offset) that are already the place's wall-clock → render verbatim by
 *    pinning the parts to UTC and formatting in UTC (so the browser zone can't
 *    re-project them). Also covers date-only "2026-06-21" weekday/month labels.
 *  • met.no fallback returns ABSOLUTE instants ("2026-06-14T12:00Z") → a real
 *    epoch, formatted in the location's `tz`.
 * `opts` pass straight to Intl.DateTimeFormat; native digits via withDigits.
 * Returns "" for empty/unparseable input (so callers can keep their "—" fallback).
 */
export function fmtZoned(iso: string, tag: string, opts: Intl.DateTimeFormatOptions, tz?: string): string {
  if (!iso) return "";
  // Absolute instant (trailing Z or ±HH:MM) → render the real epoch in `tz`.
  if (/(Z|[+-]\d\d:?\d\d)$/.test(iso)) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return new Intl.DateTimeFormat(withDigits(tag), clockOptions({ ...opts, timeZone: tz })).format(d);
  }
  // Naive-local (or date-only): pin the wall-clock parts to UTC + format in UTC so
  // the value never drifts with the browser OR the location zone.
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/.exec(iso);
  if (!m) return "";
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] ?? "0"), +(m[5] ?? "0")));
  return new Intl.DateTimeFormat(withDigits(tag), clockOptions({ ...opts, timeZone: "UTC" })).format(d);
}

/** Minutes-of-day (0–1439) of a naive-local clock string ("…T14:30" → 870), or null. */
export function clockMinutes(iso: string): number | null {
  const m = /T(\d{2}):(\d{2})/.exec(iso);
  return m ? (+m[1] % 24) * 60 + +m[2] : null;
}

/** Minutes-of-day of `epochMs` AS OBSERVED in `tz` — for comparing "now" against a
 *  location-local sunrise/sunset without mixing zones. Null if `tz` is unusable. */
export function minutesOfDayInZone(epochMs: number, tz?: string): number | null {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: tz,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date(epochMs));
    const h = parts.find((p) => p.type === "hour")?.value;
    const mn = parts.find((p) => p.type === "minute")?.value;
    if (h == null || mn == null) return null;
    return (+h % 24) * 60 + +mn;
  } catch {
    return null;
  }
}

const COMPASS = [
  "N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
  "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW",
];

/** The rose is not the same letters in every language. French names the west point *ouest*, so
 *  it writes O, SO, NO, OSO, ONO, SSO — Météo-France and the marine bulletins alike — and a W
 *  in a French sentence is simply the English abbreviation left in place. "vent 13 km/h WNW"
 *  was on the French Paris page in September 2026, in the on-page summary and the meta
 *  description. Only French is listed: the other roses need a reader of that language. */
const COMPASS_FR = [
  "N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
  "S", "SSO", "SO", "OSO", "O", "ONO", "NO", "NNO",
];

/** Czech, Slovak and Slovene are listed for a harder reason than French: in all three S is the
 *  NORTH point (sever), J the south (jih / juh / jug), V the east (východ / vzhod) and Z the
 *  west (západ / zahod). The English rose does not merely look foreign there — "vítr od S"
 *  reads as a north wind when the data mean south. ČHMÚ, SHMÚ and ARSO all write these
 *  letters. Found by the native reviewers of all three languages independently (22.09.2026). */
const COMPASS_SJVZ = [
  "S", "SSV", "SV", "VSV", "V", "VJV", "JV", "JJV",
  "J", "JJZ", "JZ", "ZJZ", "Z", "ZSZ", "SZ", "SSZ",
];

/** Croatian: sjever / istok / jug / zapad — the same S-is-north trap, with I for the east
 *  point (DHMZ writes SI, JI, JZ, SZ). */
const COMPASS_HR = [
  "S", "SSI", "SI", "ISI", "I", "IJI", "JI", "JJI",
  "J", "JJZ", "JZ", "ZJZ", "Z", "ZSZ", "SZ", "SSZ",
];

const COMPASS_BY_LANG: Record<string, readonly string[]> = {
  fr: COMPASS_FR,
  cs: COMPASS_SJVZ,
  sk: COMPASS_SJVZ,
  sl: COMPASS_SJVZ,
  hr: COMPASS_HR,
};

/** The sixteen-point rose for a language (English letters where no native rose is listed). */
export function compassRose(lang?: string): readonly string[] {
  // Callers hand in whatever they have: a bare code ("fr") or a BCP-47 tag ("fr-FR").
  return COMPASS_BY_LANG[lang?.slice(0, 2) ?? ""] ?? COMPASS;
}

export function compass(deg: number, lang?: string): string {
  // The modulo is normalised before indexing: JS `%` keeps the sign of the dividend, so a
  // bearing of -90 rounds to -4 and COMPASS[-4] is undefined, not "W". Bearings from the
  // marine and aviation feeds render straight into a label, so that reads as "undefined".
  const i = ((Math.round(deg / 22.5) % 16) + 16) % 16;
  return compassRose(lang)[i];
}

// Magnus-formula dew point (°C) from temperature (°C) and relative humidity (%).
export function dewPoint(tempC: number, rh: number): number {
  // Clamp RH into (0,100]. Open-Meteo can report >100% in fog/freezing, and an
  // un-clamped value makes the Magnus inverse compute a dew point ABOVE the air
  // temperature (physically impossible). At RH=100 the formula already yields ≈T.
  const r = Math.min(100, rh);
  if (r <= 0) return tempC;
  const a = 17.625;
  const b = 243.04;
  const alpha = Math.log(r / 100) + (a * tempC) / (b + tempC);
  const dp = (b * alpha) / (a - alpha);
  // Two guards, both about staying inside physics:
  //   - `b + tempC` is zero at tempC = -243.04, sending alpha to +/-Infinity and dp to NaN.
  //     Below absolute zero is unphysical input, but a stray clamp value would surface NaN.
  //   - a dew point can never exceed the dry-bulb temperature. At RH = 100 the formula lands
  //     on T to within a few ULPs, and the drift is upward often enough that `dp <= t` fails.
  return Number.isFinite(dp) ? Math.min(dp, tempC) : tempC;
}

// US AQI → qualitative band. Label localized in 30 languages (all i18n.tsx
// LOCALES, incl. fa) via AQI_LABELS from weather-i18n (mobile parity).
export function aqiBand(aqi: number, locale = "en"): { label: string; color: string } {
  const i =
    aqi <= 50 ? 0 : aqi <= 100 ? 1 : aqi <= 150 ? 2 : aqi <= 200 ? 3 : aqi <= 300 ? 4 : 5;
  return { label: (AQI_LABELS[locale] ?? AQI_LABELS.en)[i], color: AQI_COLORS[i] };
}

/**
 * UV → localized WHO band + colour. The breakpoints come from lib/weather/uv-scale (the ONE
 * table); this used to carry its own `<= 2 / <= 5 / <= 7 / <= 10` copy, which agreed with the
 * WHO cuts on whole numbers and disagreed on every decimal Open-Meteo actually reports — so the
 * gauge said "Moderate" where the city page's fact tile said "Low" for the same UV 2.2.
 *
 * `decimals` is the precision the CALLER prints (default: an integer, which is what every gauge
 * and fact tile shows), so the band always matches the number next to it.
 */
export function uvBand(uv: number, locale = "en", decimals: number | null = 0): { label: string; color: string } {
  const i = uvBandIndexOf(uv, decimals);
  return { label: (UV_LABELS[locale] ?? UV_LABELS.en)[i], color: UV_COLORS[i] };
}

function hex(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// Cool→warm temperature ramp. Hoisted to module scope and pre-parsed into RGB
// once so tempColor()/mix() never reallocate the stop list or re-parse hex on
// the hot path (called per grid point, per map-move frame, in WeatherCanvas).
// The stops/hex are EXPORTED as the single source of truth so the outlook
// legend gradient renders the exact same ramp as the heatmap raster.
export const TEMP_RAMP_STOPS = [-15, -5, 3, 10, 17, 24, 31, 38] as const;
export const TEMP_RAMP_HEX = [
  "#7c5cff",
  "#4c7bff",
  "#3fb6ff",
  "#39e0d0",
  "#7ee06a",
  "#ffd24c",
  "#ff9f43",
  "#ff5d6c",
] as const;
const TEMP_STOPS: number[] = [...TEMP_RAMP_STOPS];
const TEMP_RGB: [number, number, number][] = TEMP_RAMP_HEX.map(hex);

function mix(a: [number, number, number], b: [number, number, number], t: number): string {
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const bl = Math.round(a[2] + (b[2] - a[2]) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

/**
 * Dieselbe Rampenfarbe, aber als TEXT lesbar — im hellen Modus nachgedunkelt, im dunklen
 * unverändert (siehe inkSafe in lib/colors.ts). ÜBERALL zu benutzen, wo eine Temperatur als
 * Zahl eingefärbt wird; `tempColor` bleibt für Balken, Verläufe und die Heatmap.
 */
export function tempInk(celsius: number): string {
  return inkSafe(tempColor(celsius));
}

// Color along a cool→warm ramp for a given °C, used by temperature bars.
export function tempColor(celsius: number): string {
  const last = TEMP_STOPS.length - 1;
  if (celsius <= TEMP_STOPS[0]) return `rgb(${TEMP_RGB[0].join(", ")})`;
  if (celsius >= TEMP_STOPS[last]) return `rgb(${TEMP_RGB[last].join(", ")})`;
  for (let i = 0; i < last; i++) {
    const a = TEMP_STOPS[i];
    const b = TEMP_STOPS[i + 1];
    if (celsius >= a && celsius <= b) {
      return mix(TEMP_RGB[i], TEMP_RGB[i + 1], (celsius - a) / (b - a));
    }
  }
  return `rgb(${TEMP_RGB[last].join(", ")})`;
}

// Same cool→warm ramp as tempColor, but returns the raw [r,g,b] tuple — for
// per-pixel canvas raster fills (the country heatmap) where allocating an
// "rgb()" string per pixel would thrash the GC.
export function tempRgb(celsius: number): [number, number, number] {
  const last = TEMP_STOPS.length - 1;
  if (celsius <= TEMP_STOPS[0]) return TEMP_RGB[0];
  if (celsius >= TEMP_STOPS[last]) return TEMP_RGB[last];
  for (let i = 0; i < last; i++) {
    const a = TEMP_STOPS[i];
    const b = TEMP_STOPS[i + 1];
    if (celsius >= a && celsius <= b) {
      const t = (celsius - a) / (b - a);
      const A = TEMP_RGB[i];
      const B = TEMP_RGB[i + 1];
      return [
        Math.round(A[0] + (B[0] - A[0]) * t),
        Math.round(A[1] + (B[1] - A[1]) * t),
        Math.round(A[2] + (B[2] - A[2]) * t),
      ];
    }
  }
  return TEMP_RGB[last];
}

// Pick a dark or light ink for text sitting on a given °C chip background so the
// label stays legible across the whole ramp (the cool/violet stops are dark
// enough that the broadcast-ink #06122a drops below AA — switch to near-white).
// Uses the sRGB relative-luminance approximation; threshold tuned to the ramp.
const INK_DARK = "#06122a";
const INK_LIGHT = "#f4f8ff";
export function inkOn(celsius: number): string {
  const [r, g, b] = tempRgb(celsius);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.55 ? INK_DARK : INK_LIGHT;
}
