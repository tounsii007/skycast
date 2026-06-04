import { getMarine, type MarineNow } from "./open-meteo";

const FORECAST = "https://api.open-meteo.com/v1/forecast";

export type FlightCategory = "VFR" | "MVFR" | "IFR" | "LIFR";

export interface ProInsights {
  solar: {
    nowGHI: number; // W/m² now
    peakGHI: number; // W/m² peak today
    kWhPerKWp: number; // estimated daily yield per kWp
    peakSunHours: number;
    series: number[]; // next 24h GHI
  };
  wind: {
    now100: number; // km/h at ~120m
    capacityFactorNow: number; // 0..1
    avgCF24h: number; // 0..1
    series: number[]; // next 24h CF %
  };
  agri: {
    minTonight: number;
    frostRisk: boolean;
    et0Today: number; // mm
    gdd: number; // growing degree days (base 10)
    sprayOk: boolean;
    rainNext6h: number; // mm
  };
  aviation: {
    category: FlightCategory;
    visibilityKm: number;
    windSpeed: number;
    windDir: number;
    gust: number;
    cloudCover: number;
  };
  marine: MarineNow;
}

interface Raw {
  current: Record<string, number | string>;
  hourly: Record<string, (number | string)[]>;
  daily: Record<string, (number | string)[]>;
}

const n = (v: unknown) => {
  const x = typeof v === "number" ? v : Number(v);
  return Number.isFinite(x) ? x : 0;
};

// Simplified turbine power curve. v in m/s.
function capacityFactor(kmh: number): number {
  const v = kmh / 3.6;
  const cutIn = 3,
    rated = 12,
    cutOut = 25;
  if (v < cutIn || v > cutOut) return 0;
  if (v >= rated) return 1;
  return (v ** 3 - cutIn ** 3) / (rated ** 3 - cutIn ** 3);
}

export async function getProfessional(
  lat: number,
  lon: number,
  signal?: AbortSignal,
): Promise<ProInsights> {
  const url =
    `${FORECAST}?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,wind_speed_10m,wind_direction_10m,wind_gusts_10m,cloud_cover` +
    `&hourly=shortwave_radiation,wind_speed_120m,visibility,precipitation,temperature_2m` +
    `&daily=shortwave_radiation_sum,et0_fao_evapotranspiration,temperature_2m_min,temperature_2m_max,precipitation_sum` +
    `&timezone=auto&forecast_days=2`;

  const [d, marine] = await Promise.all([
    fetch(url, { signal }).then((r) => {
      if (!r.ok) throw new Error("forecast failed");
      return r.json() as Promise<Raw>;
    }),
    getMarine(lat, lon, signal),
  ]);

  const times = (d.hourly.time as string[]) ?? [];
  const nowStr = String(d.current.time).slice(0, 13);
  let idx = times.findIndex((t) => t.slice(0, 13) === nowStr);
  if (idx < 0) idx = 0;
  const next24 = (arr?: (number | string)[]) => (arr ?? []).slice(idx, idx + 24).map(n);

  const ghiSeries = next24(d.hourly.shortwave_radiation);
  const wind120Series = next24(d.hourly.wind_speed_120m);
  const visNow = n(d.hourly.visibility?.[idx]);
  const rainNext6h = next24(d.hourly.precipitation).slice(0, 6).reduce((a, b) => a + b, 0);

  // Solar
  const nowGHI = ghiSeries[0] ?? 0;
  const peakGHI = ghiSeries.length ? Math.max(...ghiSeries) : 0;
  const radSumMJ = n(d.daily.shortwave_radiation_sum?.[0]); // MJ/m²
  const peakSunHours = radSumMJ * 0.2778; // kWh/m²
  const kWhPerKWp = peakSunHours * 0.78; // performance ratio

  // Wind energy
  const cfSeries = wind120Series.map((k) => Math.round(capacityFactor(k) * 100));
  const now100 = wind120Series[0] ?? 0;
  const capacityFactorNow = capacityFactor(now100);
  const avgCF24h = cfSeries.length ? cfSeries.reduce((a, b) => a + b, 0) / cfSeries.length / 100 : 0;

  // Agriculture
  const minTonight = n(d.daily.temperature_2m_min?.[0]);
  const tmax = n(d.daily.temperature_2m_max?.[0]);
  const et0Today = n(d.daily.et0_fao_evapotranspiration?.[0]);
  const gdd = Math.max(0, (tmax + minTonight) / 2 - 10);
  const windNow = n(d.current.wind_speed_10m);

  // Aviation flight category (estimate from visibility + cloud cover).
  const visKm = visNow / 1000;
  const cloud = n(d.current.cloud_cover);
  let category: FlightCategory = "VFR";
  if (visKm < 1.6 || cloud >= 95) category = "LIFR";
  else if (visKm < 5 || cloud >= 88) category = "IFR";
  else if (visKm < 8 || cloud >= 75) category = "MVFR";

  return {
    solar: { nowGHI, peakGHI, kWhPerKWp, peakSunHours, series: ghiSeries },
    wind: { now100, capacityFactorNow, avgCF24h, series: cfSeries },
    agri: {
      minTonight,
      frostRisk: minTonight <= 2,
      et0Today,
      gdd,
      sprayOk: windNow < 15 && rainNext6h < 0.2,
      rainNext6h,
    },
    aviation: {
      category,
      visibilityKm: visKm,
      windSpeed: windNow,
      windDir: n(d.current.wind_direction_10m),
      gust: n(d.current.wind_gusts_10m),
      cloudCover: cloud,
    },
    marine,
  };
}
