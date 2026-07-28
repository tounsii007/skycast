import { cache } from "react";
import { getUvDirect } from "@/lib/uv-server";

/** Per-request-memoised UV-index fetch (React cache), shared by a /uv-index page's
 *  generateMetadata (index gate) and its render, so a single request hits the upstream at most
 *  once. Returns null on failure so both call sites see the same "unavailable" state. */
export const getUvCached = cache(async (lat: number, lon: number) => {
  try {
    return await getUvDirect(lat, lon);
  } catch {
    return null;
  }
});
