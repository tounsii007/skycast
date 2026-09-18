import { cache } from "react";
import { getHeatStressDirect } from "@/lib/heatstress-server";
import { withLastGood } from "@/lib/seo/last-good";
import { hasHeatStressData } from "@/lib/seo/data-quality";

/** Per-request-memoised heat-stress fetch (React cache), shared by generateMetadata (index gate)
 *  and render. Null on failure so both see the same "unavailable" state. */
export const getHeatStressCached = cache(async (lat: number, lon: number) =>
  // A blip at the upstream must not write `noindex` into the ISR entry — see lib/seo/last-good.ts.
  withLastGood("heat", lat, lon, () => getHeatStressDirect(lat, lon), hasHeatStressData),
);
