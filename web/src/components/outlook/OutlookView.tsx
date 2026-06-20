"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  getCurrentAndDailyForCoords,
  getDailyForCoords,
  getGridSampleWithDaily,
  type GridPoint,
  type PointNow,
} from "@/lib/open-meteo";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { localizedCountry } from "@/lib/place-i18n";
import { resolveCountry, type CountryShape } from "@/lib/geo/topojson";
import { citiesOf, pickInitialCountry, spreadCities } from "@/lib/country-geo";
import { pinnedCitiesOf, curatedCitiesOf, mergePinned } from "@/lib/pinned-cities";
import type { City } from "@/lib/world-cities";
import { CountryPicker } from "./CountryPicker";
import { DaySelector } from "./DaySelector";
import { OutlookStrip, type OutlookDay } from "./OutlookStrip";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/ErrorState";
import { CardEdge } from "@/components/ui/CardEdge";

const CC_KEY = "skycast.outlookCountry";

// CountryMap is a heavy client-only canvas (window/document, requestAnimationFrame,
// per-pixel IDW raster). Code-split it so its weight stays out of the shared
// chunk and only loads with the /outlook view; `ssr: false` since it touches the
// DOM directly. The fallback mirrors the in-panel loading Skeleton (the parent
// only mounts it once `hasData`, so this rarely shows — but stays seamless).
const CountryMap = dynamic(() => import("./CountryMap").then((m) => m.CountryMap), {
  ssr: false,
  loading: () => <Skeleton className="absolute inset-0 rounded-3xl" />,
});

function gridN(frame: CountryShape["frame"]): number {
  const span = Math.max(frame.maxLat - frame.minLat, frame.maxLon - frame.minLon);
  if (span > 22) return 10;
  if (span < 4) return 7;
  return 9;
}

