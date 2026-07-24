import { cache } from "react";
import { getClimateRiskBrief } from "@/lib/climate-projection-server";

/** Per-request climate-risk probe shared by generateMetadata and the page render, so the two
 *  reuse ONE lookup (which itself is L1/L2-cached across requests). Failures become null so the
 *  route renders its useful fallback while metadata keeps thin-content out of the index. */
export const getClimateRiskCached = cache(async (lat: number, lon: number) => {
  try {
    return await getClimateRiskBrief(lat, lon);
  } catch {
    return null;
  }
});
