// AUTO-GENERATED registry — per-language travel-card tagline (blurb) dictionaries, keyed by the
// exact English caption. localizedBlurb() falls back to the English blurb for any locale/caption
// without a translation. Regenerate via scratchpad wire_travel.py. Do not hand-edit.
import { BLURB_AR } from "./travel-blurbs-data";
import { BLURB_DE } from "./travel-blurbs-data-de";

const DICTS: Record<string, Record<string, string>> = {
  ar: BLURB_AR,
  de: BLURB_DE,
};

/** Exposed for the coverage test. Do not mutate. */
export const TRAVEL_BLURB_DICTS = DICTS;

/** Locales whose dictionary fully covers the curated English tagline set (coverage-tested). */
export const TRAVEL_BLURB_LANGS = ["de"] as const;

/** Localize a travel-card tagline into `locale`, or return the English caption on any miss. */
export function localizedBlurb(blurb: string | undefined, locale: string): string {
  if (!blurb) return "";
  return DICTS[locale]?.[blurb] ?? blurb;
}
