import type { UnitSystem, Units } from "./types";
import { AQI_LABELS, UV_LABELS } from "./weather-i18n";
import { stableCalendarTag, clockOptions, dtf } from "./intl-cache";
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
/** Die fuenf UV-Stufen als Farbleiter. Exportiert, damit eine Skala unter dem Wert dieselbe
 *  Rampe zeichnet, die `uvBand` fuer den einzelnen Wert zurueckgibt — zwei Leitern fuer
 *  dieselbe Groesse waeren zwei Aussagen. */
export const UV_COLORS = [ACCENTS.good, ACCENTS.mod, ACCENTS.warn, ACCENTS.bad, ACCENTS.extreme];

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

const DURATION_LIST = new Map<string, Intl.ListFormat>();

/** Daylight and countdown readout using the same digits as other weather values. */
export function fmtDurationMinutes(totalMinutes: number, tag: string): string {
  if (!Number.isFinite(totalMinutes) || totalMinutes < 0) return "—";
  const total = Math.round(totalMinutes);
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  const parts: string[] = [];
  if (hours > 0) parts.push(fmtNum(hours, tag, { style: "unit", unit: "hour", unitDisplay: "short" }));
  if (minutes > 0 || hours === 0) parts.push(fmtNum(minutes, tag, { style: "unit", unit: "minute", unitDisplay: "short" }));
  if (parts.length === 1) return parts[0];
  let formatter = DURATION_LIST.get(tag);
  if (!formatter) {
    formatter = new Intl.ListFormat(tag, { style: "narrow", type: "unit" });
    DURATION_LIST.set(tag, formatter);
  }
  return formatter.format(parts);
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
    return dtf(tag, { ...opts, timeZone: tz }).format(d);
  }
  // Naive-local (or date-only): pin the wall-clock parts to UTC + format in UTC so
  // the value never drifts with the browser OR the location zone.
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/.exec(iso);
  if (!m) return "";
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] ?? "0"), +(m[5] ?? "0")));
  return dtf(tag, { ...opts, timeZone: "UTC" }).format(d);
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
 *  description.
 *
 *  SPANISH SHARES THIS ARRAY, byte for byte. Spanish writes E for *este* — the same letter as
 *  English — but O for *oeste*, so it is neither the English rose nor a third pattern: it is the
 *  French one. AEMET's own municipal forecast prints SE / E / SO. (The three-letter OSO/ONO are
 *  Spanish orthography rather than AEMET output: AEMET publishes only the eight main rumbos, and
 *  its MARINE glossary switches to English letters in Spanish text — "Mar de fondo del NW". We
 *  accept that register break, because no Spanish token names a DIFFERENT direction in English:
 *  the seven O-tokens do not exist in the English rose at all, so a Spanish sailor reading OSO
 *  reads it correctly. It is a style break, never a misreading.) */
const COMPASS_FR = [
  "N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
  "S", "SSO", "SO", "OSO", "O", "ONO", "NO", "NNO",
];

/** German: Ost is O, so the EAST half changes and the west half is identical to English.
 *
 *  This one was argued twice. The DWD glossary says "in der Praxis häufig die aus der englischen
 *  Sprache kommenden Buchstabenabkürzungen (NE, E, SE, S, SW, W, NW, N)" — which reads like a
 *  licence to keep English, and the first reviewer read it that way. It does not hold: that
 *  sentence lists EIGHT points and describes station-report/SYNOP/METAR code forms, where ICAO
 *  and WMO mandate E. For a sixteen-point rose in consumer copy the German rose is current, not
 *  archaic, and a national service publishes it in German — the Belgian KMI/RMI, which is
 *  official in both German and Dutch, gives exactly these sixteen with their degrees.
 *  The deciding argument was in-house: this site already renders the German airport wind-rose
 *  axis from airport-locales (dirE: "O") and the German coordinate as "8,7°O", while compass()
 *  returned ESE into the very same card — and i18n-seo.ts wrote "Wind 13 km/h aus WNW", an
 *  English abbreviation behind a German preposition. O-versus-zero was weighed and rejected: the
 *  token always follows a number and a unit ("13 km/h OSO"), and the objection would equally
 *  condemn the "°O" we already ship. */
