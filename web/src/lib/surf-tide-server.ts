import "server-only";
import { OM, applyOpenMeteoKey } from "@/app/api/_upstream";
import { ssrFetch } from "@/lib/server/upstream";
import { computeTide, type TideState } from "@/lib/surf-tide";

// Tide for a surf break from the Open-Meteo MARINE model's `sea_level_height_msl` (metres above
// mean sea level, tide included). Kept separate from getSurfDirect so the enrichment is isolated to
// /surf-spots and never changes the existing /surf-weather city pages. Not every model/region
// carries tide, in which case the series is empty and computeTide returns null (panel omitted).

const finite = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

/** Fetch + compute the tide state for a coordinate. Throws `surftide_<status>` on a non-ok upstream
 *  so the cached wrapper maps it to null. */
export async function getSurfTideDirect(lat: number, lon: number, revalidate = 1800): Promise<TideState | null> {
  const url = applyOpenMeteoKey(
    `${OM.marine}?latitude=${lat}&longitude=${lon}` +
      `&current=sea_level_height_msl&hourly=sea_level_height_msl&timezone=auto&forecast_days=3`,
  );
  const res = await ssrFetch(url, { revalidate });
  if (!res.ok) throw new Error(`surftide_${res.status}`);
  const d = (await res.json()) as {
    current?: { time?: string; sea_level_height_msl?: number | null };
    hourly?: { time?: string[]; sea_level_height_msl?: Array<number | null> };
  };
  const times = Array.isArray(d.hourly?.time) ? (d.hourly!.time as string[]) : [];
  const vals = Array.isArray(d.hourly?.sea_level_height_msl) ? (d.hourly!.sea_level_height_msl as Array<number | null>) : [];
  if (!times.length || !vals.some(finite)) return null;
  const currentLevel = finite(d.current?.sea_level_height_msl) ? d.current!.sea_level_height_msl! : null;
  return computeTide(times, vals, typeof d.current?.time === "string" ? d.current.time : undefined, currentLevel);
}