export function OutlookView() {
  const { place, units } = useLocation();
  const { t } = useLocale();

  // Start from an SSR-deterministic value. Reading localStorage during render
  // would make the server HTML (no storage) and the first client render disagree
  // and break hydration (the CountryPicker flag flips, e.g. US → EG). The saved
  // pick is applied in the mount effect below instead.
  const [cc, setCc] = useState<string>(() => pickInitialCountry(place.countryCode));
  const userPicked = useRef(false);

  // Apply the persisted country AFTER mount (client-only), so SSR and the first
  // client render agree before we swap in the saved pick.
  useEffect(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem(CC_KEY) : null;
    if (saved) {
      userPicked.current = true;
      setCc(saved.toUpperCase());
    }
    // Mount-only — restoring the saved pick once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Follow the detected country once it resolves (IP/GPS lands after mount),
  // unless the user has already made an explicit pick.
  useEffect(() => {
    if (!userPicked.current && place.countryCode) setCc(pickInitialCountry(place.countryCode));
  }, [place.countryCode]);

  const selectCountry = (next: string) => {
    userPicked.current = true;
    setCc(next);
    try {
      localStorage.setItem(CC_KEY, next);
    } catch {
      /* ignore */
    }
  };

  const [shape, setShape] = useState<CountryShape | null>(null);
  const [grid, setGrid] = useState<GridPoint[]>([]);
  const [gridSize, setGridSize] = useState(0); // n for the row-major n×n grid
  const [cities, setCities] = useState<City[]>([]);
  // Per-day temperature field (3 × gridLen) and per-pill conditions (3 × cities).
  const [dayTemps, setDayTemps] = useState<number[][]>([]);
  const [cityField, setCityField] = useState<PointNow[][]>([]);
  const [outlook, setOutlook] = useState<OutlookDay[]>([]);
  const [selectedDay, setSelectedDay] = useState(0); // 0..2; pure UI state, no refetch
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false); // real upstream failure (≠ no-silhouette)
  const [retryNonce, setRetryNonce] = useState(0); // bump → re-run the data effect
  const reqRef = useRef(0);

  useEffect(() => {
    const reqId = ++reqRef.current;
    const ctrl = new AbortController();
    setLoading(true);
    setError(false);
    // Clear so the panel never shows the old country/day under a new shape.
    setGrid([]);
    setDayTemps([]);
    setCityField([]);
    setSelectedDay(0);
    (async () => {
      try {
        const sh = await resolveCountry(cc, localizedCountry(cc, "en", cc));
        if (reqRef.current !== reqId) return;
        setShape(sh);
        if (!sh) {
          // Genuine "this country has no 110m silhouette" — not an error.
          setCities([]);
          setOutlook([]);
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
        const [gridRes, iconRes, daily] = await Promise.all([
          getGridSampleWithDaily(minLat, maxLat, minLon, maxLon, n, 3, ctrl.signal),
          getCurrentAndDailyForCoords(iconLats, iconLons, 3, ctrl.signal),
          getDailyForCoords(sample.map((c) => c.lat), sample.map((c) => c.lon), 3, ctrl.signal),
        ]);
        if (reqRef.current !== reqId) return;
        const g = gridRes.grid;
        const gridDaily = gridRes.daily;
        const now = iconRes.now;
        const cityDaily = iconRes.daily;
        setCities(iconCities);
        setGrid(g);
        setGridSize(n);

        // Three per-grid temperature fields using daily tempMax UNIFORMLY (the
        // TV-map afternoon-high convention). Null guard → fall back to the
        // current-conditions sample so a data gap never paints 0 °C.
        const gLen = g.length;
        const temps: number[][] = [0, 1, 2].map((d) =>
          Array.from({ length: gLen }, (_, k) => gridDaily[k]?.[d]?.tempMax ?? g[k]?.temperature ?? 0),
        );
        setDayTemps(temps);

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
        setCityField(pillField);

        // National outlook: min of mins, max of maxes, most-severe code per day.
        const dayCount = daily.length ? Math.min(3, ...daily.map((d) => d.length)) : 0;
        const agg: OutlookDay[] = [];
        for (let i = 0; i < dayCount; i++) {
          let lo = Infinity;
          let hi = -Infinity;
          let codeMax = 0;
          let date = "";
          for (const cityDays of daily) {
            const d = cityDays[i];
            if (!d) continue;
            if (d.tempMin != null) lo = Math.min(lo, d.tempMin);
            if (d.tempMax != null) hi = Math.max(hi, d.tempMax);
            codeMax = Math.max(codeMax, d.weatherCode);
            date = d.date;
          }
          if (date && Number.isFinite(lo) && Number.isFinite(hi)) {
            agg.push({ date, tempMin: lo, tempMax: hi, weatherCode: codeMax });
          }
        }
        setOutlook(agg);
      } catch {
        // Superseded/aborted runs stay silent; a real upstream failure
        // (429/network, after the fetch-layer backoff) shows a retry affordance.
        if (reqRef.current === reqId && !ctrl.signal.aborted) setError(true);
      } finally {
        if (reqRef.current === reqId) setLoading(false);
      }
    })();
    return () => ctrl.abort();
  }, [cc, retryNonce]);

  const hasData = !!shape && grid.length > 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CountryPicker value={cc} onChange={selectCountry} />
        <DaySelector value={selectedDay} onChange={setSelectedDay} disabled={!hasData} />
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
            tempField={dayTemps[selectedDay] ?? dayTemps[0] ?? grid.map((g) => g.temperature)}
            selectedDay={selectedDay}
            units={units}
            cc={cc}
            headerDay={outlook[selectedDay] ?? null}
          />
        ) : loading ? (
          <Skeleton className="absolute inset-0 rounded-3xl" />
        ) : error ? (
          <div className="absolute inset-0 grid place-items-center p-4">
            <ErrorState onRetry={() => setRetryNonce((n) => n + 1)} />
          </div>
        ) : (
          <div className="absolute inset-0 grid place-items-center text-sm text-ink-dim">{t("outlook.noData")}</div>
        )}
      </motion.div>

      <OutlookStrip days={outlook} loading={loading} selectedDay={selectedDay} onSelect={setSelectedDay} />
    </div>
  );
}
