// SERVER-ONLY data layer that gives EVERY event page the same per-day weather series the
// Oktoberfest page has — generalised from oktoberfest-server.ts. For each day of an event's
// current edition it builds the climatological "typical" reading (max/min temp, rainfall,
// wind, cloud, sunshine, modal weather code) from the ERA5 archive over the last ~10 years,
// bucketed by calendar day; any day that falls within the 16-day live window is overlaid
// with the real forecast (plus an hourly strip), so the grid upgrades from "typical" to
// "forecast" as the event nears — with no layout change. Never throws.
import { OM, applyOpenMeteoKey } from "@/app/api/_upstream";
import { getForecastDirect } from "@/lib/forecast-server";
import { timezoneForCoords } from "@/lib/seo/air-cached";
import { finite, mean, round, modal, meanDir } from "@/lib/oktoberfest-server";
import type { FestDay } from "@/lib/seo/oktoberfest";

/** Per-day event weather is the same shape as a fest day. */
export type EventDay = FestDay;

const ARCHIVE_DAILY =
  "temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_hours," +
  "wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant,weather_code," +
  "cloud_cover_mean,sunshine_duration";

const mmdd = (isoDate: string) => isoDate.slice(5); // "2026-02-13" → "02-13"
const pad = (n: number) => String(n).padStart(2, "0");

interface DayBucket {
  tMax: number[]; tMin: number[]; rain: number[]; wind: number[]; gust: number[];
  dirSin: number[]; dirCos: number[]; cloud: number[]; sun: number[]; codes: number[];
}
const emptyBucket = (): DayBucket => ({ tMax: [], tMin: [], rain: [], wind: [], gust: [], dirSin: [], dirCos: [], cloud: [], sun: [], codes: [] });

// Warm cache keyed by (coord, year, span-signature): the climatology is immutable once the
// historical decade is fixed, so compute once and reuse across requests.
const cache = new Map<string, { days: EventDay[]; expires: number }>();
const TTL_MS = 6 * 60 * 60_000; // 6h — the live overlay refreshes it

const YEARS = 10;
/** Cap the rendered series so a very long event (e.g. a 6-week Christmas market) can't blow
 *  up the DOM or the archive payload; the typical climate barely varies across a long run. */
const MAX_DAYS = 34;

/** ERA5 lags roughly five days; asking for anything newer is a guaranteed 400 from the archive. */
const ARCHIVE_LAG_DAYS = 5;

/** The newest date the ERA5 archive can answer for, as YYYY-MM-DD. */
export function archiveMaxDate(now: Date = new Date()): string {
  return new Date(now.getTime() - ARCHIVE_LAG_DAYS * 86_400_000).toISOString().slice(0, 10);
}

/**
 * The contiguous ERA5 archive window to pull for a set of event dates. One request covering
 * the event's months across the last YEARS years; days are then bucketed by mm-dd. Events
 * that straddle New Year pull full years so both December and January are covered. The window
 * never reaches past what the archive holds — see the comment in the body.
 */
export function archiveSpan(year: number, dates: string[], now: Date = new Date()): { start: string; end: string } {
  // `year` is the NEXT edition, and that is what made this wrong: the freshness engine rolls an
  // event forward the moment its edition has passed, so a festival that ran last week already
  // carries year + 1, and a fixed-date event like an Olympics sits years out. The window then
  // ended at `year - 1`, which for those is still in the FUTURE, and ERA5 answers 400. Measured
  // on 2026-08-28: 107 such requests in three hours, every one rejected — e.g.
  // start_date=2017-08-01&end_date=2026-09-01 (edition 2027) and end_date=2029-08-01 (2030).
  // fetchClimatology swallows the failure, so those pages rendered their typical-weather cards
  // empty; silently, and only for events whose next edition had rolled over.
  const maxEnd = archiveMaxDate(now);
  const clampEnd = (end: string) => (end > maxEnd ? maxEnd : end);
  // The start is measured back from where the window actually ENDS, not from an edition that may
  // be years away — otherwise clamping the end would shrink the decade to a few months.
  // The +1 is what keeps the count at YEARS: an end of 2025-09-01 covers the August of 2025, so
  // ten Augusts reach back to 2016, not 2015. Un-clamped this reproduces the previous window.
  const startYearFor = (end: string) => Number(end.slice(0, 4)) - YEARS + 1;

  const months = new Set(dates.map((d) => Number(d.slice(5, 7))));
  const crossesYear = months.has(12) && months.has(1);
  if (crossesYear) {
    const end = clampEnd(`${year - 1}-12-31`);
    return { start: `${startYearFor(end)}-01-01`, end };
  }
  const minMonth = Math.min(...months);
  const maxMonth = Math.max(...months);
  const end = clampEnd(maxMonth === 12 ? `${year - 1}-12-31` : `${year - 1}-${pad(maxMonth + 1)}-01`);
  return { start: `${startYearFor(end)}-${pad(minMonth)}-01`, end };
}

