import { cache } from "react";
import { getSolarDirect, getSolarClimatologyDirect } from "@/lib/forecast-server";
import { withLastGood } from "@/lib/seo/last-good";
import { hasSolarData } from "@/lib/seo/data-quality";

/** Per-request-memoised solar/irradiance fetch (React cache), shared by a /solar-weather
 *  page's generateMetadata (to decide indexability) and its render, so a single request hits
 *  the upstream at most once. Returns null on failure so both call sites see the same
 *  "unavailable" state — the metadata can noindex a transient thin fallback instead of letting
 *  an Open-Meteo 429 land an empty page in the index. Recovers on the next good ISR pass. */
export const getSolarCached = cache(async (lat: number, lon: number) =>
  // A blip at the upstream must not write `noindex` into the ISR entry — see lib/seo/last-good.ts.
  withLastGood("solar", lat, lon, () => getSolarDirect(lat, lon), hasSolarData),
);

/** Multi-year solar climatology (typical monthly resource + annual-yield estimate) for the
 *  "typical output & annual yield" panel — one best-effort ERA5 archive call, cached hard (a
 *  reanalysis is static). Null on failure so the panel simply hides. Render-only. */
export const getSolarClimoCached = cache(async (lat: number, lon: number) => {
  try {
    return await getSolarClimatologyDirect(lat, lon);
  } catch {
    return null;
  }
});
