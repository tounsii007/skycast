"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter, usePathname } from "next/navigation";
import { m as motion } from "framer-motion";
import { CloudRain, Cloudy, Thermometer, Wind } from "lucide-react";
import {
  getCurrentAndDailyForCoords,
  getDailyForCoords,
  getGridSampleWithDaily,
  type DailyPoint,
  type GridPoint,
  type PointNow,
} from "@/lib/open-meteo";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { resolveCountry, type CountryShape } from "@/lib/geo/topojson";
import { citiesOf, pickInitialCountry, spreadCities, COUNTRY_CODES } from "@/lib/country-geo";
import { pinnedCitiesOf, curatedCitiesOf, mergePinned } from "@/lib/pinned-cities";
import { OUTLOOK_LAYERS, cloudFromCode, layerSpec, type OutlookLayer } from "@/lib/outlook-layers";
import type { City } from "@/lib/world-cities";
import { CountryPicker } from "./CountryPicker";
import { DaySelector } from "./DaySelector";
import { OutlookStrip, type OutlookDay } from "./OutlookStrip";
import { OutlookSummary } from "./OutlookSummary";
import { Skeleton } from "@/components/ui/Skeleton";
import { Tip } from "@/components/ui/chart-tooltip";
import { ErrorState } from "@/components/ui/ErrorState";
import { CardEdge } from "@/components/ui/CardEdge";
import { StaleBadge } from "@/components/ui/StaleBadge";
import { lkgGet, lkgSet } from "@/lib/lkg";
import { DAY_SLUGS } from "@/lib/seo/outlook-route";

// The full derived panel payload — cached as last-known-good so a rate-limited
// upstream serves the previous country snapshot (flagged stale) instead of blanking.
interface OutlookBundle {
  shape: CountryShape | null;
  cities: City[];
  grid: GridPoint[];
  gridSize: number;
  dayFields: Record<OutlookLayer, number[][]>;
  cityVals: Record<OutlookLayer, number[][]>;
  cityField: PointNow[][];
  outlook: OutlookDay[];
}

const CC_KEY = "weathervio.outlookCountry";

/** Icon per outlook field layer (matches the /weather-map overlay switcher's icons). */
const LAYER_ICON: Record<OutlookLayer, typeof CloudRain> = {
  temp: Thermometer,
  precip: CloudRain,
  clouds: Cloudy,
  wind: Wind,
};

// URL day segment ↔ selected-day index. The map shows 3 days (today / tomorrow /
// +2), so the route reads /16-day-forecast/<cc>/<day> e.g. /16-day-forecast/tn/tomorrow.
// Defined in lib/seo/outlook-route so the server routes can 404 an invalid day without
// pulling this client module in; re-exported here for the existing call sites.
export { DAY_SLUGS } from "@/lib/seo/outlook-route";
function daySlugToIndex(slug: string | undefined): number {
  const i = (DAY_SLUGS as readonly string[]).indexOf((slug ?? "").toLowerCase());
  return i >= 0 ? i : 0;
}
/** Uppercase ISO-2 if it's a renderable country, else null (invalid/missing). */
function normCc(s: string | undefined | null): string | null {
  const u = (s ?? "").toUpperCase();
  return COUNTRY_CODES.includes(u) ? u : null;
}

// CountryMap is a heavy client-only canvas (window/document, requestAnimationFrame,
// per-pixel IDW raster). Code-split it so its weight stays out of the shared
// chunk and only loads with the /16-day-forecast view; `ssr: false` since it touches the
// DOM directly. The fallback mirrors the in-panel loading Skeleton (the parent
// only mounts it once `hasData`, so this rarely shows — but stays seamless).
const CountryMap = dynamic(() => import("./CountryMap").then((m) => m.CountryMap), {
  ssr: false,
  loading: () => <Skeleton className="absolute inset-0 rounded-3xl" />,
});

// One retry (not the default 3) for the heavy 429-prone grid calls — they degrade to
// the cached/stale snapshot, so a long retry-backoff would only delay that fallback.
const OUTLOOK_GRID_RETRIES = 1;
const freshFields = (): Record<OutlookLayer, number[][]> => ({
  temp: [],
  precip: [],
  clouds: [],
  wind: [],
});

function gridN(frame: CountryShape["frame"]): number {
  const span = Math.max(frame.maxLat - frame.minLat, frame.maxLon - frame.minLon);
  if (span > 22) return 10;
  if (span < 4) return 7;
  return 9;
}

