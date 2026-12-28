import "server-only";
import { OM, applyOpenMeteoKey } from "@/app/api/_upstream";
import { ssrFetch } from "@/lib/server/upstream";

// Agricultural / farming weather for a coordinate, server-side and ISR-cached. Built on the
// Open-Meteo forecast API's SOIL fields (temperature and moisture at several depths), reference
// evapotranspiration (ET0 FAO) and precipitation. The numbers a grower actually plans around:
// how warm and wet the root zone is right now, the 7-day water balance (rain minus crop demand),
// a rough spray/irrigation window and a frost watch. One request; degrades gracefully on nulls.

const CURRENT = [
  "temperature_2m",
  "relative_humidity_2m",
  "soil_temperature_0cm",
  "soil_moisture_0_to_1cm",
  "weather_code",
  "is_day",
  "wind_speed_10m",
].join(",");

const HOURLY = [
  "soil_temperature_6cm",
  "soil_temperature_18cm",
  "soil_temperature_54cm",
  "soil_moisture_1_to_3cm",
  "soil_moisture_3_to_9cm",
  "soil_moisture_9_to_27cm",
  "soil_moisture_27_to_81cm",
  "et0_fao_evapotranspiration",
  "precipitation",
  "temperature_2m",
  "relative_humidity_2m",
  "wind_speed_10m",
  "is_day",
].join(",");

const DAILY = ["et0_fao_evapotranspiration", "precipitation_sum", "temperature_2m_max", "temperature_2m_min"].join(",");

/** One soil-temperature layer at a representative depth (°C, "now"). */
export interface SoilTempLayer {
  depthCm: number;
  tempC: number | null;
}

/** One soil-moisture layer over a depth band (volumetric, m³/m³, "now"). */
export interface SoilMoistureLayer {
  topCm: number;
  bottomCm: number;
  /** Volumetric water content, m³/m³ (≈ 0 dry … ~0.45 saturated). */
  value: number | null;
}

/**
 * Eine Stunde der agronomischen Reihe.
 *
 * Die Stundenfelder wurden seit jeher GEHOLT (13 Reihen ueber sieben Tage) und dann
 * weggeworfen: der Server las aus ihnen nur die eine Zeile der aktuellen Stunde und gab
 * Tagessummen heraus. Damit fehlte der Seite genau die Aufloesung, an der Feldarbeit haengt —
 * wann der Wind abflaut, wann der Regen kommt, wann es nachts unter null geht.
 */
export interface FarmingHour {
  time: string;
  tempC: number | null;
  humidity: number | null;
  windKmh: number | null;
  /** Niederschlag dieser Stunde, mm. */
  precipMm: number | null;
  /** Referenzverdunstung dieser Stunde, mm. */
  et0: number | null;
  /** Bodentemperatur in 6 cm — die Tiefe, auf die Saatempfehlungen sich beziehen. */
  soilTemp6C: number | null;
  /** Bodenfeuchte 3–9 cm (m³/m³) — die Wurzelzone der Keimlinge. */
  soilMoisture39: number | null;
  isDay: boolean;
}

/** A single day of the 7-day agronomic outlook. */
export interface FarmingDay {
  date: string;
  /** Reference evapotranspiration, mm (crop water demand). */
  et0: number | null;
  /** Total precipitation, mm. */
  precipSum: number | null;
  tMax: number | null;
  tMin: number | null;
}

export type SprayWindow = "good" | "marginal" | "poor";

/**
 * Spritz- und Feldarbeitsfenster aus aktuellem Wind und Tagesregen: Windstille und Trockenheit
 * sind guenstig, Wind verwehht das Mittel, Regen waescht es ab.
 *
 * Als eigene Funktion, weil der Werteblock der /farming-weather-Einstiegsseite dieselbe
 * Einstufung neben 24 Ortsnamen zeigt und sie dort aus einer gebuendelten Mehrpunkt-Anfrage
 * rechnet (eine statt 24). Zwei Schwellenpaare fuer dieselbe Auskunft waeren genau die Drift,
 * die den Hub anders urteilen laesst als die Ortsseite dahinter.
 *
 * `null`, wenn WEDER Wind NOCH Regen vorliegt. Fehlt nur eines, traegt das andere die
 * Einstufung — mit 0 als Annahme fuer das fehlende, wie bisher.
 */
export function sprayWindowOf(windKmh: number | null | undefined, precipTodayMm: number | null | undefined): SprayWindow | null {
  const w = finite(windKmh) ? windKmh : null;
  const r = finite(precipTodayMm) ? precipTodayMm : null;
  if (w == null && r == null) return null;
  const ws = w ?? 0;
  const rs = r ?? 0;
  return ws >= 25 || rs >= 5 ? "poor" : ws >= 15 || rs >= 1 ? "marginal" : "good";
}
export type IrrigationHint = "deficit" | "balanced" | "surplus";

