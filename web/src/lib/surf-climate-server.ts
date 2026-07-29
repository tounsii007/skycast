import "server-only";
import { OM, applyOpenMeteoKey } from "@/app/api/_upstream";
import { ssrFetch } from "@/lib/server/upstream";
import { computeSstClimatology, type SstClimate } from "@/lib/surf-climate";

// Sea-surface-temperature climatology for a surf break: a 12-month average from three fixed recent
// years of the Open-Meteo marine model's daily `sea_surface_temperature_mean`. The window is a
// literal range (no host clock), so the result is static and cached hard. Isolated from
// getSurfDirect so it never touches the /surf-weather city pages.

// Fixed 3-year climatology window (kept a literal so the fetch URL — and its cache key — is stable).
const START = "2022-01-01";
const END = "2024-12-31";
// Static historical data → revalidate rarely (30 days).
const REVALIDATE = 2_592_000;

/** Fetch + compute the SST climatology for a coordinate. Throws `surfclim_<status>` on a non-ok
 *  upstream so the cached wrapper maps it to null. */
export async function getSurfClimateDirect(lat: number, lon: number): Promise<SstClimate | null> {
  const url = applyOpenMeteoKey(
    `${OM.marine}?latitude=${lat}&longitude=${lon}` +
      `&daily=sea_surface_temperature_mean&start_date=${START}&end_date=${END}&timezone=auto`,
  );
  const res = await ssrFetch(url, { revalidate: REVALIDATE });
  if (!res.ok) throw new Error(`surfclim_${res.status}`);
  const d = (await res.json()) as { daily?: { time?: string[]; sea_surface_temperature_mean?: Array<number | null> } };
  const times = Array.isArray(d.daily?.time) ? (d.daily!.time as string[]) : [];
  const vals = Array.isArray(d.daily?.sea_surface_temperature_mean) ? (d.daily!.sea_surface_temperature_mean as Array<number | null>) : [];
  if (!times.length) return null;
  return computeSstClimatology(times, vals);
}
