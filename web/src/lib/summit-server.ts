import "server-only";
import { OM, applyOpenMeteoKey } from "@/app/api/_upstream";
import { ssrFetch } from "@/lib/server/upstream";
import { interpToAltitude, moonPhase, type ScoreHour } from "@/lib/mountain-scores";
import type { Mountain } from "@/lib/mountains-data";

// Rich per-SUMMIT weather for /mountains/<slug>. Unlike the city-based mountain-weather view,
// this references every hour to the peak's REAL height: the model's pressure-level temps and
// winds are interpolated to summitM via geopotential height, so a page for a 4 800 m summit
// shows the conditions at 4 800 m — not at the coarse grid cell's valley floor. Adds the fields
// the scoring engine and the tiered display need (precipitation, UV, visibility), a valley
// reference temperature, recent snowfall (for powder), and the moon phase. One request.

const LEVELS = [850, 700, 600, 500, 400, 300] as const; // surface → ~9 km, covers every curated summit

const CURRENT = [
  "temperature_2m", "apparent_temperature", "relative_humidity_2m", "precipitation", "weather_code",
  "wind_speed_10m", "wind_gusts_10m", "wind_direction_10m", "cloud_cover", "is_day",
  "freezing_level_height", "snow_depth",
].join(",");

const levelFields = (): string[] => {
  const out: string[] = [];
  for (const p of LEVELS) out.push(`temperature_${p}hPa`, `wind_speed_${p}hPa`, `wind_direction_${p}hPa`, `geopotential_height_${p}hPa`);
  return out;
};

const HOURLY = [
  "temperature_2m", "apparent_temperature", "relative_humidity_2m", "precipitation", "precipitation_probability",
  "snowfall", "weather_code", "wind_speed_10m", "wind_gusts_10m", "wind_direction_10m", "cloud_cover",
  "visibility", "uv_index", "freezing_level_height", "is_day",
  ...levelFields(),
].join(",");

const DAILY = [
  "temperature_2m_max", "temperature_2m_min", "apparent_temperature_max", "apparent_temperature_min",
  "precipitation_sum", "precipitation_probability_max", "snowfall_sum", "weather_code",
  "wind_gusts_10m_max", "uv_index_max", "sunrise", "sunset",
].join(",");

export interface SummitLevel {
  hpa: number;
  altitudeM: number | null;
  tempC: number | null;
  windKmh: number | null;
  windDir: number | null;
}

export interface SummitDay {
  date: string;
  tMaxC: number | null;
  tMinC: number | null;
  apparentMaxC: number | null;
  apparentMinC: number | null;
  precipSumMm: number | null;
  precipProbMax: number | null;
  snowfallCm: number | null;
  weatherCode: number | null;
  gustMaxKmh: number | null;
  uvMax: number | null;
  sunrise: string | null;
  sunset: string | null;
}

export interface SummitNow {
  /** Interpolated to the real summit height. */
  summitTempC: number | null;
  summitApparentC: number | null;
  summitWindKmh: number | null;
  summitGustKmh: number | null;
  windDir: number | null;
  /** 2 m temperature at the model grid cell — the "valley/base" reference. */
  valleyTempC: number | null;
  freezingLevelM: number | null;
  /** Das Modell, aus dem `freezingLevelM` stammt — `null`, wenn es das Hauptmodell derselben
   *  Abfrage war. Gesetzt NUR im Nachschlagfall, damit die Seite die abweichende Herkunft
   *  ausweisen kann statt sie stillschweigend zu mischen. */
  freezingLevelModel: string | null;
  snowLineM: number | null;
  snowDepthCm: number | null;
  cloudCover: number | null;
  humidity: number | null;
  uvIndex: number | null;
  visibilityM: number | null;
  weatherCode: number | null;
  isDay: boolean;
}

export interface SummitData {
  latitude: number;
  longitude: number;
  timezone: string;
  /** Model grid-cell elevation (m) — the base the model actually resolves. */
  gridElevationM: number | null;
  /** Curated summit elevation this page interpolates to. */
  summitM: number;
  now: SummitNow;
  /** Conditions aloft right now, one per pressure level (ascending altitude). */
  levels: SummitLevel[];
  /** Summit-referenced forecast hours from now forward — feeds the scoring engine. */
  scoreHours: ScoreHour[];
  days: SummitDay[];
  /** Fresh snow over roughly the last three days (cm). */
  recentSnowfallCm: number | null;
  moon: { illumination: number; phaseIndex: number; age: number };
}