export interface FarmingData {
  latitude: number;
  longitude: number;
  timezone: string;
  elevationM: number | null;
  current: {
    tempC: number | null;
    humidity: number | null;
    /** Surface soil temperature, 0 cm (°C). */
    soilTempSurfaceC: number | null;
    /** Surface soil moisture, 0–1 cm (m³/m³). */
    soilMoistureSurface: number | null;
    weatherCode: number | null;
    isDay: boolean;
    windKmh: number | null;
  };
  /** Soil-temperature profile, surface → deep (0 / 6 / 18 / 54 cm), "now". */
  soilTemps: SoilTempLayer[];
  /** Soil-moisture profile, surface → deep (0–1 / 1–3 / 3–9 / 9–27 / 27–81 cm), "now". */
  soilMoisture: SoilMoistureLayer[];
  /** Reference ET0 today (mm) and precipitation today (mm). */
  et0Today: number | null;
  precipToday: number | null;
  days: FarmingDay[];
  /** Die Stundenreihe der naechsten sieben Tage (siehe FarmingHour). */
  hours: FarmingHour[];
  /** Index der AKTUELLEN Stunde in `hours`. */
  nowIndex: number;
  /** 7-day water balance: Σ precipitation − Σ ET0 (mm). Negative = drying, positive = wetting. */
  waterBalanceMm: number | null;
  /** Sum of ET0 and precipitation over the outlook, for the balance readout. */
  et0SumMm: number | null;
  precipSumMm: number | null;
  /** Coarse irrigation signal derived from the water balance. */
  irrigationHint: IrrigationHint | null;
  /** Coarse spray/field-work window derived from current wind + rain today. */
  sprayWindow: SprayWindow | null;
  /** Frost watch across the outlook. */
  frost: { anyFrost: boolean; minTMinC: number | null; nights: number };
}

const arr = (o: Record<string, unknown>, k: string): Array<number | null> => (Array.isArray(o[k]) ? (o[k] as Array<number | null>) : []);
const finite = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const round = (v: number | null | undefined): number | null => (finite(v) ? Math.round(v) : null);
/** Round to 1 decimal (mm / °C). */
const d1 = (v: number | null | undefined): number | null => (finite(v) ? Math.round(v * 10) / 10 : null);
/** Round volumetric moisture to 3 decimals (m³/m³). */
const d3 = (v: number | null | undefined): number | null => (finite(v) ? Math.round(v * 1000) / 1000 : null);

/** Index of the current hour in the local time series. Uses Open-Meteo's own `current.time`
 *  (same local wall-clock, no zone), so it needs no host clock: the current hour is the last
 *  hourly slot whose timestamp is ≤ the current one. Falls back to 0. */
function nowIndex(times: string[], currentTime?: string): number {
  if (!times.length || !currentTime) return 0;
  const key = currentTime.slice(0, 13); // "YYYY-MM-DDTHH"
  let idx = 0;
  for (let i = 0; i < times.length; i++) {
    if (times[i].slice(0, 13) <= key) idx = i;
    else break;
  }
  return idx;
}

