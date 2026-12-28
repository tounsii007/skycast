// SERVER-ONLY: direct Open-Meteo forecast fetch for the SSR/ISR SEO weather
// pages. Unlike the client getForecast() (which self-hops through /api/forecast,
// unreachable at build time and origin-dependent), this hits Open-Meteo directly
// and lets Next cache the result via `next.revalidate` (ISR). Reuses the shared
// field lists + mapRawForecast so it can't drift from the rest of the app.
import { OM, applyOpenMeteoKey } from "@/app/api/_upstream";
import { localReverseGeocode } from "@/lib/revgeo-local";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { fetchMetNoForecast, fetchMetNoBriefs, fetchMetNoBriefsSparse } from "@/app/api/_metno";
import {
  FORECAST_CURRENT_VARS,
  FORECAST_HOURLY_VARS,
  FORECAST_DAILY_VARS,
  AIR_CURRENT_VARS,
  AIR_HOURLY_VARS,
  BRIEF_CURRENT_VARS,
  BRIEF_DAILY_VARS,
  HISTORY_DAILY_VARS,
} from "@/lib/open-meteo-fields";
import { assertForecastData, mapRawForecast, mapRawAir, mapBrief, type RawForecast, type RawAir, type CurrentBrief } from "@/lib/open-meteo";
import { blendForecastBody, FORECAST_MODELS } from "@/lib/forecast-blend";
import { mapHistory, type History, type RawHistory } from "@/lib/history";
import { ssrFetch } from "@/lib/server/upstream";
import { upstreamFailure, type UpstreamFailureStatus } from "@/lib/server/upstream-diagnostics";
import { boundedEnv, withRequestBudget } from "@/lib/server/request-budget";
import { isIanaZone } from "@/lib/intl-cache";
import { defaultSolarSystem, type SolarData, type SolarHour, type SolarDay, type SolarSatelliteObs } from "@/lib/solar";
import type { Forecast, AirQuality, GeoPlace } from "@/lib/types";
import { noteUpstreamOk, noteUpstreamThrottled, upstreamBlockedMs } from "./upstream-breaker";

/** Fetch + map the 16-day forecast for a coordinate, server-side, ISR-cached for
 *  `revalidate` seconds. Throws on a non-ok upstream so the page can render a
 *  graceful fallback / 404. */
export async function getForecastDirect(
  lat: number,
  lon: number,
  revalidate = 1800,
  /** The place's IANA zone from the DB. Open-Meteo's `timezone=auto` already returns the right
   *  one, but the MET Norway fallback below carries NO zone and gets stamped with a
   *  longitude-derived fixed offset ("Etc/GMT-9") — no half-hour zones, no DST, so the local
   *  clock reads up to 1.5 h wrong. Passing the real zone lets us override that. */
  tz?: string,
  /** Views that need an hourly and daily outlook can ask the fallback to fill an incomplete response. */
  isUsable?: (forecast: Forecast) => boolean,
): Promise<Forecast> {
  let partial: Forecast | undefined;
  return withRequestBudget(FORECAST_TOTAL_BUDGET_MS, async (budget) => {
    // Only a real geographic zone may override — "Etc/GMT-9" is exactly the guess we're fixing.
    const withTz = (fc: Forecast): Forecast => (isIanaZone(tz) ? { ...fc, timezone: tz! } : fc);
    const url = applyOpenMeteoKey(
      `${OM.forecast}?latitude=${lat}&longitude=${lon}` +
        `&current=${FORECAST_CURRENT_VARS}&hourly=${FORECAST_HOURLY_VARS}&daily=${FORECAST_DAILY_VARS}` +
        `&models=${FORECAST_MODELS}` + // multi-model blend (collapsed below) — also for SEO pages
        // 16, not 15: every title, description and FAQ answer on the site says "16-day forecast"
        // — 181 strings across 34 languages — while this asked for 15 and the pages rendered 15
        // rows under a 16-day heading. 16 is Open-Meteo's documented maximum, and the codebase
        // already assumed it elsewhere (long-range.ts and CityWeatherFallback both slice to 16).
        `&timezone=auto&forecast_days=16`,
    );
    // Skip Open-Meteo entirely while the circuit is open: it has already refused us repeatedly, and
    // the attempt costs an upstream round-trip before we reach the
    // MET Norway fallback that was going to serve this page anyway.
    if (upstreamBlockedMs("forecast") === 0) {
      try {
        const res = await ssrFetch(url, { revalidate, signal: budget.signal });
        // Collapse per-model keys → blended base keys before the (unchanged) mapper.
        if (res.ok) {
          const forecast = blendForecastBody(await res.json());
          assertForecastData(forecast);
          if (isUsable && !Number.isFinite(forecast.current.weather_code)) {
            // The common mapper defaults missing scalars to zero, which would imply clear skies.
            throw new Error("malformed_forecast");
          }
          noteUpstreamOk("forecast");
          const mapped = withTz(mapRawForecast({ ...forecast, _source: "open-meteo" }, Boolean(isUsable)));
          if (!isUsable || isUsable(mapped)) return mapped;
          upstreamFailure("ssr-forecast-open-meteo", "incomplete");
          partial = mapped;
        } else {
          upstreamFailure("ssr-forecast-open-meteo",
            res.headers?.get("x-upstream-failure") === "configuration" ? "configuration" : res.status);
        }
        if (res.status === 429) noteUpstreamThrottled(Number(res.headers.get("retry-after")), "forecast");
      } catch (error) {
        upstreamFailure("ssr-forecast-open-meteo", forecastFailure(error));
      }
    } else {
      upstreamFailure("ssr-forecast-open-meteo", "circuit_open");
    }
    // Open-Meteo down/throttled (429 — its keyless daily quota is easily exhausted) → MET Norway,
    // mapped into the same shape. This is the SOLE source for the whole city page, so a single
    // transient blip here would ISR-CACHE an empty page for the whole revalidate window (the "only
    // the title renders" bug). Retry transient MET Norway failures inside the shared deadline
    // with a short backoff — that turns a rare timeout under render-burst concurrency into a
    // populated page instead of a 30-min-cached empty one.
    let lastErr: unknown;
    const attempts = partial ? 1 : METNO_FALLBACK_TRIES;
    for (let attempt = 0; attempt < attempts; attempt++) {
      budget.signal.throwIfAborted();
      // Backoff WITH jitter so a synchronised render-burst (crawler / cache-warm) doesn't
      // retry in lockstep and re-collide on the same overloaded moment.
      if (attempt > 0) await budget.wait(180 * attempt + Math.floor(Math.random() * 140));
      try {
        // Give the LAST-RESORT fallback its OWN, more generous wall-clock budget: the tight
        // 4.5 s interactive cap is right for a live user call, but here a 30-min-cached EMPTY
        // page is far worse than an 8 s wait — so let MET Norway finish rather than abort it
        // early under burst-concurrency queueing (the "only the title renders" root cause).
        // Pass the real zone INTO the mapper, not just onto the result: met.no returns absolute
        // instants, and the mapper buckets them into daily min/max by local day. Given no zone it
        // falls back to a longitude-derived solar offset — which put Kiritimati (+14, but at
        // longitude -157°) and Tonga (+13, at -175°) a full DAY behind their real local date.
        // withTz() below only relabels the timezone field; by then the buckets are already wrong.
        const signal = AbortSignal.any([budget.signal, AbortSignal.timeout(METNO_SSR_TIMEOUT_MS)]);
        // A city page built during a provider incident should retry its short-lived
        // representation sooner than a complete primary-forecast response.
        const metno = await fetchMetNoForecast(lat, lon, signal, tz, isUsable ? 60 : undefined);
        const mapped = withTz(mapRawForecast(metno as unknown as RawForecast, Boolean(isUsable)));
        if (!isUsable || isUsable(mapped)) return mapped;
        upstreamFailure("ssr-forecast-met-norway", "incomplete");
        return partial ?? mapped;
      } catch (e) {
        upstreamFailure("ssr-forecast-met-norway", forecastFailure(e));
        if (e instanceof Error && "status" in e && e.status === 429) throw e;
        lastErr = e;
      }
    }
    throw lastErr; // both sources exhausted (extremely rare) — caller degrades gracefully
  }).catch((error: unknown) => {
    if (partial) return partial;
    throw error;
  });
}

function forecastFailure(error: unknown): UpstreamFailureStatus {
  if (error instanceof Error) {
    if ("status" in error && typeof error.status === "number") return error.status;
    if ("reason" in error && (error.reason === "circuit_open" || error.reason === "queue_timeout")) return error.reason;
    if (error.name === "TimeoutError") return "timeout";
    if (error instanceof SyntaxError || error.message === "malformed_forecast") return "invalid_payload";
  }
  return "network";
}

/** MET Norway is the reliable fallback when Open-Meteo is quota-throttled; retry it so a lone
 *  timeout under concurrency can't cache an empty city page. Env-tunable. */
const METNO_FALLBACK_TRIES = boundedEnv(process.env.METNO_FALLBACK_TRIES, 4, 1, 6);
/** Dedicated (longer) wall-clock budget for the SSR MET Norway fallback leg — the last line of
 *  defence before an empty ISR-cached page, so it gets more time than the interactive cap. */
