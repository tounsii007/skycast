/**
 * Punctuation for a sentence a COMPONENT builds at render time, per language.
 *
 * ── Why this module exists ──────────────────────────────────────────────────────────────────────
 *
 * The typography rules are enforced by `typography.guard.test.ts`, and it reads translated string
 * VALUES out of the locale tables under `src/lib/seo`. A sentence assembled in a template literal
 * inside a component is neither: it has no table entry to inspect, and `src/components` is not in
 * the guard's scope at all. So a hard-coded `" — "` or `". "` in a component is applied to all 34
 * languages and nothing sees it.
 *
 * That is not hypothetical. `AirQuality.tsx` composed the /air-quality hero summary with the Latin
 * em dash and a half-width full stop for every language, while the hub template three files over
 * (`air-hub-copy.ts`) wrote the same join correctly as `{band}——US AQI` for Chinese.
 *
 * The tables here are deliberately the SAME shape as the ones in typography.guard.test.ts
 * (its EN_DASH set and its ja/zh `"——"` rule), so the house form has one definition rather than
 * two that can drift.
 */

/**
 * Languages that set an aside with the EN dash and not the EM dash. Mirrors `EN_DASH` in
 * typography.guard.test.ts.
 */
const EN_DASH_LANGS = new Set(
  "de nl sv da nb is fi hu tr bg cs sk pl sl hr lv lt et".split(" "),
);

/** Japanese and Chinese, which write both the dash and the full stop full-width. */
const CJK_LANGS = new Set(["ja", "zh"]);

/**
 * The dash that separates a head from an aside, with the spacing that language uses.
 *
 * ja/zh get the doubled dash WITHOUT surrounding spaces — the 2連ダーシ / 破折号, which is the
 * house form the typography guard already enforces in the locale tables.
 */
export function dashFor(lang: string): string {
  if (CJK_LANGS.has(lang)) return "——";
  return EN_DASH_LANGS.has(lang) ? " – " : " — ";
}

/**
 * The end of a sentence followed by another, i.e. a full stop plus whatever separates it from the
 * next sentence. ja/zh use the full-width stop, which carries its own trailing space in the glyph
 * and must NOT get an ASCII space after it.
 */
export function stopFor(lang: string): string {
  return CJK_LANGS.has(lang) ? "。" : ". ";
}
