import { ACCENTS } from "@/lib/colors";

// Per-view signature colour theme — one primary→secondary gradient pair plus a headline accent per
// pro-Open-Meteo view, so each view reads pre-attentively as "its" colour (fire = ember, rain =
// blue, thermals = sky-violet …) while staying cohesive. Every colour is a theme-aware ACCENTS /
// CSS-var token (never a raw hex), so both light and dark themes track the design system. Used by
// ViewHero for the gradient header and by each view to tint its charts + tiles.
export interface ViewTheme {
  /** Gradient start (the view's dominant hue). */
  from: string;
  /** Gradient end (a complementary hue). */
  to: string;
  /** Headline accent for numbers, markers and section highlights. */
  accent: string;
}

const BRAND2 = "var(--color-brand-2)";

export const VIEW_THEME: Record<string, ViewTheme> = {
  fire: { from: ACCENTS.bad, to: ACCENTS.warn, accent: ACCENTS.bad }, // ember red → orange
  nowcast: { from: ACCENTS.info, to: BRAND2, accent: ACCENTS.info }, // rain cyan → blue
  soaring: { from: ACCENTS.extreme, to: ACCENTS.info, accent: ACCENTS.extreme }, // thermal violet → sky
  heatstress: { from: ACCENTS.mod, to: ACCENTS.bad, accent: ACCENTS.hot }, // amber → red
  farming: { from: ACCENTS.good, to: ACCENTS.teal, accent: ACCENTS.good }, // green → teal
  surf: { from: ACCENTS.teal, to: ACCENTS.info, accent: ACCENTS.teal }, // teal → cyan
  windenergy: { from: ACCENTS.teal, to: ACCENTS.good, accent: ACCENTS.teal }, // teal → emerald
  confidence: { from: BRAND2, to: ACCENTS.extreme, accent: ACCENTS.info }, // blue → violet
  mountain: { from: ACCENTS.info, to: ACCENTS.cold, accent: ACCENTS.info }, // sky → alpine cold
  uv: { from: ACCENTS.extreme, to: ACCENTS.warn, accent: ACCENTS.extreme }, // UV violet → orange
  flood: { from: BRAND2, to: ACCENTS.bad, accent: ACCENTS.info }, // water blue → flood-risk red
  river: { from: BRAND2, to: ACCENTS.teal, accent: ACCENTS.info }, // deep water blue → river teal
  solar: { from: ACCENTS.hot, to: ACCENTS.mod, accent: ACCENTS.hot }, // sun orange → gold
  "air-quality": { from: ACCENTS.good, to: ACCENTS.mod, accent: ACCENTS.good }, // clean green → hazy amber
  "air-history": { from: ACCENTS.teal, to: ACCENTS.info, accent: ACCENTS.teal }, // reanalysis teal → cyan
  pollen: { from: ACCENTS.mod, to: ACCENTS.good, accent: ACCENTS.mod }, // pollen amber → grass green
  "climate-risk": { from: ACCENTS.hot, to: ACCENTS.extreme, accent: ACCENTS.hot }, // warming orange → violet
  summit: { from: ACCENTS.info, to: ACCENTS.cold, accent: ACCENTS.info }, // sky → alpine cold
  events: { from: ACCENTS.mod, to: ACCENTS.extreme, accent: ACCENTS.extreme }, // festive amber → violet
  beach: { from: ACCENTS.teal, to: ACCENTS.mod, accent: ACCENTS.teal }, // sea teal → sand gold
};

/** Theme for a view key, falling back to a neutral brand-cyan gradient for unlisted views. */
export function viewTheme(key: string): ViewTheme {
  return VIEW_THEME[key] ?? { from: ACCENTS.info, to: BRAND2, accent: ACCENTS.info };
}
