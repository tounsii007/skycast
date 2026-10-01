import { getMarine, type MarineNow } from "./open-meteo";
import { ACCENTS } from "./colors";
import { type ProForecastResponse, type Sample } from "./pro-forecast";
import { flightCategory, estimateCeilingFt, type FlightCategory } from "./flugwetter";
import { uvBandIndexOf } from "./weather/uv-scale";

// Same-origin route (proxies Open-Meteo server-side with the Pro variable set).
const API_PRO = "/api/pro";

// The aviation flight-category type now lives in lib/flugwetter (the shared
// aviation core); re-export it so existing consumers keep importing it from here.
export type { FlightCategory };

/**
 * Shared risk-band palette. One canonical hex per qualitative level so every
 * gauge / pill across the Pro board draws from the same ramp — and so the old
 * `#ff9f43` vs `#ff9d4c` vs `#ff9d3c` "orange" drift collapses to a single
 * value (BAND.high, matching the temperature ramp in units.ts).
 */
export const BAND = {
  good: ACCENTS.good, // calm / low / optimal
  info: ACCENTS.info, // informational (cool)
  teal: ACCENTS.teal, // low-but-fine
  warn: ACCENTS.mod, // moderate
  high: ACCENTS.warn, // high (single canonical orange)
  bad: ACCENTS.bad, // very high / severe
  extreme: ACCENTS.extreme, // extreme
} as const;

/**
 * A user-facing band: a stable i18n key the UI renders via `t()`, plus the
 * color token for the gauge/pill. Band functions NEVER return English prose —
 * only keys — so every language localizes through the `pro.*` namespace.
 */
export interface Band {
  key: string; // e.g. "pro.fire.high"
  color: string;
}

