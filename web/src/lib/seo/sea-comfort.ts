// Whether the water is warm enough to get into.
//
// The beach page folded sea temperature into its 0–100 score and printed the number in a tile, but
// never said the one thing a reader came for. "21 °C" is a fact; whether that means a pleasant
// afternoon swim or a two-minute gasp is the question, and a score of 68 does not answer it either
// — a score mixes water, air, sun and waves, so it cannot be read back as a statement about the
// water alone.
//
// The cuts follow the thresholds swimmers actually use, not a neat division of the range:
//  * below 15 °C is cold-water swimming — it needs a wetsuit or acclimatisation, and unacclimatised
//    people lose useful muscle control fast. This is a safety boundary, not a comfort one.
//  * 15–19 °C is bracing: swimmable for a short, deliberate dip, which is most of the Atlantic
//    coast of Europe in summer and most of the Pacific coast of North America all year.
//  * 20–25 °C is pleasant — you stay in without thinking about it.
//  * above 25 °C is warm, the bath-like Mediterranean-in-August end.

export type SeaComfortKey = "cold" | "bracing" | "pleasant" | "warm";

/** The bands, warmest first, each with the °C at which it starts. */
export const SEA_COMFORT_CUTS: ReadonlyArray<{ key: SeaComfortKey; atC: number }> = [
  { key: "warm", atC: 25 },
  { key: "pleasant", atC: 20 },
  { key: "bracing", atC: 15 },
  { key: "cold", atC: -Infinity },
];

/**
 * Dieselben vier Bänder, aber AUFSTEIGEND — von kalt nach warm.
 *
 * `SEA_COMFORT_CUTS` steht wärmstes zuerst, weil `find` von oben sucht. Eine Skala unter dem
 * Wert muss aber in der Richtung laufen, in der das Thermometer läuft, sonst zeigt sie nach
 * links, wenn es wärmer wird.
 */
export const SEA_COMFORT_ORDER: ReadonlyArray<SeaComfortKey> = ["cold", "bracing", "pleasant", "warm"];

/**
 * Die Farbe je Band, in derselben Reihenfolge.
 *
 * Kalt ist bewusst die KÄLTE-Farbe und nicht „schlecht": Kaltwasserschwimmen ist kein Mangel,
 * sondern eine andere Absicht. Deshalb ist diese Leiter auch keine Gut-Schlecht-Rampe wie die
 * von Wellen und Wind — sie läuft von kalt über neutral nach warm.
 */
export const SEA_COMFORT_RAMP: readonly string[] = [
  "var(--color-cold)",
  "var(--color-info)",
  "var(--color-good)",
  "var(--color-hot)",
];

/** Band for a sea-surface temperature in °C, or null when there is no reading.
 *
 *  null rather than a guess: many beaches sit outside the marine model's coverage, and the page
 *  already has copy for "no marine data". Inventing "pleasant" for a coordinate the model does not
 *  cover would be the one failure mode that matters here — somebody deciding to swim on it. */
export function seaComfortOf(tempC: number | null | undefined): SeaComfortKey | null {
  if (tempC == null || !Number.isFinite(tempC)) return null;
  return (SEA_COMFORT_CUTS.find((b) => tempC >= b.atC) ?? SEA_COMFORT_CUTS[3]).key;
}
