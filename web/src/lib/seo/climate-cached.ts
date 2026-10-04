import { cache } from "react";
import { probeUpstream, type DataProbe } from "@/lib/seo/data-probe";
import { getClimateBrief, getClimateBriefDirect } from "@/lib/climate-server";
import { SITE_URL } from "@/lib/site";

/**
 * Per-request climate probe shared by metadata and render, reporting WHY the brief is missing.
 *
 * The old wrapper swallowed failures into null "so the route can render a useful fallback while
 * its metadata safely prevents thin-content indexing" — and that second clause is the defect: a
 * failed fetch is not thin content, and ISR freezes the resulting noindex. See lib/seo/data-probe.
 */
export const getClimateProbeCached = cache(
  (lat: number, lon: number, year: number): Promise<DataProbe<Awaited<ReturnType<typeof getClimateBrief>>>> =>
    probeUpstream(() => getClimateBrief(SITE_URL, lat, lon, year)),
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

/**
 * Direct ERA5 loader for SSR travel pages, reporting WHY the brief is missing. The underlying
 * climate loader also keeps a shared stale-capable cache, so metadata and the streamed body reuse
 * the same substantive payload — and, through react's `cache`, the same verdict about the fetch.
 *
 * The probe is the point. `getClimateDirectCached` below swallows a failure into `null`, and
 * /best-time-to-visit fed that straight into its robots gate: one hiccup in the archive and the
 * page went `noindex, follow` — frozen there by ISR for the full 24-hour revalidate window. See
 * lib/seo/data-probe for the measurement that named this (fifteen million-cities on /climate-risk)
 * and for why an outage must never gate.
 */
export const getClimateDirectProbeCached = cache(
  (lat: number, lon: number, year: number): Promise<DataProbe<Awaited<ReturnType<typeof getClimateBriefDirect>>>> =>
    probeUpstream(() => getClimateBriefDirect(lat, lon, year)),
);

/** Just the brief — for renderers, which show their fallback when there is none. */
export const getClimateDirectCached = async (lat: number, lon: number, year: number) =>
  (await getClimateDirectProbeCached(lat, lon, year)).data;
