import { cache } from "react";
import { probeUpstream, type DataProbe } from "@/lib/seo/data-probe";
import { getClimateProjection } from "@/lib/climate-change-projection";

/** Per-request climate-CHANGE projection probe shared by a sub-page's generateMetadata and its
 *  render (and across the sibling future/temperature/heat/rainfall pages within one request).
 *  getClimateProjection already never throws (returns null on any failure) and caches the heavy
 *  ensemble compute in Redis for months; this React cache() only dedupes within a single render. */
export const getClimateProjectionProbeCached = cache(
  (lat: number, lon: number): Promise<DataProbe<Awaited<ReturnType<typeof getClimateProjection>>>> =>
    probeUpstream(() => getClimateProjection(lat, lon)),
);

/** Just the projection — renderers show their fallback when there is none. The PROBE carries the
 *  reason it is missing, which the robots gate needs (lib/seo/data-probe). */
export const getClimateProjectionCached = async (lat: number, lon: number) =>
  (await getClimateProjectionProbeCached(lat, lon)).data;
