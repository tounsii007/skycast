// SERVER-ONLY data layer for the Oktoberfest page. Most of the fest falls outside the
// 16-day live forecast window, so the per-day cards are built from CLIMATOLOGY: the ERA5
// archive for the last ~10 years is pulled once (a single contiguous request), bucketed by
// calendar day, and averaged — giving the "typical" max/min temperature, wind, cloud cover
// and rainfall for each fest day. When a fest day IS within the live window (i.e. as the
// festival approaches) the real forecast is overlaid on top, so the same grid smoothly
// upgrades from "typical" to "forecast" without any layout change.
import { OM, applyOpenMeteoKey } from "@/app/api/_upstream";
import { getForecastDirect } from "@/lib/forecast-server";
import { timezoneForCoords } from "@/lib/seo/air-cached";
import type { OktoberfestEdition, FestDay } from "@/lib/seo/oktoberfest";

export type { FestDay };

const ARCHIVE_DAILY =
  "temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_hours," +
  "wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant,weather_code," +
  "cloud_cover_mean,sunshine_duration";

// Exported for unit testing (pure numeric helpers — the aggregation core).
export const finite = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
const mmdd = (isoDate: string) => isoDate.slice(5); // "2026-09-19" → "09-19"

interface DayBucket {
  tMax: number[];
  tMin: number[];
  rain: number[];
  wind: number[];
  gust: number[];
  dirSin: number[];
  dirCos: number[];
  cloud: number[];
  sun: number[];
  codes: number[];
}

const emptyBucket = (): DayBucket => ({ tMax: [], tMin: [], rain: [], wind: [], gust: [], dirSin: [], dirCos: [], cloud: [], sun: [], codes: [] });
export const mean = (a: number[]): number | null => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : null);
export const round = (v: number | null, d = 0): number | null =>
  v == null ? null : Math.round(v * 10 ** d) / 10 ** d;

/** Most frequent value in a list (ties → the numerically smaller code = calmer weather). */
export function modal(codes: number[]): number | null {
  if (!codes.length) return null;
  const freq = new Map<number, number>();
  for (const c of codes) freq.set(c, (freq.get(c) ?? 0) + 1);
  let best = codes[0];
  let bestN = 0;
  for (const [c, n] of freq) if (n > bestN || (n === bestN && c < best)) { best = c; bestN = n; }
  return best;
}

/** Circular mean of wind directions (degrees), or null when no samples. */
export function meanDir(sin: number[], cos: number[]): number | null {
  if (!sin.length) return null;
  const s = sin.reduce((a, b) => a + b, 0) / sin.length;
  const c = cos.reduce((a, b) => a + b, 0) / cos.length;
  const deg = (Math.atan2(s, c) * 180) / Math.PI;
  return Math.round((deg + 360) % 360);
}

// Warm cache: the per-edition climatology is immutable once the historical decade is fixed,
// so compute it once per (coord, edition) and reuse across requests / the whole dev session.
const cache = new Map<string, { days: FestDay[]; expires: number }>();
const TTL_MS = 6 * 60 * 60_000; // 6h — climate normals barely move; live overlay refreshes it

/**
 * Build a per-day weather series for a whole Oktoberfest edition: the climatological
 * "typical" reading for every fest day, with the live forecast overlaid on any day that
 * falls within the 16-day window. One ERA5 archive request (last 10 years, contiguous) plus
 * one live-forecast request. Never throws — a dead upstream yields all-null cards so the
 * page still renders its structure (dates, venue, facts).
 */