export interface ProInsights {
  /** Naive-local hourly timestamps ("YYYY-MM-DDTHH:MM"), aligned to index 0 of
   *  every `series` below (they all start at the current hour). Lets a chart
   *  label a hovered point with its wall-clock time. Up to 24 entries. */
  times: string[];
  /** Tageslicht je Stunde, gleich indiziert wie `times`. Jede Kurve des Boards laeuft ueber
   *  dieselben Stunden; ohne diese Reihe konnte keine von ihnen zeigen, WARUM Solarertrag und
   *  UV-Index nachts auf null liegen — die Null stand da wie ein Ausfall. Die Diagramme
   *  hinterlegen die Nachtstunden damit als dunkles Band. */
  isDay: boolean[];
  /** Glanceable 48-hour strips powering the aggregate visualizations (a
   *  temperature heatmap ribbon + a precipitation-window bar series). All four
   *  arrays are index-aligned and start at the current hour. */
  outlook: {
    times: string[];
    temp: number[]; // °C
    pop: number[]; // precipitation probability %
    isDay: boolean[];
  };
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
    rose: { freq: number; speed: number }[]; // 16 compass sectors (N..NNW), 24h
  };
  agri: {
    minTonight: number;
    frostRisk: boolean;
    et0Today: number; // mm
    gdd: number; // growing degree days (base 10)
    sprayOk: boolean;
    rainNext6h: number; // mm
    /** Stuendlicher Niederschlag der naechsten 24 Stunden (mm) — WANN der Regen faellt.
     *
     *  Sechs Stunden waren zu kurz: in einer trockenen Nacht ist die Reihe sechs Mal null und
     *  das Diagramm eine waagerechte Linie ueber ein Drittel der Karte. Der Zeitraum, den ein
     *  Anbauer plant — ein Spritzfenster, ein Schnitt —, reicht ohnehin ueber den Tag. Die
     *  6-Stunden-SUMME (`rainNext6h`) bleibt unveraendert, sie steht in der Fussleiste. */
    rainSeries: number[];
  };
  /** Consumer gardening decision-support — the same Open-Meteo fields the agri
   *  block reads, reframed as plain "should I …?" verdicts for hobby gardeners. */
  garden: {
    soilMoisture: number; // root-zone volumetric water content, % (0..100)
    soilMoistureBandKey: string; // pro.garden.soilDry / soilOptimal / soilWet
    soilMoistureColor: string;
    soilAvailable: boolean; // false when Open-Meteo returned no soil layer (e.g. water)
    soilTemp: number; // °C at 6 cm (seed depth)
    rainNext24h: number; // mm
    humidityNow: number; // %
    /** Water today? "no" = rain coming / soil wet, "yes" = dry + evaporative demand,
     *  "maybe" = borderline. */
    water: "yes" | "no" | "maybe";
    mowOk: boolean; // dry + calm enough to mow
    sowOk: boolean; // soil warm enough + no frost → sowing possible
    fungusRisk: "low" | "moderate" | "high"; // leaf-wetness / low-VPD disease pressure
    soilMoistureSeries: number[]; // next-24h root-zone moisture, %
  };
  aviation: {
    category: FlightCategory;
    visibilityKm: number;
    windSpeed: number;
    windDir: number;
    gust: number;
    cloudCover: number;
    /** Geschaetzte Wolkenuntergrenze in Fuss, oder `null`, wenn keine geschlossene tiefe Decke
     *  eine bildet (der Himmel gilt dann als unbegrenzt).
     *
     *  Die Flugkategorie ist die SCHLECHTERE aus Untergrenze und Sicht — die Karte nannte
     *  bisher nur die Sicht. Bei „IFR trotz 40 km Sicht" stand die Begruendung also nirgends,
     *  und die Bewoelkung in Prozent daneben ist keine: eine hohe geschlossene Decke bildet
     *  ueberhaupt keine Untergrenze. */
    ceilingFt: number | null;
    series: number[]; // next-12h visibility (km) — the deterioration trend
  };
  marine: MarineNow;
  degreeDays: {
    hdd: number;
    cdd: number;
    mode: "heating" | "cooling"; // i18n key suffix → pro.dd.modeHeating / modeCooling
    trend: "rising" | "falling" | "steady"; // → pro.dd.trendRising / …
    series: number[];
  };
  fire: {
    risk: number;
    categoryKey: string; // stable i18n key (pro.fire.*)
    color: string;
    rh: number;
    gust: number;
    /** Lufttemperatur jetzt, °C — der Rohwert zum Waerme-Teilwert in `drivers`. */
    tempNow: number;
    antecedentRain: number;
    redFlag: boolean;
    /** Die drei Teilwerte, aus denen sich `risk` zusammensetzt, je 0…1 — Waerme, Trockenheit
     *  der Luft, Wind.
     *
     *  Die Karte zeigte den Gesamtwert als Rundanzeige und daneben drei Rohwerte (56 %,
     *  4 km/h, 14,4 mm) in drei verschiedenen Einheiten. Aus denen laesst sich nicht ablesen,
     *  WELCHER von ihnen den Wert treibt — genau das ist bei einem zusammengesetzten Index
     *  aber die Frage. Als Teilwerte sind die drei vergleichbar und ergeben drei Balken einer
     *  Skala. Die Gewichte (0,35 / 0,40 / 0,25) bleiben in der Rechnung; die Oberflaeche zeigt
     *  die Teilwerte selbst, nicht ihre gewichteten Beitraege — sonst haette ein Balken zwei
     *  Bedeutungen. */
    drivers: { temp: number; rh: number; wind: number };
  };
  uv: {
    now: number;
    max: number;
    bandKey: string; // pro.uv.*
    color: string;
    burnMin: number;
    isDay: boolean;
    spfKey: string; // pro.uv.spf*
    spfLevel: "ok" | "warn" | "bad";
    series: number[];
  };
  storm: {
    maxCape: number;
    tierKey: string; // pro.storm.*
    color: string;
    peakProb: number; // precipitation PROBABILITY (%), not amount
    maxGust: number; // forward max gust (km/h)
    lightning: boolean;
    capped: boolean; // CAPE tier capped because POP was low
    series: number[];
  };
  vpd: {
    now: number;
    bandKey: string; // pro.vpd.*
    color: string;
    hoursOptimal: number;
    peak: number;
    series: number[];
  };
  fog: {
    risk: number;
    categoryKey: string; // pro.fog.*
    color: string;
    spread: number;
    rh: number;
    onset: string;
    lowVis: boolean;
    visM: number;
    series: number[]; // next-12h temp−dewpoint spread (°C); → 0 means fog forming
  };
}