const COMPASS_DE = [
  "N", "NNO", "NO", "ONO", "O", "OSO", "SO", "SSO",
  "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW",
];

/** Dutch: noord / oost / zuid / west — O for the east point AND Z for the south, so both halves
 *  move, but W stays W (WZW and WNW keep it). KMI/RMI's Dutch table gives these sixteen. */
const COMPASS_NL = [
  "N", "NNO", "NO", "ONO", "O", "OZO", "ZO", "ZZO",
  "Z", "ZZW", "ZW", "WZW", "W", "WNW", "NW", "NNW",
];

/** Swedish: O for *ost* and V for *väst*. SMHI spells the set out — "N (nord), NO (nordost),
 *  O (ost), SO (sydost), S (syd), SV (sydväst), V (väst) och NV (nordväst)".
 *  NOT Ö. Swedish writes the longitude HEMISPHERE as Ö ("17,6°Ö", see city-page-locales) but the
 *  wind direction as O; the two tables disagree on purpose and neither is wrong. */
const COMPASS_SV = [
  "N", "NNO", "NO", "ONO", "O", "OSO", "SO", "SSO",
  "S", "SSV", "SV", "VSV", "V", "VNV", "NV", "NNV",
];

/** Danish and Norwegian Bokmål, byte-identical: øst is Ø (U+00D8, capital O with stroke — not
 *  the digit 0, not ∅ U+2205), vest is V. Danish *sydøst* and Norwegian *sørøst* both shorten to
 *  SØ, *vestsydvest* and *vestsørvest* both to VSV, so one array serves both. DMI's technical
 *  report 03-17 writes "Ø, S og V" and the compound "øsø"; MET Norway's code book lists Ø=09,
 *  NNØ=02, ØNØ=07. Ø is typographically SAFER than a bare O here — the stroke separates it from
 *  a zero. (Nynorsk would be a different language: *aust* gives NNA, like Icelandic below. If an
 *  `nn` locale is ever added it must NOT reuse this array.) */
const COMPASS_DA = [
  "N", "NNØ", "NØ", "ØNØ", "Ø", "ØSØ", "SØ", "SSØ",
  "S", "SSV", "SV", "VSV", "V", "VNV", "NV", "NNV",
];

/** Icelandic: austur is A, vestur V. Veðurstofa Íslands describes estimating the direction "í 16
 *  stefnur, N, NNA, NA o.s.frv." in its own explainer.
 *
 *  KNOWN LIMIT, and it is a register problem rather than a letter problem: the public Icelandic
 *  forecast never uses these abbreviations in PROSE — it writes the adverb, "Norðaustan 8-13",
 *  not "úr NA". compass() feeds both a short label and a prose sentence and cannot tell them
 *  apart, so the prose stays imperfect. Shipping is still the better side of that trade: an
 *  English "vindur 13 km/h ESE" is not more idiomatic Icelandic than ASA, it is merely more
 *  foreign. Fixing the prose means changing the Icelandic TEMPLATE to an adverbial form, which is
 *  a separate change from the rose. */
const COMPASS_IS = [
  "N", "NNA", "NA", "ANA", "A", "ASA", "SA", "SSA",
  "S", "SSV", "SV", "VSV", "V", "VNV", "NV", "NNV",
];

/** Romanian: nord / est / sud / **vest** — so V, not the O a Romance-shaped guess would reach
 *  for (*ovest* is Italian). ANM's station table prints "directia : V", "VSV", "VNV", "NNV".
 *  Note V here is WEST while the Czech V two blocks down is EAST; see the collision note on
 *  COMPASS_BY_LANG. */
const COMPASS_RO = [
  "N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
  "S", "SSV", "SV", "VSV", "V", "VNV", "NV", "NNV",
];