export async function getFestWeather(
  edition: OktoberfestEdition,
  lat: number,
  lon: number,
  revalidate = 21_600,
): Promise<FestDay[]> {
  const key = `${lat.toFixed(3)},${lon.toFixed(3)},${edition.year}`;
  const now = Date.now();
  const hit = cache.get(key);
  if (hit && hit.expires > now) return hit.days;

  // --- Climatology: one contiguous archive pull over the last 10 fest windows ---
  const y = edition.year;
  const start = `${y - 10}-09-10`;
  const end = `${y - 1}-10-10`;
  const byDay = new Map<string, DayBucket>();
  try {
    const url = applyOpenMeteoKey(
      `${OM.archive}?latitude=${lat}&longitude=${lon}&start_date=${start}&end_date=${end}&daily=${ARCHIVE_DAILY}&timezone=auto`,
    );
    const res = await fetch(url, { signal: AbortSignal.timeout(8000), next: { revalidate: 7 * 24 * 3600 }, headers: { accept: "application/json" } });
    if (res.ok) {
      const d = (await res.json()) as { daily?: Record<string, (number | null)[] | string[]> };
      const dl = d.daily ?? {};
      const times = (dl.time as string[]) ?? [];
      const col = (k: string) => (dl[k] as (number | null)[]) ?? [];
      const tMax = col("temperature_2m_max"), tMin = col("temperature_2m_min");
      const rain = col("precipitation_sum"), rainH = col("precipitation_hours");
      const wind = col("wind_speed_10m_max"), gust = col("wind_gusts_10m_max"), dir = col("wind_direction_10m_dominant");
      const code = col("weather_code"), cloud = col("cloud_cover_mean"), sun = col("sunshine_duration");
      for (let i = 0; i < times.length; i++) {
        const md = mmdd(times[i]);
        let b = byDay.get(md);
        if (!b) { b = emptyBucket(); byDay.set(md, b); }
        const push = (arr: number[], v: number | null) => { if (v != null) arr.push(v); };
        push(b.tMax, finite(tMax[i])); push(b.tMin, finite(tMin[i]));
        // Count a "wet day" when either measurable rain fell or it rained ≥1 h.
        const r = finite(rain[i]); const rh = finite(rainH[i]);
        if (r != null) b.rain.push(r >= 0.2 || (rh ?? 0) >= 1 ? Math.max(r, 0) : 0);
        push(b.wind, finite(wind[i])); push(b.gust, finite(gust[i]));
        const dv = finite(dir[i]);
        if (dv != null) { b.dirSin.push(Math.sin((dv * Math.PI) / 180)); b.dirCos.push(Math.cos((dv * Math.PI) / 180)); }
        push(b.cloud, finite(cloud[i]));
        const sv = finite(sun[i]); if (sv != null) b.sun.push(sv / 3600); // seconds → hours
        const cv = finite(code[i]); if (cv != null) b.codes.push(cv);
      }
    }
  } catch {
    /* dead archive → climate stays empty, cards render as null (structure still shows) */
  }

  const days: FestDay[] = edition.dates.map((date) => {
    const b = byDay.get(mmdd(date)) ?? emptyBucket();
    const wetShare = b.rain.length ? b.rain.filter((r) => r > 0).length / b.rain.length : null;
    return {
      date,
      source: "climate",
      tempMax: round(mean(b.tMax)),
      tempMin: round(mean(b.tMin)),
      rainMm: round(mean(b.rain), 1),
      rainProb: wetShare == null ? null : Math.round(wetShare * 100),
      windMax: round(mean(b.wind)),
      windGustMax: round(mean(b.gust)),
      windDir: meanDir(b.dirSin, b.dirCos),
      cloudCover: round(mean(b.cloud)),
      sunshineHours: round(mean(b.sun), 1),
      weatherCode: modal(b.codes),
    };
  });

  // --- Live overlay: replace any fest day that falls within the 16-day forecast window ---
  try {
    const f = await getForecastDirect(lat, lon, revalidate, await timezoneForCoords(lat, lon));
    const liveByDate = new Map(f.daily.map((d) => [d.date, d]));
    // Bucket the hourly series by local date so each live day gets its own hour list.
    const hoursByDate = new Map<string, FestDay["hours"]>();
    for (const h of f.hourly ?? []) {
      const date = h.time.slice(0, 10);
      let arr = hoursByDate.get(date);
      if (!arr) { arr = []; hoursByDate.set(date, arr); }
      arr!.push({ t: h.time, temp: Math.round(h.temperature), precipProb: Math.round(h.precipitationProbability ?? 0), weatherCode: h.weatherCode });
    }
    for (const day of days) {
      const live = liveByDate.get(day.date);
      if (!live) continue;
      day.source = "forecast";
      day.tempMax = round(live.tempMax);
      day.tempMin = round(live.tempMin);
      day.rainMm = round(live.precipitationSum, 1);
      // A 0 % probability beside ≥ 1 mm of forecast rain is the model's horizon, not a reading
      // (see event-weather-server.ts) — "—" instead of a contradicted "0 %".
      day.rainProb = (live.precipitationSum ?? 0) >= 1 && !((live.precipitationProbability ?? 0) > 0) ? null : round(live.precipitationProbability);
      day.windMax = round(live.windSpeedMax);
      day.windGustMax = round(live.windGustsMax) || day.windGustMax;
      day.weatherCode = live.weatherCode;
      // Attach the fest-relevant hours (09:00–23:00, every 2h) for the expandable strip.
      const hrs = (hoursByDate.get(day.date) ?? []).filter((x) => { const hr = Number(x.t.slice(11, 13)); return hr >= 9 && hr <= 23 && hr % 2 === 1; });
      if (hrs.length) day.hours = hrs;
      // cloudCover / windDir / sunshineHours have no daily live aggregate → keep the climate value.
    }
  } catch {
    /* no live overlay → all cards stay climatological, which is the correct evergreen state */
  }

  if (cache.size > 200) { const oldest = cache.keys().next().value; if (oldest !== undefined) cache.delete(oldest); }
  cache.set(key, { days, expires: now + TTL_MS });
  return days;
}

/** Test seam: clear the warm cache between cases. */
export function __clearFestCache(): void {
  cache.clear();
}
