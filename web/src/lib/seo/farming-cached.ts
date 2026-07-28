import { cache } from "react";
import { getFarmingDirect } from "@/lib/farming-server";

/** Per-request-memoised mountain/altitude fetch (React cache), shared by a /mountain-weather
 *  page's generateMetadata (index gate) and its render, so a single request hits the upstream at
 *  most once. Returns null on failure so both call sites see the same "unavailable" state — the
 *  metadata can noindex a transient thin fallback instead of indexing an empty page. */
export const getFarmingCached = cache(async (lat: number, lon: number) => {
  try {
    return await getFarmingDirect(lat, lon);
  } catch {
    return null;
  }
});
