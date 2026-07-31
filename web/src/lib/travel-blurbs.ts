// AUTO-GENERATED registry — per-language travel-card tagline (blurb) dictionaries, keyed by the
// exact English caption. localizedBlurb() falls back to the English blurb for any locale/caption
// without a translation, and normalizes it (tidyBlurb) to drop em-dashes. Regenerate via
// scratchpad wire_travel.py. Do not hand-edit.
import { tidyBlurb } from "./seo/blurb-normalize";
import { BLURB_AR } from "./travel-blurbs-data";
import { BLURB_DE } from "./travel-blurbs-data-de";
import { BLURB_ES } from "./travel-blurbs-data-es";
import { BLURB_FR } from "./travel-blurbs-data-fr";
import { BLURB_IT } from "./travel-blurbs-data-it";

const DICTS: Record<string, Record<string, string>> = {
  ar: BLURB_AR,
  de: BLURB_DE,
  es: BLURB_ES,
  fr: BLURB_FR,
  it: BLURB_IT,
};

/** Exposed for the coverage test. Do not mutate. */
export const TRAVEL_BLURB_DICTS = DICTS;

/** Locales whose dictionary fully covers the curated English tagline set (coverage-tested). */
export const TRAVEL_BLURB_LANGS = ["de", "es", "fr", "it"] as const;

/** Localize a travel-card tagline into `locale`, or return the English caption on any miss. */
export function localizedBlurb(blurb: string | undefined, locale: string): string {
  if (!blurb) return "";
  return tidyBlurb(DICTS[locale]?.[blurb] ?? blurb);
}
