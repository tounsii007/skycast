// Product-copy strings for the modernized /pollen page — the decision-support surface
// (labelled current/daily-max stats, the 24 h peak-window callout, the "Allergiker-Ampel"
// traffic light + activity chips, and the dynamic FAQ answers). Kept as a self-contained
// table with an English fallback (like seo-page-labels / faq-extra): every locale is optional
// EXCEPT `en`, so the union stays build-safe while languages are filled in incrementally and
// any unfilled locale renders the English source rather than a missing key.
import type { PageLang } from "./i18n-seo";
import { POLLEN_PROD_L10N } from "./pollen-product-l10n";
import { frInterpolate } from "./fr-liaison";

export type PollenProdKey =
  // ── Summary panel (labelled headline stats) ──
  | "strongestToday" // "Strongest pollen today"
  | "currentLoad" // "Now"
  | "dailyMax" // "Daily maximum"
  | "activeTypes" // "Active pollen types"
  // ── 24 h peak / low callout ──
  | "peakToday" // "Peak load today"
  | "lowestToday" // "Lowest load"
  | "allDayLow" // "low all day" — shown when there is no distinct peak
  // ── Allergiker-Ampel (traffic light + activity chips) ──
  | "ampelTitle" // "Allergy traffic light"
  | "ampelSub" // "Your allergy day at a glance"
  | "dayGood" // headline verdict — good day
  | "dayMod" // moderate day
  | "dayPoor" // difficult day
  | "bestOutdoor" // "Best time outdoors"
  | "worstTime" // "Worst time"
  | "rainRelief" // "Rain relief"
  | "fromTime" // "from {t}"
  | "rainNone" // "not expected"
  | "doJog" // activity: jogging
  | "doWindows" // activity: open the windows
  | "doLaundry" // activity: dry laundry outside
  | "doOutdoor" // activity: long time outdoors
  | "lvlGood" // chip status — good
  | "lvlMod" // chip status — fair
  | "lvlPoor" // chip status — poor
  // ── Dynamic FAQ ──
  | "q4" // "Which pollen is in the air today in {city}?"
  | "a4" // answer, active allergens
  | "a4None" // answer when nothing is active
  | "q5" // "How will pollen develop over the next days in {city}?"
  | "a5" // answer, outlook list
  | "q6" // "What is the best time of day for allergy sufferers in {city}?"
  | "a6" // answer, best/worst window
  | "a6rain"; // optional rain-relief clause appended to a6

type Table = Record<PollenProdKey, string>;

// English is the guaranteed source/fallback; other locales are optional and merged in as they
// are translated (an unfilled locale falls back to English for every key).
const EN: Table = {
  strongestToday: "Strongest pollen today",
  currentLoad: "Now",
  dailyMax: "Daily maximum",
  activeTypes: "Active types",
  peakToday: "Peak load today",
  lowestToday: "Lowest load",
  allDayLow: "low all day",
  ampelTitle: "Allergy traffic light",
  ampelSub: "Your allergy day at a glance",
  dayGood: "Good day",
  dayMod: "Mixed day",
  dayPoor: "Tough day",
  bestOutdoor: "Best time outdoors",
  worstTime: "Time to avoid",
  rainRelief: "Rain relief",
  fromTime: "from {t}",
  rainNone: "none expected",
  doJog: "Jogging",
  doWindows: "Opening the windows",
  doLaundry: "Laundry outside",
  doOutdoor: "A long spell outdoors",
  lvlGood: "Good",
  lvlMod: "Fair",
  lvlPoor: "Poor",
  q4: "Which pollen is in the air today in {city}?",
  a4: "The pollen in the air in {city} today is mainly {types}. The strongest is {type} at {count} grains/m³ ({risk}).",
  a4None: "No relevant pollen is in the air in {city} right now — a good day for allergy sufferers.",
  q5: "How will pollen develop over the next days in {city}?",
  a5: "The pollen outlook for the coming days in {city}: {list}.",
  q6: "What is the best time of day for allergy sufferers in {city}?",
  a6: "In {city} the pollen load is lowest {best} today and highest {worst}.",
  a6rain: " Rain is expected to ease it from {t}.",
};

const DE: Table = {
  strongestToday: "Stärkster Pollen heute",
  currentLoad: "Aktuell",
  dailyMax: "Tagesmaximum",
  activeTypes: "Aktive Arten",
  peakToday: "Höchste Belastung heute",
  lowestToday: "Geringste Belastung",
  allDayLow: "ganztägig gering",
  ampelTitle: "Allergiker-Ampel",
  ampelSub: "Dein Allergie-Tag auf einen Blick",
  dayGood: "Guter Tag",
  dayMod: "Durchwachsener Tag",
  dayPoor: "Schwieriger Tag",
  bestOutdoor: "Beste Zeit draußen",
  worstTime: "Besser meiden",
  rainRelief: "Regenentlastung",
  fromTime: "ab {t}",
  rainNone: "nicht in Sicht",
  doJog: "Joggen",
  doWindows: "Fenster öffnen",
  doLaundry: "Wäsche draußen",
  doOutdoor: "Langer Aufenthalt draußen",
  lvlGood: "Gut",
  lvlMod: "Mittel",
  lvlPoor: "Ungünstig",
  q4: "Welche Pollen fliegen heute in {city}?",
  a4: "In {city} sind heute vor allem {types} in der Luft. Am stärksten ist {type} mit {count} Körnern/m³ ({risk}).",
  a4None: "In {city} sind derzeit keine relevanten Pollen in der Luft — ein guter Tag für Allergiker.",
  q5: "Wie entwickelt sich der Pollenflug in {city} in den nächsten Tagen?",
  a5: "Der Pollen-Ausblick für die nächsten Tage in {city}: {list}.",
  q6: "Wann ist die beste Tageszeit für Allergiker in {city}?",
  a6: "In {city} ist die Pollenbelastung heute {best} am geringsten und {worst} am höchsten.",
  a6rain: " Regen bringt voraussichtlich ab {t} Entlastung.",
};

// en/de are hand-authored above; the other 32 locales come from the generated native-review
// table. Any missing locale/key still falls back to English via pp() below, so this stays
// build-safe even before every locale is filled.
const LOCALES: Partial<Record<PageLang, Partial<Table>>> = {
  en: EN,
  de: DE,
  ...POLLEN_PROD_L10N,
};

/** Localized product string for the pollen page, with {placeholder} interpolation and an
 *  English fallback for any unfilled locale/key. */
export function pp(lang: PageLang, key: PollenProdKey, vars?: Record<string, string | number>): string {
  const s = LOCALES[lang]?.[key] ?? EN[key];
  if (!vars) return s;
  return lang === "fr" ? frInterpolate(s, vars) : s.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
}
