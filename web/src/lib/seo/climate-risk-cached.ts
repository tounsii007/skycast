import { cache } from "react";
import { getClimateRiskOutcome, type ClimateRiskOutcome } from "@/lib/climate-projection-server";

/**
 * Per-request climate-risk probe shared by generateMetadata and the page render, so the two reuse
 * ONE lookup (which itself is L1/L2-cached across requests).
 *
 * It used to swallow failures into `null` with the note "so the route renders its useful fallback
 * while metadata keeps thin-content out of the index" — and that second half was the defect. A
 * failed fetch is not thin content. The metadata gate read it as thin, emitted `noindex, follow`,
 * and ISR froze that into the page for the whole revalidate window. See ClimateRiskOutcome for
 * the fifteen million-cities it did that to.
 *
 * The outcome now carries the reason. Renderers that only need the profile keep using
 * getClimateRiskCached; the robots gate uses the outcome.
 */
export const getClimateRiskOutcomeCached = cache(async (lat: number, lon: number): Promise<ClimateRiskOutcome> => {
  try {
    return await getClimateRiskOutcome(lat, lon);
  } catch {
    // getClimateRiskOutcome already swallows upstream errors; this only catches a genuine bug in
    // it, and "we do not know" is the honest answer there too.
    return { brief: null, upstreamOk: false };
  }
});

/** Just the profile — for the page render, which shows its fallback when there is none. */
export const getClimateRiskCached = async (lat: number, lon: number) => (await getClimateRiskOutcomeCached(lat, lon)).brief;
