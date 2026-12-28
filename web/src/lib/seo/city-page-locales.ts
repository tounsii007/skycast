// Localized city-page PROSE for the SEO weather pages — the three blocks that used to
// render only on the English surface (climate intro, quick-facts labels, E-E-A-T
// provenance) so that every localized /<lang>/weather/... page carries the same
// distinguishing, indexable text instead of just the ~40-word live summary. Lifting the
// non-EN pages above the "thin content" threshold is the single biggest SEO win for the
// gazetteer-sized localized surface.
//
// TRANSLATION-SAFETY DESIGN (why the climate intro is slotted the way it is): the climate
// noun phrase carries an article + adjective ("a temperate climate" / "ein gemäßigtes
// Klima" / " un climat tempéré"). In case languages (de, ru, pl, cs, …) that phrase
// declines differently depending on its syntactic role, so a naive "shaped by {climate}"
// template would produce the WRONG case. To avoid that, the four openings keep the climate
// phrase in ONE grammatical role — the SUBJECT (nominative), or a direct object where
// nominative≈accusative for these inanimate nouns — and never bury it inside a preposition
// that forces another case. `{Climate}` is the same phrase capitalized (for sentence-start
// use); assemble() derives it, which is a safe no-op in scripts without letter case.
//
// Each language is a SELF-CONTAINED entry: a translator controls every word. English lives
// in city-climate-intro.ts (unchanged, unit-tested) and is NOT duplicated here; a language
// only appears once a native-quality translation exists, so a page never shows mixed-language
// prose — until translated, the block simply stays hidden (same as the previous behaviour).
import { climateZone, type ClimateZone } from "./city-climate-intro";
import { BCP47, type PageLang } from "./i18n-seo";
import { latinNumber } from "./latin-number";
import { PROVENANCE_DATA, CLIMATE_INTRO_DATA } from "./city-page-locales-data";
import { frInterpolate } from "./fr-liaison";

// ── Quick-facts labels ───────────────────────────────────────────────────────────
// ── Climate intro ────────────────────────────────────────────────────────────────
export interface ClimateIntroDict {
  /** Climate noun phrase per zone, WITH article, in nominative/base form.
   *  e.g. en "a temperate climate", de "ein gemäßigtes Klima". */
  climate: Record<ClimateZone, string>;
  /** Summer descriptor per zone, e.g. en "warm", de "warm". */
  summer: Record<ClimateZone, string>;
  /** Winter descriptor per zone, e.g. en "cool to cold", de "kühl bis kalt". */
  winter: Record<ClimateZone, string>;
  /** Northern-hemisphere summer months, localized, e.g. "June to August". */
  monthsSummerN: string;
  /** Northern-hemisphere winter months, localized, e.g. "December to February". */
  monthsWinterN: string;
  /** Four opening clauses. Placeholders: {name} {country} {climate} {Climate}.
   *  Keep {climate}/{Climate} as SUBJECT or direct object (never after a preposition
   *  that changes its case). Joined to the seasons clause with ": ". */
  openings: [string, string, string, string];
  /** Seasons clause. Placeholders: {summer} {winter} {summerMonths} {winterMonths}. */
  seasons: string;
  /** Two ALTERNATIVE seasons clauses — same slot, same grammar, no trailing period. Together
   *  with `seasons` they form a three-variant pool. Optional so a language that has not been
   *  through the variation pass still renders its single clause. */
  seasonsAlt?: [string, string];
  /** Closing sentence. Placeholder: {name}. */
  closing: string;
  /** Two ALTERNATIVE closing sentences (with their own terminal punctuation). */
  closingAlt?: [string, string];
  /** Two geography sentences naming the forecast point. Placeholders: {name} {coord}.
   *  Carry their own terminal punctuation. */
  geography?: [string, string];
  /** A third geography sentence in HEMISPHERE-specific form, [northern, southern] — supplied as
   *  two complete sentences rather than a noun slot, because "of the Northern Hemisphere" declines
   *  differently in the case languages and a shared template would produce the wrong case. */
  hemisphere?: [string, string];
  /** Localized compass markers for the coordinate, in the order [north, south, east, west].
   *  Letters in most languages ("N"/"S"/"E"/"O"), whole words where that is the convention
   *  (Arabic, and the CJK latitude/longitude prefixes). */
  compass?: [string, string, string, string];
  /** Punctuation that joins the opening clause to the seasons clause. Defaults to ": ".
   *  French puts a non-breaking space before a colon; Hungarian openings already end in "itt:",
   *  so a second colon would read as a typo and it takes a dash instead. */
  joiner?: string;
  /** How the two numbers and their markers are assembled. Placeholders: {lat} {latDir} {lon}
   *  {lonDir}. Defaults to the Latin suffix form "{lat}°{latDir}, {lon}°{lonDir}"; CJK
   *  overrides it because those languages PREFIX the direction (北緯35.7度) rather than suffixing a
   *  letter, and Arabic because it needs its own comma. */
  coordFormat?: string;
}

