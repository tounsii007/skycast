import { cache } from "react";
import { getUvDirect } from "@/lib/uv-server";
import { withLastGood } from "@/lib/seo/last-good";
import { hasUvData } from "@/lib/seo/data-quality";

/** Per-request-memoised UV-index fetch (React cache), shared by a /uv-index page's
 *  generateMetadata (index gate) and its render, so a single request hits the upstream at most
 *  once. Returns null on failure so both call sites see the same "unavailable" state. */
export const getUvCached = cache(async (lat: number, lon: number) =>
  // A blip at the upstream must not write `noindex` into the ISR entry — see lib/seo/last-good.ts.
  withLastGood("uv", lat, lon, () => getUvDirect(lat, lon), hasUvData),
);
