// Localized copy for the "best weather for <activity>" rankings
// (/best-weather-for-hiking|running|cycling|camping|grilling). EN is served on the
// un-prefixed routes; the SEO languages get localized /<lang>/ routes. Every
// language present in ACTIVITY_TEMPLATES is covered — gate via hasActivityLocale.
import type { Activity } from "./activity-score";
import { ACTIVITY_TEMPLATES } from "./activity-locales";

// Was a 3-language union; now every SEO language has copy, so it's a plain string.
export type ActivityLang = string;

export function hasActivityLocale(lang: string): boolean {
  return Object.prototype.hasOwnProperty.call(ACTIVITY_TEMPLATES, lang);
}

const tpl = (lang: string): Record<string, string> => ACTIVITY_TEMPLATES[hasActivityLocale(lang) ? lang : "en"];

/** Localized activity name (e.g. hiking → Wandern / ハイキング). */
export function activityName(lang: string, a: Activity): string {
  return tpl(lang)[`name.${a}`];
}

/**
 * Localized strings for an activity-ranking page. `act` is the activity term to
 * embed; numbers (score) arrive pre-formatted as Western digits.
 */
export interface ActivityStrings {
  breadcrumbAria: string;
  crumbHome: string;
  crumbBest: (act: string) => string;
  title: (name: string) => string;
  description: (act: string) => string;
  h1: (name: string) => string;
  summaryBest: (act: string, city: string, score: string) => string;
  summaryNone: (act: string) => string;
  unavailable: string;
  band: Record<string, string>;
  scoredNote: (act: string) => string;
  otherHeading: string;
  otherAria: string;
  otherLink: (act: string) => string;
  faqHeading: string;
  faqQ1: (act: string) => string;
  faqA1: (act: string, city: string, score: string) => string;
  faqA1none: (act: string) => string;
  faqQ2: (act: string) => string;
  faqA2: (act: string) => string;
  faqQ3: (act: string) => string;
  faqA3: (act: string) => string;
}

const sub = (t: string, v: Record<string, string>) =>
  (t ?? "").replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");

/** Build the callable ActivityStrings shape from a flat {key → template} map. */
function build(M: Record<string, string>): ActivityStrings {
  return {
    breadcrumbAria: M.breadcrumbAria,
    crumbHome: M.crumbHome,
    crumbBest: (act) => sub(M.crumbBest, { act }),
    title: (name) => sub(M.title, { name }),
    description: (act) => sub(M.description, { act }),
    h1: (name) => sub(M.h1, { name }),
    summaryBest: (act, city, score) => sub(M.summaryBest, { act, city, score }),
    summaryNone: (act) => sub(M.summaryNone, { act }),
    unavailable: M.unavailable,
    band: { excellent: M["band.excellent"], good: M["band.good"], fair: M["band.fair"], poor: M["band.poor"] },
    scoredNote: (act) => sub(M.scoredNote, { act }),
    otherHeading: M.otherHeading,
    otherAria: M.otherAria,
    otherLink: (act) => sub(M.otherLink, { act }),
    faqHeading: M.faqHeading,
    faqQ1: (act) => sub(M.faqQ1, { act }),
    faqA1: (act, city, score) => sub(M.faqA1, { act, city, score }),
    faqA1none: (act) => sub(M.faqA1none, { act }),
    faqQ2: (act) => sub(M.faqQ2, { act }),
    faqA2: (act) => sub(M.faqA2, { act }),
    faqQ3: (act) => sub(M.faqQ3, { act }),
    faqA3: (act) => sub(M.faqA3, { act }),
  };
}

// Memoised per language (templates are static).
const CACHE = new Map<string, ActivityStrings>();

export function activityStrings(lang: string): ActivityStrings {
  const key = hasActivityLocale(lang) ? lang : "en";
  let s = CACHE.get(key);
  if (!s) {
    s = build(ACTIVITY_TEMPLATES[key]);
    CACHE.set(key, s);
  }
  return s;
}