const METNO_SSR_TIMEOUT_MS = boundedEnv(process.env.METNO_SSR_TIMEOUT_MS, 8000, 500, 15000);
// Includes Open-Meteo, MET Norway, JSON reads and every retry/backoff.
const FORECAST_TOTAL_BUDGET_MS = boundedEnv(process.env.SSR_FORECAST_BUDGET_MS, 10000, 1000, 20000);

/** Tiny promise delay for the fallback backoff. */
function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  signal?.throwIfAborted();
  return new Promise((resolve, reject) => {
    const abort = () => { clearTimeout(timer); reject(signal?.reason); };
    const timer = setTimeout(() => { signal?.removeEventListener("abort", abort); resolve(); }, ms);
    signal?.addEventListener("abort", abort, { once: true });
  });
}

/** SERVER-ONLY geocoding (mirrors the /api/geocode proxy, so it honours
 *  WEATHERVIO_BACKEND_ORIGIN) for SSR resolution of places that are NOT in the curated
 *  SEO dataset — e.g. a reverse-geocoded admin division like "délégation de Djerba –
 *  Midoun". Returns [] on any error so callers fall back gracefully (never throws). */
export async function geocodeDirect(query: string, language = "en", revalidate = 86400): Promise<GeoPlace[]> {
  const q = query.trim();
  if (q.length < 2 || q.length > 120) return [];
  const url = `${OM.geocode}?name=${encodeURIComponent(q)}&count=10&language=${encodeURIComponent(language)}&format=json`;
  // The geocode is the LAST-RESORT resolver for slugs the Java place tier misses (Intl-vs-DB
  // country-name mismatches like "congo-kinshasa", reverse-geocoded admin names, sub-dataset
  // hamlets). A single non-ok/throw here used to yield [] → notFound() → and Next ISR CACHES
  // that 404 for the whole revalidate window (the "localized page 404s but EN works" bug on
  // Kinshasa). Open-Meteo geocoding is per-minute rate-limited, so RETRY a transient failure
  // (non-ok OR throw) with a short backoff. A clean 200 with no matches is a genuine "unknown
  // place" and is returned immediately (no retry) so real 404s stay fast.
  for (let attempt = 0; attempt < GEOCODE_TRIES; attempt++) {
    if (attempt > 0) await sleep(200 * attempt + Math.floor(Math.random() * 120));
    try {
      // JEDER VERSUCH BRAUCHT EINEN EIGENEN CACHE-SCHLUESSEL — sonst wiederholt die Schleife
      // darueber nichts.
      //
      // `ssrFetch` reicht `next: { revalidate }` durch, und Next legt damit AUCH eine
      // Fehlantwort ab: eine 429 wird fuer das ganze Fenster ausgeliefert, ohne dass noch
      // eine Anfrage hinausgeht. Bei dieser Funktion sind das 86.400 Sekunden. Die drei
      // Versuche unten trafen bisher alle dieselbe Adresse, also denselben Eintrag — nach dem
      // ersten 429 holte keiner von ihnen mehr Daten, und `geocodeDirect` gab einen Tag lang
      // [] zurueck. Fuer die Ortsseiten heisst das: notFound(), und die ISR legt diese 404
      // ihrerseits ab.
      //
      // Gemessen am 20.09.2026 im Dev-Server: /api/geocode?q=marburg antwortete 200, waehrend
      // /de/weather/germany/marburg ueber Stunden 404 blieb — zwei Wege zur selben Quelle,
      // einer davon auf einer gespeicherten Absage festgefahren.
      //
      // `_retry` ist fuer Open-Meteo ein unbekannter Parameter und aendert an der Antwort
      // nichts; es macht den Versuch nur zu einem eigenen Eintrag. Die kurze Frist verhindert,
      // dass auch der Wiederholversuch fuer einen Tag festgeschrieben wird. Dasselbe Muster
      // steht in lib/api/places.ts, dort aus demselben Anlass.
      const tryUrl = attempt === 0 ? url : `${url}&_retry=${attempt}`;
      const res = await ssrFetch(tryUrl, { revalidate: attempt === 0 ? revalidate : GEOCODE_RETRY_REVALIDATE_S });
      if (res.headers.get("x-upstream-failure") === "configuration") break;
      if (!res.ok) continue; // transient (429/5xx) → retry
      const data = (await res.json()) as {
        results?: Array<{ id?: number; name: string; latitude: number; longitude: number; country?: string; country_code?: string; admin1?: string; timezone?: string; population?: number; feature_code?: string }>;
      };
      return (data.results ?? []).map((r) => ({
        id: r.id ?? 0,
        name: r.name,
        latitude: r.latitude,
        longitude: r.longitude,
        country: r.country ?? "",
        countryCode: r.country_code ?? "",
        admin1: r.admin1,
        timezone: r.timezone ?? "",
        population: r.population,
        featureCode: r.feature_code,
      }));
    } catch {
      /* circuit open / timeout → retry */
    }
  }
  return [];
}

/** Retries for the SSR geocode fallback — a transient 429 must not 404 (and then ISR-cache
 *  that 404) a real place the Java tier didn't resolve by slug. Env-tunable. */
const GEOCODE_TRIES = Number(process.env.GEOCODE_TRIES) > 0 ? Number(process.env.GEOCODE_TRIES) : 3;
/** Wie lange die Antwort eines WIEDERHOLversuchs gilt. Kurz: sie existiert, weil die erste
 *  Antwort ein Fehler war — nichts daran soll haften bleiben. */
const GEOCODE_RETRY_REVALIDATE_S = 60;

/** SERVER-ONLY reverse-geocode → the parent city / locality / region for a coordinate. Used to
 *  label a district with its parent city ("Höchst" → "Frankfurt am Main"). Returns null when the
 *  coordinate cannot be named, so callers degrade gracefully (no parent shown, no break).
 *
 *  This used to go out over HTTP to the BigDataCloud passthrough (`REVGEO`). That endpoint is
 *  client-only by their terms and our server IP is banned from it, so the call answered 400 every
 *  single time — silently, because the catch below turns any failure into "no parent". Two of
 *  these fire per compare-page render; at crawl volume that was ~12k dead round-trips a day, and
 *  the parent-city label was simply missing everywhere. It now reads the local place store, the
 *  same resolution /api/revgeo has used since the ban (see lib/revgeo-local.ts), Redis-cached for
 *  a week — the parent of a fixed coordinate does not change. */
export async function reverseGeocodeDirect(
  lat: number,
  lon: number,
  language = "en",
): Promise<{ city?: string; locality?: string; principalSubdivision?: string } | null> {
  return localReverseGeocode(lat, lon, language);
}

/** Open-Meteo air-quality fetch with a small retry — the air-quality API (AQI + the SOLE pollen
 *  source) is easily rate-limited (429), and a single failure otherwise ISR-caches an empty AQI /
 *  pollen page for the whole window. Retries a non-ok response OR a transient throw (circuit /
 *  timeout) with a short backoff; only throws once all attempts are exhausted. Env-tunable. */
const AIR_FETCH_TRIES = Number(process.env.AIR_FETCH_TRIES) > 0 ? Number(process.env.AIR_FETCH_TRIES) : 3;
/** Generic retry around ssrFetch for the single-source SEO fetchers whose upstream (the Open-Meteo
 *  forecast/air/archive endpoints) is per-minute rate-limited (429): a lone non-ok/throw otherwise
 *  ISR-caches an empty/unavailable page for the whole revalidate window. Retries a non-ok response
 *  OR a transient throw (circuit/timeout) with a short jittered backoff; throws `${label}_${status}`
 *  only once every attempt is exhausted (the caller then degrades to its "unavailable" UI). */
async function ssrFetchRetry(url: string, revalidate: number, label = "upstream", tries = AIR_FETCH_TRIES, signal?: AbortSignal): Promise<Response> {
  // The retry ladder is worth walking for a per-minute burst limit. It is worth nothing once the
  // upstream has cut us off for the day — then every attempt, and every backoff between them, is
  // spent to be refused again. This is the SSR half of the same circuit the /api routes use, and
  // it is where the seconds actually went: a cold city page took 10.5 s, a compare page 13.3 s.
  // Circuit keyed by `label` (air / history / snow / solar / …) so each single-source SEO family
  // fails independently — a throttled one never blocks the others.
  if (upstreamBlockedMs(label) > 0) throw new Error(`${label}_cooldown`);

  let lastStatus = "unreachable";
  for (let attempt = 0; attempt < tries; attempt++) {
    signal?.throwIfAborted();
    if (attempt > 0) await sleep(220 * attempt + Math.floor(Math.random() * 120), signal);
    try {
      const res = await ssrFetch(url, { revalidate, signal });
      if (res.ok) {
        noteUpstreamOk(label);
        return res;
      }
      lastStatus = String(res.status);
      if (res.headers.get("x-upstream-failure") === "configuration") break;
      if (res.status === 429) {
        noteUpstreamThrottled(Number(res.headers.get("retry-after")), label);
        // Re-check: this throttle may have been the one that tripped the circuit.
        if (upstreamBlockedMs(label) > 0) break;
      }
    } catch {
      signal?.throwIfAborted();
      /* circuit_open / timeout → retry */
    }
  }
  throw new Error(`${label}_${lastStatus}`);
}
/** Air-quality alias (keeps the `air_<status>` error contract the pollen/AQI pages + tests rely on). */
const fetchAirWithRetry = (url: string, revalidate: number, signal?: AbortSignal): Promise<Response> => ssrFetchRetry(url, revalidate, "air", AIR_FETCH_TRIES, signal);

