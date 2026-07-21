import { cache } from "react";
import { getClimateBrief, getClimateBriefDirect } from "@/lib/climate-server";
import { SITE_URL } from "@/lib/site";

/** Per-request climate probe shared by metadata and render. Failures become null so the route
 * can render a useful fallback while its metadata safely prevents thin-content indexing. */
export const getClimateCached = cache(async (lat: number, lon: number, year: number) => {
  try {
    return await getClimateBrief(SITE_URL, lat, lon, year);
  } catch {
    return null;
  }
});

/** Event pages need monthly normals but not the 1960-present trend series. Keep that lighter
 * core request shared between generateMetadata and the page render, and degrade to null within
 * the climate service's hard deadline when the build cannot reach SITE_URL. */
export const getClimateCoreCached = cache(async (lat: number, lon: number, year: number) => {
  try {
    return await getClimateBrief(SITE_URL, lat, lon, year, undefined, false, true);
  } catch {
    return null;
  }
});

/** Direct ERA5 loader for SSR travel pages. The underlying climate loader also keeps a shared
 * stale-capable cache, so metadata and the streamed body reuse the same substantive payload. */
export const getClimateDirectCached = cache(async (lat: number, lon: number, year: number) => {
  try {
    return await getClimateBriefDirect(lat, lon, year);
  } catch {
    return null;
  }
});
