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
  degreeDays: {
    hdd: number;
    cdd: number;
    mode: "Heating" | "Cooling";
    trend: "rising" | "falling" | "steady";
    series: number[];
  };
  fire: {
    risk: number;
    category: string;
    color: string;
    rh: number;
    gust: number;
    antecedentRain: number;
    redFlag: boolean;
  };
  uv: {
    now: number;
    max: number;
    band: string;
    color: string;
    burnMin: number;
    isDay: boolean;
    spf: string;
    spfLevel: "ok" | "warn" | "bad";
    series: number[];
  };
  storm: {
    maxCape: number;
    tier: string;
    color: string;
    peakProb: number;
    maxGust: number;
    lightning: boolean;
    capped: boolean;
    series: number[];
  };
  vpd: {
    now: number;
    band: string;
    color: string;
    hoursOptimal: number;
    peak: number;
    series: number[];
  };
  fog: {
    risk: number;
    category: string;
    color: string;
    spread: number;
    rh: number;
    onset: string;
    lowVis: boolean;
    visM: number;
  };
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
const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));
const hasArr = (a: unknown): a is unknown[] => Array.isArray(a) && a.length > 0;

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
    `&hourly=shortwave_radiation,wind_speed_120m,visibility,precipitation,temperature_2m,relative_humidity_2m,dew_point_2m,vapour_pressure_deficit,uv_index,cape,precipitation_probability,is_day` +
    `&daily=shortwave_radiation_sum,et0_fao_evapotranspiration,temperature_2m_min,temperature_2m_max,precipitation_sum,uv_index_max` +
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

  /* ---- shared new hourly series (next 24h from the current hour) ---- */
  const tempHr = next24(d.hourly.temperature_2m);
  const rhSeries = next24(d.hourly.relative_humidity_2m);
  const dewSeries = next24(d.hourly.dew_point_2m);
  const vpdSeries = next24(d.hourly.vapour_pressure_deficit);
  const uvSeries = next24(d.hourly.uv_index);
  const capeSeries = next24(d.hourly.cape).slice(0, 12);
  const popSeries = next24(d.hourly.precipitation_probability).slice(0, 12);
  const rhNow = hasArr(d.hourly.relative_humidity_2m) ? n(d.hourly.relative_humidity_2m[idx]) : 50;
  const isDayNow = hasArr(d.hourly.is_day) ? n(d.hourly.is_day[idx]) === 1 : true;
  const tNow = n(d.current.temperature_2m);
  const gustNow = n(d.current.wind_gusts_10m);

  /* Degree days (base 18 °C) — energy heating/cooling load. */
  const tmean0 = (tmax + minTonight) / 2;
  const hdd = Math.max(0, 18 - tmean0);
  const cdd = Math.max(0, tmean0 - 18);
  const ddMode: "Heating" | "Cooling" = hdd >= cdd ? "Heating" : "Cooling";
  const tmean1 = (n(d.daily.temperature_2m_max?.[1]) + n(d.daily.temperature_2m_min?.[1])) / 2;
  const ddToday = ddMode === "Heating" ? hdd : cdd;
  const ddTomorrow = ddMode === "Heating" ? Math.max(0, 18 - tmean1) : Math.max(0, tmean1 - 18);
  const ddTrend: "rising" | "falling" | "steady" =
    ddTomorrow - ddToday >= 1 ? "rising" : ddTomorrow - ddToday <= -1 ? "falling" : "steady";
  const ddSeries = tempHr.map((tt) => (ddMode === "Heating" ? Math.max(0, 18 - tt) : Math.max(0, tt - 18)));

  /* Fire weather — temperature + dryness + wind triangle. */
  const tempScore = clamp((tNow - 15) / 20, 0, 1);
  const rhScore = clamp((40 - rhNow) / 30, 0, 1);
  const windScore = clamp((windNow - 15) / 35, 0, 1);
  let fireRisk = Math.round(100 * (0.35 * tempScore + 0.4 * rhScore + 0.25 * windScore));
  const antecedentRain = n(d.daily.precipitation_sum?.[0]) + n(d.daily.precipitation_sum?.[1]);
  if (antecedentRain < 2) fireRisk = Math.min(100, Math.round(fireRisk * 1.15));
  const fireBand =
    fireRisk >= 85 ? { l: "Extreme", c: "#b06cff" }
      : fireRisk >= 70 ? { l: "Very high", c: "#ff5d6c" }
        : fireRisk >= 45 ? { l: "High", c: "#ff9d4c" }
          : fireRisk >= 20 ? { l: "Moderate", c: "#ffd24c" }
            : { l: "Low", c: "#38e08a" };
  const fireRedFlag = rhNow <= 25 && windNow >= 25;

  /* UV & sun exposure — WHO bands. */
  const uvNow = isDayNow ? (uvSeries[0] ?? 0) : 0;
  const uvMax = n(d.daily.uv_index_max?.[0]);
  const uvBandInfo =
    uvNow >= 11 ? { l: "Extreme", c: "#b06cff" }
      : uvNow >= 8 ? { l: "Very high", c: "#ff5d6c" }
        : uvNow >= 6 ? { l: "High", c: "#ff9d3c" }
          : uvNow >= 3 ? { l: "Moderate", c: "#ffd24c" }
            : { l: "Low", c: "#38e08a" };
  const burnMin = Math.min(180, Math.round(200 / Math.max(uvNow, 0.1)));
  const uvSpf =
    !isDayNow ? { t: "After dark", lvl: "ok" as const }
      : uvNow >= 8 ? { t: "SPF 50 + cover", lvl: "bad" as const }
        : uvNow >= 3 ? { t: "SPF 30+", lvl: "warn" as const }
          : { t: "No protection needed", lvl: "ok" as const };

  /* Storm risk — convective instability (CAPE) gated by precip probability. */
  const maxCape = capeSeries.length ? Math.max(...capeSeries) : 0;
  const peakProb = popSeries.length ? Math.max(...popSeries) : 0;
  let stormBand =
    maxCape >= 2500 ? { l: "Severe", c: "#b06cff" }
      : maxCape >= 1000 ? { l: "High", c: "#ff5d6c" }
        : maxCape >= 500 ? { l: "Moderate", c: "#ffd24c" }
          : maxCape >= 250 ? { l: "Low", c: "#4cc9ff" }
            : { l: "Stable", c: "#38e08a" };
  let stormCapped = false;
  if ((stormBand.l === "High" || stormBand.l === "Severe") && peakProb < 40) {
    stormBand = { l: "Moderate", c: "#ffd24c" };
    stormCapped = true;
  }
  const lightning = maxCape >= 1000 && peakProb >= 50;

  /* Crop VPD (kPa) — transpiration / fungal-disease stress. */
  let vpd = vpdSeries[0] ?? 0;
  if (!(vpd > 0)) {
    const es = 0.6108 * Math.exp((17.27 * tNow) / (tNow + 237.3));
    vpd = Math.max(0, es - es * (rhNow / 100));
  }
  const vpdBand =
    vpd < 0.4 ? { l: "Too humid", c: "#4cc9ff" }
      : vpd < 0.8 ? { l: "Low", c: "#2dd4bf" }
        : vpd <= 1.2 ? { l: "Optimal", c: "#38e08a" }
          : vpd <= 1.6 ? { l: "High", c: "#ffd24c" }
            : { l: "Stress", c: "#ff5d6c" };
  const vpdHoursOptimal = vpdSeries.filter((v) => v >= 0.8 && v <= 1.2).length;
  const vpdPeak = vpdSeries.length ? Math.max(...vpdSeries) : 0;

  /* Fog risk — dew-point spread predictor. */
  const dewNow = dewSeries[0] ?? tNow;
  const spread = tNow - dewNow;
  let fogRisk = clamp(100 * (1 - spread / 3), 0, 100);
  if (!(rhNow >= 90 && windNow < 10)) fogRisk *= 0.5;
  fogRisk = Math.round(fogRisk);
  let fogBand =
    spread <= 1 && rhNow >= 95 && windNow < 8 ? { l: "High", c: "#ff5d6c" }
      : spread <= 2 && rhNow >= 90 ? { l: "Moderate", c: "#ffd24c" }
        : spread <= 3 ? { l: "Low", c: "#4cc9ff" }
          : { l: "Clear", c: "#38e08a" };
  let fogOnset = "--";
  for (let i = 0; i < 12; i++) {
    if (tempHr[i] - dewSeries[i] <= 1.5) {
      const ft = times[idx + i];
      if (ft) fogOnset = ft.slice(11, 16);
      break;
    }
  }
  const fogLowVis = visNow > 0 && visNow < 1000;
  if (fogLowVis && (fogBand.l === "Clear" || fogBand.l === "Low")) {
    fogBand = { l: "Moderate", c: "#ffd24c" };
  }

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
    degreeDays: { hdd, cdd, mode: ddMode, trend: ddTrend, series: ddSeries },
    fire: {
      risk: fireRisk,
      category: fireBand.l,
      color: fireBand.c,
      rh: rhNow,
      gust: gustNow,
      antecedentRain,
      redFlag: fireRedFlag,
    },
    uv: {
      now: uvNow,
      max: uvMax,
      band: uvBandInfo.l,
      color: uvBandInfo.c,
      burnMin,
      isDay: isDayNow,
      spf: uvSpf.t,
      spfLevel: uvSpf.lvl,
      series: uvSeries.slice(0, 12),
    },
    storm: {
      maxCape,
      tier: stormBand.l,
      color: stormBand.c,
      peakProb,
      maxGust: gustNow,
      lightning,
      capped: stormCapped,
      series: capeSeries,
    },
    vpd: {
      now: vpd,
      band: vpdBand.l,
      color: vpdBand.c,
      hoursOptimal: vpdHoursOptimal,
      peak: vpdPeak,
      series: vpdSeries,
    },
    fog: {
      risk: fogRisk,
      category: fogBand.l,
      color: fogBand.c,
      spread,
      rh: rhNow,
      onset: fogOnset,
      lowVis: fogLowVis,
      visM: visNow,
    },
  };
}
