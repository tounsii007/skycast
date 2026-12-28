// SERVER-ONLY (seit 12.10.2026, docs/pagespeed-plan-2026-10-12.md B3/B13): diese 33
// Sprachdateien standen ueber `travel-blurbs.ts` <- `travel/TravelExplorer.tsx` im
// Client-Buendel von `/travel-weather` — 1.583 KB brotli / 7.223 KB roh, mit JEDER
// Schlagzeile genau 33 mal im Chunk, einmal je Sprache. Der Browser bekommt jetzt nur
// seine eigene ueber /api/travel-destinations/<locale>.
import "server-only";
// AUTO-GENERATED registry — per-language travel-card tagline (blurb) dictionaries, keyed by the
// exact English caption. localizedBlurb() falls back to the English blurb for any locale/caption
// without a translation, and normalizes it (tidyBlurb) to drop em-dashes. Regenerate via
// scratchpad wire_travel.py. Do not hand-edit.
import { tidyBlurb } from "./seo/blurb-normalize";
import { BLURB_AR } from "./travel-blurbs-data-ar";
import { BLURB_BG } from "./travel-blurbs-data-bg";
import { BLURB_CA } from "./travel-blurbs-data-ca";
import { BLURB_CS } from "./travel-blurbs-data-cs";
import { BLURB_DA } from "./travel-blurbs-data-da";
import { BLURB_DE } from "./travel-blurbs-data-de";
import { BLURB_EL } from "./travel-blurbs-data-el";
import { BLURB_ES } from "./travel-blurbs-data-es";
import { BLURB_ET } from "./travel-blurbs-data-et";
import { BLURB_FA } from "./travel-blurbs-data-fa";
import { BLURB_FI } from "./travel-blurbs-data-fi";
import { BLURB_FR } from "./travel-blurbs-data-fr";
import { BLURB_HR } from "./travel-blurbs-data-hr";
import { BLURB_HU } from "./travel-blurbs-data-hu";
import { BLURB_IS } from "./travel-blurbs-data-is";
import { BLURB_IT } from "./travel-blurbs-data-it";
import { BLURB_JA } from "./travel-blurbs-data-ja";
import { BLURB_KO } from "./travel-blurbs-data-ko";
import { BLURB_LT } from "./travel-blurbs-data-lt";
import { BLURB_LV } from "./travel-blurbs-data-lv";
import { BLURB_NB } from "./travel-blurbs-data-nb";
import { BLURB_NL } from "./travel-blurbs-data-nl";
import { BLURB_PL } from "./travel-blurbs-data-pl";
import { BLURB_PT } from "./travel-blurbs-data-pt";
import { BLURB_RO } from "./travel-blurbs-data-ro";
import { BLURB_RU } from "./travel-blurbs-data-ru";
import { BLURB_SK } from "./travel-blurbs-data-sk";
import { BLURB_SL } from "./travel-blurbs-data-sl";
import { BLURB_SV } from "./travel-blurbs-data-sv";
import { BLURB_TR } from "./travel-blurbs-data-tr";
import { BLURB_UK } from "./travel-blurbs-data-uk";
import { BLURB_VI } from "./travel-blurbs-data-vi";
import { BLURB_ZH } from "./travel-blurbs-data-zh";
import { BLURB_EL_GR } from "./travel-blurbs-el-gr";

const DICTS: Record<string, Record<string, string>> = {
  ar: BLURB_AR,
  bg: BLURB_BG,
  ca: BLURB_CA,
  cs: BLURB_CS,
  da: BLURB_DA,
  de: BLURB_DE,
  // ΕΛΛΗΝΙΚΗ ΕΠΙΣΤΡΩΣΗ. Το travel-blurbs-data-el.ts είναι παραγόμενο, οπότε μια διόρθωση με το
  // χέρι μέσα σε αυτό θα χανόταν στην επόμενη παραγωγή· η επίστρωση στρώνεται από πάνω εδώ, όπως
  // το city-desc-overrides πάνω από τη γενικευμένη εισαγωγή. Στρώνεται ΜΟΝΟ στο `el` και μόνο
  // πάνω σε λεζάντες που χρησιμοποιούν αποκλειστικά ελληνικοί προορισμοί — δες
  // travel-blurbs-el-gr.ts και τον φύλακά του.
  //
  // Νέο αντικείμενο και ΟΧΙ Object.assign πάνω στο BLURB_EL: εκείνο είναι εισηγμένη σταθερά και
  // η μεταλλαγή του θα άλλαζε ό,τι βλέπει κάθε άλλος εισαγωγέας της, εδώ και στο μέλλον.
  el: { ...BLURB_EL, ...BLURB_EL_GR },
  es: BLURB_ES,
  et: BLURB_ET,
  fa: BLURB_FA,
  fi: BLURB_FI,
  fr: BLURB_FR,
  hr: BLURB_HR,
  hu: BLURB_HU,
  is: BLURB_IS,
  it: BLURB_IT,
  ja: BLURB_JA,
  ko: BLURB_KO,
  lt: BLURB_LT,
  lv: BLURB_LV,
  nb: BLURB_NB,
  nl: BLURB_NL,
  pl: BLURB_PL,
  pt: BLURB_PT,
  ro: BLURB_RO,
  ru: BLURB_RU,
  sk: BLURB_SK,
  sl: BLURB_SL,
  sv: BLURB_SV,
  tr: BLURB_TR,
  uk: BLURB_UK,
  vi: BLURB_VI,
  zh: BLURB_ZH,
};

/** Exposed for the coverage test. Do not mutate. */
export const TRAVEL_BLURB_DICTS = DICTS;

/** Για τον φύλακα: η ελληνική επίστρωση ωμή. */
export const TRAVEL_BLURB_EL_GR = BLURB_EL_GR;

/** Locales whose dictionary fully covers the curated English tagline set (coverage-tested). */
export const TRAVEL_BLURB_LANGS = ["ar", "bg", "ca", "cs", "da", "de", "el", "es", "et", "fa", "fi", "fr", "hr", "hu", "is", "it", "ja", "ko", "lt", "lv", "nb", "nl", "pl", "pt", "ro", "ru", "sk", "sl", "sv", "tr", "uk", "vi", "zh"] as const;

/** Localize a travel-card tagline into `locale`, or return the English caption on any miss. */
export function localizedBlurb(blurb: string | undefined, locale: string): string {
  if (!blurb) return "";
  return tidyBlurb(DICTS[locale]?.[blurb] ?? blurb);
}
