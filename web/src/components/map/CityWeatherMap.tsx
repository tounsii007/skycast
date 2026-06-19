"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { Map as MLMap, StyleSpecification } from "maplibre-gl";
import { Loader2, LocateFixed, Minus, Moon, Plus, Satellite, Sun, X } from "lucide-react";
import { getCurrentBrief, getCurrentForCoords, getGridSample, type CurrentBrief, type GridPoint, type PointNow } from "@/lib/open-meteo";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { useGeolocate } from "@/lib/use-geolocate";
import { fmtNum, fmtSpeed, fmtTemp } from "@/lib/units";
import { localizedCondition, weatherKind } from "@/lib/weather-codes";
import { localizedCity } from "@/lib/place-i18n";
import { WORLD_CITIES, type City } from "@/lib/world-cities";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { WeatherIcon } from "@/components/ui/WeatherIcon";
import { CardEdge } from "@/components/ui/CardEdge";
import { MapWeatherFx } from "./MapWeatherFx";

type StyleKey = "dark" | "light" | "satellite";

// All tiles load through the SAME-ORIGIN tile proxy (/api/tiles/...), which maps
// these layer keys back to their upstream providers from a server-side allowlist
// — so the browser never names a Carto/Esri origin. The proxy's CARTO_LAYERS
// allowlist keys are the short layer names (voyager layers are expanded to their
// `rastertiles/` upstream path server-side).
const carto = (layer: string) => [`/api/tiles/carto/${layer}/{z}/{x}/{y}.png`];
const ARCGIS = ["/api/tiles/arcgis/{z}/{y}/{x}"];
const STYLES: Record<StyleKey, { base: string[]; labels: string[]; bg: string; light: boolean }> = {
  dark: { base: carto("dark_nolabels"), labels: carto("dark_only_labels"), bg: "#05070f", light: false },
  light: { base: carto("voyager_nolabels"), labels: carto("voyager_only_labels"), bg: "#e6ebf2", light: true },
  satellite: {
    base: ARCGIS,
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
  return 0; // metro — the floor is open; the pill cap (below) bounds the count
}

/** How many city pills to keep, after sorting by population. The cap rises with
 * zoom so a dense metro view doesn't silently drop major cities once popFloor is
 * 0 — yet it stays bounded so the batched current-weather request stays cheap. */
function pillCap(zoom: number): number {
  const base = zoom >= 8 ? 120 : 50;
  if (typeof window === "undefined") return base;
  // Thin the pill count on narrow viewports so city labels don't overlap into an
  // unreadable cluster on tablet / phone (re-evaluated on each zoom/pan render).
  const w = window.innerWidth;
  const factor = w < 640 ? 0.4 : w < 1024 ? 0.6 : 1;
  return Math.max(12, Math.round(base * factor));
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
  const { code, t, tag } = useLocale();
  const { locate, status: geoStatus } = useGeolocate();
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const markerRefs = useRef<Map<string, { el: HTMLDivElement; lng: number; lat: number; w: number; h: number; prio: number }>>(new Map());
  const repositionRef = useRef<() => void>(() => {});
  const reqRef = useRef(0);
  const ctrlRef = useRef<AbortController | null>(null);
  const pendingZoomRef = useRef<number | null>(null);
  // Tap-to-inspect sequencing: a req-id + its own AbortController drop any stale
  // response so fast taps never race an older point's weather onto the popup.
  const inspectReqRef = useRef(0);
  const inspectCtrlRef = useRef<AbortController | null>(null);

  const [ready, setReady] = useState(false);
  const [style, setStyle] = useState<StyleKey>("satellite");
  const [cityMarks, setCityMarks] = useState<CityMark[]>([]);
  const [grid, setGrid] = useState<GridPoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [zoom, setZoom] = useState(4);
  const [centerNow, setCenterNow] = useState<PointNow | null>(null);
  const [centerName, setCenterName] = useState<string | null>(null);
  const [inspect, setInspect] = useState<{ lat: number; lon: number; brief: CurrentBrief | null; failed?: boolean } | null>(null);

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
        // Localize MapLibre's cooperative-gesture overlay (otherwise English-only).
        locale: {
          "CooperativeGesturesHandler.WindowsHelpText": t("map.zoomHint"),
          "CooperativeGesturesHandler.MacHelpText": t("map.zoomHint"),
        },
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

      // Tap anywhere to inspect that exact point's live weather (mirrors the radar
      // map). Each tap bumps a req-id and aborts the prior fetch so only the
      // latest point's result lands in the popup.
      map.on("click", (e) => {
        const { lng, lat } = e.lngLat;
        const reqId = ++inspectReqRef.current;
        inspectCtrlRef.current?.abort();
        const ctrl = new AbortController();
        inspectCtrlRef.current = ctrl;
        setInspect({ lat, lon: lng, brief: null });
        getCurrentBrief(lat, lng, ctrl.signal)
          .then((b) => {
            if (inspectReqRef.current === reqId) setInspect({ lat, lon: lng, brief: b });
          })
          .catch((err) => {
            // A superseded tap (newer reqId) is ignored — its own request owns the
            // popup now. Aborts aren't failures. Any real error (e.g. open-meteo
            // 429) flips the popup to a clear unavailable readout instead of
            // hanging on the "…" loading ellipsis forever (mirrors RadarMap).
            if (inspectReqRef.current !== reqId) return;
            if ((err as { name?: string })?.name === "AbortError") return;
            setInspect({ lat, lon: lng, brief: null, failed: true });
          });
      });
    })();

    return () => {
      disposed = true;
      ctrlRef.current?.abort();
      inspectCtrlRef.current?.abort();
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
        .slice(0, pillCap(z));

      // One batched request covers the focused map center (index 0) + every city
      // pill (the slice above bounds N, so this stays a single cheap request).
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

  const closeInspect = () => {
    inspectCtrlRef.current?.abort();
    inspectReqRef.current++; // invalidate any in-flight fetch so it can't reopen
    setInspect(null);
  };
  const spd = units === "imperial" ? "mph" : "km/h";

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

  const STYLE_BTNS: { key: StyleKey; icon: typeof Sun; labelKey: string }[] = [
    { key: "dark", icon: Moon, labelKey: "map.styleDark" },
    { key: "light", icon: Sun, labelKey: "map.styleLight" },
    { key: "satellite", icon: Satellite, labelKey: "map.layerSatellite" },
  ];

  // Accessible name + live readout for the (otherwise opaque) MapLibre canvas —
  // mirrors RadarMap's role="img" + sr-only aria-live pattern. Composed from
  // existing localized keys + live state (the view name, the focused place/city,
  // the active basemap style, and the live zoom) so no new i18n key is needed.
  const activeStyleLabel = t(STYLE_BTNS.find((b) => b.key === style)?.labelKey ?? "map.layerSatellite");
  const focusName = centerName ? localizedCity(centerName, code) : t("cities.nowCenter");
  const zoomLabel = `${t("map.zoomLevel")} ${fmtNum(Math.round(zoom), tag)}`;
  const mapLabel = `${t("nav.cities")} — ${focusName} — ${activeStyleLabel} — ${zoomLabel}`;

  return (
    <div className="relative h-[80vh] min-h-[600px] overflow-hidden rounded-3xl glass-strong">
      <CardEdge variant="ring" />
      <div ref={containerRef} role="img" aria-label={mapLabel} className="h-full w-full" />

      {/* Text equivalent for the canvas map: focused place + active basemap style
          + zoom, announced as it changes so screen-reader users aren't left with
          an opaque region (mirrors the RadarMap pattern). */}
      <div className="sr-only" aria-live="polite">
        {focusName} · {activeStyleLabel} · {zoomLabel}
      </div>

      {/* Live weather animation for the focused area — between basemap and markers */}
      {ready && centerNow && (
        <MapWeatherFx kind={weatherKind(centerNow.weatherCode)} isDay={centerNow.isDay} />
      )}

      {/* Grid surroundings (only the ones that differ from the city centre) */}
      <div className="pointer-events-none absolute inset-0 z-[2] overflow-hidden">
        {grid.map((p, i) => (
          <div key={`g${i}`} ref={setMarkerRef(`g${i}`, p.lon, p.lat, 46, 18, 0)} className="absolute left-0 top-0 will-change-transform">
            <div className="flex items-center gap-0.5 rounded-full bg-bg-soft/80 px-1.5 py-0.5 ring-1 ring-white/15">
              <WeatherIcon code={p.weatherCode} className="size-3 text-ink-soft" />
              <span className="text-[10px] font-semibold tnum text-ink">{fmtTemp(p.temperature, units, true, tag)}</span>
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
            {/* Exact location: the reposition loop anchors this box's CENTRE on
                the city's lon/lat, so a dot here marks the precise spot. The
                label capsule floats above it (translated up by half its own
                height + the gap) so the pin reads as "the weather right here". */}
            <span
              className="absolute left-1/2 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white"
              style={{ boxShadow: "0 0 0 2px rgba(11,18,32,0.85), 0 0 6px rgba(0,0,0,0.55)" }}
            />
            <div className="-translate-y-[calc(50%+9px)]">
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 420, damping: 26 }}
                className="flex items-center gap-1.5 rounded-full bg-bg-soft/90 px-2 py-1 shadow-lg outline outline-1 -outline-offset-1 outline-black/25 ring-1 ring-white/15 backdrop-blur"
                title={localizedCondition(m.w.weatherCode, code)}
              >
                <AnimatedWeatherIcon code={m.w.weatherCode} isDay={m.w.isDay} temp={m.w.temperature} label={localizedCondition(m.w.weatherCode, code)} className="size-5 shrink-0" />
                <span className="text-sm font-bold tnum text-ink">{fmtTemp(m.w.temperature, units, true, tag)}</span>
                <span className="max-w-[120px] truncate text-xs font-medium text-ink-soft">{localizedCity(m.city.name, code)}</span>
              </motion.div>
            </div>
          </div>
        ))}
      </div>

      {/* Focused-area "now" panel — animated icon + temp + city name + condition */}
      {centerNow && (
        <div className="pointer-events-none absolute start-4 top-4 z-10 flex items-center gap-2.5 rounded-2xl glass px-3 py-2">
          <AnimatedWeatherIcon code={centerNow.weatherCode} isDay={centerNow.isDay} temp={centerNow.temperature} label={localizedCondition(centerNow.weatherCode, code)} className="size-8 shrink-0" />
          <div className="leading-tight">
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-bold tnum text-ink">{fmtTemp(centerNow.temperature, units, true, tag)}</span>
              <span className="max-w-[160px] truncate text-sm font-medium text-ink-soft">{centerName ? localizedCity(centerName, code) : t("cities.nowCenter")}</span>
            </div>
            <div className="text-[11px] text-ink-dim">{localizedCondition(centerNow.weatherCode, code)}</div>
          </div>
          {loading && <Loader2 className="size-3.5 shrink-0 animate-spin text-brand" />}
        </div>
      )}

      {/* Point inspector — tap the map to read that exact location's live weather */}
      {inspect && (
        <div className="pointer-events-auto absolute left-1/2 top-20 z-20 flex max-w-[min(88vw,400px)] -translate-x-1/2 items-center gap-3 rounded-2xl glass-strong px-4 py-2.5 shadow-xl sm:top-4">
          {inspect.brief ? (
            <>
              <AnimatedWeatherIcon
                code={inspect.brief.weatherCode}
                isDay={inspect.brief.isDay}
                label={localizedCondition(inspect.brief.weatherCode, code)}
                className="size-9 shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-semibold text-ink">{fmtTemp(inspect.brief.temperature, units, true, tag)}</span>
                  <span className="truncate text-xs text-ink-soft">{localizedCondition(inspect.brief.weatherCode, code)}</span>
                </div>
                <div className="text-[11px] tnum text-ink-dim">
                  {fmtSpeed(inspect.brief.windSpeed, units, tag)} {spd} · {fmtNum(inspect.brief.precipProbMax, tag)}% · {inspect.lat.toFixed(2)}, {inspect.lon.toFixed(2)}
                </div>
              </div>
            </>
          ) : inspect.failed ? (
            // Fetch failed — show a clear unavailable readout (leading "—")
            // instead of an indefinite "…" loading placeholder.
            <span className="px-2 text-sm text-ink-soft">— {t("map.unavailable")}</span>
          ) : (
            <span className="px-2 text-sm text-ink-soft">…</span>
          )}
          <button
            onClick={closeInspect}
            aria-label={t("act.close")}
            className="ms-1 grid size-7 shrink-0 place-items-center rounded-lg bg-white/5 text-ink-dim transition hover:bg-white/10 hover:text-ink active:scale-95"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* Style switcher (top-right) */}
      <div className="pointer-events-auto absolute end-4 top-4 z-10 flex flex-col gap-1 rounded-2xl glass p-1.5">
        {STYLE_BTNS.map((b) => (
          <button
            key={b.key}
            onClick={() => setStyle(b.key)}
            aria-label={t(b.labelKey)}
            aria-pressed={style === b.key}
            title={t(b.labelKey)}
            className={`grid size-10 place-items-center rounded-xl transition ${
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
          className="grid size-10 place-items-center rounded-xl text-ink-soft transition hover:bg-white/5 hover:text-ink active:scale-95"
        >
          <Plus className="size-5" />
        </button>
        <button
          onClick={() => mapRef.current?.zoomOut({ duration: 300 })}
          aria-label={t("map.zoomOut")}
          title={t("map.zoomOut")}
          className="grid size-10 place-items-center rounded-xl text-ink-soft transition hover:bg-white/5 hover:text-ink active:scale-95"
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
          className={`grid size-10 place-items-center rounded-xl transition active:scale-95 ${
            geoStatus === "denied" || geoStatus === "unavailable"
              ? "text-rose-300/80"
              : "text-ink-soft hover:bg-white/5 hover:text-ink"
          }`}
        >
          {geoStatus === "locating" ? <Loader2 className="size-5 animate-spin text-brand" /> : <LocateFixed className="size-5" />}
        </button>
      </div>

      {/* Persistent zoom hint (surfaces the otherwise-hidden cooperative-gesture
          interaction) + the live zoom level. */}
      <div className="pointer-events-none absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full glass px-3 py-1 text-[11px] text-ink-dim">
        <span>{t("map.zoomHint")}</span>
        <span className="text-ink-dim/40">·</span>
        <span className="tnum">{t("map.zoomLevel")} {fmtNum(Math.round(zoom), tag)}</span>
      </div>
    </div>
  );
}
