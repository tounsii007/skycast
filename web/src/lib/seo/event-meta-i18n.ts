/**
 * Title and meta description templates for the event DETAIL pages (/<lang>/event-weather/<slug>).
 *
 * The event body already renders natively — but the title, the description and the breadcrumb a
 * search result actually shows were built as English string literals in the route, for all 724
 * events in every market. These are TEMPLATES, not per-event copy: the event's own prose lives in
 * lib/seo/event-copy (one shard per language).
 *
 * Placeholders: {name} {city} {country} {dates}. Interpolation is the caller's job.
 * Titles target ~52 characters before the layout's " — Weathervio" suffix; descriptions ~155.
 *
 * A language with no entry falls back to English rather than blocking a coverage gate — the same
 * contract as event-hub-i18n.
 */
export interface EventMetaStrings {
  /** Page title. {name} already carries the edition year. */
  titleTpl: string;
  /** Meta description — must say both halves of the freshness promise (live forecast in window,
   *  typical climate outside it), because that is what the page actually delivers. */
  descTpl: string;
  /** Breadcrumb leaf, e.g. "Oktoberfest 2026 weather". */
  crumbTpl: string;
  /** Dataset node name for the per-day series, e.g. "Oktoberfest 2026 daily weather". */
  datasetTpl: string;
  /** Dataset description. {name} {city} {country}. */
  datasetDescTpl: string;
  /** Oktoberfest has a dedicated, data-rich page, so it gets its own bespoke pair. {year} {dates}. */
  oktTitleTpl: string;
  oktDescTpl: string;
}

const EN: EventMetaStrings = {
  titleTpl: "{name} Weather — Forecast & What to Expect",
  descTpl:
    "Weather for {name} in {city}, {country} ({dates}): a live forecast once it's within range, plus the typical climate to expect the rest of the time.",
  crumbTpl: "{name} weather",
  datasetTpl: "{name} daily weather",
  datasetDescTpl:
    "Per-day typical and forecast weather (max/min temperature, rainfall, wind and cloud cover) for every day of {name} in {city}, {country}.",
  oktTitleTpl: "Oktoberfest {year} Weather — Daily Forecast & What to Pack",
  oktDescTpl:
    "Oktoberfest {year} weather, day by day on Munich's Theresienwiese ({dates}): temperature, rain and wind for every day of the fest.",
};

// The 33 native versions are generated from content/event-meta/<lang>.json by
// scripts/apply-event-meta.ts — authored by native speakers, one language per file.
import { EVENT_META_TRANSLATIONS } from "./event-meta-l10n";

const L10N: Record<string, EventMetaStrings> = EVENT_META_TRANSLATIONS;

/** Event-detail meta copy for a language, falling back to English. */
export function eventMetaStrings(lang: string): EventMetaStrings {
  return L10N[lang] ?? L10N[lang.split("-")[0]] ?? EN;
}

/** Whether a language has its own templates (English always counts). */
export function hasEventMetaLocale(lang: string): boolean {
  return lang === "en" || lang in L10N;
}

export const EVENT_META_L10N = L10N;
export const EVENT_META_EN = EN;
