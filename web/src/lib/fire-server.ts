import "server-only";
import { OM, applyOpenMeteoKey } from "@/app/api/_upstream";
import { ssrFetch } from "@/lib/server/upstream";

// Fire-weather (wildfire danger) for a coordinate, server-side and ISR-cached. Open-Meteo has no
// ready-made fire-danger index, so this DERIVES one from the ingredients that drive wildfire
// behaviour: heat, low humidity, wind and antecedent dryness (days since meaningful rain). The
// result is an interpretable 0–100 fire-danger score with named bands, plus the raw ingredients
// and a 7-day outlook. Explicitly model guidance — NOT an official fire warning. One request;
// degrades gracefully on nulls.

const finite = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const round = (v: number | null | undefined): number | null => (finite(v) ? Math.round(v) : null);
const round1 = (v: number | null | undefined): number | null => (finite(v) ? Math.round(v * 10) / 10 : null);
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const arr = (o: Record<string, unknown>, k: string): Array<number | null> => (Array.isArray(o[k]) ? (o[k] as Array<number | null>) : []);

export type FireDanger = "low" | "moderate" | "high" | "veryHigh" | "extreme";

export function dangerFromScore(score: number | null): FireDanger | null {
  if (score == null) return null;
  if (score >= 80) return "extreme";
  if (score >= 60) return "veryHigh";
  if (score >= 40) return "high";
  if (score >= 20) return "moderate";
  return "low";
}

/** Composite 0–100 fire-danger score from the classic ingredients. A wet day suppresses it. */
function fireScore(tMaxC: number | null, rhMinPct: number | null, windMaxKmh: number | null, daysSinceRain: number, precipSumMm: number | null): number | null {
  if (!finite(tMaxC) && !finite(rhMinPct) && !finite(windMaxKmh)) return null;
  const rhScore = finite(rhMinPct) ? clamp01((60 - rhMinPct) / 50) : 0.4;
  const windScore = finite(windMaxKmh) ? clamp01(windMaxKmh / 50) : 0.3;
  const tempScore = finite(tMaxC) ? clamp01((tMaxC - 15) / 25) : 0.3;
  const dryScore = clamp01(daysSinceRain / 14);
  let base = 0.3 * rhScore + 0.28 * windScore + 0.2 * tempScore + 0.22 * dryScore;
  if (finite(precipSumMm)) {
    if (precipSumMm >= 3) base *= 0.35;
    else if (precipSumMm >= 1) base *= 0.6;
  }
  return Math.round(clamp01(base) * 100);
}

export interface FireDay {
  date: string;
  tMaxC: number | null;
  rhMinPct: number | null;
  windMaxKmh: number | null;
  precipSumMm: number | null;
  daysSinceRain: number;
  score: number | null;
  danger: FireDanger | null;
}

export interface FireData {
  latitude: number;
  longitude: number;
  timezone: string;
  current: {
    tempC: number | null;
    rhPct: number | null;
    windKmh: number | null;
    gustKmh: number | null;
    vpdKpa: number | null;
    isDay: boolean;
  };
  /** Days since the last day with ≥1 mm of rain (from the past-10-day record). */
  daysSinceRain: number;
  /** Today's headline score + band. */
  score: number | null;
  danger: FireDanger | null;
  days: FireDay[];
}

/** Wet-day threshold (mm) that resets the days-since-rain counter. */
const WET_DAY_MM = 1.0;

/**
 * Heutiger Gefahrenwert aus TAGESREIHEN — fuer den Werteblock der /fire-weather-Einstiegsseite.
 *
 * Dort stehen 24 Orte. Deren Reihen einzeln ueber getFireDirect zu holen waeren 24 Anfragen je
 * Zwischenspeicher-Fenster; eine gebuendelte Mehrpunkt-Anfrage liefert alle 24 in EINER. Die
 * SCHWELLEN und die Gewichtung muessen dann aber dieselben bleiben wie auf der Ortsseite — eine
 * zweite Ableitung waere genau die Drift, die den Hub anders urteilen laesst als die Seite
 * dahinter. Deshalb steht diese Funktion HIER, neben fireScore und WET_DAY_MM, und nicht im
 * Hub-Modul.
 *
 * Ein Unterschied bleibt und ist gewollt: `rhMin` kommt hier aus dem Tagesfeld
 * `relative_humidity_2m_min`, waehrend getFireDirect das Minimum selbst aus der Stundenreihe
 * bildet. Dieselbe Groesse, zehnmal kleinere Nutzlast — und bei 24 Punkten ueber elf Tage ist das
 * der Unterschied zwischen 50 KB und einem halben Megabyte je Abruf.
 *
 * `null`, wenn der heutige Tag in den Reihen nicht vorkommt oder kein Wert traegt — eine Zeile
 * ohne Wert, nie eine Null.
 */
