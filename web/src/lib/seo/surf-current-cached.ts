import { cache } from "react";
import { getSurfCurrentDirect } from "@/lib/surf-current-server";

/** Per-request-memoised surface-current fetch for a surf break (React cache). Returns null on
 *  failure or where the marine model carries no current, so the page omits the current module. */
export const getSurfCurrentCached = cache(async (lat: number, lon: number) => {
  try {
    return await getSurfCurrentDirect(lat, lon);
  } catch {
    return null;
  }
});