// Coerce a possibly-null/string Open-Meteo sample to a finite number (0 fallback).
const n = (v: Sample | string | undefined) => {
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
  const url = `${API_PRO}?lat=${lat}&lon=${lon}`;

  const [d, marine] = await Promise.all([
    fetch(url, { signal }).then((r) => {
      if (!r.ok) throw new Error("forecast failed");
      return r.json() as Promise<ProForecastResponse>;
    }),
    getMarine(lat, lon, signal),
  ]);

  const times = d.hourly.time ?? [];
  const nowStr = String(d.current.time).slice(0, 13);
  let idx = times.findIndex((t) => t.slice(0, 13) === nowStr);
  if (idx < 0) idx = 0;
  // Open-Meteo samples are nullable; `n` coerces null/string → finite number.
  const next24 = (arr?: Sample[]) => (arr ?? []).slice(idx, idx + 24).map(n);
  // The matching wall-clock timestamps for index 0..23 of every series below
  // (all sliced from `idx`), so charts can label a hovered point with its time.
  const hourTimes = times.slice(idx, idx + 24);

  // 48-hour aggregate strips (temperature heatmap + precipitation-window bars).
  // forecast_days=2 gives up to 48 hourly samples; near the end of day 2 the
  // forward window is naturally shorter — the strip just renders fewer cells.
  const STRIP = 48;
  const stripTimes = times.slice(idx, idx + STRIP);
  const tempStrip = (d.hourly.temperature_2m ?? []).slice(idx, idx + STRIP).map(n);
  const popStrip = (d.hourly.precipitation_probability ?? []).slice(idx, idx + STRIP).map(n);
  const isDayStrip = (d.hourly.is_day ?? []).slice(idx, idx + STRIP).map((v) => n(v) === 1);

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
  // 24h wind rose: frequency + mean hub speed per 16 compass sectors, from the
  // hourly 10m direction and the ~120m hub speed already fetched.
  const dir24 = next24(d.hourly.wind_direction_10m);
  const ROSE = 16;
  const roseAcc = Array.from({ length: ROSE }, () => ({ count: 0, sum: 0 }));
  for (let i = 0; i < dir24.length; i++) {
    const sector = Math.round(dir24[i] / (360 / ROSE)) % ROSE;
    roseAcc[sector].count++;
    roseAcc[sector].sum += wind120Series[i] ?? 0;
  }
  const windRose = roseAcc.map((r) => ({ freq: r.count, speed: r.count ? r.sum / r.count : 0 }));

  // Agriculture
  const minTonight = n(d.daily.temperature_2m_min?.[0]);
  const tmax = n(d.daily.temperature_2m_max?.[0]);
  const et0Today = n(d.daily.et0_fao_evapotranspiration?.[0]);
  const gdd = Math.max(0, (tmax + minTonight) / 2 - 10);
  const windNow = n(d.current.wind_speed_10m);

  // Aviation: keep current visibility + total cloud for the card readout. The
  // flight CATEGORY is estimated further down (`category`), once the hourly
  // temperature / dew-point series exist — it needs the T−Td spread to estimate
  // a cloud ceiling rather than misusing raw cloud-cover % as a ceiling proxy.
  const visKm = visNow / 1000;
  const cloud = n(d.current.cloud_cover);

  /* ---- shared new hourly series (next 24h from the current hour) ---- */
  const tempHr = next24(d.hourly.temperature_2m);
  const dewSeries = next24(d.hourly.dew_point_2m);
  const vpdSeries = next24(d.hourly.vapour_pressure_deficit);
  const uvSeries = next24(d.hourly.uv_index);
  const capeSeries = next24(d.hourly.cape).slice(0, 12);
  const popSeries = next24(d.hourly.precipitation_probability).slice(0, 12);
  // Forward ~12 h gust slice — the real storm "max gust" is the peak of this
  // window, NOT the single current-hour value the card showed before.
  const gustSeries = next24(d.hourly.wind_gusts_10m).slice(0, 12);
  const rhNow = hasArr(d.hourly.relative_humidity_2m) ? n(d.hourly.relative_humidity_2m[idx]) : 50;
  const isDayNow = hasArr(d.hourly.is_day) ? n(d.hourly.is_day[idx]) === 1 : true;
  const tNow = n(d.current.temperature_2m);
  const gustNow = n(d.current.wind_gusts_10m);

  /* Aviation flight category (estimate) — the real METAR rule is the MORE
     restrictive of the ceiling band and the visibility band, so we compute each
     independently and take the worse, instead of the old approach that misused
     total cloud-cover % as a stand-in for the ceiling (high overcast was wrongly
     flagged IFR/LIFR even in unlimited-ceiling VFR conditions).

     Ceiling: only a broken/overcast LOW deck forms a ceiling, so we gate on
     cloud_cover_low ≥ 50 % (≈ the BKN threshold); with little low cloud the sky
     is effectively unlimited. Its HEIGHT is estimated from the temperature–
     dew-point spread via the Espy/LCL rule of thumb (~410 ft of cloud base per
     °C of spread) — the standard convective cloud-base approximation. */
  const t0 = tempHr[0] ?? tNow;
  const dew0 = dewSeries[0] ?? t0;
  // Flight category via the SHARED aviation rule (lib/flugwetter) so the /pro
  // aviation card and the /aviation view can never drift. Ceiling is the
  // Espy/LCL estimate gated on a BKN+ low deck; visibility in statute miles.
  const ceilingFt = estimateCeilingFt(t0, dew0, n(d.current.cloud_cover_low));
  const category = flightCategory(ceilingFt, visKm / 1.60934);

  /* Degree days (base 18 °C) — energy heating/cooling load. */
  const tmean0 = (tmax + minTonight) / 2;
  const hdd = Math.max(0, 18 - tmean0);
  const cdd = Math.max(0, tmean0 - 18);
  const ddMode: "heating" | "cooling" = hdd >= cdd ? "heating" : "cooling";
  const tmean1 = (n(d.daily.temperature_2m_max?.[1]) + n(d.daily.temperature_2m_min?.[1])) / 2;
  const ddToday = ddMode === "heating" ? hdd : cdd;
  const ddTomorrow = ddMode === "heating" ? Math.max(0, 18 - tmean1) : Math.max(0, tmean1 - 18);
  const ddTrend: "rising" | "falling" | "steady" =
    ddTomorrow - ddToday >= 1 ? "rising" : ddTomorrow - ddToday <= -1 ? "falling" : "steady";
  const ddSeries = tempHr.map((tt) => (ddMode === "heating" ? Math.max(0, 18 - tt) : Math.max(0, tt - 18)));

  /* Fire weather — temperature + dryness + wind triangle. */
  const tempScore = clamp((tNow - 15) / 20, 0, 1);
  const rhScore = clamp((40 - rhNow) / 30, 0, 1);
  const windScore = clamp((windNow - 15) / 35, 0, 1);
  let fireRisk = Math.round(100 * (0.35 * tempScore + 0.4 * rhScore + 0.25 * windScore));
  const antecedentRain = n(d.daily.precipitation_sum?.[0]) + n(d.daily.precipitation_sum?.[1]);
  if (antecedentRain < 2) fireRisk = Math.min(100, Math.round(fireRisk * 1.15));
  const fireBand: Band =
    fireRisk >= 85 ? { key: "pro.fire.extreme", color: BAND.extreme }
      : fireRisk >= 70 ? { key: "pro.fire.veryHigh", color: BAND.bad }
        : fireRisk >= 45 ? { key: "pro.fire.high", color: BAND.high }
          : fireRisk >= 20 ? { key: "pro.fire.moderate", color: BAND.warn }
            : { key: "pro.fire.low", color: BAND.good };
  const fireRedFlag = rhNow <= 25 && windNow >= 25;

  /* UV & sun exposure — WHO bands. */
  const uvNow = isDayNow ? (uvSeries[0] ?? 0) : 0;
  const uvMax = n(d.daily.uv_index_max?.[0]);
  // Bands from the shared WHO scale (lib/weather/uv-scale) rather than a fourth local copy of the
  // breakpoints. The board prints the UV as an integer, so it bands the integer.
  const UV_BAND_ROW: readonly Band[] = [
    { key: "pro.uv.low", color: BAND.good },
    { key: "pro.uv.moderate", color: BAND.warn },
    { key: "pro.uv.high", color: BAND.high },
    { key: "pro.uv.veryHigh", color: BAND.bad },
    { key: "pro.uv.extreme", color: BAND.extreme },
  ];
  const uvBandInfo: Band = UV_BAND_ROW[uvBandIndexOf(uvNow, 0)];
  const burnMin = Math.min(180, Math.round(200 / Math.max(uvNow, 0.1)));
  const uvSpf =
    !isDayNow ? { key: "pro.uv.spfNight", lvl: "ok" as const }
      : uvNow >= 8 ? { key: "pro.uv.spfHigh", lvl: "bad" as const }
        : uvNow >= 3 ? { key: "pro.uv.spfMid", lvl: "warn" as const }
          : { key: "pro.uv.spfNone", lvl: "ok" as const };

  /* Storm risk — convective instability (CAPE) gated by precip probability. */
  const maxCape = capeSeries.length ? Math.max(...capeSeries) : 0;
  const peakProb = popSeries.length ? Math.max(...popSeries) : 0;
  const maxGust = gustSeries.length ? Math.max(...gustSeries) : gustNow;
  let stormBand: Band =
    maxCape >= 2500 ? { key: "pro.storm.severe", color: BAND.extreme }
      : maxCape >= 1000 ? { key: "pro.storm.high", color: BAND.bad }
        : maxCape >= 500 ? { key: "pro.storm.moderate", color: BAND.warn }
          : maxCape >= 250 ? { key: "pro.storm.low", color: BAND.info }
            : { key: "pro.storm.stable", color: BAND.good };
  let stormCapped = false;
  if ((stormBand.key === "pro.storm.high" || stormBand.key === "pro.storm.severe") && peakProb < 40) {
    stormBand = { key: "pro.storm.moderate", color: BAND.warn };
    stormCapped = true;
  }
  const lightning = maxCape >= 1000 && peakProb >= 50;

  /* Crop VPD (kPa) — transpiration / fungal-disease stress. */
  let vpd = vpdSeries[0] ?? 0;
  if (!(vpd > 0)) {
    const es = 0.6108 * Math.exp((17.27 * tNow) / (tNow + 237.3));
    vpd = Math.max(0, es - es * (rhNow / 100));
  }
  const vpdBand: Band =
    vpd < 0.4 ? { key: "pro.vpd.tooHumid", color: BAND.info }
      : vpd < 0.8 ? { key: "pro.vpd.low", color: BAND.teal }
        : vpd <= 1.2 ? { key: "pro.vpd.optimal", color: BAND.good }
          : vpd <= 1.6 ? { key: "pro.vpd.high", color: BAND.warn }
            : { key: "pro.vpd.stress", color: BAND.bad };
  const vpdHoursOptimal = vpdSeries.filter((v) => v >= 0.8 && v <= 1.2).length;
  const vpdPeak = vpdSeries.length ? Math.max(...vpdSeries) : 0;

  /* Fog risk — dew-point spread predictor. */
  const dewNow = dewSeries[0] ?? tNow;
  const spread = tNow - dewNow;
  let fogRisk = clamp(100 * (1 - spread / 3), 0, 100);
  if (!(rhNow >= 90 && windNow < 10)) fogRisk *= 0.5;
  fogRisk = Math.round(fogRisk);
  let fogBand: Band =
    spread <= 1 && rhNow >= 95 && windNow < 8 ? { key: "pro.fog.high", color: BAND.bad }
      : spread <= 2 && rhNow >= 90 ? { key: "pro.fog.moderate", color: BAND.warn }
        : spread <= 3 ? { key: "pro.fog.low", color: BAND.info }
          : { key: "pro.fog.clear", color: BAND.good };
  let fogOnset = "--";
  for (let i = 0; i < 12; i++) {
    if (tempHr[i] - dewSeries[i] <= 1.5) {
      const ft = times[idx + i];
      if (ft) fogOnset = ft.slice(11, 16);
      break;
    }
  }
  const fogLowVis = visNow > 0 && visNow < 1000;
  if (fogLowVis && (fogBand.key === "pro.fog.clear" || fogBand.key === "pro.fog.low")) {
    fogBand = { key: "pro.fog.moderate", color: BAND.warn };
  }

  /* ---- Garden decision-support — the agri fields reframed as plain "should I
     …?" verdicts for hobby gardeners (soil moisture / soil temp / rain / VPD). ---- */
  const soilMoistSeries = next24(d.hourly.soil_moisture_3_to_9cm); // m³/m³ per hour
  const soilAvailable = soilMoistSeries.some((v) => v > 0);
  const soilVwc = soilMoistSeries[0] ?? 0; // volumetric water content now
  const soilMoisturePct = Math.round(clamp(soilVwc * 100, 0, 100));
  const soilTemp = n(d.hourly.soil_temperature_6cm?.[idx]);
  const rainNext24h = next24(d.hourly.precipitation).reduce((a, b) => a + b, 0);
  const frostTonight = minTonight <= 2;

  // Root-zone moisture band: below wilting-ish → dry, near field capacity →
  // optimal, above → wet (waterlogged risk).
  const soilBand: Band =
    soilVwc < 0.15 ? { key: "pro.garden.soilDry", color: BAND.high }
      : soilVwc <= 0.35 ? { key: "pro.garden.soilOptimal", color: BAND.good }
        : { key: "pro.garden.soilWet", color: BAND.info };

  // Water today? Rain coming or a wet root zone → no; dry (or dry-ish under high
  // evaporative demand) → yes; otherwise borderline.
  const gardenWater: "yes" | "no" | "maybe" =
    rainNext24h >= 3 || soilVwc >= 0.35 ? "no"
      : soilVwc < 0.15 || (soilVwc < 0.25 && et0Today >= 4) ? "yes"
        : "maybe";

  // Mow the lawn? A dry, calm-ish window with grass that isn't soaked.
  const mowOk = rainNext6h < 0.2 && windNow < 20 && rhNow < 92 && soilVwc < 0.4;

  // Sowing possible? Seed-depth soil at/above ~8 °C and no frost incoming.
  const sowOk = soilAvailable && soilTemp >= 8 && !frostTonight;

  // Fungal disease pressure — leaf wetness proxied by high humidity + low VPD.
  const fungusRisk: "low" | "moderate" | "high" =
    rhNow >= 85 && vpd < 0.4 ? "high"
      : rhNow >= 75 && vpd < 0.8 ? "moderate"
        : "low";

  return {
    times: hourTimes,
    isDay: isDayStrip.slice(0, 24),
    outlook: { times: stripTimes, temp: tempStrip, pop: popStrip, isDay: isDayStrip },
    solar: { nowGHI, peakGHI, kWhPerKWp, peakSunHours, series: ghiSeries },
    wind: { now100, capacityFactorNow, avgCF24h, series: cfSeries, rose: windRose },
    agri: {
      minTonight,
      frostRisk: minTonight <= 2,
      et0Today,
      gdd,
      sprayOk: windNow < 15 && rainNext6h < 0.2,
      rainNext6h,
      rainSeries: next24(d.hourly.precipitation),
    },
    garden: {
      soilMoisture: soilMoisturePct,
      soilMoistureBandKey: soilBand.key,
      soilMoistureColor: soilBand.color,
      soilAvailable,
      soilTemp,
      rainNext24h,
      humidityNow: rhNow,
      water: gardenWater,
      mowOk,
      sowOk,
      fungusRisk,
      soilMoistureSeries: soilMoistSeries.map((v) => Math.round(clamp(v * 100, 0, 100))),
    },
    aviation: {
      category,
      visibilityKm: visKm,
      windSpeed: windNow,
      windDir: n(d.current.wind_direction_10m),
      gust: n(d.current.wind_gusts_10m),
      cloudCover: cloud,
      // `Infinity` heisst bei estimateCeilingFt(): keine geschlossene tiefe Decke, also keine
      // Untergrenze. Nach aussen wird daraus `null` — eine Zahl, die die Oberflaeche formatieren
      // muesste, waere hier keine.
      ceilingFt: Number.isFinite(ceilingFt) ? Math.round(ceilingFt) : null,
      series: next24(d.hourly.visibility).slice(0, 12).map((v) => v / 1000),
    },
    marine,
    degreeDays: { hdd, cdd, mode: ddMode, trend: ddTrend, series: ddSeries },
    fire: {
      risk: fireRisk,
      categoryKey: fireBand.key,
      color: fireBand.color,
      rh: rhNow,
      gust: gustNow,
      tempNow: tNow,
      antecedentRain,
      redFlag: fireRedFlag,
      drivers: { temp: tempScore, rh: rhScore, wind: windScore },
    },
    uv: {
      now: uvNow,
      max: uvMax,
      bandKey: uvBandInfo.key,
      color: uvBandInfo.color,
      burnMin,
      isDay: isDayNow,
      spfKey: uvSpf.key,
      spfLevel: uvSpf.lvl,
      series: uvSeries.slice(0, 12),
    },
    storm: {
      maxCape,
      tierKey: stormBand.key,
      color: stormBand.color,
      peakProb,
      maxGust,
      lightning,
      capped: stormCapped,
      series: capeSeries,
    },
    vpd: {
      now: vpd,
      bandKey: vpdBand.key,
      color: vpdBand.color,
      hoursOptimal: vpdHoursOptimal,
      peak: vpdPeak,
      series: vpdSeries,
    },
    fog: {
      risk: fogRisk,
      categoryKey: fogBand.key,
      color: fogBand.color,
      spread,
      rh: rhNow,
      onset: fogOnset,
      lowVis: fogLowVis,
      visM: visNow,
      series: tempHr.slice(0, 12).map((tt, i) => Math.max(0, tt - (dewSeries[i] ?? tt))),
    },
  };
}
