import { cache } from "react";
import { getHeatStressDirect } from "@/lib/heatstress-server";

/** Per-request-memoised heat-stress fetch (React cache), shared by generateMetadata (index gate)
 *  and render. Null on failure so both see the same "unavailable" state. */
export const getHeatStressCached = cache(async (lat: number, lon: number) => {
  try {
    return await getHeatStressDirect(lat, lon);
  } catch {
    return null;
  }
});
