import { cache } from "react";
import { getWindEnergyDirect } from "@/lib/wind-energy-server";

/** Per-request-memoised wind-energy fetch (React cache), shared by a /wind-energy page's
 *  generateMetadata (index gate) and its render, so a single request hits the upstream at most
 *  once. Returns null on failure so both call sites see the same "unavailable" state — the
 *  metadata can noindex a transient thin fallback instead of indexing an empty page. */
export const getWindEnergyCached = cache(async (lat: number, lon: number) => {
  try {
    return await getWindEnergyDirect(lat, lon);
  } catch {
    return null;
  }
});