/** Fetch + map the current air-quality (AQI, pollutants, pollen) for a coordinate,
 *  server-side, ISR-cached. Retries the rate-limited upstream; throws only if all attempts fail. */
export async function getAirQualityDirect(lat: number, lon: number, revalidate = 1800, signal?: AbortSignal): Promise<AirQuality> {
  const url = applyOpenMeteoKey(`${OM.air}?latitude=${lat}&longitude=${lon}&current=${AIR_CURRENT_VARS}&timezone=auto`);
  const res = await fetchAirWithRetry(url, revalidate, signal);
  const d = (await res.json()) as RawAir;
  return mapRawAir(d);
}

/** One hour of the air-quality trend (pollutants + US AQI). */
export interface AirHour {
  t: string; // ISO local hour, e.g. "2026-07-09T14:00"
  usAqi: number | null;
  pm25: number | null;
  pm10: number | null;
  ozone: number | null;
  no2: number | null;
  so2: number | null;
  co: number | null;
}
/** One hour of the European AQI (EAQI) trend — the CAMS dual-standard index, on its own longer window. */
export interface EuAqiPoint {
  t: string; // ISO local hour
  euAqi: number | null;
}
/** Per-allergen grains/m³ for one hour or one day (daily = that day's peak). */
export interface PollenPoint {
  key: string; // ISO hour ("…T14:00") for hours, or "YYYY-MM-DD" for days
  grass: number | null;
  birch: number | null;
  alder: number | null;
  mugwort: number | null;
  olive: number | null;
  ragweed: number | null;
}
/** Current air quality PLUS the hourly trend, the European AQI (dual standard) and a
 *  multi-day pollen outlook — the richer payload behind the SEO air-quality + pollen pages. */
export interface AirQualityExtended {
  current: AirQuality;
  /** Current European AQI (0–100+ CAMS scale), complementary to the US AQI in `current`. */
  euAqi: number | null;
  /** Hourly pollutant + US-AQI trend from the current hour forward (~24 h). */
  hours: AirHour[];
  /** Hourly European AQI (EAQI) from the current hour forward (~48 h) — the EU-standard trend. */
  euAqiHours: EuAqiPoint[];
  /** Hourly pollen from the current hour forward (~24 h) — today's rise/fall per allergen. */
  pollenHours: PollenPoint[];
  /** Per-day pollen PEAK per allergen (several days) — the pollen outlook. */
  pollenDays: PollenPoint[];
}

const finite = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);

interface RawAirHourly {
  time?: string[];
  us_aqi?: (number | null)[];
  european_aqi?: (number | null)[];
  pm2_5?: (number | null)[];
  pm10?: (number | null)[];
  ozone?: (number | null)[];
  nitrogen_dioxide?: (number | null)[];
  sulphur_dioxide?: (number | null)[];
  carbon_monoxide?: (number | null)[];
  alder_pollen?: (number | null)[];
  birch_pollen?: (number | null)[];
  grass_pollen?: (number | null)[];
  mugwort_pollen?: (number | null)[];
  olive_pollen?: (number | null)[];
  ragweed_pollen?: (number | null)[];
}

/** Air quality WITH the hourly trend, European AQI and a multi-day pollen outlook. One
 *  Open-Meteo call (current + hourly + forecast_days). Throws on a non-ok upstream, like
 *  getAirQualityDirect — callers already guard with try/catch and a graceful "no data" UI.
 *  Used by the SEO /air-quality and /pollen pages; the light current-only getAirQualityDirect
 *  still powers the city page's pollen-link probe. */
export async function getAirQualityExtended(lat: number, lon: number, revalidate = 1800): Promise<AirQualityExtended> {
  const url = applyOpenMeteoKey(
    `${OM.air}?latitude=${lat}&longitude=${lon}&current=${AIR_CURRENT_VARS},european_aqi&hourly=${AIR_HOURLY_VARS}&timezone=auto&forecast_days=4`,
  );
  // Open-Meteo's air-quality API (the SOLE pollen source — CAMS Europe; MET Norway has no pollen)
  // is easily rate-limited (429). A single non-ok used to throw → the pollen page rendered "keine
  // Pollendaten" and ISR-CACHED that empty page for the whole window, even for cities that DO have
  // pollen (e.g. Lahinch: grass 65 grains). The 429s are intermittent (some requests pass), so RETRY
  // with a short backoff turns a transient throttle into a populated page. (The Java om-air-pass
  // cache below de-dupes the rest so fewer requests reach Open-Meteo at all.)
  const res = await fetchAirWithRetry(url, revalidate);
  const d = (await res.json()) as RawAir & { current: { european_aqi?: number }; hourly?: RawAirHourly };
  const current = mapRawAir(d);
  const euAqi = finite(d.current?.european_aqi);

  const h = d.hourly ?? {};
  const times = h.time ?? [];
  // Start at the current hour: string-compare the truncated ISO hour (both are the API's
  // local timezone, so this stays correct without any Date math). Take the next 24 hours.
  const curHour = String(current.time).slice(0, 13);
  let start = times.findIndex((t) => t.slice(0, 13) >= curHour);
  if (start < 0) start = 0;
  const H = 24;
  const at = (arr: (number | null)[] | undefined, i: number): number | null => finite(arr?.[i]);

  const hours: AirHour[] = [];
  const pollenHours: PollenPoint[] = [];
  for (let i = start; i < Math.min(start + H, times.length); i++) {
    hours.push({
      t: times[i], usAqi: at(h.us_aqi, i), pm25: at(h.pm2_5, i), pm10: at(h.pm10, i),
      ozone: at(h.ozone, i), no2: at(h.nitrogen_dioxide, i), so2: at(h.sulphur_dioxide, i), co: at(h.carbon_monoxide, i),
    });
    pollenHours.push({
      key: times[i], grass: at(h.grass_pollen, i), birch: at(h.birch_pollen, i), alder: at(h.alder_pollen, i),
      mugwort: at(h.mugwort_pollen, i), olive: at(h.olive_pollen, i), ragweed: at(h.ragweed_pollen, i),
    });
  }

  // European AQI (EAQI) trend on a longer 48 h window — the EU-standard counterpart to the US-AQI
  // trend above, from the same fetch (hourly european_aqi was previously requested but unused).
  const EU_H = 48;
  const euAqiHours: EuAqiPoint[] = [];
  for (let i = start; i < Math.min(start + EU_H, times.length); i++) {
    euAqiHours.push({ t: times[i], euAqi: at(h.european_aqi, i) });
  }

  // Per-day pollen PEAK per allergen across the whole fetched window (today forward).
  const byDay = new Map<string, PollenPoint>();
  const bump = (row: PollenPoint, k: keyof Omit<PollenPoint, "key">, v: number | null) => {
    if (v == null) return;
    row[k] = row[k] == null ? v : Math.max(row[k] as number, v);
  };
  const todayDate = curHour.slice(0, 10);
  for (let i = 0; i < times.length; i++) {
    const day = times[i].slice(0, 10);
    if (day < todayDate) continue; // ignore any leading past hours
    let row = byDay.get(day);
    if (!row) { row = { key: day, grass: null, birch: null, alder: null, mugwort: null, olive: null, ragweed: null }; byDay.set(day, row); }
    bump(row, "grass", at(h.grass_pollen, i)); bump(row, "birch", at(h.birch_pollen, i)); bump(row, "alder", at(h.alder_pollen, i));
    bump(row, "mugwort", at(h.mugwort_pollen, i)); bump(row, "olive", at(h.olive_pollen, i)); bump(row, "ragweed", at(h.ragweed_pollen, i));
  }
  const pollenDays = [...byDay.values()].sort((a, b) => a.key.localeCompare(b.key)).slice(0, 4);

  return { current, euAqi, hours, euAqiHours, pollenHours, pollenDays };
}

// ─────────────────────────────────────────────────────────────────────────────
// Historical air-quality analysis (/air-quality-history/<country>/<city>).
// Open-Meteo's Air Quality API carries a multi-year reanalysis (European CAMS domain reaches back
// to 2013, the global domain to ~2022). We pull the last few complete calendar years of HOURLY
// pollutant data in one call and aggregate it SERVER-SIDE into compact climatology structures —
// monthly means (cleanest/worst months), a per-year series (trend + year comparison), an
// hour-of-day profile (typical peak hours) and a daily calendar — so the page ships small JSON
// instead of megabytes of hourly rows. Cities outside the European domain simply have fewer years
// of coverage (pre-2022 hours come back null and are dropped); the page reports the real window.
// ─────────────────────────────────────────────────────────────────────────────

