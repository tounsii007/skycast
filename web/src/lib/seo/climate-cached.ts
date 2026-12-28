import { cache } from "react";
import { probeUpstream, type DataProbe } from "@/lib/seo/data-probe";
import { getClimateBrief, getClimateBriefDirect } from "@/lib/climate-server";
import { SITE_URL } from "@/lib/site";

/** Metadata and body share the direct SSR loader and its stale-capable climate cache.
 * This avoids a request back through the public host/admission gate during rendering.
 * The probe distinguishes errors from valid empty responses for diagnostics; both
 * still need substantive content before a quality gate permits indexing. */
export const getClimateProbeCached = cache(
  (lat: number, lon: number, year: number): Promise<DataProbe<Awaited<ReturnType<typeof getClimateBrief>>>> =>
    probeUpstream(() => getClimateBriefDirect(lat, lon, year)),
);

/** Just the brief — for renderers, which show their fallback when there is none. */
export const getClimateCached = async (lat: number, lon: number, year: number) =>
  (await getClimateProbeCached(lat, lon, year)).data;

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