export async function getFarmingDirect(lat: number, lon: number, revalidate = 1800): Promise<FarmingData> {
  const url = applyOpenMeteoKey(
    `${OM.forecast}?latitude=${lat}&longitude=${lon}` +
      `&current=${CURRENT}&hourly=${HOURLY}&daily=${DAILY}` +
      `&timezone=auto&forecast_days=7`,
  );
  const res = await ssrFetch(url, { revalidate });
  if (!res.ok) throw new Error(`farming_${res.status}`);
  const dd = (await res.json()) as {
    elevation?: number;
    timezone?: string;
    current?: { time?: string } & Record<string, number | string | undefined>;
    hourly?: Record<string, unknown>;
    daily?: Record<string, unknown>;
  };

  const c = dd.current ?? {};
  const cn = (k: string): number | null => {
    const v = c[k];
    return finite(v) ? v : null;
  };
  const h = dd.hourly ?? {};
  const dl = dd.daily ?? {};
  const times = Array.isArray(h.time) ? (h.time as string[]) : [];
  const iNow = nowIndex(times, typeof c.time === "string" ? (c.time as string) : undefined);

  const st6 = arr(h, "soil_temperature_6cm");
  const st18 = arr(h, "soil_temperature_18cm");
  const st54 = arr(h, "soil_temperature_54cm");
  const sm13 = arr(h, "soil_moisture_1_to_3cm");
  const sm39 = arr(h, "soil_moisture_3_to_9cm");
  const sm927 = arr(h, "soil_moisture_9_to_27cm");
  const sm2781 = arr(h, "soil_moisture_27_to_81cm");

  const soilTempSurfaceC = cn("soil_temperature_0cm");
  const soilMoistureSurface = cn("soil_moisture_0_to_1cm");

  // Soil-temperature profile: 0 cm from `current`, deeper layers from the current hour.
  const soilTemps: SoilTempLayer[] = [
    { depthCm: 0, tempC: d1(soilTempSurfaceC) },
    { depthCm: 6, tempC: d1(st6[iNow]) },
    { depthCm: 18, tempC: d1(st18[iNow]) },
    { depthCm: 54, tempC: d1(st54[iNow]) },
  ];

  // Soil-moisture profile: 0–1 cm from `current`, deeper bands from the current hour.
  const soilMoisture: SoilMoistureLayer[] = [
    { topCm: 0, bottomCm: 1, value: d3(soilMoistureSurface) },
    { topCm: 1, bottomCm: 3, value: d3(sm13[iNow]) },
    { topCm: 3, bottomCm: 9, value: d3(sm39[iNow]) },
    { topCm: 9, bottomCm: 27, value: d3(sm927[iNow]) },
    { topCm: 27, bottomCm: 81, value: d3(sm2781[iNow]) },
  ];

  // Die Stundenreihe, jetzt als Datensatz statt als Wegwerfware.
  const hTemp = arr(h, "temperature_2m");
  const hRh = arr(h, "relative_humidity_2m");
  const hWind = arr(h, "wind_speed_10m");
  const hPrec = arr(h, "precipitation");
  const hEt0 = arr(h, "et0_fao_evapotranspiration");
  const hIsDay = arr(h, "is_day");
  const hours: FarmingHour[] = times.map((time, i) => ({
    time,
    tempC: d1(hTemp[i]),
    humidity: round(hRh[i]),
    windKmh: round(hWind[i]),
    precipMm: d1(hPrec[i]),
    et0: d1(hEt0[i]),
    soilTemp6C: d1(st6[i]),
    soilMoisture39: d3(sm39[i]),
    isDay: hIsDay[i] === 1,
  }));

  const dTimes = Array.isArray(dl.time) ? (dl.time as string[]) : [];
  const dEt0 = arr(dl, "et0_fao_evapotranspiration");
  const dPrec = arr(dl, "precipitation_sum");
  const dMax = arr(dl, "temperature_2m_max");
  const dMin = arr(dl, "temperature_2m_min");
  const days: FarmingDay[] = dTimes.map((date, i) => ({
    date,
    et0: d1(dEt0[i]),
    precipSum: d1(dPrec[i]),
    tMax: d1(dMax[i]),
    tMin: d1(dMin[i]),
  }));

  // 7-day water balance: sum precipitation and ET0 over the days that carry both values.
  let et0Sum = 0;
  let precSum = 0;
  let et0Any = false;
  let precAny = false;
  for (const day of days) {
    if (finite(day.et0)) {
      et0Sum += day.et0;
      et0Any = true;
    }
    if (finite(day.precipSum)) {
      precSum += day.precipSum;
      precAny = true;
    }
  }
  const et0SumMm = et0Any ? Math.round(et0Sum * 10) / 10 : null;
  const precipSumMm = precAny ? Math.round(precSum * 10) / 10 : null;
  const waterBalanceMm = et0Any && precAny ? Math.round((precSum - et0Sum) * 10) / 10 : null;

  // Irrigation signal: a large negative balance means the crop is drying out faster than rain
  // replaces it (irrigate); a large surplus means fields are wet. Thresholds in mm over 7 days.
  let irrigationHint: IrrigationHint | null = null;
  if (waterBalanceMm != null) {
    irrigationHint = waterBalanceMm < -10 ? "deficit" : waterBalanceMm > 10 ? "surplus" : "balanced";
  }

  // Spray / field-work window: calm and dry favours spraying and field work; wind causes drift
  // and rain washes product off. Derived from current wind and today's total rain.
  const et0Today = days[0]?.et0 ?? null;
  const precipToday = days[0]?.precipSum ?? null;
  const windNow = cn("wind_speed_10m");
  const sprayWindow = sprayWindowOf(windNow, precipToday);

  // Frost watch: how many of the outlook nights dip to or below 0 °C, and the coldest.
  let minTMinC: number | null = null;
  let nights = 0;
  for (const day of days) {
    if (finite(day.tMin)) {
      if (minTMinC == null || day.tMin < minTMinC) minTMinC = day.tMin;
      if (day.tMin <= 0) nights++;
    }
  }

  return {
    latitude: lat,
    longitude: lon,
    timezone: dd.timezone || "UTC",
    elevationM: round(dd.elevation),
    current: {
      tempC: d1(cn("temperature_2m")),
      humidity: round(cn("relative_humidity_2m")),
      soilTempSurfaceC: d1(soilTempSurfaceC),
      soilMoistureSurface: d3(soilMoistureSurface),
      weatherCode: cn("weather_code"),
      isDay: c.is_day !== 0,
      windKmh: round(windNow),
    },
    soilTemps,
    soilMoisture,
    et0Today,
    precipToday,
    days,
    hours,
    nowIndex: iNow,
    waterBalanceMm,
    et0SumMm,
    precipSumMm,
    irrigationHint,
    sprayWindow,
    frost: { anyFrost: nights > 0, minTMinC, nights },
  };
}
