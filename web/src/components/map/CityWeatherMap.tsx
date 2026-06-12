"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { Map as MLMap, StyleSpecification } from "maplibre-gl";
import { Loader2, LocateFixed, Minus, Moon, Plus, Satellite, Sun } from "lucide-react";
import { getCurrentForCoords, getGridSample, type GridPoint, type PointNow } from "@/lib/open-meteo";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { useGeolocate } from "@/lib/use-geolocate";
import { fmtTemp } from "@/lib/units";
import { localizedCondition, weatherKind } from "@/lib/weather-codes";
import { WORLD_CITIES, type City } from "@/lib/world-cities";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { WeatherIcon } from "@/components/ui/WeatherIcon";
import { MapWeatherFx } from "./MapWeatherFx";

type StyleKey = "dark" | "light" | "satellite";

const carto = (path: string) => ["a", "b", "c"].map((h) => `https://${h}.basemaps.cartocdn.com/${path}/{z}/{x}/{y}.png`);
const STYLES: Record<StyleKey, { base: string[]; labels: string[]; bg: string; light: boolean }> = {
  dark: { base: carto("dark_nolabels"), labels: carto("dark_only_labels"), bg: "#05070f", light: false },
  light: { base: carto("rastertiles/voyager_nolabels"), labels: carto("rastertiles/voyager_only_labels"), bg: "#e6ebf2", light: true },
  satellite: {
    base: ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"],
    labels: carto("dark_only_labels"),
    bg: "#05070f",
    light: false,
  },
};

function buildStyle(s: StyleKey): StyleSpecification {
  return {
    version: 8,
    sources: {
      base: { type: "raster", tiles: STYLES[s].base, tileSize: 256, attribution: "© OpenStreetMap, © CARTO, Esri · Data: Open-Meteo" },
      labels: { type: "raster", tiles: STYLES[s].labels, tileSize: 256 },
    },
    layers: [
      { id: "bg", type: "background", paint: { "background-color": STYLES[s].bg } },
      { id: "base", type: "raster", source: "base" },
      { id: "labels", type: "raster", source: "labels", paint: { "raster-opacity": 0.9 } },
    ],
  };
}

/** Population floor for showing a city, easing down as the user zooms in so a
 * world view shows only megacities and a country view reveals its mid-size cities. */
function popFloor(zoom: number): number {
  if (zoom <= 3) return 3_000_000; // world — only megacities
  if (zoom <= 4) return 1_200_000;
  if (zoom <= 5) return 500_000;
  if (zoom <= 6) return 50_000; // country/region — incl. mid-size border towns
  if (zoom <= 7) return 0; // every town in view (e.g. Kehl across the Rhine)
  return 0; // metro — every city in the dataset (>= 30k)
}

const debounce = <A extends unknown[]>(fn: (...a: A) => void, ms: number) => {
  let t: ReturnType<typeof setTimeout> | undefined;
  return (...a: A) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...a), ms);
  };
};

interface CityMark {
  key: string;
  city: City;
  w: PointNow;
}

