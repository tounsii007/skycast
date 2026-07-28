import { cache } from "react";
import { getEnsembleDirect } from "@/lib/ensemble-server";

/** Per-request-memoised ensemble/confidence fetch (React cache), shared by a /forecast-confidence
 *  page's generateMetadata (index gate) and its render, so a single request hits the upstream at
 *  most once. Returns null on failure so both call sites see the same "unavailable" state — the
 *  metadata can noindex a transient thin fallback instead of indexing an empty page. */
export const getEnsembleCached = cache(async (lat: number, lon: number) => {
  try {
    return await getEnsembleDirect(lat, lon);
  } catch {
    return null;
  }
});