/** Multi-year mean concentration per pollutant (µg/m³) plus the mean US AQI. null = no data. */
export interface PollutantMeans {
  pm25: number | null; pm10: number | null; o3: number | null;
  no2: number | null; so2: number | null; co: number | null; usAqi: number | null;
}
export interface AirYearStat { year: number; pm25: number | null; usAqi: number | null; samples: number; complete: boolean; }
export interface AirMonthStat { month: number; pm25: number | null; pm10: number | null; o3: number | null; usAqi: number | null; samples: number; }
export interface AirHourStat { hour: number; pm25: number | null; usAqi: number | null; }
export interface AirDayStat { date: string; pm25: number | null; usAqi: number | null; }
export interface AirTrend { slopePerYear: number; totalChange: number; pctChange: number; direction: "improving" | "worsening" | "steady"; r2: number; }
/** Aggregated multi-year air-quality climatology for one coordinate. */
export interface AirHistory {
  startDate: string; endDate: string;
  firstYear: number | null; lastYear: number | null; yearsWithData: number;
  totalDays: number; hoursSampled: number;
  overall: PollutantMeans;      // multi-year average of each pollutant (≈ long-run annual mean)
  yearly: AirYearStat[];        // one row per calendar year with data
  monthly: AirMonthStat[];      // 12 rows (climatology across all years)
  hourOfDay: AirHourStat[];     // 24 rows (typical diurnal cycle)
  calendar: AirDayStat[];       // up to the last 365 daily means (for the calendar heatmap)
  cleanestMonth: number | null; worstMonth: number | null; // 1–12, by PM2.5
  peakHour: number | null; cleanestHour: number | null;    // 0–23, by PM2.5
  trend: AirTrend | null;       // OLS over the yearly PM2.5 means (≥3 years)
}

/** Fetch a multi-year hourly pollutant window from Open-Meteo's Air Quality API and aggregate it
 *  into an {@link AirHistory}. Long ISR window by default (historical reanalysis is effectively
 *  static). Throws on a non-ok upstream, like the other air fetchers — callers guard + noindex. */
export async function getAirHistoryDirect(lat: number, lon: number, revalidate = 604800): Promise<AirHistory> {
  const now = new Date();
  const curYear = now.getUTCFullYear();
  const startYear = Math.max(2013, curYear - 5); // European domain reaches 2013; global ~2022 (nulls dropped)
  const startDate = `${startYear}-01-01`;
  const endDate = new Date(now.getTime() - 864e5).toISOString().slice(0, 10); // yesterday (reanalysis latency)
  // Only the pollutants the page actually renders (PM2.5/PM10/NO₂ for the WHO/EU panel, O₃ for the
  // dataset, US AQI for the calendar) — dropping the unshown SO₂/CO trims the multi-year payload by
  // ~30% (SO₂/CO simply aggregate to null). Keeps the response leaner for the fetch cache.
  const HOURLY = "pm2_5,pm10,ozone,nitrogen_dioxide,us_aqi";
  const url = applyOpenMeteoKey(
    `${OM.air}?latitude=${lat}&longitude=${lon}&hourly=${HOURLY}&start_date=${startDate}&end_date=${endDate}&timezone=auto`,
  );
  const res = await fetchAirWithRetry(url, revalidate);
  const h = ((await res.json()) as { hourly?: Record<string, (number | null)[] | string[]> }).hourly ?? {};
  const time = (h.time as string[] | undefined) ?? [];

  const PK = ["pm25", "pm10", "o3", "no2", "so2", "co", "usAqi"] as const;
  type PKey = (typeof PK)[number];
  const RAW: Record<PKey, string> = { pm25: "pm2_5", pm10: "pm10", o3: "ozone", no2: "nitrogen_dioxide", so2: "sulphur_dioxide", co: "carbon_monoxide", usAqi: "us_aqi" };
  const cols = PK.reduce((o, k) => { o[k] = (h[RAW[k]] as (number | null)[] | undefined) ?? []; return o; }, {} as Record<PKey, (number | null)[]>);

  type Acc = Record<PKey, { s: number; n: number }>;
  const newAcc = (): Acc => PK.reduce((o, k) => { o[k] = { s: 0, n: 0 }; return o; }, {} as Acc);
  const meanOf = (a: Acc, k: PKey): number | null => (a[k].n ? a[k].s / a[k].n : null);

  const overall = newAcc();
  const byYear = new Map<number, Acc>();
  const byMonth: Acc[] = Array.from({ length: 13 }, newAcc); // index 1..12
  const byHour: Acc[] = Array.from({ length: 24 }, newAcc);
  const byDate = new Map<string, { p: { s: number; n: number }; a: { s: number; n: number } }>();
  const daySet = new Set<string>();
  let hoursSampled = 0;

  for (let i = 0; i < time.length; i++) {
    const t = time[i];
    const pm25 = finite(cols.pm25[i]);
    // Coverage is keyed on PM2.5 — the headline pollutant and the one every domain reports.
    if (pm25 != null) { hoursSampled++; daySet.add(t.slice(0, 10)); }
    const year = Number(t.slice(0, 4));
    const month = Number(t.slice(5, 7));
    const hour = Number(t.slice(11, 13));
    let ya = byYear.get(year); if (!ya) { ya = newAcc(); byYear.set(year, ya); }
    for (const k of PK) {
      const v = finite(cols[k][i]);
      if (v == null) continue;
      overall[k].s += v; overall[k].n++;
      ya[k].s += v; ya[k].n++;
      if (month >= 1 && month <= 12) { byMonth[month][k].s += v; byMonth[month][k].n++; }
      if (hour >= 0 && hour <= 23) { byHour[hour][k].s += v; byHour[hour][k].n++; }
    }
    const pAqi = finite(cols.usAqi[i]);
    if (pm25 != null || pAqi != null) {
      const date = t.slice(0, 10);
      let dd = byDate.get(date); if (!dd) { dd = { p: { s: 0, n: 0 }, a: { s: 0, n: 0 } }; byDate.set(date, dd); }
      if (pm25 != null) { dd.p.s += pm25; dd.p.n++; }
      if (pAqi != null) { dd.a.s += pAqi; dd.a.n++; }
    }
  }

  const meansFrom = (a: Acc): PollutantMeans => ({
    pm25: meanOf(a, "pm25"), pm10: meanOf(a, "pm10"), o3: meanOf(a, "o3"),
    no2: meanOf(a, "no2"), so2: meanOf(a, "so2"), co: meanOf(a, "co"), usAqi: meanOf(a, "usAqi"),
  });

  const yearly: AirYearStat[] = [...byYear.entries()].sort((a, b) => a[0] - b[0])
    .map(([year, a]) => ({ year, pm25: meanOf(a, "pm25"), usAqi: meanOf(a, "usAqi"), samples: a.pm25.n, complete: year < curYear }))
    .filter((y) => y.samples > 0);

  const monthly: AirMonthStat[] = [];
  for (let m = 1; m <= 12; m++) {
    const a = byMonth[m];
    monthly.push({ month: m, pm25: meanOf(a, "pm25"), pm10: meanOf(a, "pm10"), o3: meanOf(a, "o3"), usAqi: meanOf(a, "usAqi"), samples: a.pm25.n });
  }
  const hourOfDay: AirHourStat[] = [];
  for (let hh = 0; hh < 24; hh++) hourOfDay.push({ hour: hh, pm25: meanOf(byHour[hh], "pm25"), usAqi: meanOf(byHour[hh], "usAqi") });

  const calendar: AirDayStat[] = [...byDate.entries()].sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, d]) => ({ date, pm25: d.p.n ? d.p.s / d.p.n : null, usAqi: d.a.n ? d.a.s / d.a.n : null }))
    .slice(-365);

  const monthWith = monthly.filter((m) => m.pm25 != null);
  const cleanestMonth = monthWith.length ? monthWith.reduce((a, b) => (b.pm25! < a.pm25! ? b : a)).month : null;
  const worstMonth = monthWith.length ? monthWith.reduce((a, b) => (b.pm25! > a.pm25! ? b : a)).month : null;
  const hourWith = hourOfDay.filter((x) => x.pm25 != null);
  const peakHour = hourWith.length ? hourWith.reduce((a, b) => (b.pm25! > a.pm25! ? b : a)).hour : null;
  const cleanestHour = hourWith.length ? hourWith.reduce((a, b) => (b.pm25! < a.pm25! ? b : a)).hour : null;

  // PM2.5 trend: ordinary-least-squares over the yearly means (needs ≥3 years to be meaningful).
  const pts = yearly.filter((y) => y.pm25 != null).map((y) => ({ x: y.year, y: y.pm25! }));
  let trend: AirTrend | null = null;
  if (pts.length >= 3) {
    const n = pts.length;
    const mx = pts.reduce((s, p) => s + p.x, 0) / n;
    const my = pts.reduce((s, p) => s + p.y, 0) / n;
    let sxy = 0, sxx = 0, syy = 0;
    for (const p of pts) { sxy += (p.x - mx) * (p.y - my); sxx += (p.x - mx) ** 2; syy += (p.y - my) ** 2; }
    const slope = sxx ? sxy / sxx : 0;
    const r2 = sxx && syy ? (sxy * sxy) / (sxx * syy) : 0;
    const totalChange = slope * (pts[n - 1].x - pts[0].x);
    const pctChange = pts[0].y ? (totalChange / pts[0].y) * 100 : 0;
    const direction = Math.abs(slope) < 0.15 ? "steady" : slope < 0 ? "improving" : "worsening";
    trend = { slopePerYear: slope, totalChange, pctChange, direction, r2 };
  }

  return {
    startDate, endDate,
    firstYear: yearly.length ? yearly[0].year : null,
    lastYear: yearly.length ? yearly[yearly.length - 1].year : null,
    yearsWithData: yearly.length,
    totalDays: daySet.size,
    hoursSampled,
    overall: meansFrom(overall),
    yearly, monthly, hourOfDay, calendar,
    cleanestMonth, worstMonth, peakHour, cleanestHour, trend,
  };
}

