// SERVER-ONLY native translations of the curated beach/ski blurbs (the short taglines like
// "Turquoise atolls"). BeachView/SkiView + their metadata are server components, so these
// per-language maps (~3k entries each) never enter the CLIENT bundle — no CWV/JS-weight cost.
// A missing language OR a missing entry falls back to the English blurb, so partial rollout is
// always safe. Per-language dictionaries live in ./blurb-locales/<lang>.ts and are registered
// in DICTS below as each language is generated.
import type { BlurbDict } from "./blurb-locales/_types";

// ——— registered languages (extend as each language file is generated) ———
const DICTS: Record<string, BlurbDict> = {};

/** Localize a curated blurb into `lang`, or return the English original (en / unknown lang /
 *  untranslated entry). Pure + synchronous so it works in both sync metadata and async views. */
export function localizedBlurb(blurb: string | undefined, lang: string): string {
  if (!blurb || lang === "en") return blurb ?? "";
  return DICTS[lang]?.[blurb] ?? blurb;
}
