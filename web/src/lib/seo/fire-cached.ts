import { cache } from "react";
import { getFireDirect } from "@/lib/fire-server";
import { withLastGood } from "@/lib/seo/last-good";
import { hasFireData } from "@/lib/seo/data-quality";

/** Per-request-memoised fire-weather fetch (React cache), shared by a /fire-weather page's
 *  generateMetadata (index gate) and its render, so a single request hits the upstream at most
 *  once. Returns null on failure so both call sites see the same "unavailable" state. */
export const getFireCached = cache(async (lat: number, lon: number) =>
  // A blip at the upstream must not write `noindex` into the ISR entry — see lib/seo/last-good.ts.
  withLastGood("fire", lat, lon, () => getFireDirect(lat, lon), hasFireData),
);