/** Mean PM2.5 (µg/m³) for a full calendar YEAR at MANY coordinates — one batched multi-coordinate
 *  Air Quality API call (chunked). Powers the city-comparison bars on the /air-quality-history
 *  page. Index-aligned with `points`; a point with no coverage → null. Never throws. */
export async function getAirAnnualMeans(
  points: Array<{ lat: number; lon: number }>,
  year: number,
  revalidate = 604800,
): Promise<(number | null)[]> {
  if (SKIP_DETAIL_PRERENDER || !points.length) return points.map(() => null);
  const CHUNK = 20; // historical hourly is heavy — keep chunks small
  const out: (number | null)[] = [];
  for (let i = 0; i < points.length; i += CHUNK) {
    const slice = points.slice(i, i + CHUNK);
    const lats = slice.map((p) => p.lat).join(",");
    const lons = slice.map((p) => p.lon).join(",");
    const url = applyOpenMeteoKey(
      `${OM.air}?latitude=${lats}&longitude=${lons}&hourly=pm2_5&start_date=${year}-01-01&end_date=${year}-12-31&timezone=auto`,
    );
    let arr: Array<{ hourly?: { pm2_5?: (number | null)[] } }> | null = null;
    try {
      // Retry the rate-limited upstream (this runs right after the heavy multi-year history fetch,
      // so a keyless free tier often 429s the first attempt) — same resilience as the other air calls.
      const res = await fetchAirWithRetry(url, revalidate);
      const data = (await res.json()) as { hourly?: { pm2_5?: (number | null)[] } } | Array<{ hourly?: { pm2_5?: (number | null)[] } }>;
      arr = Array.isArray(data) ? data : [data];
    } catch {
      /* dead upstream → nulls below */
    }
    for (let j = 0; j < slice.length; j++) {
      const v = arr?.[j]?.hourly?.pm2_5;
      if (!Array.isArray(v)) { out.push(null); continue; }
      let s = 0, n = 0;
      for (const x of v) { const f = finite(x); if (f != null) { s += f; n++; } }
      out.push(n ? s / n : null);
    }
  }
  return out;
}

/** One city's headline air reading for the AQI/pollen city-list buttons: the US AQI and the
 *  peak pollen grains across the 6 allergens (→ a risk rank on the pollen page). */
export interface AirBrief {
  usAqi: number | null;
  pollen: number | null;
}

/** Batched current AQI + pollen for MANY coordinates — Open-Meteo's air-quality API returns
 *  an index-aligned array per multi-coordinate call, so N cities cost ~1 request (chunked at
 *  100 for URL limits). Powers the "air quality by city" + worldwide link lists on the SEO
 *  air-quality/pollen pages. Never throws — a dead upstream or a gap → null for that point,
 *  so the lists degrade to plain links without a badge instead of failing the page. */
export async function getAirBriefs(
  points: Array<{ lat: number; lon: number }>,
  revalidate = 1800,
): Promise<(AirBrief | null)[]> {
  if (!points.length) return [];
  const CHUNK = 100;
  const POLLEN = ["grass_pollen", "birch_pollen", "alder_pollen", "mugwort_pollen", "olive_pollen", "ragweed_pollen"] as const;
  const out: (AirBrief | null)[] = [];
  for (let i = 0; i < points.length; i += CHUNK) {
    const slice = points.slice(i, i + CHUNK);
    const lats = slice.map((p) => p.lat).join(",");
    const lons = slice.map((p) => p.lon).join(",");
    const url = applyOpenMeteoKey(
      `${OM.air}?latitude=${lats}&longitude=${lons}&current=us_aqi,${POLLEN.join(",")}&timezone=auto`,
    );
    let arr: Array<{ current?: Record<string, number> }> | null = null;
    try {
      const res = await ssrFetch(url, { revalidate });
      if (res.ok) {
        const data = (await res.json()) as { current?: Record<string, number> } | Array<{ current?: Record<string, number> }>;
        arr = Array.isArray(data) ? data : [data];
      }
    } catch {
      /* dead upstream → nulls below */
    }
    for (let j = 0; j < slice.length; j++) {
      const c = arr?.[j]?.current;
      if (!c) { out.push(null); continue; }
      const pollen = POLLEN.reduce<number | null>((m, k) => {
        const v = finite(c[k]);
        return v == null ? m : m == null ? v : Math.max(m, v);
      }, null);
      out.push({ usAqi: finite(c.us_aqi), pollen });
    }
  }
  return out;
}

/** Batched CURRENT VISIBILITY (metres) for many coordinates. Visibility is an hourly Open-Meteo
 *  variable (no `current` field), so we request the hourly series plus a throwaway `current` var for
 *  its timestamp and pick the visibility at the current hour. Index-aligned with the input; null
 *  where unavailable. Never throws (dead upstream → all nulls). Powers the /weather-news fog ranking. */
export async function getFogBriefs(
  points: Array<{ lat: number; lon: number }>,
  revalidate = 1800,
): Promise<(number | null)[]> {
  if (!points.length) return [];
  const CHUNK = 100;
  const out: (number | null)[] = [];
  for (let i = 0; i < points.length; i += CHUNK) {
    const slice = points.slice(i, i + CHUNK);
    const lats = slice.map((p) => p.lat).join(",");
    const lons = slice.map((p) => p.lon).join(",");
    const url = applyOpenMeteoKey(
      `${OM.forecast}?latitude=${lats}&longitude=${lons}&current=temperature_2m&hourly=visibility&timezone=auto&forecast_days=1`,
    );
    let arr: Array<{ current?: { time?: string }; hourly?: { time?: string[]; visibility?: (number | null)[] } }> | null = null;
    try {
      const res = await ssrFetch(url, { revalidate });
      if (res.ok) {
        const data = (await res.json()) as { current?: { time?: string }; hourly?: { time?: string[]; visibility?: (number | null)[] } } | Array<{ current?: { time?: string }; hourly?: { time?: string[]; visibility?: (number | null)[] } }>;
        arr = Array.isArray(data) ? data : [data];
      }
    } catch {
      /* dead upstream → nulls below */
    }
    for (let j = 0; j < slice.length; j++) {
      const el = arr?.[j];
      const times = el?.hourly?.time ?? [];
      const vis = el?.hourly?.visibility ?? [];
      const now = el?.current?.time;
      // Match the current hour (Open-Meteo current.time may carry minutes; the hourly grid is on the hour).
      let idx = now ? times.indexOf(now) : -1;
      if (idx < 0 && now) {
        const nowHour = now.slice(0, 13);
        idx = times.findIndex((t) => typeof t === "string" && t.slice(0, 13) === nowHour);
      }
      if (idx < 0) idx = 0;
      const v = vis[idx];
      out.push(typeof v === "number" && Number.isFinite(v) ? v : null);
    }
  }
  return out;
}

/** Batched current-brief fetch for MANY coordinates — Open-Meteo returns an
 *  index-aligned array per multi-coordinate call, so N cities cost ~1 request
 *  (chunked at 200 to stay under its cap + URL limits). Index-aligned with the
 *  input. ISR-cached. Powers the /best-weather rankings + /compare pages without
 *  the per-city fan-out that triggers a 429. Throws on a non-ok upstream. */
