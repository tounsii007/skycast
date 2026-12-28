import { OM, applyOpenMeteoKey } from "@/app/api/_upstream";
import { ssrFetch } from "@/lib/server/upstream";
import { cachedJson, RANK_BRIEFS_TTL } from "@/lib/server/kv-cache";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import type { ActivityForecast } from "./activity-window";

/** Shared by all five activities and all languages; one bounded batch, three local days. */
export function getActivityForecasts(points: Array<{ lat: number; lon: number }>): Promise<(ActivityForecast | null)[]> {
  if (!points.length || SKIP_DETAIL_PRERENDER) return Promise.resolve(points.map(() => null));
  if (points.length > 60) throw new Error("activity_batch_limit");
  const key = `rank:activity-hours:v1:${points.map(p => `${p.lat},${p.lon}`).join(";")}`;
  return cachedJson(key, RANK_BRIEFS_TTL, async () => {
    const query = new URLSearchParams({
      latitude: points.map(p => p.lat).join(","), longitude: points.map(p => p.lon).join(","),
      current: "temperature_2m", timezone: "auto", forecast_days: "3",
      hourly: "temperature_2m,wind_speed_10m,precipitation_probability,cloud_cover,weather_code,is_day",
    });
    const response = await ssrFetch(applyOpenMeteoKey(`${OM.forecast}?${query}`), { revalidate: RANK_BRIEFS_TTL });
    if (!response.ok) throw new Error("activity_forecast_unavailable");
    const body: unknown = await response.json();
    const records = Array.isArray(body) ? body : [body];
    return points.map((_, i) => parseActivityForecast(records[i]));
  });
}

export function parseActivityForecast(raw: unknown): ActivityForecast | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as { current?: { time?: unknown }; timezone?: unknown; hourly?: Record<string, unknown[]> };
  if (typeof r.current?.time !== "string" || typeof r.timezone !== "string" || !Array.isArray(r.hourly?.time)) return null;
  const h = r.hourly;
  const numberAt = (key: string, i: number) => typeof h[key]?.[i] === "number" ? h[key][i] as number : NaN;
  return { now: r.current.time, timezone: r.timezone, hours: h.time.map((time, i) => ({
    time: String(time), temp: numberAt("temperature_2m", i), windSpeed: numberAt("wind_speed_10m", i),
    precipProb: numberAt("precipitation_probability", i), cloudCover: numberAt("cloud_cover", i),
    weatherCode: numberAt("weather_code", i), isDay: numberAt("is_day", i) === 1,
  })) };
}
