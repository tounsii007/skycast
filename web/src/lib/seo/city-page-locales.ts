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
import type { PageLang } from "./i18n-seo";

// ── Quick-facts labels ───────────────────────────────────────────────────────────
export interface FactsMeta {
  country: string;
  coordinates: string;
  timezone: string;
  now: string;
  today: string;
}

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
  /** Closing sentence. Placeholder: {name}. */
  closing: string;
}

function fill(tpl: string, vars: Record<string, string>): string {
  return tpl.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
}
const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

// ── Provenance (E-E-A-T) ─────────────────────────────────────────────────────────
// Model + provider names (ICON, GFS, ECMWF, Open-Meteo) and the brand (Weathervio)
// stay untranslated; only the surrounding sentence is localized.
type ProvenanceFn = (city: string) => string;

// ─────────────────────────────────────────────────────────────────────────────────
// DATA. English lives in city-climate-intro.ts / inline; only NON-English (+ de as the
// grammatical reference) is added here. More languages land via the translation pass.
// ─────────────────────────────────────────────────────────────────────────────────

const FACTS_META: Partial<Record<PageLang, FactsMeta>> = {
  en: { country: "Country", coordinates: "Coordinates", timezone: "Time zone", now: "Now", today: "Today" },
  de: { country: "Land", coordinates: "Koordinaten", timezone: "Zeitzone", now: "Jetzt", today: "Heute" },
};

const PROVENANCE: Partial<Record<PageLang, ProvenanceFn>> = {
  en: (c) =>
    `Forecasts for ${c} combine leading global weather models (ICON, GFS and ECMWF) via Open-Meteo, refreshed several times a day and maintained by the Weathervio weather team.`,
  de: (c) =>
    `Die Vorhersagen für ${c} kombinieren führende globale Wettermodelle (ICON, GFS und ECMWF) über Open-Meteo, werden mehrmals täglich aktualisiert und vom Wetterteam von Weathervio gepflegt.`,
};

const CLIMATE_INTRO: Partial<Record<PageLang, ClimateIntroDict>> = {
  de: {
    climate: {
      tropical: "ein tropisches Klima",
      subtropical: "ein warmes, subtropisches Klima",
      temperate: "ein gemäßigtes Klima",
      cold: "ein kaltes, kontinentales Klima",
      polar: "ein polares Klima",
    },
    summer: {
      tropical: "heiß, feucht und oft regnerisch",
      subtropical: "heiß und häufig trocken",
      temperate: "warm",
      cold: "kurz und mild",
      polar: "kurz und kühl",
    },
    winter: {
      tropical: "warm und etwas trockener",
      subtropical: "mild",
      temperate: "kühl bis kalt",
      cold: "lang und kalt",
      polar: "lang, dunkel und eisig",
    },
    monthsSummerN: "Juni bis August",
    monthsWinterN: "Dezember bis Februar",
    openings: [
      "{name} hat {climate}",
      "{Climate} prägt das Wetter in {name}, {country}",
      "{Climate} bestimmt die Jahreszeiten in {name}",
      "In {name}, {country}, herrscht {climate}",
    ],
    seasons: "die Sommer ({summerMonths}) sind {summer}, während die Winter ({winterMonths}) {winter} sind",
    closing:
      "Die Vorhersage unten zeigt im Stundentakt und über die nächsten 16 Tage, wie die aktuellen Live-Bedingungen in {name} von dieser saisonalen Norm abweichen.",
  },
};

// ── Accessors (return null when no native translation exists → block stays hidden) ──

/** Localized quick-facts labels, or null if the language isn't translated yet. */
export function factsMeta(lang: PageLang): FactsMeta | null {
  return FACTS_META[lang] ?? null;
}

/** Localized E-E-A-T provenance sentence, or null if not translated yet. */
export function provenanceText(lang: PageLang, city: string): string | null {
  const fn = PROVENANCE[lang];
  return fn ? fn(city) : null;
}

/** Localized evergreen climate intro, or null if not translated yet. English is served
 *  by cityClimateIntro() in city-climate-intro.ts and is intentionally NOT handled here. */
export function climateIntroLocalized(lang: PageLang, name: string, country: string, lat: number): string | null {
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
  };
  const opening = fill(d.openings[hash(name + country) % 4], vars);
  const seasons = fill(d.seasons, vars);
  const closing = fill(d.closing, vars);
  return `${opening}: ${seasons}. ${closing}`;
}