export async function getBriefsDirect(
  points: Array<{ lat: number; lon: number }>,
  revalidate = 1800,
  signal?: AbortSignal,
): Promise<CurrentBrief[]> {
  if (SKIP_DETAIL_PRERENDER) return []; // Constrained-Build: keine Multi-Location-Fetches beim Prerender
  if (!points.length) return [];
  const CHUNK = 200;
  const out: CurrentBrief[] = [];
  for (let i = 0; i < points.length; i += CHUNK) {
    signal?.throwIfAborted();
    const slice = points.slice(i, i + CHUNK);
    const lats = slice.map((p) => p.lat).join(",");
    const lons = slice.map((p) => p.lon).join(",");
    const url = applyOpenMeteoKey(
      `${OM.forecast}?latitude=${lats}&longitude=${lons}` +
        `&current=${BRIEF_CURRENT_VARS}&daily=${BRIEF_DAILY_VARS}&timezone=auto&forecast_days=1`,
    );
    let arr: RawForecast[] | null = null;
    try {
      const res = await ssrFetch(url, { revalidate, signal });
      if (res.ok) {
        const data = (await res.json()) as RawForecast | RawForecast[];
        arr = Array.isArray(data) ? data : [data];
      }
    } catch {
      /* network error → MET Norway below */
    }
    if (!arr) {
      signal?.throwIfAborted();
      // Open-Meteo throttled → bounded per-point MET Norway fallback (the leading
      // contiguous run stays index-aligned with the caller's points), so the
      // /best-weather rankings + /compare populate under a 429 instead of going empty.
      const metno = await fetchMetNoBriefs(slice.map((p) => p.lat), slice.map((p) => p.lon), Math.min(slice.length, 30), 8, signal);
      if (!metno.length) throw new Error("briefs_429");
      arr = metno as unknown as RawForecast[];
    }
    for (const el of arr) out.push(mapBrief(el));
  }
  return out;
}

/** Best-effort briefs for a GRID of independent points (one per country / per city), where
 *  a gap is fine — returns `(CurrentBrief | null)[]`, index-aligned, with `null` for any
 *  point that could not be fetched. Open-Meteo multi-coordinate first (chunked); on a 429 it
 *  falls back to a per-point MET Norway sweep that tolerates gaps (does NOT truncate at the
 *  first failure) and is uncapped up to `metnoCap` — so the /countries + /country grids fill
 *  ~every tile instead of only the leading ~30. Never throws (a dead upstream → all nulls). */
export async function getBriefsSparse(
  points: Array<{ lat: number; lon: number }>,
  opts: { revalidate?: number; metnoCap?: number; metnoConcurrency?: number } = {},
): Promise<(CurrentBrief | null)[]> {
  const { revalidate = 1800, metnoCap = 400, metnoConcurrency = 12 } = opts;
  if (SKIP_DETAIL_PRERENDER) return points.map(() => null); // Constrained-Build: keine Multi-Location-Fetches beim Prerender
  if (!points.length) return [];
  const CHUNK = 200;
  const out: (CurrentBrief | null)[] = [];
  for (let i = 0; i < points.length; i += CHUNK) {
    const slice = points.slice(i, i + CHUNK);
    const lats = slice.map((p) => p.lat).join(",");
    const lons = slice.map((p) => p.lon).join(",");
    const url = applyOpenMeteoKey(
      `${OM.forecast}?latitude=${lats}&longitude=${lons}` +
        `&current=${BRIEF_CURRENT_VARS}&daily=${BRIEF_DAILY_VARS}&timezone=auto&forecast_days=1`,
    );
    let arr: (RawForecast | null)[] | null = null;
    try {
      const res = await ssrFetch(url, { revalidate });
      if (res.ok) {
        const data = (await res.json()) as RawForecast | RawForecast[];
        arr = Array.isArray(data) ? data : [data];
      }
    } catch {
      /* network error → MET Norway below */
    }
    if (!arr) {
      arr = (await fetchMetNoBriefsSparse(
        slice.map((p) => p.lat),
        slice.map((p) => p.lon),
        Math.min(slice.length, metnoCap),
        metnoConcurrency,
      )) as unknown as (RawForecast | null)[];
    }
    for (let j = 0; j < slice.length; j++) {
      const el = arr[j];
      out.push(el ? mapBrief(el) : null);
    }
  }
  return out;
}

/**
 * BELIEBIGE Open-Meteo-Felder fuer VIELE Koordinaten in EINER Anfrage — index-gleich,
 * luecken-tolerant, wirft nie.
 *
 * Warum das noch einmal neben getBriefsSparse steht: dieses traegt einen FESTEN Feldsatz
 * (BRIEF_CURRENT_VARS/BRIEF_DAILY_VARS), und die Vertikalen-Hubs brauchen je Hub einen anderen —
 * /solar-weather die Einstrahlungssumme, /fire-weather die Trockenheitsgeschichte der letzten
 * zehn Tage, /farming-weather die Bodentemperatur. Einzeln geholt waeren das 24 Anfragen je Hub
 * und Zwischenspeicher-Fenster (acht Hubs, 34 Sprachen); so ist es EINE je Hub, und weil der
 * Schluessel die Koordinaten plus die Felder sind, teilen sich alle 34 Sprachfassungen denselben
 * Abruf. Dieselbe Rechnung wie bei getMarineSparse.
 *
 * `query` ist der Teil der Abfrage OHNE latitude/longitude, z. B.
 * "current=soil_temperature_0cm&timezone=auto&forecast_days=1". Die Antwort kommt roh heraus;
 * das Lesen der Felder gehoert zum Aufrufer, der auch weiss, was er bestellt hat.
 *
 * KEIN MET-Norway-Rueckfall: der liefert diese Spezialfelder nicht. Faellt Open-Meteo aus,
 * stehen hier `null`-Eintraege, und der Hub zeigt seine Zeilen OHNE Wert — nicht mit Strich
 * und nicht mit Null.
 */
export async function getPointsSparse<T = Record<string, unknown>>(
  points: Array<{ lat: number; lon: number }>,
  query: string,
  revalidate = 1800,
): Promise<Array<T | null>> {
  if (SKIP_DETAIL_PRERENDER) return points.map(() => null);
  if (!points.length) return [];
  const CHUNK = 200;
  const out: Array<T | null> = [];
  for (let i = 0; i < points.length; i += CHUNK) {
    const slice = points.slice(i, i + CHUNK);
    const url = applyOpenMeteoKey(
      `${OM.forecast}?latitude=${slice.map((p) => p.lat).join(",")}&longitude=${slice.map((p) => p.lon).join(",")}&${query}`,
    );
    try {
      const res = await ssrFetch(url, { revalidate });
      if (!res.ok) {
        for (const _ of slice) out.push(null);
        continue;
      }
      const data = (await res.json()) as unknown;
      const arr = Array.isArray(data) ? data : [data];
      for (let k = 0; k < slice.length; k++) out.push((arr[k] as T | undefined) ?? null);
    } catch {
      for (const _ of slice) out.push(null);
    }
  }
  return out;
}

/**
 * Meereszustand fuer VIELE Koordinaten in EINER Anfrage — index-gleich, luecken-tolerant.
 *
 * Die Meeres-Schnittstelle nimmt dieselbe Mehrpunkt-Form wie die Vorhersage (komma-getrennte
 * latitude/longitude, Antwort als Array). Das ist der Unterschied zwischen „ein Aufruf je
 * Laender-Hub" und „einer je Strand": die Sammel-Hubs zeigen bis zu 65 Straende, und einzeln
 * geholt waeren das 65 Anfragen je Seite und Zwischenspeicher-Fenster.
 *
 * Wirft NIE: ein Punkt ohne Meeresgitter ist der Normalfall (Binnenland, Gitterrand), und
 * eine tote Quelle darf die Liste nicht mitnehmen — dann steht eben die Lufttemperatur.
 */
export interface MarineBrief {
  waterTemp: number | null;
  waveHeight: number | null;
  wavePeriod?: number | null;
}

export async function getMarineSparse(
  points: Array<{ lat: number; lon: number }>,
  revalidate = 1800,
): Promise<Array<MarineBrief | null>> {
  if (SKIP_DETAIL_PRERENDER) return points.map(() => null);
  if (!points.length) return [];
  const CHUNK = 200;
  const finite = (v: number | undefined) => (typeof v === "number" && Number.isFinite(v) ? v : null);
  const out: Array<MarineBrief | null> = [];
  for (let i = 0; i < points.length; i += CHUNK) {
    const slice = points.slice(i, i + CHUNK);
    const url = applyOpenMeteoKey(
      `${OM.marine}?latitude=${slice.map((p) => p.lat).join(",")}&longitude=${slice.map((p) => p.lon).join(",")}` +
        `&current=sea_surface_temperature,wave_height,wave_period&timezone=auto`,
    );
    try {
      const res = await ssrFetch(url, { revalidate });
      if (!res.ok) { out.push(...slice.map(() => null)); continue; }
      const data = (await res.json()) as unknown;
      const arr = Array.isArray(data) ? data : [data];
      for (let k = 0; k < slice.length; k++) {
        const c = (arr[k] as { current?: { sea_surface_temperature?: number; wave_height?: number; wave_period?: number } } | undefined)?.current;
        out.push(c ? { waterTemp: finite(c.sea_surface_temperature), waveHeight: finite(c.wave_height), wavePeriod: finite(c.wave_period) } : null);
      }
    } catch {
      out.push(...slice.map(() => null));
    }
  }
  return out;
}

export interface MarineNowDirect {
  waterTemp: number | null;
  waveHeight: number | null;
  wavePeriod: number | null;
}

/** Current sea state for a beach coordinate (sea-surface temperature + waves),
 *  server-side, ISR-cached. Returns nulls (not a throw) on a non-ok upstream —
 *  many inland/edge points have no marine grid, which is a normal "no data" case. */