/** Hungarian: észak / kelet / dél / nyugat — É, K, D and the DIGRAPH Ny. met.hu writes
 *  "ÉNy-i szélirány" and "északkeleti (ÉK)" itself.
 *
 *  TWO HAZARDS, both about rendering rather than translation:
 *   - `Ny` MUST keep its lowercase y. Hungarian capitalises only the first letter of a digraph,
 *     so `text-transform: uppercase` or .toUpperCase() turns DNy into the misspelling DNY. No
 *     compass surface carries .eyebrow or an uppercase class today — keep it that way.
 *   - É is U+00C9. Do not run these through an ASCII-folding slug helper; ÉK folded to EK is not
 *     a Hungarian word. (They never reach a slug or URL today, only labels and prose.)
 *  Composition is west-first and east-first respectively: nyugat-délnyugat gives NyDNy, and
 *  kelet-északkelet gives KÉK — not DNyNy or ÉKK. */
const COMPASS_HU = [
  "É", "ÉÉK", "ÉK", "KÉK", "K", "KDK", "DK", "DDK",
  "D", "DDNy", "DNy", "NyDNy", "Ny", "NyÉNy", "ÉNy", "ÉÉNy",
];

/** Lithuanian: šiaurė / rytai / pietūs / vakarai — Š (U+0160), R, P, V. Two independently
 *  published Lithuanian meteorology glossaries give the set in the same words and the same
 *  order: "Pagrindiniai yra Š, P, R, V, po to ŠR, PR, PV, ŠV, o dar smulkiau – ŠŠR, RŠR, RPR,
 *  PPR, PPV, VPV, VŠV, ŠŠV."
 *  R IS EAST HERE (*rytai*). Latvian R is WEST (*rietumi*) — neighbouring languages, opposite
 *  directions, which is why Latvian is NOT in this table; see COMPASS_ENGLISH_BY_CHOICE. */
const COMPASS_LT = [
  "Š", "ŠŠR", "ŠR", "RŠR", "R", "RPR", "PR", "PPR",
  "P", "PPV", "PV", "VPV", "V", "VŠV", "ŠV", "ŠŠV",
];

/** Japanese. JMA's own hourly observation table fills its 風向 column with these, including the
 *  three-character intermediates, and tenki.jp fills a twenty-four-column forecast row with them
 *  — that is a denser table cell than anything here. Our Japanese template reads
 *  "風は{dir}から{wind} km/hです"; "風はESEから" is not a sentence a Japanese reader would write.
 *
 *  Latin was argued for and does not survive: the ja.wikipedia line "現在では、N、NEなどの形で
 *  表記する" contrasts modern letters with the HISTORICAL ITALIAN wind names (Tramontana,
 *  Levante), not with Japanese. And aviation is no argument either — METAR/TAF uses three-digit
 *  degrees (21010KT), never NNE. The only genuinely tight surface is the wind-rose SVG axis, and
 *  that receives ONLY indices 0/4/8/12, i.e. the single characters 北東南西 at 1 em — the
 *  contested three-character tokens never appear in an axis at all.
 *  Order matters: NE is 北東. Reversed, 東北 is Tōhoku, the region. Must not share an array with
 *  Chinese, which builds the quadrants the other way round. */
const COMPASS_JA = [
  "北", "北北東", "北東", "東北東", "東", "東南東", "南東", "南南東",
  "南", "南南西", "南西", "西南西", "西", "西北西", "北西", "北北西",
];

