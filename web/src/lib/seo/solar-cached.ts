import { cache } from "react";
import { getSolarDirect } from "@/lib/forecast-server";

/** Per-request-memoised solar/irradiance fetch (React cache), shared by a /solar-weather
 *  page's generateMetadata (to decide indexability) and its render, so a single request hits
 *  the upstream at most once. Returns null on failure so both call sites see the same
 *  "unavailable" state — the metadata can noindex a transient thin fallback instead of letting
 *  an Open-Meteo 429 land an empty page in the index. Recovers on the next good ISR pass. */
export const getSolarCached = cache(async (lat: number, lon: number) => {
  try {
    return await getSolarDirect(lat, lon);
  } catch {
    return null;
  }
});