export async function getMarineDirect(lat: number, lon: number, revalidate = 1800): Promise<MarineNowDirect> {
  try {
    const url = applyOpenMeteoKey(`${OM.marine}?latitude=${lat}&longitude=${lon}&current=sea_surface_temperature,wave_height,wave_period&timezone=auto`);
    const res = await ssrFetch(url, { revalidate });
    if (!res.ok) return { waterTemp: null, waveHeight: null, wavePeriod: null };
    const c = ((await res.json()) as { current?: Record<string, number> }).current ?? {};
    const fin = (v: number | undefined) => (typeof v === "number" && Number.isFinite(v) ? v : null);
    return { waterTemp: fin(c.sea_surface_temperature), waveHeight: fin(c.wave_height), wavePeriod: fin(c.wave_period) };
  } catch {
    return { waterTemp: null, waveHeight: null, wavePeriod: null };
  }
}

export interface MarineHourly {
  time: string[]; // hourly ISO (place-local; timezone=auto)
  seaTemp: Array<number | null>; // °C
  tide: Array<number | null>; // sea level vs MSL, m (the tidal curve)
  waveHeight: Array<number | null>; // m
}

/** Hourly sea-surface temperature + tide (sea level vs MSL) + waves for a beach
 *  coordinate — the data behind the /beach sea-temperature & tide curves. Returns null
 *  on a non-ok upstream or a point with no marine grid (many coasts have no tidal model,
 *  in which case `tide` is all-null and the caller hides that curve). */
export async function getMarineHourly(lat: number, lon: number, revalidate = 1800): Promise<MarineHourly | null> {
  try {
    const url = applyOpenMeteoKey(`${OM.marine}?latitude=${lat}&longitude=${lon}&hourly=sea_surface_temperature,wave_height,sea_level_height_msl&timezone=auto&forecast_days=2`);
    const res = await ssrFetch(url, { revalidate });
    if (!res.ok) return null;
    const h = ((await res.json()) as { hourly?: Record<string, Array<number | null> | string[]> }).hourly ?? {};
    const time = h.time as string[] | undefined;
    if (!Array.isArray(time) || !time.length) return null;
    const arr = (k: string) => (Array.isArray(h[k]) ? (h[k] as Array<number | null>) : []);
    return { time, seaTemp: arr("sea_surface_temperature"), tide: arr("sea_level_height_msl"), waveHeight: arr("wave_height") };
  } catch {
    return null;
  }
}

export interface SnowDirect {
  snowDepthCm: number | null;
  freshSnow7dCm: number;
  days: Array<{ date: string; snowfallCm: number; tempMax: number; tempMin: number; weatherCode: number }>;
  tempMax: number;
  tempMin: number;
  weatherCode: number;
  windSpeed: number; // km/h, current
  windGustMax: number; // km/h, day 0 peak gust
  freezingLevelM: number | null; // current freezing-level height (m) → the snow line
  isDay: boolean;
  elevationM: number | null; // model grid elevation (≈ the resort base), m
}

/** Snow report for a ski coordinate — current snow depth + the next 7 days of fresh
 *  snow, plus base/summit temps, wind and the freezing-level (snow line). Server-side,
 *  ISR-cached. Throws on a non-ok upstream. */
export async function getSnowDirect(lat: number, lon: number, revalidate = 1800): Promise<SnowDirect> {
  const url = applyOpenMeteoKey(
    `${OM.forecast}?latitude=${lat}&longitude=${lon}` +
      `&current=temperature_2m,weather_code,snow_depth,wind_speed_10m,freezing_level_height,is_day` +
      `&daily=snowfall_sum,temperature_2m_max,temperature_2m_min,weather_code,wind_gusts_10m_max&timezone=auto&forecast_days=7`,
  );
  const res = await ssrFetchRetry(url, revalidate, "snow");
  const d = (await res.json()) as {
    elevation?: number;
    current?: { temperature_2m?: number; weather_code?: number; snow_depth?: number; wind_speed_10m?: number; freezing_level_height?: number; is_day?: number };
    daily?: { time?: string[]; snowfall_sum?: number[]; temperature_2m_max?: number[]; temperature_2m_min?: number[]; weather_code?: number[]; wind_gusts_10m_max?: number[] };
  };
  const cur = d.current ?? {};
  const dl = d.daily ?? {};
  const times = dl.time ?? [];
  const days = times.map((date, i) => ({
    date,
    snowfallCm: Number.isFinite(dl.snowfall_sum?.[i]) ? (dl.snowfall_sum![i] as number) : 0,
    tempMax: Number.isFinite(dl.temperature_2m_max?.[i]) ? (dl.temperature_2m_max![i] as number) : 0,
    tempMin: Number.isFinite(dl.temperature_2m_min?.[i]) ? (dl.temperature_2m_min![i] as number) : 0,
    weatherCode: Number.isFinite(dl.weather_code?.[i]) ? (dl.weather_code![i] as number) : 0,
  }));
  const freshSnow7dCm = days.reduce((s, x) => s + x.snowfallCm, 0);
  return {
    // Open-Meteo snow_depth is in metres → cm.
    snowDepthCm: Number.isFinite(cur.snow_depth) ? Math.round((cur.snow_depth as number) * 100) : null,
    freshSnow7dCm: Math.round(freshSnow7dCm),
    days,
    tempMax: days[0]?.tempMax ?? Number(cur.temperature_2m ?? 0),
    tempMin: days[0]?.tempMin ?? Number(cur.temperature_2m ?? 0),
    weatherCode: Number(cur.weather_code ?? 0),
    windSpeed: Number.isFinite(cur.wind_speed_10m) ? Math.round(cur.wind_speed_10m as number) : 0,
    windGustMax: Number.isFinite(dl.wind_gusts_10m_max?.[0]) ? Math.round(dl.wind_gusts_10m_max![0] as number) : 0,
    freezingLevelM: Number.isFinite(cur.freezing_level_height) ? Math.round(cur.freezing_level_height as number) : null,
    isDay: cur.is_day !== 0,
    elevationM: Number.isFinite(d.elevation) ? Math.round(d.elevation as number) : null,
  };
}

/** Recent daily history (last 14–30 days) for a coordinate via the forecast
 *  endpoint's past_days look-back, server-side, ISR-cached. Reuses mapHistory so it
 *  matches the /history view. Throws on a non-ok upstream. */
export async function getHistoryDirect(lat: number, lon: number, days = 21, revalidate = 3600): Promise<History> {
  const d = Math.max(14, Math.min(30, Math.round(Number.isFinite(days) ? days : 21)));
  const url = applyOpenMeteoKey(
    `${OM.forecast}?latitude=${lat}&longitude=${lon}&daily=${HISTORY_DAILY_VARS}&past_days=${d}&forecast_days=1&timezone=auto`,
  );
  const res = await ssrFetchRetry(url, revalidate, "history");
  return mapHistory((await res.json()) as RawHistory);
}

// ─── Solar / PV irradiance (the /solar-weather view) ────────────────────────────────
// Forecast-model irradiance is worldwide (the global data layer); the Satellite Radiation
// API is layered on top where covered (Europe/Africa/Asia/Oceania) for the observed nowcast.

/** Open-Meteo Forecast API irradiance variables — hourly W/m² (mean of the preceding hour),
 *  plus the CLEAR-SKY reference so the page can quantify the cloud-caused loss. */
const SOLAR_HOURLY_VARS =
  "shortwave_radiation,shortwave_radiation_clear_sky,direct_normal_irradiance,diffuse_radiation,global_tilted_irradiance,cloud_cover,temperature_2m,is_day";
const SOLAR_DAILY_VARS = "shortwave_radiation_sum,sunshine_duration,daylight_duration";

const arr = (o: Record<string, unknown>, k: string): Array<number | null> =>
  Array.isArray(o[k]) ? (o[k] as Array<number | null>) : [];

/**
 * Clear-sky GHI (W/m²) from solar geometry — the Haurwitz elevation-only model,
 * GHI_c = 1098·sinα·exp(-0.059/sinα). Used as a FALLBACK reference when Open-Meteo's
 * `shortwave_radiation_clear_sky` series comes back null (the upstream has intermittently
 * stopped populating it), so the cloud-loss / clear-sky-index metrics keep working instead of
 * collapsing the whole page to "unavailable". `isoLocal` is Open-Meteo's local wall-clock
 * timestamp; `utcOffsetS` shifts it to true UTC so the sun position is longitude-correct.
 * Returns 0 when the sun is below the horizon. Accurate to ~±10% — ample for a cloud reference.
 */
