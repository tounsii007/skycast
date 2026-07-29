import "server-only";
import { OM, applyOpenMeteoKey } from "@/app/api/_upstream";
import { ssrFetch } from "@/lib/server/upstream";

// Current 10 m surface wind for a surf break, from the Open-Meteo FORECAST model (the marine model
// carries waves, not wind). Kept separate from getSurfDirect so the wind enrichment is isolated to
// /surf-spots and never changes the existing /surf-weather city pages. One small request.

export interface SurfWind {
  /** Current 10 m wind speed, km/h. */
  speedKmh: number | null;
  /** Current 10 m wind gust, km/h. */
  gustKmh: number | null;
  /** Current 10 m wind direction, degrees (meteorological "from"). */
  dirFrom: number | null;
}

const finite = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const round = (v: number | null | undefined): number | null => (finite(v) ? Math.round(v) : null);

/** Fetch the current 10 m wind at a coordinate. Throws `surfwind_<status>` on a non-ok upstream so
 *  the cached wrapper can map it to null (the panel then shows waves without a wind read). */
export async function getSurfWindDirect(lat: number, lon: number, revalidate = 1800): Promise<SurfWind> {
  const url = applyOpenMeteoKey(
    `${OM.forecast}?latitude=${lat}&longitude=${lon}` +
      `&current=wind_speed_10m,wind_direction_10m,wind_gusts_10m&timezone=auto&forecast_days=1`,
  );
  const res = await ssrFetch(url, { revalidate });
  if (!res.ok) throw new Error(`surfwind_${res.status}`);
  const d = (await res.json()) as { current?: Record<string, number | string | undefined> };
  const c = d.current ?? {};
  const num = (k: string): number | null => (finite(c[k]) ? (c[k] as number) : null);
  return {
    speedKmh: round(num("wind_speed_10m")),
    gustKmh: round(num("wind_gusts_10m")),
    dirFrom: round(num("wind_direction_10m")),
  };
}