/**
 * Climatology leg: one contiguous ERA5 archive pull over the last YEARS years, bucketed by
 * mm-dd. Never throws — a dead/throttled archive resolves to an empty map so the cards render
 * as null (the structure still shows). Runs independently of the live overlay.
 */
async function fetchClimatology(
  year: number,
  capped: string[],
  lat: number,
  lon: number,
): Promise<Map<string, DayBucket>> {
  const { start, end } = archiveSpan(year, capped);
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
    /* dead archive → empty map → cards render as null (structure still shows) */
  }
  return byDay;
}

/**
 * Live-overlay leg: the 16-day forecast + hourly strip, keyed by date. Never throws — on failure
 * it resolves to null so every card stays climatological (the correct evergreen state). Runs
 * independently of the climatology pull.
 */
async function fetchOverlay(lat: number, lon: number, revalidate: number) {
  try {
    const f = await getForecastDirect(lat, lon, revalidate, await timezoneForCoords(lat, lon));
    const liveByDate = new Map(f.daily.map((d) => [d.date, d]));
    const hoursByDate = new Map<string, EventDay["hours"]>();
    for (const h of f.hourly ?? []) {
      const date = h.time.slice(0, 10);
      let arr = hoursByDate.get(date);
      if (!arr) { arr = []; hoursByDate.set(date, arr); }
      arr!.push({ t: h.time, temp: Math.round(h.temperature), precipProb: Math.round(h.precipitationProbability ?? 0), weatherCode: h.weatherCode });
    }
    return { liveByDate, hoursByDate };
  } catch {
    /* no live overlay → all cards stay climatological (the correct evergreen state) */
    return null;
  }
}

/**
 * Build a per-day weather series for an event edition: the climatological "typical" reading
 * for every event day, with the live forecast overlaid on any day within the 16-day window.
 * `year` is the edition year (drives the archive decade); `dates` are the edition's ISO days.
 */
export async function getEventDays(
  year: number,
  dates: string[],
  lat: number,
  lon: number,
  revalidate = 21_600,
): Promise<EventDay[]> {
  const capped = dates.slice(0, MAX_DAYS);
  if (!capped.length) return [];
  const key = `${lat.toFixed(3)},${lon.toFixed(3)},${year},${capped[0]},${capped[capped.length - 1]}`;
  const now = Date.now();
  const hit = cache.get(key);
  if (hit && hit.expires > now) return hit.days;

  // Climatology (ERA5 archive) and the live 16-day overlay are INDEPENDENT upstream calls —
  // fetch them CONCURRENTLY so a cold event page waits max(archive, forecast), not their sum
  // (the old sequential path). Each leg catches internally and degrades gracefully (empty
  // climatology / no overlay), so this Promise.all never rejects.
  const [byDay, overlay] = await Promise.all([
    fetchClimatology(year, capped, lat, lon),
    fetchOverlay(lat, lon, revalidate),
  ]);

  const days: EventDay[] = capped.map((date) => {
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

  // --- Live overlay: replace any event day within the 16-day forecast window ---
  if (overlay) {
    for (const day of days) {
      const live = overlay.liveByDate.get(day.date);
      if (!live) continue;
      day.source = "forecast";
      day.tempMax = round(live.tempMax);
      day.tempMin = round(live.tempMin);
      day.rainMm = round(live.precipitationSum, 1);
      // Past the model's probability horizon the daily probability arrives as 0 even on a day with
      // real rain — the grid showed "0 %" beside "≈ 15 mm" (check of 12.09.2026). A 0 next to ≥ 1 mm
      // is not a reading; show "—" rather than a claim the page's own rainfall contradicts.
      day.rainProb = (live.precipitationSum ?? 0) >= 1 && !((live.precipitationProbability ?? 0) > 0) ? null : round(live.precipitationProbability);
      day.windMax = round(live.windSpeedMax);
      day.windGustMax = round(live.windGustsMax) || day.windGustMax;
      day.weatherCode = live.weatherCode;
      // Daytime hours every 2h for the expandable strip.
      const hrs = (overlay.hoursByDate.get(day.date) ?? []).filter((x) => { const hr = Number(x.t.slice(11, 13)); return hr >= 8 && hr <= 22 && hr % 2 === 0; });
      if (hrs.length) day.hours = hrs;
    }
  }

  if (cache.size > 300) { const oldest = cache.keys().next().value; if (oldest !== undefined) cache.delete(oldest); }
  cache.set(key, { days, expires: now + TTL_MS });
  return days;
}

/** Test seam: clear the warm cache between cases. */
export function __clearEventDaysCache(): void {
  cache.clear();
}