export function OutlookView({ routeCc, routeDay }: { routeCc?: string; routeDay?: string }) {
  const { place, units } = useLocation();
  const { t, code } = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  // Preserve the CURRENT URL's language prefix on every client navigation. Without this, a visitor
  // on /<lang>/weather-map-forecast was bounced to the un-prefixed (English) country route — losing
  // their language. Bare routes have no prefix and stay bare. (seg is the lang only when it's a real
  // SEO lang, so /weather-map-forecast/de — where "de" is the COUNTRY — is untouched.)
  const seg = pathname.split("/")[1] ?? "";
  const langPrefix = isSeoLang(seg) ? `/${seg}` : "";

  // The URL is the source of truth: /16-day-forecast/<cc>/<day>. Country + day are
  // derived from the route params (so links and back/forward just work).
  const validCc = normCc(routeCc);
  const selectedDay = daySlugToIndex(routeDay);

  // Seed cc SSR-deterministically: the validated route country, else the detected one.
  // localStorage is read only AFTER mount to avoid a hydration mismatch.
  const [fallbackCc, setFallbackCc] = useState<string>(() => validCc ?? pickInitialCountry(place.countryCode));
  const cc = validCc ?? fallbackCc;

  /**
   * THE HUB STAYS ON ITS OWN URL.
   *
   * This effect used to `router.replace()` the bare /weather-map-forecast onto
   * /weather-map-forecast/<saved-or-detected-cc>/today. It read as a convenience; what it
   * actually did was rewrite the hub's <head> in place. A client-side navigation does not
   * reload the document — Next mounts the country route's metadata alongside the hub's, so a
   * crawler that executes JS (Google does, and so does Ahrefs) sees the merged head. Measured
   * in a live browser on 31.08.2026, /weather-map-forecast ended up with TWO <title> and TWO
   * <link rel="canonical"> — the second naming /weather-map-forecast/de. Ahrefs recorded the
   * same shape from a US exit node and marked the page non-indexable.
   *
   * That page carries 5.011 internal inlinks — every page in the crawl links it — so the hub
   * was handing its whole share of the internal link graph to a URL it then disavowed, and
   * declaring itself unfit for the index while doing it.
   *
   * The country still resolves: `cc` above already falls back to the saved/detected country,
   * so the hub renders that country's map without touching the URL. Only a real user action
   * (selectCountry / selectDay) navigates now, which is what history and canonical tags are
   * for. The saved country is read here purely as STATE.
   */
  useEffect(() => {
    if (validCc) return;
    let active = true;
    // External storage may be unavailable. Defer restoration until after hydration.
    queueMicrotask(() => {
      if (!active) return;
      try {
        const resolved = normCc(localStorage.getItem(CC_KEY));
        if (resolved) setFallbackCc(resolved);
      } catch { /* retain the detected country */ }
    });
    return () => { active = false; };
  }, [validCc]);

  // Pick a country → persist + navigate (the new URL re-seeds cc and refetches).
  const selectCountry = (next: string) => {
    try {
      localStorage.setItem(CC_KEY, next.toUpperCase());
    } catch {
      /* ignore */
    }
    setFallbackCc(next.toUpperCase()); // instant feedback; the route confirms it
    router.push(`${langPrefix}/weather-map-forecast/${next.toLowerCase()}/${DAY_SLUGS[selectedDay]}`);
  };
  // Switch day → replace the URL (no history spam); no refetch (data has 3 days).
  const selectDay = (i: number) => {
    router.replace(`${langPrefix}/weather-map-forecast/${cc.toLowerCase()}/${DAY_SLUGS[i] ?? DAY_SLUGS[0]}`);
  };

  const [shape, setShape] = useState<CountryShape | null>(null);
  const [grid, setGrid] = useState<GridPoint[]>([]);
  const [gridSize, setGridSize] = useState(0); // n for the row-major n×n grid
  const [cities, setCities] = useState<City[]>([]);
  // Per-day, per-LAYER grid field (each is 3 days × gridLen) + per-pill conditions.
  const [dayFields, setDayFields] = useState<Record<OutlookLayer, number[][]>>(freshFields);
  const [layer, setLayer] = useState<OutlookLayer>("temp");
  const [cityField, setCityField] = useState<PointNow[][]>([]);
  // Per-city, per-LAYER pill VALUE (3 days × cities) — what each pill prints for
  // the active layer (temp °, precip %, cloud %, wind km/h).
  const [cityVals, setCityVals] = useState<Record<OutlookLayer, number[][]>>(freshFields);
  const [outlook, setOutlook] = useState<OutlookDay[]>([]);
  // selectedDay is derived from the route (see above), not local state.
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false); // real upstream failure (≠ no-silhouette)
  const [staleTs, setStaleTs] = useState<number | null>(null); // serving cached snapshot
  const [retryNonce, setRetryNonce] = useState(0); // bump → re-run the data effect
  const reqRef = useRef(0);
  const sampleCity = error ? citiesOf(cc)[0] : undefined;

  useEffect(() => {
    const reqId = ++reqRef.current;
    const ctrl = new AbortController();
    queueMicrotask(() => {
    if (ctrl.signal.aborted) return;
    setError(false);
    const memKey = `outlook:${cc}`;
    // Apply a (fresh or cached/stale) bundle to the panel state.
    const applyBundle = (b: OutlookBundle) => {
      setShape(b.shape);
      setCities(b.cities);
      setGrid(b.grid);
      setGridSize(b.gridSize);
      setDayFields(b.dayFields);
      setCityVals(b.cityVals);
      setCityField(b.cityField);
      setOutlook(b.outlook);
    };
    // Proactive stale-while-revalidate: if a cached snapshot for THIS country exists,
    // show it INSTANTLY and revalidate in the background — so a repeat visit (or a
    // rate-limited Open-Meteo, where the grid calls 429 and retry with backoff) never
    // makes the user wait behind the heatmap skeleton. No snapshot → clear + skeleton
    // (a genuine first-ever load of this country).
    const warm = lkgGet<OutlookBundle>(memKey);
    if (warm) {
      applyBundle(warm.data);
      setStaleTs(warm.ts);
      setLoading(false);
    } else {
      setLoading(true);
      // Clear so the panel never shows the old country/day under a new shape.
      setGrid([]);
      setDayFields(freshFields());
      setCityField([]);
      setCityVals(freshFields());
    }
    (async () => {
      try {
        const sh = await resolveCountry(cc, localizedCountry(cc, "en", cc));
        if (reqRef.current !== reqId) return;
        setShape(sh);
        if (!sh) {
          // Genuine "this country has no 110m silhouette" — not an error.
          setCities([]);
          setOutlook([]);
          setStaleTs(null);
          return;
        }
        const span = Math.max(sh.frame.maxLat - sh.frame.minLat, sh.frame.maxLon - sh.frame.minLon);
        const top = citiesOf(cc).slice(0, 120);
        const minDeg = span / 22 || 0.18;
        // Pool order = ANCHORS first (CountryMap pins its leading ~5 so the big
        // cities stay put), then the rotation set. Anchors = the ~5 biggest,
        // well-spread cities. Then force-include the iconic PINNED places (Djerba…)
        // and a curated REGIONAL set (e.g. for TN/DE: Tozeur, Médenine, Husum,
        // Zwickau…) so the label rotation cycles a richer, region-spread set —
        // topped up with population-spread fill and capped. Data is fetched once;
        // CountryMap rotates which non-overlapping subset is labelled.
        const big = spreadCities(top, 5, span / 4 || 0.5);
        const pinned = pinnedCitiesOf(cc);
        const curated = curatedCitiesOf(cc);
        const forced = mergePinned(big, mergePinned(pinned, curated, minDeg), minDeg);
        const fill = spreadCities(top, 24, minDeg);
        const iconCities = mergePinned(forced, fill, minDeg).slice(0, 34);
        const sample = spreadCities(top, 5, span / 3 || 0.5);
        const { minLat, maxLat, minLon, maxLon } = sh.frame;
        const n = gridN(sh.frame);
        // SAME row-major n×n coords getGridSample uses — for an index-aligned
        // daily temperature field (no new open-meteo function needed).
        const iconLats = iconCities.map((c) => c.lat);
        const iconLons = iconCities.map((c) => c.lon);
        // 3 requests instead of 5: the grid's current + daily fields are folded
        // into ONE call (halving the heavy ~n×n request), the icon cities'
        // current + daily into one, plus the national-aggregation sample. Far
        // more resilient to Open-Meteo rate-limiting (the all-countries concern).
        // Cap each at ONE retry (not the default 3): these are heavy, 429-prone calls
        // that already degrade to the cached/stale snapshot, so a long retry-backoff
        // (which can honour an 8s Retry-After × 3 → tens of seconds) would just make
        // the user wait instead of falling back fast.
        const [gridRes, iconRes, daily] = await Promise.all([
          getGridSampleWithDaily(minLat, maxLat, minLon, maxLon, n, 3, ctrl.signal, OUTLOOK_GRID_RETRIES),
          getCurrentAndDailyForCoords(iconLats, iconLons, 3, ctrl.signal, OUTLOOK_GRID_RETRIES),
          getDailyForCoords(sample.map((c) => c.lat), sample.map((c) => c.lon), 3, ctrl.signal, OUTLOOK_GRID_RETRIES),
        ]);
        if (reqRef.current !== reqId) return;
        const g = gridRes.grid;
        const gridDaily = gridRes.daily;
        const now = iconRes.now;
        const cityDaily = iconRes.daily;
        setCities(iconCities);
        setGrid(g);
        setGridSize(n);

        // Per-grid fields for EACH layer, 3 days × gridLen, index-aligned with the
        // grid. Temp/precip/wind come from the daily endpoint (afternoon-high
        // convention); clouds are derived from the daily weather code (Open-Meteo
        // has no daily cloud aggregate). Each null-guards to the live current
        // sample so a data gap never paints a spurious 0.
        const gLen = g.length;
        const fieldFor = (pick: (dp: (typeof gridDaily)[number][number] | undefined, gp: GridPoint | undefined) => number): number[][] =>
          [0, 1, 2].map((d) => Array.from({ length: gLen }, (_, k) => pick(gridDaily[k]?.[d], g[k])));
        const dayFieldsVal: Record<OutlookLayer, number[][]> = {
          temp: fieldFor((dp, gp) => dp?.tempMax ?? gp?.temperature ?? 0),
          precip: fieldFor((dp) => dp?.precipProb ?? 0),
          clouds: fieldFor((dp, gp) => (dp ? cloudFromCode(dp.weatherCode) : (gp?.cloudCover ?? 0))),
          wind: fieldFor((dp, gp) => dp?.windMax ?? gp?.windSpeed ?? 0),
        };
        setDayFields(dayFieldsVal);

        // Three per-pill condition fields (afternoon → isDay true). Fall back to
        // the live current reading where the daily endpoint has no value.
        const pillField: PointNow[][] = [0, 1, 2].map((d) =>
          iconCities.map((_, i) => {
            const dp = cityDaily[i]?.[d];
            return dp && dp.tempMax != null
              ? { temperature: dp.tempMax, weatherCode: dp.weatherCode, isDay: true }
              : (now[i] ?? { temperature: 0, weatherCode: 0, isDay: true });
          }),
        );

        // Per-city, per-layer pill VALUE — so a pill prints km/h on the wind layer,
        // % on precip/clouds, ° on temp (index-aligned with iconCities).
        const cityValFor = (pick: (dp: DailyPoint | undefined, i: number) => number): number[][] =>
          [0, 1, 2].map((d) => iconCities.map((_, i) => pick(cityDaily[i]?.[d], i)));
        const cityValsVal: Record<OutlookLayer, number[][]> = {
          temp: cityValFor((dp, i) => dp?.tempMax ?? now[i]?.temperature ?? 0),
          precip: cityValFor((dp) => dp?.precipProb ?? 0),
          clouds: cityValFor((dp, i) => cloudFromCode(dp?.weatherCode ?? now[i]?.weatherCode ?? 0)),
          wind: cityValFor((dp) => dp?.windMax ?? 0),
        };
        setCityVals(cityValsVal);
        setCityField(pillField);

        // National outlook: min of mins, max of maxes, most-severe code per day.
        const dayCount = daily.length ? Math.min(3, ...daily.map((d) => d.length)) : 0;
        const agg: OutlookDay[] = [];
        for (let i = 0; i < dayCount; i++) {
          let lo = Infinity;
          let hi = -Infinity;
          let codeMax = 0;
          let precipMax = 0;
          let windMax = 0;
          let date = "";
          for (const cityDays of daily) {
            const d = cityDays[i];
            if (!d) continue;
            if (d.tempMin != null) lo = Math.min(lo, d.tempMin);
            if (d.tempMax != null) hi = Math.max(hi, d.tempMax);
            codeMax = Math.max(codeMax, d.weatherCode);
            precipMax = Math.max(precipMax, d.precipProb);
            windMax = Math.max(windMax, d.windMax);
            date = d.date;
          }
          if (date && Number.isFinite(lo) && Number.isFinite(hi)) {
            // Cloud cover has no daily aggregate from Open-Meteo — derive a
            // representative % from the day's most-severe weather code (same
            // mapping the cloud layer uses), so the card carries it from existing data.
            agg.push({ date, tempMin: lo, tempMax: hi, weatherCode: codeMax, precipProb: precipMax, windMax, cloudCover: cloudFromCode(codeMax) });
          }
        }
        setOutlook(agg);
        // Cache the full derived snapshot so a later rate-limit serves it stale.
        lkgSet(memKey, { shape: sh, cities: iconCities, grid: g, gridSize: n, dayFields: dayFieldsVal, cityVals: cityValsVal, cityField: pillField, outlook: agg });
        setStaleTs(null);
      } catch {
        // Superseded/aborted runs stay silent. A real upstream failure (429/network,
        // after the fetch-layer backoff) serves the last good country snapshot
        // (flagged stale) when we have one, else a retry affordance.
        if (reqRef.current === reqId && !ctrl.signal.aborted) {
          const cached = lkgGet<OutlookBundle>(memKey);
          if (cached) {
            applyBundle(cached.data);
            setStaleTs(cached.ts);
          } else {
            setError(true);
          }
        }
      } finally {
        if (reqRef.current === reqId) setLoading(false);
      }
    })();
    });
    return () => ctrl.abort();
  }, [cc, retryNonce]);

  const hasData = !!shape && grid.length > 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <CountryPicker value={cc} onChange={selectCountry} />
          {/* The day's national range + condition sits next to the picker (was an
              overlay card in the map's corner) — off the canvas frees it for more
              city labels, and no extra row is added. */}
          <OutlookSummary day={outlook[selectedDay] ?? null} units={units} />
          {staleTs != null && <StaleBadge ts={staleTs} />}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {/* Field-layer switcher: paint the map with the selected day's
              temperature / precipitation / cloud / wind field. */}
          <div className="flex items-center gap-1 rounded-2xl glass p-1">
            {OUTLOOK_LAYERS.map((l) => {
              const Icon = LAYER_ICON[l];
              return (
                <Tip key={l} label={t(layerSpec(l).labelKey)}>
                  <button
                    type="button"
                    onClick={() => setLayer(l)}
                    aria-pressed={layer === l}
                    aria-label={t(layerSpec(l).labelKey)}
                    className={`relative flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 ${
                      layer === l ? "text-brand" : "text-ink-soft hover:bg-veil hover:text-ink"
                    }`}
                  >
                    {/* Gliding active pill — shares the day-selector's motion
                        language: one indicator slides between layers on switch. */}
                    {layer === l && (
                      <motion.span
                        layoutId="outlook-layer-indicator"
                        aria-hidden
                        className="absolute inset-0 -z-[1] rounded-xl bg-brand/20 ring-1 ring-brand/30"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      />
                    )}
                    <Icon className="size-3.5" />
                    <span className="hidden sm:inline">{t(layerSpec(l).labelKey)}</span>
                  </button>
                </Tip>
              );
            })}
          </div>
          <DaySelector value={selectedDay} onChange={selectDay} disabled={!hasData} />
        </div>
      </div>

      <motion.div
        key={cc}
        initial={{ opacity: 0, scale: 0.99 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
        className="relative h-[58vh] min-h-[400px] w-full overflow-hidden rounded-3xl glass-strong"
      >
        <CardEdge variant="aurora" />
        {hasData ? (
          <CountryMap
            shape={shape}
            grid={grid}
            gridN={gridSize}
            cities={cities}
            pills={cityField[selectedDay] ?? cityField[0] ?? []}
            pillValues={cityVals[layer][selectedDay] ?? cityVals[layer][0] ?? []}
            field={dayFields[layer][selectedDay] ?? dayFields[layer][0] ?? grid.map((g) => g.temperature)}
            layer={layer}
            selectedDay={selectedDay}
            units={units}
            cc={cc}
          />
        ) : loading ? (
          <Skeleton className="absolute inset-0 rounded-3xl" />
        ) : error ? (
          <div className="absolute inset-0 grid place-items-center p-4">
            <ErrorState onRetry={() => setRetryNonce((n) => n + 1)}
              examplePlace={sampleCity && { latitude: sampleCity.lat, longitude: sampleCity.lon, timezone: sampleCity.timezone,
                name: localizedCity(sampleCity.name, code, sampleCity.countryCode) }} />
          </div>
        ) : (
          <div className="absolute inset-0 grid place-items-center text-sm text-ink-dim">{t("outlook.noData")}</div>
        )}
      </motion.div>

      <OutlookStrip days={outlook} loading={loading} selectedDay={selectedDay} onSelect={selectDay} />
    </div>
  );
}