/** Greek, in Greek script. Exactly four codepoints are legitimate here, and they are worth
 *  spelling out because three of the four have a Latin twin:
 *    Β U+0392 = βορράς, NORTH   (looks like Latin B)
 *    Α U+0391 = ανατολή, EAST   (looks like Latin A)
 *    Ν U+039D = νότος, SOUTH    (looks EXACTLY like Latin N, which means NORTH)
 *    Δ U+0394 = δύση, WEST      (the only one with no Latin twin)
 *  That third line is why Greek is a CORRECTNESS fix and not a polish one — the same class as the
 *  Czech rose above. A Greek reader has a trained reading of Ν as south, so the English N we used
 *  to print was not merely foreign, it pointed 180° the wrong way, invisibly.
 *
 *  And the trap bites professionals: the National Observatory of Athens ships a MIXED-SCRIPT rose
 *  on one page — ninety occurrences of Latin B (U+0042) for north beside Greek ΒΔ (U+0392 U+0394)
 *  for north-west, in the same attribute family. The guard's one-script rule exists for this.
 *
 *  THE FOUR HALF-POINTS WERE CALLED A COIN FLIP AND ARE NOT ONE. A competing Greek set writes
 *  ΒΑΑ / ΝΑΑ / ΝΔΔ / ΒΔΔ, and the first reviewer could not separate them. The decider is that both
 *  sources for that set transliterate it in their OWN English column as NEE / SEE / SWW / NWW —
 *  not ENE/ESE/WSW/WNW. So it is not a rival abbreviation of the point "east-north-east"; it is
 *  the abbreviation of a DIFFERENTLY NAMED point, the nautical main-then-minor order
 *  (βορειοανατολικός-ανατολικός). This function returns the international sixteen-point rose,
 *  where index 3 IS east-north-east, and its Greek rendering is ΑΒΑ. Greece's own terminology
 *  society keeps "Νέα Ελληνικά" and "Ελληνικά των ναυτικών" in separate columns, which is the
 *  same distinction. A live Greek weather station legend prints this set, all sixteen; the rival
 *  set appears there zero times.
 *
 *  Two notes for whoever edits this next. West is Δ, NOT Ζ: Ζέφυρος (Ζ) is the classical form and
 *  a source hunt lands on it easily, but it belongs to the "Αρχαία Ελληνικά" column. And ΑΝΑ
 *  (112.5°) is also the ordinary Greek word «ανά» ("per"), indistinguishable in capitals — "ΑΝΑ 18
 *  χλμ/ώ" can read as "per 18 km/h". The slot position disambiguates it, but it is the weakest
 *  token of the sixteen. There is no middle road here: eight Greek plus eight English tokens would
 *  reproduce exactly the observatory's bug. */
const COMPASS_EL = [
  "Β", "ΒΒΑ", "ΒΑ", "ΑΒΑ", "Α", "ΑΝΑ", "ΝΑ", "ΝΝΑ",
  "Ν", "ΝΝΔ", "ΝΔ", "ΔΝΔ", "Δ", "ΔΒΔ", "ΒΔ", "ΒΒΔ",
];

/** Turkish: kuzey K, doğu D, güney G, batı B. Confirmed position by position against the state
 *  MEB *Coğrafya 9* textbook's wind-frequency rose, whose flattened diagram order fixes every
 *  index (KKB / K / KKD across the top, B and D on the flanks, GGB / GGD / G along the bottom).
 *
 *  Unlike Greek this is NOT a correctness fix. The Turkish letters are {B, D, G, K} and the
 *  English ones {N, E, S, W} — the two sets do not intersect at all, so no English token could
 *  ever be misread as a Turkish direction. It is the same class as French: a not-translated
 *  finding, shipped for localisation quality rather than to stop a misreading. That changes the
 *  priority, not the outcome.
 *
 *  Why MGM prints no such token anywhere: its live feed publishes degrees (`ruzgarYon: 53`) and
 *  renders its own wind rose as a raster image. Its glossary does define the sixteen-point rose.
 *  No dotted/dotless-I hazard — no token contains I, ı, İ or i, so a locale-dependent
 *  toUpperCase() cannot corrupt these. One cross-language hazard for the record: Turkish B
 *  (U+0042) is WEST while Greek Β (U+0392) is NORTH, and the two are glyph-identical. */
