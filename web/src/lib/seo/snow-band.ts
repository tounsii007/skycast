// How much a single day's snowfall is worth to a skier.
//
// The fresh-snow row on /ski drew all seven days in one blue, so a bar said only "taller than its
// neighbour". But the difference between 2 cm and 20 cm is not a matter of degree for the person
// reading it: 2 cm is a dusting that the first chairlift erases, and 20 cm is the reason to take
// the day off work. The page already classified the seven-day TOTAL that way (powderAlert /
// powderSome / powderNone); it just never applied the same thinking to the individual days the
// chart is made of.
//
// Unlike the rainfall bands on /best-time-to-visit, these cuts are ABSOLUTE rather than relative
// to the place's own maximum. Snow depth is not a question of local habit — 20 cm skis the same in
// the Alps and the Andes — and a relative scale would promote a 3 cm day to "powder" simply
// because the rest of the week was dry, which is exactly the false promise a ski page must not make.

/** The bands, deepest first. `atCm` is the day's snowfall in centimetres. */
export type SnowBandKey = "powder" | "fresh" | "dusting" | "none";

export const SNOW_BAND_CUTS: ReadonlyArray<{ key: SnowBandKey; atCm: number }> = [
  { key: "powder", atCm: 15 }, // a day worth rearranging plans for
  { key: "fresh", atCm: 5 }, // a real cover over the groomed base
  { key: "dusting", atCm: 1 }, // visible, gone by mid-morning
  { key: "none", atCm: 0 },
];

/** Band for one day's snowfall in cm. A missing or broken reading is "none" — a day the model has
 *  no number for is not a powder day, and guessing upward on a ski page is the one direction that
 *  costs somebody a wasted drive. */
export function snowBandOf(cm: number | null | undefined): SnowBandKey {
  if (cm == null || !Number.isFinite(cm) || cm <= 0) return "none";
  return (SNOW_BAND_CUTS.find((b) => cm >= b.atCm) ?? SNOW_BAND_CUTS[3]).key;
}
