import { cache } from "react";
import { getClimateProjection } from "@/lib/climate-change-projection";

/** Per-request climate-CHANGE projection probe shared by a sub-page's generateMetadata and its
 *  render (and across the sibling future/temperature/heat/rainfall pages within one request).
 *  getClimateProjection already never throws (returns null on any failure) and caches the heavy
 *  ensemble compute in Redis for months; this React cache() only dedupes within a single render. */
export const getClimateProjectionCached = cache(async (lat: number, lon: number) => {
  return await getClimateProjection(lat, lon);
});
