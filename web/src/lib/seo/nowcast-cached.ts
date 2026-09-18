import { cache } from "react";
import { getNowcastDirect } from "@/lib/nowcast-server";
import { withLastGood } from "@/lib/seo/last-good";
import { hasNowcastData } from "@/lib/seo/data-quality";

/** Per-request-memoised precipitation-nowcast fetch (React cache), shared by generateMetadata
 *  (index gate) and render. Null on failure so both see the same "unavailable" state. */
export const getNowcastCached = cache(async (lat: number, lon: number) =>
  // A blip at the upstream must not write `noindex` into the ISR entry — see lib/seo/last-good.ts.
  withLastGood("nowcast", lat, lon, () => getNowcastDirect(lat, lon), hasNowcastData),
);
