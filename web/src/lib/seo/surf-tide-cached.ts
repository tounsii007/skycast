import { cache } from "react";
import { getSurfTideDirect } from "@/lib/surf-tide-server";

/** Per-request-memoised tide fetch for a surf break (React cache). Returns null on failure or where
 *  the marine model carries no tide, so the surf-spot page simply omits the tide module. */
export const getSurfTideCached = cache(async (lat: number, lon: number) => {
  try {
    return await getSurfTideDirect(lat, lon);
  } catch {
    return null;
  }
});