function clearSkyGhi(lat: number, lon: number, isoLocal: string, utcOffsetS: number): number {
  const localMs = Date.parse(`${isoLocal}:00Z`); // parse the wall-clock as if it were UTC
  if (!Number.isFinite(localMs)) return 0;
  const u = new Date(localMs - utcOffsetS * 1000); // → true UTC instant
  const dayOfYear = Math.floor((u.getTime() - Date.UTC(u.getUTCFullYear(), 0, 0)) / 86_400_000);
  const utcHour = u.getUTCHours() + u.getUTCMinutes() / 60;
  const rad = Math.PI / 180;
  const b = rad * (360 / 365) * (dayOfYear - 81);
  const decl = 23.45 * Math.sin(b); // solar declination, deg
  const eot = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b); // equation of time, min
  const solarTime = utcHour + lon / 15 + eot / 60; // true solar time, h
  const hourAngle = 15 * (solarTime - 12); // deg
  const sinAlt =
    Math.sin(lat * rad) * Math.sin(decl * rad) +
    Math.cos(lat * rad) * Math.cos(decl * rad) * Math.cos(hourAngle * rad);
  if (sinAlt <= 0) return 0;
  return 1098 * sinAlt * Math.exp(-0.059 / sinAlt);
}

/** Solar irradiance + PV-relevant series for a coordinate, server-side and ISR-cached.
 *  Requests the plane-of-array (tilted) irradiance for the location's optimally-oriented
 *  reference array, so the page's yield estimate reflects a real fixed-tilt system rather
 *  than bare horizontal irradiance. Throws on a non-ok upstream so the caller can noindex a
 *  transient thin fallback (via getSolarCached). Satellite data is fetched separately and
 *  merged in — a satellite miss never fails the whole page. */
export async function getSolarDirect(lat: number, lon: number, revalidate = 1800, tz?: string): Promise<SolarData> {
  const sys = defaultSolarSystem(lat);
  const url = applyOpenMeteoKey(
    `${OM.forecast}?latitude=${lat}&longitude=${lon}` +
      `&hourly=${SOLAR_HOURLY_VARS}&daily=${SOLAR_DAILY_VARS}` +
      // Plane-of-array irradiance for the reference array; Open-Meteo azimuth is 0 = equator-facing.
      `&tilt=${sys.tilt}&azimuth=${sys.azimuth}` +
      `&timezone=auto&forecast_days=7`,
  );
  const res = await ssrFetchRetry(url, revalidate, "solar");
  const d = (await res.json()) as {
    elevation?: number;
    timezone?: string;
    utc_offset_seconds?: number;
    hourly?: Record<string, unknown>;
    daily?: Record<string, unknown>;
  };
  const utcOffsetS = Number.isFinite(d.utc_offset_seconds) ? (d.utc_offset_seconds as number) : 0;
  const h = d.hourly ?? {};
  const dl = d.daily ?? {};
  const times = Array.isArray(h.time) ? (h.time as string[]) : [];
  const ghi = arr(h, "shortwave_radiation");
  const ghiClear = arr(h, "shortwave_radiation_clear_sky");
  const dni = arr(h, "direct_normal_irradiance");
  const dhi = arr(h, "diffuse_radiation");
  const gti = arr(h, "global_tilted_irradiance");
  const cc = arr(h, "cloud_cover");
  const temp = arr(h, "temperature_2m");
  const isDay = arr(h, "is_day");
  const hours: SolarHour[] = times.map((t, i) => {
    const day = isDay[i] === 1;
    // Prefer the upstream clear-sky series; when it is null (Open-Meteo has intermittently stopped
    // populating shortwave_radiation_clear_sky) fall back to the modelled clear-sky so the
    // cloud-loss / clear-sky-index metrics survive instead of collapsing the page.
    const clear = ghiClear[i] ?? (day ? Math.round(clearSkyGhi(lat, lon, t, utcOffsetS)) : 0);
    return {
    time: t,
    ghi: ghi[i] ?? null,
    ghiClear: clear,
    dni: dni[i] ?? null,
    dhi: dhi[i] ?? null,
    gti: gti[i] ?? null,
    cloudCover: cc[i] ?? null,
    temperature: temp[i] ?? null,
    isDay: day,
    };
  });

  const dTimes = Array.isArray(dl.time) ? (dl.time as string[]) : [];
  const swSum = arr(dl, "shortwave_radiation_sum");
  const sun = arr(dl, "sunshine_duration");
  const daylt = arr(dl, "daylight_duration");
  const days: SolarDay[] = dTimes.map((date, i) => ({
    date,
    shortwaveSumMj: swSum[i] ?? null,
    sunshineSeconds: sun[i] ?? null,
    daylightSeconds: daylt[i] ?? null,
  }));

  // Layer the observed satellite nowcast on top where the region is covered (never fatal).
  const satellite = await getSatelliteRadiationDirect(lat, lon, hours, revalidate);

  return {
    latitude: lat,
    longitude: lon,
    timezone: d.timezone || tz || "UTC",
    elevationM: Number.isFinite(d.elevation) ? Math.round(d.elevation as number) : null,
    hours,
    days,
    satellite,
  };
}

/** Fixed multi-year ERA5 window for the solar climatology. Fixed dates keep the (heavy) archive
 *  call ISR-cache-stable; three recent full years smooth year-to-year weather variability. */
const SOLAR_CLIMO_START = "2021-01-01";
const SOLAR_CLIMO_END = "2023-12-31";
const MJ_PER_M2_TO_KWH = 1 / 3.6;

/**
 * Multi-year monthly GHI climatology for a coordinate, from the ERA5 archive (one call:
 * daily shortwave_radiation_sum over three fixed years → typical daily GHI per calendar month,
 * kWh/m²/day). Feeds estimateClimatology() for the typical-output + annual-yield panel. Long ISR
 * window — reanalysis is static. Returns null on failure so the panel simply hides. Never throws.
 */
export async function getSolarClimatologyDirect(
  lat: number,
  lon: number,
  revalidate = 2_592_000,
): Promise<{ years: number; monthlyGhiKwh: (number | null)[] } | null> {
  try {
    const url = applyOpenMeteoKey(
      `${OM.archive}?latitude=${lat}&longitude=${lon}` +
        `&start_date=${SOLAR_CLIMO_START}&end_date=${SOLAR_CLIMO_END}` +
        `&daily=shortwave_radiation_sum&timezone=auto`,
    );
    const res = await ssrFetch(url, { revalidate, timeoutMs: 20_000 });
    if (!res.ok) return null;
    const d = (await res.json()) as { daily?: { time?: string[]; shortwave_radiation_sum?: (number | null)[] } };
    const time = d.daily?.time ?? [];
    const sw = d.daily?.shortwave_radiation_sum ?? [];
    if (time.length < 300) return null;
    const monthSum = new Array(12).fill(0);
    const monthN = new Array(12).fill(0);
    const years = new Set<number>();
    for (let i = 0; i < time.length; i++) {
      const v = sw[i];
      if (v == null || !Number.isFinite(v)) continue;
      const m = Number(time[i].slice(5, 7)) - 1;
      if (m < 0 || m > 11) continue;
      monthSum[m] += v * MJ_PER_M2_TO_KWH; // MJ/m² → kWh/m²
      monthN[m] += 1;
      years.add(Number(time[i].slice(0, 4)));
    }
    const monthlyGhiKwh = monthSum.map((s, i) => (monthN[i] > 0 ? s / monthN[i] : null));
    if (monthlyGhiKwh.some((v) => v == null)) return null; // need all 12 months to be honest
    return { years: years.size, monthlyGhiKwh };
  } catch {
    return null;
  }
}

/** Recent satellite-OBSERVED irradiance (last ~24 h) merged against the forecast series at the
 *  same timestamps, for the observed-vs-forecast nowcast. Returns null when the region has no
 *  satellite coverage (e.g. North America) or the upstream is unavailable — the page then simply
 *  shows the forecast-model reading without the observed panel. Never throws. */
async function getSatelliteRadiationDirect(
  lat: number,
  lon: number,
  forecastHours: SolarHour[],
  revalidate = 1800,
): Promise<SolarSatelliteObs[] | null> {
  try {
    const url = applyOpenMeteoKey(
      `${OM.satellite}?latitude=${lat}&longitude=${lon}` +
        `&hourly=shortwave_radiation,shortwave_radiation_clear_sky&models=satellite_radiation_seamless` +
        `&past_days=1&forecast_days=1&timezone=auto`,
    );
    const res = await ssrFetch(url, { revalidate });
    if (!res.ok) return null;
    const d = (await res.json()) as { hourly?: Record<string, unknown> };
    const h = d.hourly ?? {};
    const times = Array.isArray(h.time) ? (h.time as string[]) : [];
    if (!times.length) return null;
    const ghi = arr(h, "shortwave_radiation");
    const ghiClear = arr(h, "shortwave_radiation_clear_sky");
    // Index the forecast GHI by timestamp so the observed/forecast overlap can be compared.
    const fcByTime = new Map(forecastHours.map((x) => [x.time, x.ghi]));
    const obs: SolarSatelliteObs[] = times.map((t, i) => ({
      time: t,
      ghi: ghi[i] ?? null,
      ghiClear: ghiClear[i] ?? null,
      forecastGhi: fcByTime.get(t) ?? null,
    }));
    // A satellite grid with no real irradiance anywhere (all-null) = effectively uncovered.
    return obs.some((o) => typeof o.ghi === "number" && Number.isFinite(o.ghi)) ? obs : null;
  } catch {
    return null;
  }
}
