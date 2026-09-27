import { ACCENTS } from "@/lib/colors";

// Generic grains/m³ banding (Open-Meteo pollen) → a 0–4 risk rank. Shared by the SEO pollen
// page and the AQI/pollen city-list buttons so the colour + rank stay identical.
export function pollenRank(grains: number | undefined | null): number {
  // `!Number.isFinite` guards NaN/±Infinity: without it a NaN reading falls through
  // every `<` comparison (all false) to `return 4`, painting a missing value bright-red
  // "very high" instead of "no data".
  if (grains == null || !Number.isFinite(grains) || grains <= 0) return 0;
  if (grains < 10) return 1;
  if (grains < 30) return 2;
  if (grains < 100) return 3;
  return 4;
}

/** Rank → colour ramp (0 = none/muted → 4 = very high/red). */
// Rang 0 ("keine Belastung") war als EINZIGER Eintrag ein fester Hexwert und drehte sich
// deshalb nicht mit dem Thema. Im dunklen Modus stand der Kartenwert "Keine" damit auf
// 3,44:1 (20 px, 600) - schwaecher als seine eigene Beschriftung darueber, gemessen am
// 27.09.2026 auf /de/pollen. `ink-soft` ist der Ton der App fuer "leise", er kippt mit dem
// Thema (hell #3c4a6b, dunkel #aab4cf) und `tint()` rechnet ueber `color-mix` ohnehin mit
// CSS-Variablen. Die vier anderen Raenge sind laengst Tokens.
export const RANK_COLOR = ["var(--color-ink-soft)", ACCENTS.good, ACCENTS.mod, ACCENTS.warn, ACCENTS.bad] as const;

// Die Bandgrenzen von pollenRank als Zahlen — pollenLoad rechnet auf ihnen, damit Einstufung
// und Balken nie auseinanderlaufen (dieselbe Regel wie POLLUTANT_BANDS auf der Luftseite).
const POLLEN_BANDS = [10, 30, 100] as const;

/**
 * Koernerzahl auf einer bandnormalisierten 0–1-Achse: jedes der vier Baender (gering, maessig,
 * hoch, sehr hoch) bekommt ein Viertel, innerhalb des Bandes waechst die Position linear.
 *
 * Warum nicht einfach die Koerner skalieren: Beifuss 12 und Graeser 12 sind dieselbe Zahl, und
 * 95 Koerner sind nicht "fast dreimal so schlimm" wie 30 — die Baender sind die Aussage, und
 * eine lineare Achse bis zum Tagesmaximum liess zwei Kacheln gleich aussehen, die in
 * verschiedenen Baendern standen. Das oberste Band ist nach oben offen (Birke kennt 1200
 * Koerner), dort waechst die Position asymptotisch gegen 1.
 */
export function pollenLoad(grains: number | undefined | null): number {
  if (grains == null || !Number.isFinite(grains) || grains <= 0) return 0;
  const [a, b, c] = POLLEN_BANDS;
  if (grains < a) return (grains / a) * 0.25;
  if (grains < b) return 0.25 + ((grains - a) / (b - a)) * 0.25;
  if (grains < c) return 0.5 + ((grains - b) / (c - b)) * 0.25;
  const over = (grains - c) / c;
  return Math.min(1, 0.75 + 0.25 * (over / (over + 1)));
}
