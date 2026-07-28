import { cache } from "react";
import { getMountainDirect } from "@/lib/mountain-server";

/** Per-request-memoised mountain/altitude fetch (React cache), shared by a /mountain-weather
 *  page's generateMetadata (index gate) and its render, so a single request hits the upstream at
 *  most once. Returns null on failure so both call sites see the same "unavailable" state — the
 *  metadata can noindex a transient thin fallback instead of indexing an empty page. */
export const getMountainCached = cache(async (lat: number, lon: number) => {
  try {
    return await getMountainDirect(lat, lon);
  } catch {
    return null;
  }
});