const COMPASS_TR = [
  "K", "KKD", "KD", "DKD", "D", "DGD", "GD", "GGD",
  "G", "GGB", "GB", "BGB", "B", "BKB", "KB", "KKB",
];

/** Russian, in Cyrillic: север С (U+0421), восток В (U+0412), юг Ю (U+042E), запад З (U+0417) —
 *  four capitals, nothing else, no separators. ЗЮЗ and ЗСЗ were read off a live Russian product
 *  with their codepoints checked; ССВ is documented with the building rule ("первая буква –
 *  основное направление, к которому ближе румб"); ВЮВ and ССЗ follow from that rule.
 *
 *  Cyrillic is chosen for READER EXPECTATION, not for safety — the second reviewer dismantled the
 *  danger argument the first one made. Russian's nautical rose does use Latin letters, but its
 *  whole WESTERN half is identical to English (S, SSW, SW, WSW, W, WNW, NW, NNW at the same
 *  degrees); the only difference is O for восток instead of E, and `O` does not occur in our
 *  English rose at all. So no Latin letter we ship could have inverted anything. What decided it
 *  is that the two big Russian-language products both print Cyrillic sixteen-point tokens.
 *
 *  THE HOMOGLYPH HAZARD IS THE REAL RISK HERE, and it runs both ways: С looks exactly like Latin
 *  C, В like B, З like the digit 3. A single wrong codepoint is invisible to a reader and breaks
 *  screen readers, search, sorting and every string comparison. compass-rose.guard.test.ts holds
 *  the line by asserting every letter of a rose belongs to ONE script — which also catches the
 *  mirror-image mistake of a Cyrillic С leaking into the English rose. */
const COMPASS_RU = [
  "С", "ССВ", "СВ", "ВСВ", "В", "ВЮВ", "ЮВ", "ЮЮВ",
  "Ю", "ЮЮЗ", "ЮЗ", "ЗЮЗ", "З", "ЗСЗ", "СЗ", "ССЗ",
];

/** Korean. The strongest single case in the whole review: KMA labels the axes of its OWN
 *  바람장미 in Hangul with all sixteen, and its live AWS observation table fills a dense
 *  10분풍향 column with 북북서 / 서남서 / 동북동 / 남남서. There is no shorter Hangul form —
 *  three syllables is the floor — and KMA itself judged three syllables acceptable in an axis.
 *  Korean builds NE as 북동, north first, like Japanese and NOT like Chinese. */
