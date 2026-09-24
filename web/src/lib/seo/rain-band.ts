// How wet one month is, judged against the SAME PLACE's own wettest month.
//
// The rainfall row on /best-time-to-visit drew all twelve months in one colour, so a bar said
// only "longer" or "shorter" than its neighbours. Giving it a fixed millimetre scale would have
// been worse than nothing: 80 mm is a downpour in Seville and a dry spell in Cherrapunji, and a
// scale that calls both the same is describing the latitude, not the month. Measured against the
// place's own annual maximum, the bands mean the same thing everywhere — "this is one of the wet
// months HERE" — which is the question someone planning a trip is actually asking.

/** The four bands, wettest first. `at` is the share of the year's wettest month. */
export type RainBandKey = "wettest" | "wet" | "light" | "dry";

export const RAIN_BAND_CUTS: ReadonlyArray<{ key: RainBandKey; at: number }> = [
  { key: "wettest", at: 0.75 },
  { key: "wet", at: 0.5 },
  { key: "light", at: 0.25 },
  { key: "dry", at: 0 },
];

/** Below this much rain in the wettest month there is nothing to rank: a place that sees 6 mm
 *  across the whole year does not have a "wettest" month, it has twelve dry ones, and splitting
 *  those 6 mm into quarters would manufacture a wet season out of noise. */
export const RAIN_BAND_FLOOR_MM = 10;

/** Band for `mm` against `maxMm`, the wettest month of the same place's year.
 *  A month with no reading, and any month at a place with no meaningful wet season, reads "dry" —
 *  the callers colour that as the quietest tint, and the spoken text skips null months entirely
 *  rather than calling them dry. */
export function rainBandOf(mm: number | null | undefined, maxMm: number): RainBandKey {
  if (mm == null || !Number.isFinite(mm) || !Number.isFinite(maxMm) || maxMm < RAIN_BAND_FLOOR_MM) return "dry";
  const share = mm / maxMm;
  return (RAIN_BAND_CUTS.find((b) => share >= b.at) ?? RAIN_BAND_CUTS[3]).key;
}
