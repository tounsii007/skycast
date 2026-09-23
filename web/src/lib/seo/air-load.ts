/**
 * Schadstoffwerte auf EINER gemeinsamen Achse.
 *
 * Das Problem der Kachelwand: 43 µg/m³ Ozon und 43 µg/m³ NO₂ sind dieselbe Zahl und nicht
 * dieselbe Belastung (Ozon ist damit im zweiten Band, NO₂ schon im dritten). Nebeneinander
 * gelegt liest sich das trotzdem als "gleich schlimm", und die Vier-Segment-Leiste darunter
 * sagte nur, WELCHES Band — nicht, ob knapp hinein oder knapp heraus.
 *
 * Deshalb wird hier bandnormalisiert: jedes der vier Baender bekommt ein Viertel der Achse,
 * innerhalb des Bandes waechst die Position linear. Damit heisst "halbe Leiste" bei jedem
 * Schadstoff dasselbe — Bandgrenze zwischen maessig und hoch — und die Kacheln werden
 * untereinander vergleichbar. Dieselbe Rechnung ordnet die Kacheln nach Belastung.
 */
import { POLLUTANT_BANDS, type Pollutant } from "./fact-levels";

/** Anteil der Achse pro Band. Vier Baender, vier Viertel. */
const STEP = 0.25;

/**
 * Position eines Messwerts auf der gemeinsamen 0–1-Achse.
 *
 * Das oberste Band ist nach oben offen (PM2.5 kennt 50 µg/m³ als Grenze, aber auch 400):
 * dort waechst die Position asymptotisch gegen 1, ein Ausreisser sprengt die Leiste also
 * nicht und bleibt trotzdem sichtbar hoeher als ein Wert knapp ueber der Grenze.
 */
export function pollutantLoad(p: Pollutant, v: number): number {
  if (!Number.isFinite(v) || v <= 0) return 0;
  const [a, b, c] = POLLUTANT_BANDS[p];
  if (v < a) return (v / a) * STEP;
  if (v < b) return STEP + ((v - a) / (b - a)) * STEP;
  if (v < c) return 2 * STEP + ((v - b) / (c - b)) * STEP;
  // Ueber der obersten Grenze: die naechste Verdopplung fuellt die Haelfte des Rests.
  const over = (v - c) / c;
  return Math.min(1, 3 * STEP + STEP * (over / (over + 1)));
}
