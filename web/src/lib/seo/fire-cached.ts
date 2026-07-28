import { cache } from "react";
import { getFireDirect } from "@/lib/fire-server";

/** Per-request-memoised fire-weather fetch (React cache), shared by a /fire-weather page's
 *  generateMetadata (index gate) and its render, so a single request hits the upstream at most
 *  once. Returns null on failure so both call sites see the same "unavailable" state. */
export const getFireCached = cache(async (lat: number, lon: number) => {
  try {
    return await getFireDirect(lat, lon);
  } catch {
    return null;
  }
});