function fill(tpl: string, vars: Record<string, string>, lang?: PageLang): string {
  // French contracts the word in front of the slot with the name that lands in it —
  // "Le climat de {name}" has to come out "Le climat d'Amsterdam". See fr-liaison.
  if (lang === "fr") return frInterpolate(tpl, vars, false);
  return tpl.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
}
const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

// ── Provenance (E-E-A-T) ─────────────────────────────────────────────────────────
// A template string with a single {city} placeholder. Model + provider names (ICON,
// GFS, ECMWF, Open-Meteo) and the brand (Weathervio) stay untranslated; only the
// surrounding sentence is localized.

// ─────────────────────────────────────────────────────────────────────────────────
// DATA. English lives in city-climate-intro.ts / inline; only NON-English (+ de as the
// grammatical reference) is added here. More languages land via the translation pass.
// ─────────────────────────────────────────────────────────────────────────────────

// The per-language literals live in ./city-page-locales-data.ts, which is HAND-MAINTAINED —
// edit the literals there directly. (This comment used to say "auto-generated … regenerate via
// scratchpad/gen-city-locales.mjs"; that generator is not in the repo. See the header there.)
// PROVENANCE covers en + 33 languages; CLIMATE_INTRO covers the 33 non-en
// languages (English climate intro is served by cityClimateIntro() in city-climate-intro.ts).
const PROVENANCE = PROVENANCE_DATA;
const CLIMATE_INTRO = CLIMATE_INTRO_DATA;

// ── Accessors (return null when no native translation exists → block stays hidden) ──

/** Localized E-E-A-T provenance sentence, or null if not translated yet. */
export function provenanceText(lang: PageLang, city: string): string | null {
  const tpl = PROVENANCE[lang];
  return tpl ? fill(tpl, { city }, lang) : null;
}

/** Localized evergreen climate intro, or null if not translated yet. English is served
 *  by cityClimateIntro() in city-climate-intro.ts and is intentionally NOT handled here. */
export function climateIntroLocalized(lang: PageLang, name: string, country: string, lat: number, lon?: number, forecastDays = 16): string | null {
  const d = CLIMATE_INTRO[lang];
  if (!d) return null;
  const z = climateZone(lat);
  const south = lat < 0;
  const summerMonths = south ? d.monthsWinterN : d.monthsSummerN;
  const winterMonths = south ? d.monthsSummerN : d.monthsWinterN;
  const vars: Record<string, string> = {
    name,
    country,
    climate: d.climate[z],
    Climate: cap(d.climate[z]),
    summer: d.summer[z],
    winter: d.winter[z],
    summerMonths,
    winterMonths,
    coord: lon == null ? "" : formatCoord(lang, lat, lon, d),
  };
  const opening = fill(d.openings[hash(name + country) % 4], vars, lang);
  // Three INDEPENDENT pools, each seeded from a different hash of the place — the same design
  // the English builder uses (city-climate-intro.ts). Before this the localized surface had ONE
  // seasons clause and ONE closing, so 33 languages x every city in a climate band shared four
  // wordings between them; English had 81. Measured 21.08.2026 across 500 names.
  const seasonsPool = [d.seasons, ...(d.seasonsAlt ?? [])];
  const closingPool = [d.closing, ...(d.closingAlt ?? [])];
  const seasons = fill(seasonsPool[hash(country + "|" + name) % seasonsPool.length], vars, lang);
  const closing = forecastDays === 16 ? fill(closingPool[hash(name + "|" + Math.round(lat * 10)) % closingPool.length], vars, lang) : "";
  // The geography sentence is the only per-CITY unique text in the paragraph (it names the exact
  // forecast coordinate), which is why English carries one and the localized twins did not. It is
  // skipped when the caller has no longitude, so an older call site degrades instead of breaking.
  const geoPool = lon == null || !d.geography ? [] : [...d.geography, ...(d.hemisphere ? [d.hemisphere[south ? 1 : 0]] : [])];
  const geography = geoPool.length
    ? fill(geoPool[hash(`${name}|${Math.round(lat * 10)}|${Math.round(lon! * 10)}`) % geoPool.length], vars, lang)
    : "";
  // Script-appropriate joiners: Japanese & Chinese use full-width colon/period so the
  // three clauses don't read as machine output stitched with ASCII "." <-> ": "/". ". The
  // dicts' seasons carry no trailing punctuation and their closing ends in ".", so
  // opening:seasons.closing yields correct CJK sentence punctuation. Other scripts
  // (incl. ko/vi, which use ASCII "." + space) keep the western joiners.
  const fw = lang === "ja" || lang === "zh";
  const body = fw ? `${opening}：${seasons}。` : `${opening}${d.joiner ?? ": "}${seasons}. `;
  const tail = geography ? (fw ? `${geography}${closing}` : `${geography} ${closing}`) : closing;
  return body + tail;
}