const COMPASS_KO = [
  "북", "북북동", "북동", "동북동", "동", "동남동", "남동", "남남동",
  "남", "남남서", "남서", "서남서", "서", "서북서", "북서", "북북서",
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

/**
 * Languages with their own rose, keyed by the TWO-LETTER prefix compassRose() looks up.
 *
 * THE SAME LETTER NAMES OPPOSITE DIRECTIONS ACROSS THIS TABLE. Never share an array between
 * languages that a reviewer has not confirmed byte-identical, and never copy one row to a
 * neighbouring language because the languages look related:
 *   north  is N (en) · S (cs/sk/sl/hr, *sever*) · Š (lt) · É (hu)
 *   V      is EAST in cs/sk/sl but WEST in ro, sv, da, nb, is and lt
 *   R      is EAST in lt (*rytai*) but WEST in Latvian (*rietumi*) — 180°, next-door languages
 *   SV     is SOUTH-WEST in sv/da/nb/is/ro but NORTH-EAST in cs/sk/sl (*severovýchod*)
 *   S      is SOUTH in ro but NORTH in cs/sk/sl/hr
 * Each is correct inside its own language. The danger is only where a value crosses a language
 * boundary: OG cards, JSON-LD, a cache entry keyed without the locale, a mixed-language compare
 * table. Two arrays ARE legitimately shared, both confirmed: fr+es and da+nb.
 */
export const COMPASS_BY_LANG: Record<string, readonly string[]> = {
  fr: COMPASS_FR,
  es: COMPASS_FR, // byte-identical, see COMPASS_FR
  de: COMPASS_DE,
  nl: COMPASS_NL,
  sv: COMPASS_SV,
  da: COMPASS_DA,
  nb: COMPASS_DA, // byte-identical, see COMPASS_DA
  is: COMPASS_IS,
  ro: COMPASS_RO,
  cs: COMPASS_SJVZ,
  sk: COMPASS_SJVZ,
  sl: COMPASS_SJVZ,
  hr: COMPASS_HR,
  hu: COMPASS_HU,
  lt: COMPASS_LT,
  ru: COMPASS_RU,
  el: COMPASS_EL,
  tr: COMPASS_TR,
  ja: COMPASS_JA,
  ko: COMPASS_KO,
};

/**
 * Languages that keep the ENGLISH rose ON PURPOSE, with the reason.
 *
 * This half of the pair is the point. A per-language table that is filled for whoever needed it
 * and silently empty for the rest looks finished while most languages fall through — so every
 * language in LOCALES must appear HERE or in COMPASS_BY_LANG, and compass-rose.guard.test.ts
 * fails on any that appears in neither. "English" is a decision recorded here, never an absence.
 *
 * Several of these are the national service's OWN choice, not a gap: IPMA, Meteocat and FMI
 * publish English letters in Portuguese, Catalan and Finnish text. Two are refusals to invent a
 * convention, and one is a genuine blocker we cannot fix from this table.
 */
export const COMPASS_ENGLISH_BY_CHOICE: Record<string, string> = {
  en: "The English rose is the English rose.",
  "en-US": "US English reuses the English strings; compassRose() slices this to `en` anyway.",

  pl: "THE FEAR WAS UNFOUNDED AND IS WORTH RECORDING, because it looked like the most dangerous " +
    "case in the whole table: Polish *wschód* is EAST and *zachód* is WEST, so a Polish `W` might " +
    "have meant east where ours means west — pointing the opposite way. It cannot happen. Polish " +
    "never shortens *wschód* to a bare letter; its own abbreviations are multi-letter with a " +
    "period (wsch., zach., pn.-wsch.). And Polish simply USES this rose: its reference works list " +
    "NNE at azimuth 22.5°, ENE at 67.5°, ESE at 112.5°, and call the letters \"skróty angielskie, " +
    "albo międzynarodowe\". IMGW publishes degrees and wind barbs, so it contradicts nothing.",

  bg: "Latin IS the documented Bulgarian recording convention: the direction \"се означава с " +
    "латински букви\", and the sixteen-point rule for first-order stations is spelled out with " +
    "WNW and ESE as the worked examples. So English here is the Bulgarian form, not a gap. " +
    "Worth knowing for later: the Cyrillic rose is ALSO real and now verified — the first reviewer " +
    "claimed the intermediates could not be sourced and was wrong; a second pass measured 232 " +
    "(degree, token) pairs off a Bulgarian station network and all sixteen (С ССИ СИ ИСИ И ИЮИ ЮИ " +
    "ЮЮИ Ю ЮЮЗ ЮЗ ЗЮЗ З ЗСЗ СЗ ССЗ) fell in the right 22.5° band with no misassignment. It is " +
    "available if Bulgarian is ever localised; it is simply not needed to be correct.",

  uk: "REJECTED AT THE SECOND READING. The first reviewer proposed a doubly-hyphenated form " +
    "(Пн-Пн-Сх, Сх-Пн-Сх) and rated it high confidence; the second found it in NO source at all — " +
    "zero hits in both specialist texts checked in full. What does exist are three MUTUALLY " +
    "INCOMPATIBLE conventions: a run-together form (ПнПнСх), a single-hyphen form (Пн-ПнСх), and " +
    "a school eight-point form — and one of those sources contradicts itself, writing NW as Пн-Зх " +
    "while writing NE as ПнСх. The Ukrainian hydrometeorological service publishes no " +
    "abbreviations whatsoever, only the words, and no ДСТУ appears to fix one. With no form that " +
    "is simply 'correct Ukrainian', English is right — and a Ukrainian university table lists our " +
    "letters under the heading \"Міжнародні\". (Ukrainian would need digraphs if it ever ships: " +
    "*північ* and *південь* both start with П, and the second letter is lowercase — Пн, not ПН.)",

  ar: "No Arabic abbreviation convention exists to adopt. Every service writes the direction out " +
    "as an adjective agreeing with الرياح — the largest Arabic-language weather service spells " +
    "«جنوبية شرقية» and prints no letter token at all — and the cartographic ش/ق/ج/غ (with ق from " +
    "the LAST letter of شرق, precisely to dodge the شمال/شرق clash on ش) has no sixteen-point " +
    "extension. Spelled out, a half point would be «شمال شمال شرق»: unusable in these slots. " +
    "BUT ENGLISH IS NOT NEUTRAL HERE, and this table cannot fix that. Latin letters are bidi class " +
    "L inside an Arabic (AL) paragraph, and UAX #9 rule W2 resolves digits after a Latin letter as " +
    "EN rather than AN — so \"N 18\" fuses into one LTR island where «شمالية 18» would not, and the " +
    "neutrals around it can settle on the wrong side. The token therefore needs isolating at the " +
    "render site (dir=\"ltr\", or LRI…PDI, at minimum U+200E). Note .tnum already carries " +
    "unicode-bidi: isolate for measurements, but the compass token is NOT inside a .tnum span. " +
    "A better long-term answer for the four AXIS letters only is ش/ق/ج/غ, which are real — that " +
    "needs a separate accessor, not a sixteen-point array invented here.",

  fa: "As Arabic: no Persian sixteen-point convention found, and Persian has even less to build on " +
    "— east and west are شرق/غرب (the same ش clash) or the literary خاور/باختر, and the Persian " +
    "encyclopaedia entry for the wind rose is a stub. The same bidi-isolation caveat applies. " +
    "HONEST LIMIT ON THIS ENTRY: the Iranian met service's own domains returned nothing to the " +
    "reviewers (blocked), so IRIMO's output is UNVERIFIED rather than confirmed, and a search " +
    "result that appeared to confirm a ش/ج/خ/ب set was discarded because it merely echoed the " +
    "query letters back. This is \"convention not found\", not \"proven absent\". Consistent with " +
    "the digit policy at least: ar and fa already force Latin numerals (-u-nu-latn), so a Latin " +
    "compass token sits with the digits beside it rather than against them.",

  it: "No national standard exists to follow. Aeronautica Militare and Meteomar write the words " +
    "out (\"OVEST 4 IN ROTAZIONE DA NORDEST\"), so the service publishes no letter rose at all, " +
    "and the two big consumer sites disagree head-on: 3bmeteo prints OSO, ilmeteo.it prints WSW. " +
    "it.wikipedia calls both current (\"SO o SW, O o W\"). Italian est is E either way, so English " +
    "cannot be misread here — a switch would be a coin toss, not a fix.",

  pt: "IPMA PUBLISHES THE ENGLISH ROSE. Its FAQ says so in Portuguese — \"nos seguintes oito " +
    "rumos: N, NE, E, SE, S, SW, W, NW\" — and its open-data API returns SW/NW. (A search engine " +
    "summary that appeared to show \"SO, O, NO\" had machine-translated the letters; every direct " +
    "fetch gives SW/W/NW.) Independently decisive: pt-PT abbreviates *leste* to E and builds " +
    "ENE/ESE, while pt-BR uses L and builds LNE/LSE. We serve ONE `pt`, so a native rose would be " +
    "wrong on four tokens for one of the two markets.",

  ca: "Meteocat publishes the ENGLISH rose in Catalan text — \"Vent del sud-oest, llebeig o garbí " +
    "(SW)\" — and labels its sixteen-sector climate wind roses N/NNE/NE/ENE/… The Catalan " +
    "LANGUAGE norm is O/SO/NO, so a purely linguistic reviewer would \"correct\" this and " +
    "contradict the meteorological service. Note es and ca therefore diverge although both are " +
    "Spanish services: never maintain them together.",

  lv: "REJECTED AT THE SECOND READING, and this is the entry to read before trusting any rose. " +
    "The first reviewer proposed ZAZ/ZAA/DAA/DAD/DRD/DRR/ZRR/ZRZ, arguing Latvian builds " +
    "intermediate+cardinal so an English-shaped guess would yield forms that do not exist. The " +
    "second reviewer found a live Latvian observation table printing AZA, ADA, DDA, DDR, ZZR — " +
    "English-shaped, i.e. exactly the forms declared impossible — and none of the eight proposed " +
    "ones. The first reviewer's source was a translated Wikipedia article that glosses with " +
    "NWW/SES, which are not English abbreviations either. LVĢMC itself publishes only degrees. " +
    "A DISTINCTNESS TEST WOULD NEVER HAVE CAUGHT THIS: all sixteen proposed tokens were pairwise " +
    "distinct. The error was semantic, which is why this file needs readers and not just guards.",

  et: "Estonian cannot form a letter rose at all, and the reason is structural rather than " +
    "orthographic: it has separate words for the intermediate points (kirre NE, kagu SE, edel SW, " +
    "loe NW), so there is nothing to compose. The initials collide — L is lõuna (S) AND lääs (W) " +
    "AND loe (NW), K is kirre AND kagu — leaving five distinct initials for eight directions, so " +
    "not even an eight-point rose resolves. The Estonian language institute itself lists the " +
    "international letters, and ilmateenistus publishes degrees.",

  fi: "FMI'S OWN GLOSSARY writes the English letters: \"Pääilmansuunnat ovat pohjoinen (N), itä " +
    "(E), etelä (S) ja länsi (W).\" So the trap here runs the other way — the school set P/I/E/L " +
    "has E for *etelä*, SOUTH, and shipping it would redefine E from east to south in the middle " +
    "of the list, ninety degrees out. Same initial collision as Estonian (five for eight). The " +
    "sixteen Finnish compounds are real (pohjoiskoillinen, itäkaakko) but run 9-15 characters, " +
    "unusable beside a one-character N.",

  zh: "Chinese has a real sixteen-point rose, but there are TWO and we serve one `zh`. The " +
    "mainland form prefixes the direction to the compound — 北东北 (NNE), 东东北 (ENE) — while " +
    "Taiwan's CWA publishes the Japanese-style 北北東 / 東北東 and says so (\"風向採十六方位\"). " +
    "The two differ in TWELVE of sixteen positions; only the four pure cardinals agree. So either " +
    "array is wrong in twelve slots for roughly half the readership. Also register: GB/T 35227 " +
    "assigns the sixteen points to MANUAL observation and degrees to automatic observation, and " +
    "our data is automatic — CMA's own consumer pages show eight points with 风 (东北风). Doing " +
    "this properly means splitting zh into zh-Hans/zh-Hant first.",

  vi: "KEPT ENGLISH FOR WANT OF AN ALTERNATIVE, NOT BECAUSE IT IS RIGHT. No Vietnamese service " +
    "publishes a sixteen-point token: VNMHA renders direction as a rotated ARROW plus m/s, and " +
    "bulletins spell out eight points (\"gió Đông Bắc cấp 5\"). The sixteen Vietnamese " +
    "abbreviations exist only in geography reference material, so shipping BĐB would invent a " +
    "register. But English is not neutral here either, and the clash is already live in this " +
    "repo: city-page-locales gives Vietnamese coordinates as B/N/Đ/T, where B is bắc (north) and " +
    "N is nam (SOUTH). A Vietnamese page therefore prints a latitude as \"21,0°B\" for north while " +
    "compass() prints \"N\" for north — the letter N means south in one line and north in another. " +
    "Fixing that means degrees or an arrow for vi, which is a call this table cannot make.",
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