export function CityWeatherMap() {
  const { place, units, setPlace } = useLocation();
  const { code, t } = useLocale();
  const { locate, status: geoStatus } = useGeolocate();
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const markerRefs = useRef<Map<string, { el: HTMLDivElement; lng: number; lat: number; w: number; h: number; prio: number }>>(new Map());
  const repositionRef = useRef<() => void>(() => {});
  const reqRef = useRef(0);
  const ctrlRef = useRef<AbortController | null>(null);
  const pendingZoomRef = useRef<number | null>(null);

  const [ready, setReady] = useState(false);
  const [style, setStyle] = useState<StyleKey>("satellite");
  const [cityMarks, setCityMarks] = useState<CityMark[]>([]);
  const [grid, setGrid] = useState<GridPoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [zoom, setZoom] = useState(4);
  const [centerNow, setCenterNow] = useState<PointNow | null>(null);
  const [centerName, setCenterName] = useState<string | null>(null);

  /* ---- init map once ---- */
  useEffect(() => {
    if (mapRef.current || !containerRef.current) return;
    let disposed = false;
    (async () => {
      const maplibre = (await import("maplibre-gl")).default;
      if (disposed || !containerRef.current) return;
      const map = new maplibre.Map({
        container: containerRef.current,
        style: buildStyle("satellite"),
        center: [place.longitude, place.latitude],
        zoom: 4,
        attributionControl: false,
        cooperativeGestures: true, // one-finger pan; two-finger / Ctrl+wheel to zoom — never traps page scroll
        dragRotate: false, // flat raster basemap — no accidental rotation / pitch
        pitchWithRotate: false,
        touchPitch: false,
        keyboard: true,
      });
      map.addControl(new maplibre.AttributionControl({ compact: true }), "bottom-left");
      mapRef.current = map;

      const reposition = () => {
        const m = mapRef.current;
        if (!m) return;
        const cw = m.getContainer().clientWidth;
        const ch = m.getContainer().clientHeight;
        // Place bigger cities first (grid last) so important labels win overlaps;
        // a label that would collide with an already-placed one hides — keeps the
        // map from filling up with overlapping, duplicated temperatures.
        const entries = [...markerRefs.current.values()].sort((a, b) => b.prio - a.prio);
        const placed: { x: number; y: number; w: number; h: number }[] = [];
        for (const en of entries) {
          const p = m.project([en.lng, en.lat]);
          let hide = p.x < -60 || p.y < -40 || p.x > cw + 60 || p.y > ch + 40;
          if (!hide) {
            for (const q of placed) {
              if (Math.abs(p.x - q.x) * 2 < en.w + q.w + 6 && Math.abs(p.y - q.y) * 2 < en.h + q.h + 4) {
                hide = true;
                break;
              }
            }
          }
          // translate(-50%,-50%) anchors the pill on its point here, so the
          // animated inner element's transform stays framer-motion's to own.
          en.el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`;
          en.el.style.opacity = hide ? "0" : "1";
          if (!hide) placed.push({ x: p.x, y: p.y, w: en.w, h: en.h });
        }
      };
      repositionRef.current = reposition;
      map.on("move", reposition);

      let readied = false;
      const markReady = () => {
        if (disposed || readied) return;
        readied = true;
        map.resize();
        setReady(true);
      };
      map.on("load", markReady);
      // Some embedded/background contexts never emit "load" (rAF paused), so also
      // settle on the first idle and a timeout — the overlay never blocks forever.
      map.once("idle", markReady);
      setTimeout(markReady, 800);
      map.on("moveend", debounce(() => refreshRef.current(), 350));
    })();

    return () => {
      disposed = true;
      ctrlRef.current?.abort();
      mapRef.current?.remove();
      mapRef.current = null;
      markerRefs.current.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---- data refresh (kept in a ref so the once-bound listeners call the latest) ---- */
  const refreshRef = useRef<() => void>(() => {});
  refreshRef.current = async () => {
    const map = mapRef.current;
    if (!map || !ready) return;
    const reqId = ++reqRef.current;
    ctrlRef.current?.abort();
    const ctrl = new AbortController();
    ctrlRef.current = ctrl;
    setLoading(true);
    try {
      const b = map.getBounds();
      const z = map.getZoom();
      setZoom(z);
      const c0 = map.getCenter();
      const w = b.getWest();
      const e = b.getEast();
      const s = b.getSouth();
      const n = b.getNorth();
      const floor = popFloor(z);
      const inView = WORLD_CITIES.filter(
        (c) => c.pop >= floor && c.lon >= w && c.lon <= e && c.lat >= s && c.lat <= n,
      )
        .sort((a, c) => c.pop - a.pop)
        .slice(0, 50);

      // One batched request covers the focused map center (index 0) + every city pill.
      const lats = [c0.lat, ...inView.map((c) => c.lat)];
      const lons = [c0.lng, ...inView.map((c) => c.lon)];
      const cw = await getCurrentForCoords(lats, lons, ctrl.signal);
      if (reqRef.current !== reqId) return;
      const marks = inView
        // Key on coordinates too — the dataset has same-name/same-country pairs
        // (e.g. two "Kansas City, US"); a bare name+cc key would collide and drop a pill.
        .map((c, i) => ({ key: `${c.name}|${c.countryCode}|${c.lat},${c.lon}`, city: c, w: cw[i + 1] }))
        .filter((mk): mk is CityMark => !!mk.w);
      setCenterNow(cw[0] ?? null);
      setCityMarks(marks);

      // Name the focused area in the "now" panel with the nearest shown city.
      let nearest: string | null = null;
      let best = Infinity;
      for (const mk of marks) {
        const d = (mk.city.lon - c0.lng) ** 2 + (mk.city.lat - c0.lat) ** 2;
        if (d < best) {
          best = d;
          nearest = mk.city.name;
        }
      }
      setCenterName(nearest);

      // Surroundings are only useful very close in, and only where they ADD
      // information: drop samples whose temperature matches the city-centre
      // reading, sit on top of a city pill, or duplicate a nearby same-temp
      // marker — so the map never fills up with redundant temperatures.
      if (z >= 10) {
        const g = await getGridSample(s, n, w, e, 6, ctrl.signal);
        if (reqRef.current !== reqId) return;
        const centerT = cw[0] ? Math.round(cw[0].temperature) : null;
        const cityPx = marks.map((mk) => ({ p: map.project([mk.city.lon, mk.city.lat]), t: Math.round(mk.w.temperature) }));
        const keptPx: { x: number; y: number; t: number }[] = [];
        const kept: GridPoint[] = [];
        for (const gp of g) {
          const tp = Math.round(gp.temperature);
          if (centerT !== null && tp === centerT) continue; // same as the city centre → redundant
          const px = map.project([gp.lon, gp.lat]);
          if (cityPx.some((a) => Math.hypot(a.p.x - px.x, a.p.y - px.y) < 56)) continue; // sits on a city pill
          if (cityPx.some((a) => a.t === tp && Math.hypot(a.p.x - px.x, a.p.y - px.y) < 120)) continue; // duplicates a city temp
          if (keptPx.some((k) => k.t === tp && Math.hypot(k.x - px.x, k.y - px.y) < 96)) continue; // duplicates a kept point
          kept.push(gp);
          keptPx.push({ x: px.x, y: px.y, t: tp });
        }
        setGrid(kept);
      } else {
        setGrid([]);
      }
    } catch {
      /* aborted or failed */
    } finally {
      if (reqRef.current === reqId) setLoading(false);
    }
  };

  /* ---- first load + recenter on place change ---- */
  useEffect(() => {
    if (!ready) return;
    refreshRef.current();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    // Snap (duration 0) for reliability — animated flyTo needs sustained rAF and
    // would double-animate the IP→precise auto-detect burst on load. A pending
    // zoom (set by "locate me", synchronously before setPlace) frames closer.
    map.flyTo({
      center: [place.longitude, place.latitude],
      zoom: pendingZoomRef.current ?? 6,
      duration: 0,
      essential: true,
    });
    pendingZoomRef.current = null;
  }, [place, ready]);

  // Precise device geolocation on demand. Set the pending zoom *synchronously*
  // right before setPlace so the framing effect can't have it stolen by an
  // unrelated background place change while the GPS request was in flight.
  const onLocate = async () => {
    const p = await locate();
    if (p) {
      pendingZoomRef.current = 12;
      setPlace(p);
    }
  };

  /* ---- apply style (skip the initial — the map was built with "satellite") ---- */
  const appliedStyleRef = useRef<StyleKey>("satellite");
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready || appliedStyleRef.current === style) return;
    appliedStyleRef.current = style;
    map.setStyle(buildStyle(style));
  }, [style, ready]);

  /* ---- reposition markers whenever the set changes ---- */
  useEffect(() => {
    // Position synchronously (refs are committed before effects run) so pills
    // land in place immediately — no first-frame flash, and no dependence on a
    // requestAnimationFrame tick. A follow-up rAF settles any post-layout shift.
    repositionRef.current();
    const id = requestAnimationFrame(() => repositionRef.current());
    return () => cancelAnimationFrame(id);
  }, [cityMarks, grid]);

  const setMarkerRef =
    (key: string, lng: number, lat: number, w: number, h: number, prio: number) =>
    (el: HTMLDivElement | null) => {
      if (el) markerRefs.current.set(key, { el, lng, lat, w, h, prio });
      else markerRefs.current.delete(key);
    };

  const STYLE_BTNS: { key: StyleKey; icon: typeof Sun }[] = [
    { key: "dark", icon: Moon },
    { key: "light", icon: Sun },
    { key: "satellite", icon: Satellite },
  ];

  return (
    <div className="relative h-[80vh] min-h-[600px] overflow-hidden rounded-3xl glass-strong">
      <div ref={containerRef} className="h-full w-full" />

      {/* Live weather animation for the focused area — between basemap and markers */}
      {ready && centerNow && (
        <MapWeatherFx kind={weatherKind(centerNow.weatherCode)} isDay={centerNow.isDay} />
      )}

      {/* Grid surroundings (only the ones that differ from the city centre) */}
      <div className="pointer-events-none absolute inset-0 z-[2] overflow-hidden">
        {grid.map((p, i) => (
          <div key={`g${i}`} ref={setMarkerRef(`g${i}`, p.lon, p.lat, 46, 18, 0)} className="absolute left-0 top-0 will-change-transform">
            <div className="flex items-center gap-0.5 rounded-full bg-bg-soft/70 px-1.5 py-0.5 ring-1 ring-white/10">
              <WeatherIcon code={p.weatherCode} className="size-3 text-ink-soft" />
              <span className="text-[10px] font-semibold tabular-nums text-ink-soft">{fmtTemp(p.temperature, units)}</span>
            </div>
          </div>
        ))}
      </div>

      {/* City pills — animated icon + temperature + name, all on one panel */}
      <div className="pointer-events-none absolute inset-0 z-[3] overflow-hidden">
        {cityMarks.map((m) => (
          <div
            key={m.key}
            ref={setMarkerRef(m.key, m.city.lon, m.city.lat, 64 + Math.min(m.city.name.length, 12) * 6.4, 26, m.city.pop)}
            className="absolute left-0 top-0 will-change-transform"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 420, damping: 26 }}
              className="flex items-center gap-1.5 rounded-full bg-bg-soft/85 px-2 py-1 shadow-lg ring-1 ring-white/12 backdrop-blur"
              title={localizedCondition(m.w.weatherCode, code)}
            >
              <AnimatedWeatherIcon code={m.w.weatherCode} isDay={m.w.isDay} temp={m.w.temperature} className="size-5 shrink-0" />
              <span className="text-sm font-bold tabular-nums text-ink">{fmtTemp(m.w.temperature, units)}</span>
              <span className="max-w-[120px] truncate text-xs font-medium text-ink-soft">{m.city.name}</span>
            </motion.div>
          </div>
        ))}
      </div>

      {/* Focused-area "now" panel — animated icon + temp + city name + condition */}
      {centerNow && (
        <div className="pointer-events-none absolute start-4 top-4 z-10 flex items-center gap-2.5 rounded-2xl glass px-3 py-2">
          <AnimatedWeatherIcon code={centerNow.weatherCode} isDay={centerNow.isDay} temp={centerNow.temperature} className="size-8 shrink-0" />
          <div className="leading-tight">
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-bold tabular-nums text-ink">{fmtTemp(centerNow.temperature, units)}</span>
              <span className="max-w-[160px] truncate text-sm font-medium text-ink-soft">{centerName ?? t("cities.nowCenter")}</span>
            </div>
            <div className="text-[11px] text-ink-dim">{localizedCondition(centerNow.weatherCode, code)}</div>
          </div>
          {loading && <Loader2 className="size-3.5 shrink-0 animate-spin text-brand" />}
        </div>
      )}

      {/* Style switcher (top-right) */}
      <div className="pointer-events-auto absolute end-4 top-4 z-10 flex flex-col gap-1 rounded-2xl glass p-1.5">
        {STYLE_BTNS.map((b) => (
          <button
            key={b.key}
            onClick={() => setStyle(b.key)}
            aria-label={b.key}
            aria-pressed={style === b.key}
            title={b.key}
            className={`grid size-9 place-items-center rounded-xl transition ${
              style === b.key ? "bg-brand/20 text-brand" : "text-ink-soft hover:bg-white/5 hover:text-ink"
            }`}
          >
            <b.icon className="size-4" />
          </button>
        ))}
      </div>

      {/* Navigation cluster (right) — zoom + precise locate */}
      <div className="pointer-events-auto absolute end-4 top-1/2 z-10 flex -translate-y-1/2 flex-col gap-1 rounded-2xl glass p-1">
        <button
          onClick={() => mapRef.current?.zoomIn({ duration: 300 })}
          aria-label={t("map.zoomIn")}
          title={t("map.zoomIn")}
          className="grid size-9 place-items-center rounded-xl text-ink-soft transition hover:bg-white/5 hover:text-ink active:scale-95"
        >
          <Plus className="size-5" />
        </button>
        <button
          onClick={() => mapRef.current?.zoomOut({ duration: 300 })}
          aria-label={t("map.zoomOut")}
          title={t("map.zoomOut")}
          className="grid size-9 place-items-center rounded-xl text-ink-soft transition hover:bg-white/5 hover:text-ink active:scale-95"
        >
          <Minus className="size-5" />
        </button>
        <div className="mx-auto my-0.5 h-px w-5 bg-white/10" />
        <button
          onClick={onLocate}
          disabled={geoStatus === "locating"}
          aria-label={t("map.myLocation")}
          title={
            geoStatus === "denied"
              ? t("map.locateDenied")
              : geoStatus === "unavailable"
                ? t("map.locateUnavailable")
                : geoStatus === "locating"
                  ? t("map.locating")
                  : t("map.myLocation")
          }
          className={`grid size-9 place-items-center rounded-xl transition active:scale-95 ${
            geoStatus === "denied" || geoStatus === "unavailable"
              ? "text-rose-300/80"
              : "text-ink-soft hover:bg-white/5 hover:text-ink"
          }`}
        >
          {geoStatus === "locating" ? <Loader2 className="size-5 animate-spin text-brand" /> : <LocateFixed className="size-5" />}
        </button>
      </div>

      {/* Live zoom hint */}
      <div className="pointer-events-none absolute bottom-4 left-1/2 z-10 -translate-x-1/2 rounded-full glass px-3 py-1 text-[11px] tabular-nums text-ink-dim">
        {t("map.zoomLevel")} {Math.round(zoom)}
      </div>
    </div>
  );
}
