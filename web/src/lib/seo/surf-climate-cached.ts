import { cache } from "react";
import { getSurfClimateDirect } from "@/lib/surf-climate-server";

/** Per-request-memoised SST-climatology fetch for a surf break (React cache). Returns null on
 *  failure or where the marine model carries no SST, so the page omits the water-temperature module. */
export const getSurfClimateCached = cache(async (lat: number, lon: number) => {
  try {
    return await getSurfClimateDirect(lat, lon);
  } catch {
    return null;
  }
});
