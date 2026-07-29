import { cache } from "react";
import { getSurfWindDirect } from "@/lib/surf-wind-server";

/** Per-request-memoised current-wind fetch for a surf break (React cache). Returns null on failure
 *  so the surf-spot page renders the sea state without a wind read rather than erroring. */
export const getSurfWindCached = cache(async (lat: number, lon: number) => {
  try {
    return await getSurfWindDirect(lat, lon);
  } catch {
    return null;
  }
});