/** Arabic and Persian default to Arabic-Indic digits in ICU, but every OTHER number on those
 *  pages — temperature, wind, humidity — renders in Latin digits (verified live 21.08.2026), so a
 *  coordinate in ٠١٢ would be the only exception on the page. Pin the numbering system where the
 *  locale's default is not Latin, rather than hard-coding a language list. */


/**
 * The forecast coordinate, localized: the decimal comma/point of the language and its own compass
 * letters ("50,1°N, 8,7°O" in German, "50.1°N, 8.7°E" in English). A language with no
 * `compass` entry falls back to the Latin letters rather than rendering nothing.
 */
function formatCoord(lang: PageLang, lat: number, lon: number, d: ClimateIntroDict): string {
  const [N, S, E, W] = d.compass ?? ["N", "S", "E", "W"];
  const tag = BCP47[lang] ?? "en";
  return fill(d.coordFormat ?? "{lat}°{latDir}, {lon}°{lonDir}", {
    lat: latinNumber(tag, Math.abs(lat), 1),
    lon: latinNumber(tag, Math.abs(lon), 1),
    latDir: lat >= 0 ? N : S,
    lonDir: lon >= 0 ? E : W,
  });
}

/**
 * Just the LATITUDE of a coordinate, in the language's own convention ("53,6°N", "北緯53.6度",
 * "53.6° شمالاً"). Shares the compass markers and number style with the full coordinate above, so
 * a page that prints only the latitude — the sun-geometry paragraph on /uv-index and
 * /solar-weather — cannot drift from the one the climate intro prints.
 */
export function localizedLatitude(lang: PageLang, lat: number): string {
  const d = CLIMATE_INTRO[lang];
  const [N, S] = d?.compass ?? ["N", "S"];
  // The CJK coordinate form prefixes the direction and suffixes the unit word; everything else
  // suffixes a letter after the degree sign. Reuse the language's own coordFormat, halved.
  //
  // Split on ANY comma the world writes, not just the ASCII one: Arabic and Persian separate
  // coordinates with ، (U+060C), Japanese with 、 (U+3001) and Chinese with ， (U+FF0C). A
  // split(",") found no separator in those four, kept the WHOLE coordinate format, and left the
  // separator plus an orphaned unit standing — "南緯12.3度、度", "12.3° جنوباً، °", "南纬12.3度，度".
  // That shipped on every ar/fa/ja/zh page that prints a latitude, which is all twenty vertical
  // geo-paragraphs. Found on 22.08.2026 by rendering the text rather than by testing it.
  const fmtOne = d?.coordFormat
    ? d.coordFormat.split(/[,،、，]/)[0].replace(/\{lon\}|\{lonDir\}/g, "").trim()
    : "{lat}°{latDir}";
  return fill(fmtOne, { lat: latinNumber(BCP47[lang] ?? "en", Math.abs(lat), 1), latDir: lat >= 0 ? N : S });
}

/**
 * The localized month range of the place's WARM half-year ("June to August" / "Juni bis August" /
 * "de diciembre a febrero" south of the equator), or null for a language without native copy.
 *
 * Shared with the climate intro rather than duplicated: the heat-stress and fire-weather
 * paragraphs name the same season the intro names, so the two cannot drift apart — and no new
 * month vocabulary has to be translated for them.
 */
export function localizedSummerMonths(lang: PageLang, lat: number): string | null {
  // English deliberately has no CLIMATE_INTRO entry — its intro lives in city-climate-intro.ts —
  // so the month range is stated here in the exact words that builder uses.
  if (lang === "en") return lat < 0 ? "December to February" : "June to August";
  const d = CLIMATE_INTRO[lang];
  if (!d) return null;
  return lat < 0 ? d.monthsWinterN : d.monthsSummerN;
}
