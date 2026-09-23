import "server-only";
import { OM, applyOpenMeteoKey } from "@/app/api/_upstream";
import { ssrFetch } from "@/lib/server/upstream";
import { uvBandOf, type UvBand } from "@/lib/weather/uv-scale";

// UV-index / sun-safety weather for a coordinate, server-side and ISR-cached. Built on the
// Open-Meteo forecast UV fields: the UV index now and its clear-sky reference, the hourly UV
// curve for today, the daily maximum for the week, and sunrise/sunset. Adds the WHO UV bands, the
// day's peak and its time, and the sun-protection window (the hours UV reaches 3+). One request;
// degrades gracefully on nulls.

const finite = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const round1 = (v: number | null | undefined): number | null => (finite(v) ? Math.round(v * 10) / 10 : null);
const arr = (o: Record<string, unknown>, k: string): Array<number | null> => (Array.isArray(o[k]) ? (o[k] as Array<number | null>) : []);

export type { UvBand };

/**
 * WHO/WMO UV-index bands — the shared scale (lib/weather/uv-scale), re-exported here so the
 * existing server-side callers keep their import. This view stores and prints ONE decimal
 * (`round1` below), so it bands at that precision; the integer surfaces pass their own.
 */
export function uvBand(uv: number | null): UvBand | null {
  return uvBandOf(uv, 1);
}

export interface UvHour {
  time: string;
  uv: number | null;
  uvClear: number | null;
}

export interface UvDay {
  date: string;
  uvMax: number | null;
  uvClearMax: number | null;
  band: UvBand | null;
  sunrise: string | null;
  sunset: string | null;
}

export interface UvData {
  latitude: number;
  longitude: number;
  timezone: string;
  current: {
    uv: number | null;
    uvClear: number | null;
    band: UvBand | null;
    isDay: boolean;
    /** Die Stunde, auf die sich `uv` bezieht ("HH:mm", Ortszeit) — die Ansicht setzt damit den
     *  Jetzt-Punkt auf ihre Tageskurve. Null, wenn die Quelle keine Zeit mitliefert. */
    time: string | null;
  };
  /** Today's peak UV and the local time (HH:mm) it is reached. */
  peakUv: number | null;
  peakTime: string | null;
  peakBand: UvBand | null;
  /** Sun-protection window today: first→last local hour with UV ≥ 3 (HH:mm), or null if none. */
  protectStart: string | null;
  protectEnd: string | null;
  /** Today's hourly UV curve (daylight-relevant hours). */
  todayHours: UvHour[];
  days: UvDay[];
}

function nowIndex(times: string[], currentTime?: string): number {
  if (!times.length || !currentTime) return 0;
  const key = currentTime.slice(0, 13);
  let idx = 0;
  for (let i = 0; i < times.length; i++) {
    if (times[i].slice(0, 13) <= key) idx = i;
    else break;
  }
  return idx;
}

const hm = (iso: string | null | undefined): string | null => (typeof iso === "string" && iso.length >= 16 ? iso.slice(11, 16) : null);

export async function getUvDirect(lat: number, lon: number, revalidate = 1800): Promise<UvData> {
  const url = applyOpenMeteoKey(
    `${OM.forecast}?latitude=${lat}&longitude=${lon}` +
      `&current=uv_index,uv_index_clear_sky,is_day` +
      `&hourly=uv_index,uv_index_clear_sky` +
      `&daily=uv_index_max,uv_index_clear_sky_max,sunrise,sunset` +
      `&timezone=auto&forecast_days=7`,
  );
  const res = await ssrFetch(url, { revalidate });
  if (!res.ok) throw new Error(`uv_${res.status}`);
  const d = (await res.json()) as {
    timezone?: string;
    current?: { time?: string } & Record<string, number | string | undefined>;
    hourly?: Record<string, unknown>;
    daily?: Record<string, unknown>;
  };

  const c = d.current ?? {};
  const cn = (k: string): number | null => (finite(c[k]) ? (c[k] as number) : null);
  const h = d.hourly ?? {};
  const dl = d.daily ?? {};
  const hTimes = Array.isArray(h.time) ? (h.time as string[]) : [];
  const hUv = arr(h, "uv_index");
  const hUvClear = arr(h, "uv_index_clear_sky");

  const today = (typeof c.time === "string" ? (c.time as string) : hTimes[0] ?? "").slice(0, 10);
  const todayHours: UvHour[] = [];
  let peakUv: number | null = null;
  let peakTime: string | null = null;
  let protectStart: string | null = null;
  let protectEnd: string | null = null;
  for (let i = 0; i < hTimes.length; i++) {
    if (hTimes[i].slice(0, 10) !== today) continue;
    const uv = round1(hUv[i]);
    todayHours.push({ time: hTimes[i], uv, uvClear: round1(hUvClear[i]) });
    if (finite(uv)) {
      if (peakUv == null || uv > peakUv) {
        peakUv = uv;
        peakTime = hm(hTimes[i]);
      }
      if (uv >= 3) {
        if (protectStart == null) protectStart = hm(hTimes[i]);
        protectEnd = hm(hTimes[i]);
      }
    }
  }

  const dTimes = Array.isArray(dl.time) ? (dl.time as string[]) : [];
  const dMax = arr(dl, "uv_index_max");
  const dClearMax = arr(dl, "uv_index_clear_sky_max");
  const dRise = Array.isArray(dl.sunrise) ? (dl.sunrise as string[]) : [];
  const dSet = Array.isArray(dl.sunset) ? (dl.sunset as string[]) : [];
  const days: UvDay[] = dTimes.map((date, i) => {
    const uvMax = round1(dMax[i]);
    return {
      date,
      uvMax,
      uvClearMax: round1(dClearMax[i]),
      band: uvBand(uvMax),
      sunrise: dRise[i] ?? null,
      sunset: dSet[i] ?? null,
    };
  });

  // If today's hourly loop found no peak (e.g. edge timezones), fall back to today's daily max.
  if (peakUv == null && days[0]) {
    peakUv = days[0].uvMax;
  }

  const iNow = nowIndex(hTimes, typeof c.time === "string" ? (c.time as string) : undefined);
  const uvNow = cn("uv_index") ?? round1(hUv[iNow]);

  return {
    latitude: lat,
    longitude: lon,
    timezone: d.timezone || "UTC",
    current: {
      uv: uvNow,
      uvClear: cn("uv_index_clear_sky") ?? round1(hUvClear[iNow]),
      band: uvBand(uvNow),
      isDay: c.is_day !== 0,
      time: hTimes[iNow] ? hm(hTimes[iNow]) : null,
    },
    peakUv,
    peakTime,
    peakBand: uvBand(peakUv),
    protectStart,
    protectEnd,
    todayHours,
    days,
  };
}