const arr = (o: Record<string, unknown>, k: string): Array<number | null> => (Array.isArray(o[k]) ? (o[k] as Array<number | null>) : []);
const finite = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const round = (v: number | null | undefined): number | null => (finite(v) ? Math.round(v) : null);
const round1 = (v: number | null | undefined): number | null => (finite(v) ? Math.round(v * 10) / 10 : null);

/** Wind-chill apparent temperature (°C) at altitude from interpolated temp + wind (km/h).
 *  Standard JAG/TI metric formula; only meaningful for cold + breezy, otherwise ≈ temp. */
function feelsLike(tempC: number | null, windKmh: number | null): number | null {
  if (!finite(tempC)) return null;
  const v = finite(windKmh) ? windKmh : 0;
  if (tempC > 10 || v < 5) return tempC;
  const w = Math.pow(v, 0.16);
  return 13.12 + 0.6215 * tempC - 11.37 * w + 0.3965 * tempC * w;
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

/**
 * ── NACHSCHLAG NUR FUER DEN GEFRIERPUNKT ─────────────────────────────────────────────────────
 *
 * In Skandinavien waehlt Open-Meteo ueber `best_match` das MET-Norway-Modell, und DAS FUEHRT
 * `freezing_level_height` NICHT — es antwortet `null` mit der Einheit `"undefined"`. Gemessen
 * am 10.10.2026, und die Messung trennt sauber:
 *
 *     Norwegen, Schweden, Finnland     12 von 12 FEHLEN
 *     Island                            3 von 3 vorhanden
 *     Kontrollgruppe aus 12 Laendern   12 von 12 vorhanden
 *
 * Es ist also nicht die Hoehe (Galdhoepiggens Zelle steht korrekt auf 2387 m) und nicht „der
 * Norden", sondern die Domaene dieses einen Modells; Island liegt ausserhalb. Gegenprobe am
 * selben Punkt: best_match FEHLT, metno_seamless FEHLT, ecmwf_ifs025 FEHLT, gfs_seamless
 * 1350 m, icon_seamless 1450 m.
 *
 * WAS DAS KOSTETE: `hasSummitData` verlangt einen endlichen `freezingLevelM`, also standen 36
 * von 1.550 Gipfeln (NO 27, SE 5, FI 4) dauerhaft auf `noindex` — und jeder steht in
 * `mountains-0.xml` UND in allen vier `localized-*-mountains-0.xml`, zusammen 180 Sitemap-URLs,
 * die nie indexieren konnten. Darunter Galdhoepiggen und Kebnekaise, die hoechsten Berge zweier
 * Laender.
 *
 * WARUM NUR DIESE EINE VARIABLE UND NUR IM AUSFALL: die uebrigen Werte der Seite kommen weiter
 * aus dem Modell, das fuer die Region das beste ist — MET Norway ist in Skandinavien genau
 * deshalb die Vorgabe. Ein Modellwechsel fuer die ganze Seite waere ein Rueckschritt in der
 * Qualitaet, um ein einzelnes fehlendes Feld zu fuellen. Die Zusatzabfrage greift bei 36 von
 * 1.550 Gipfeln, also rund 2 % — die Grenze „keine unnoetige Erhoehung der Open-Meteo-Last"
 * ist damit eingehalten.
 *
 * UND SIE WIRD AUSGEWIESEN. Der Rueckgabewert traegt `model`, die Seite zeigt den Namen an der
 * Kachel. Einen Wert aus einem anderen Modell neben die uebrigen zu stellen, ohne das zu sagen,
 * waere eine stille Vermischung der Datenherkunft — bei Wetterdaten ist das die falsche
 * Antwort, auch wenn niemand den Unterschied bemerken wuerde.
 */
const FREEZING_FALLBACK_MODEL = "icon_seamless";

async function freezingLevelFallback(
  lat: number,
  lon: number,
  revalidate: number,
): Promise<{ m: number; model: string } | null> {
  try {
    const url = applyOpenMeteoKey(
      `${OM.forecast}?latitude=${lat}&longitude=${lon}` +
        `&current=freezing_level_height&models=${FREEZING_FALLBACK_MODEL}`,
    );
    const res = await ssrFetch(url, { revalidate });
    if (!res.ok) return null;
    const j = (await res.json()) as { current?: Record<string, unknown> };
    // Open-Meteo haengt bei explizitem `models=` den Modellnamen an den Feldnamen an — mal mit,
    // mal ohne, je nach Endpunktfassung. Beide Schreibweisen lesen, sonst faellt der Nachschlag
    // still auf null zurueck und der Defekt sieht aus wie vorher.
    const c = j.current ?? {};
    const raw = c["freezing_level_height"] ?? c[`freezing_level_height_${FREEZING_FALLBACK_MODEL}`];
    return finite(raw) ? { m: Math.round(raw), model: FREEZING_FALLBACK_MODEL } : null;
  } catch {
    // Ein gescheiterter Nachschlag darf die Gipfelseite nicht mitnehmen — sie ist ohne ihn
    // genau so gut wie vorher, naemlich noindex, und das ist kein Grund fuer einen 500er.
    return null;
  }
}

export async function getSummitDirect(mt: Pick<Mountain, "lat" | "lon" | "summitM" | "tier">, revalidate = 1800): Promise<SummitData> {
  const forecastDays = mt.tier >= 2 ? 16 : 7; // richer outlook for well-known peaks
  const url = applyOpenMeteoKey(
    `${OM.forecast}?latitude=${mt.lat}&longitude=${mt.lon}` +
      `&current=${CURRENT}&hourly=${HOURLY}&daily=${DAILY}` +
      `&timezone=auto&past_days=3&forecast_days=${forecastDays}`,
  );
  const res = await ssrFetch(url, { revalidate });
  if (!res.ok) throw new Error(`summit_${res.status}`);
  const d = (await res.json()) as {
    elevation?: number;
    timezone?: string;
    current?: { time?: string } & Record<string, number | string | undefined>;
    hourly?: Record<string, unknown>;
    daily?: Record<string, unknown>;
  };

  const c = d.current ?? {};
  const cn = (k: string): number | null => (finite(c[k]) ? (c[k] as number) : null);
  const h = d.hourly ?? {};
  const dl = d.daily ?? {};
  const times = Array.isArray(h.time) ? (h.time as string[]) : [];
  const gridElevationM = round(d.elevation);

  const levelSeries = LEVELS.map((p) => ({
    hpa: p,
    temp: arr(h, `temperature_${p}hPa`),
    wind: arr(h, `wind_speed_${p}hPa`),
    dir: arr(h, `wind_direction_${p}hPa`),
    alt: arr(h, `geopotential_height_${p}hPa`),
  }));

  const t2 = arr(h, "temperature_2m");
  const rh = arr(h, "relative_humidity_2m");
  const pr = arr(h, "precipitation");
  const pp = arr(h, "precipitation_probability");
  const sf = arr(h, "snowfall");
  const wc = arr(h, "weather_code");
  const ws = arr(h, "wind_speed_10m");
  const wg = arr(h, "wind_gusts_10m");
  const wd = arr(h, "wind_direction_10m");
  const cc = arr(h, "cloud_cover");
  const vis = arr(h, "visibility");
  const uv = arr(h, "uv_index");
  const fz = arr(h, "freezing_level_height");
  const isDayArr = arr(h, "is_day");

  const surfM = gridElevationM ?? 0;
  /** Interpolate a per-hour field to the summit using surface + pressure levels. */
  const toSummit = (surfaceSeries: Array<number | null>, key: "temp" | "wind", i: number): number | null =>
    interpToAltitude(
      surfM,
      surfaceSeries[i] ?? null,
      levelSeries.map((L) => ({ altM: L.alt[i] ?? null, val: (key === "temp" ? L.temp : L.wind)[i] ?? null })),
      mt.summitM,
    );

  const iNow = nowIndex(times, typeof c.time === "string" ? (c.time as string) : undefined);

  // Recent snowfall (powder): sum the hourly snowfall over the past window, before "now".
  let recentSnowfallCm = 0;
  let sawSnow = false;
  for (let i = Math.max(0, iNow - 72); i < iNow; i++) {
    if (finite(sf[i])) {
      recentSnowfallCm += sf[i] as number;
      sawSnow = true;
    }
  }

  // Summit-referenced forecast hours, from now forward.
  const scoreHours: ScoreHour[] = [];
  for (let i = iNow; i < times.length; i++) {
    const summitT = round1(toSummit(t2, "temp", i));
    const summitW = round(toSummit(ws, "wind", i));
    scoreHours.push({
      time: times[i],
      isDay: isDayArr[i] === 1,
      tempC: summitT,
      apparentC: round1(feelsLike(summitT, summitW)),
      windKmh: summitW,
      gustKmh: round(wg[i]),
      precipMm: round1(pr[i]),
      precipProb: round(pp[i]),
      snowfallCm: round1(sf[i]),
      cloudCover: round(cc[i]),
      visibilityM: round(vis[i]),
      uvIndex: round1(uv[i]),
      humidity: round(rh[i]),
      weatherCode: wc[i] ?? null,
    });
  }

  const levels: SummitLevel[] = levelSeries
    .map((L) => ({ hpa: L.hpa, altitudeM: round(L.alt[iNow]), tempC: round1(L.temp[iNow]), windKmh: round(L.wind[iNow]), windDir: round(L.dir[iNow]) }))
    .filter((L) => L.altitudeM != null)
    .sort((a, b) => (a.altitudeM ?? 0) - (b.altitudeM ?? 0));

  const dTimes = Array.isArray(dl.time) ? (dl.time as string[]) : [];
  const dRise = Array.isArray(dl.sunrise) ? (dl.sunrise as string[]) : [];
  const dSet = Array.isArray(dl.sunset) ? (dl.sunset as string[]) : [];
  const dMax = arr(dl, "temperature_2m_max");
  const dMin = arr(dl, "temperature_2m_min");
  const dAppMax = arr(dl, "apparent_temperature_max");
  const dAppMin = arr(dl, "apparent_temperature_min");
  const dPrecip = arr(dl, "precipitation_sum");
  const dPrecipP = arr(dl, "precipitation_probability_max");
  const dSnow = arr(dl, "snowfall_sum");
  const dCode = arr(dl, "weather_code");
  const dGust = arr(dl, "wind_gusts_10m_max");
  const dUv = arr(dl, "uv_index_max");
  // Daily series also carry the past_days; keep only today onward.
  const todayKey = times[iNow]?.slice(0, 10);
  const days: SummitDay[] = dTimes
    .map((date, i) => ({
      date,
      tMaxC: round1(dMax[i]),
      tMinC: round1(dMin[i]),
      apparentMaxC: round1(dAppMax[i]),
      apparentMinC: round1(dAppMin[i]),
      precipSumMm: round1(dPrecip[i]),
      precipProbMax: round(dPrecipP[i]),
      snowfallCm: round1(dSnow[i]),
      weatherCode: dCode[i] ?? null,
      gustMaxKmh: round(dGust[i]),
      uvMax: round1(dUv[i]),
      sunrise: dRise[i] ?? null,
      sunset: dSet[i] ?? null,
    }))
    .filter((day) => !todayKey || day.date >= todayKey);

  const nowSummitT = scoreHours[0]?.tempC ?? round1(toSummit(t2, "temp", iNow));
  const nowSummitW = scoreHours[0]?.windKmh ?? round(toSummit(ws, "wind", iNow));
  const freezingPrimary = cn("freezing_level_height") ?? round(fz[iNow]);
  // Nur wenn das Hauptmodell nichts liefert — siehe freezingLevelFallback.
  const freezingFb = freezingPrimary == null ? await freezingLevelFallback(mt.lat, mt.lon, revalidate) : null;
  const freezingLevelM = freezingPrimary ?? freezingFb?.m ?? null;
  const freezingLevelModel = freezingFb?.model ?? null;
  const snowLineM = freezingLevelM != null ? Math.max(0, freezingLevelM - 200) : null;
  const moon = moonPhase(days[0]?.date ?? times[iNow] ?? "2000-01-06");

  return {
    latitude: mt.lat,
    longitude: mt.lon,
    timezone: d.timezone || "UTC",
    gridElevationM,
    summitM: mt.summitM,
    now: {
      summitTempC: nowSummitT,
      summitApparentC: round1(feelsLike(nowSummitT, nowSummitW)),
      summitWindKmh: nowSummitW,
      summitGustKmh: round(wg[iNow]),
      windDir: round(wd[iNow]),
      valleyTempC: cn("temperature_2m") ?? round1(t2[iNow]),
      freezingLevelM,
      freezingLevelModel,
      snowLineM,
      snowDepthCm: cn("snow_depth") != null ? Math.round((cn("snow_depth") as number) * 100) : null,
      cloudCover: round(cn("cloud_cover") ?? cc[iNow]),
      humidity: round(cn("relative_humidity_2m") ?? rh[iNow]),
      uvIndex: round1(uv[iNow]),
      visibilityM: round(vis[iNow]),
      weatherCode: cn("weather_code") ?? wc[iNow] ?? null,
      isDay: c.is_day !== 0,
    },
    levels,
    scoreHours,
    days,
    recentSnowfallCm: sawSnow ? Math.round(recentSnowfallCm * 10) / 10 : null,
    moon: { illumination: moon.illumination, phaseIndex: moon.phaseIndex, age: moon.age },
  };
}
