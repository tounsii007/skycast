import { BLURB_AR } from "./travel-blurbs-data";

// Localizes a travel-card tagline (blurb). Currently Arabic-only (the MENA set the
// /ar view surfaces); any locale/blurb without a translation falls back to the
// original English caption. Keyed by the exact English blurb.
export function localizedBlurb(blurb: string | undefined, locale: string): string {
  if (!blurb) return "";
  if (locale === "ar") return BLURB_AR[blurb] ?? blurb;
  return blurb;
}