export function fireTodayFromDaily(
  dates: string[],
  tMax: Array<number | null>,
  rhMin: Array<number | null>,
  windMax: Array<number | null>,
  precip: Array<number | null>,
  today: string | undefined,
): { score: number; danger: FireDanger; rhMinPct: number | null; windMaxKmh: number | null; daysSinceRain: number } | null {
  if (!dates.length) return null;
  const todayKey = (today ?? dates[dates.length - 1] ?? "").slice(0, 10);
  if (!todayKey) return null;
  // Dieselbe Wanderung wie in getFireDirect: der Zaehler traegt die Trockenheit der
  // Vortage in den heutigen Wert, deshalb muss er von vorn laufen und nicht nur heute lesen.
  let dsr = 0;
  let idx = -1;
  for (let i = 0; i < dates.length; i++) {
    const p = precip[i];
    if (finite(p) && p >= WET_DAY_MM) dsr = 0;
    else dsr += 1;
    if (dates[i].slice(0, 10) === todayKey) {
      idx = i;
      break;
    }
  }
  if (idx < 0) return null;
  const rh = round(rhMin[idx]);
  const wind = round(windMax[idx]);
  const score = fireScore(round1(tMax[idx]), rh, wind, dsr, precip[idx] ?? null);
  const danger = dangerFromScore(score);
  if (score == null || danger == null) return null;
  return { score, danger, rhMinPct: rh, windMaxKmh: wind, daysSinceRain: dsr };
}

export async function getFireDirect(lat: number, lon: number, revalidate = 1800): Promise<FireData> {
  const url = applyOpenMeteoKey(
    `${OM.forecast}?latitude=${lat}&longitude=${lon}` +
      `&current=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_gusts_10m,vapour_pressure_deficit,is_day` +
      `&hourly=relative_humidity_2m,vapour_pressure_deficit` +
      `&daily=temperature_2m_max,precipitation_sum,wind_speed_10m_max,et0_fao_evapotranspiration` +
      `&past_days=10&forecast_days=7&timezone=auto`,
  );
  const res = await ssrFetch(url, { revalidate });
  if (!res.ok) throw new Error(`fire_${res.status}`);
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
  const hRh = arr(h, "relative_humidity_2m");
  const hVpd = arr(h, "vapour_pressure_deficit");

  // Daily min RH + max VPD derived from the hourly series.
  const rhMinByDate = new Map<string, number>();
  const vpdMaxByDate = new Map<string, number>();
  for (let i = 0; i < hTimes.length; i++) {
    const day = hTimes[i].slice(0, 10);
    const rh = hRh[i];
    const vpd = hVpd[i];
    if (finite(rh)) rhMinByDate.set(day, Math.min(rhMinByDate.get(day) ?? Infinity, rh));
    if (finite(vpd)) vpdMaxByDate.set(day, Math.max(vpdMaxByDate.get(day) ?? -Infinity, vpd));
  }

  const dTimes = Array.isArray(dl.time) ? (dl.time as string[]) : [];
  const dMax = arr(dl, "temperature_2m_max");
  const dPrecip = arr(dl, "precipitation_sum");
  const dWind = arr(dl, "wind_speed_10m_max");
  const today = typeof c.time === "string" ? (c.time as string).slice(0, 10) : dTimes[0]?.slice(0, 10);

  // Walk every day (past + future) in order so the days-since-rain counter carries the antecedent
  // dryness into the forecast window; expose only today-onward.
  let dsr = 0;
  let observedDsr = 0;
  const days: FireDay[] = [];
  for (let i = 0; i < dTimes.length; i++) {
    const date = dTimes[i];
    const precip = dPrecip[i];
    if (finite(precip) && precip >= WET_DAY_MM) dsr = 0;
    else dsr += 1;
    if (today && date.slice(0, 10) <= today) observedDsr = dsr;
    if (today && date < today) continue; // keep today onward
    const rhMin = rhMinByDate.has(date) ? Math.round(rhMinByDate.get(date)!) : null;
    const windMax = round(dWind[i]);
    const tMax = round1(dMax[i]);
    const score = fireScore(tMax, rhMin, windMax, dsr, precip);
    days.push({
      date,
      tMaxC: tMax,
      rhMinPct: rhMin,
      windMaxKmh: windMax,
      precipSumMm: round1(precip),
      daysSinceRain: dsr,
      score,
      danger: dangerFromScore(score),
    });
  }

  const todayScore = days[0]?.score ?? null;

  return {
    latitude: lat,
    longitude: lon,
    timezone: d.timezone || "UTC",
    current: {
      tempC: cn("temperature_2m"),
      rhPct: round(cn("relative_humidity_2m")),
      windKmh: round(cn("wind_speed_10m")),
      gustKmh: round(cn("wind_gusts_10m")),
      vpdKpa: round1(cn("vapour_pressure_deficit")),
      isDay: c.is_day !== 0,
    },
    daysSinceRain: observedDsr,
    score: todayScore,
    danger: dangerFromScore(todayScore),
    days,
  };
}
