import { cache } from "react";
import { getFarmingDirect } from "@/lib/farming-server";
import { withLastGood } from "@/lib/seo/last-good";
import { hasFarmingData } from "@/lib/seo/data-quality";

/** Per-request-memoised mountain/altitude fetch (React cache), shared by a /mountain-weather
 *  page's generateMetadata (index gate) and its render, so a single request hits the upstream at
 *  most once. Returns null on failure so both call sites see the same "unavailable" state — the
 *  metadata can noindex a transient thin fallback instead of indexing an empty page. */
export const getFarmingCached = cache(async (lat: number, lon: number) =>
  // A blip at the upstream must not write `noindex` into the ISR entry — see lib/seo/last-good.ts.
  withLastGood("farm", lat, lon, () => getFarmingDirect(lat, lon), hasFarmingData),
);
