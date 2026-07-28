import { cache } from "react";
import { getNowcastDirect } from "@/lib/nowcast-server";

/** Per-request-memoised precipitation-nowcast fetch (React cache), shared by generateMetadata
 *  (index gate) and render. Null on failure so both see the same "unavailable" state. */
export const getNowcastCached = cache(async (lat: number, lon: number) => {
  try {
    return await getNowcastDirect(lat, lon);
  } catch {
    return null;
  }
});
