import "server-only";
import { OM, applyOpenMeteoKey } from "@/app/api/_upstream";
import { ssrFetch } from "@/lib/server/upstream";

// Surface ocean current for a surf break from the Open-Meteo MARINE model (ocean_current_velocity /
// ocean_current_direction). Isolated from getSurfDirect so it never touches the /surf-weather city
// pages. Many coastal grid points carry no current, in which case velocity is null and the module
// is omitted.

export interface OceanCurrent {
  /** Surface current speed, km/h. */
  velKmh: number | null;
  /** Direction the current flows TOWARD, degrees. */
  dirTo: number | null;
}

const finite = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const round1 = (v: number | null): number | null => (finite(v) ? Math.round(v * 10) / 10 : null);
const round = (v: number | null): number | null => (finite(v) ? Math.round(v) : null);

/** Current surface ocean current at a coordinate. Throws `surfcurrent_<status>` on a non-ok upstream
 *  so the cached wrapper maps it to null. */
export async function getSurfCurrentDirect(lat: number, lon: number, revalidate = 1800): Promise<OceanCurrent | null> {
  const url = applyOpenMeteoKey(
    `${OM.marine}?latitude=${lat}&longitude=${lon}` +
      `&current=ocean_current_velocity,ocean_current_direction&timezone=auto&forecast_days=1`,
  );
  const res = await ssrFetch(url, { revalidate });
  if (!res.ok) throw new Error(`surfcurrent_${res.status}`);
  const d = (await res.json()) as { current?: Record<string, number | string | undefined> };
  const c = d.current ?? {};
  const num = (k: string): number | null => (finite(c[k]) ? (c[k] as number) : null);
  const velKmh = round1(num("ocean_current_velocity"));
  if (velKmh == null) return null; // no current at this grid point
  return { velKmh, dirTo: round(num("ocean_current_direction")) };
}
