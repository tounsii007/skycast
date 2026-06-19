"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef, useState } from "react";
import type { Map as MLMap, Marker } from "maplibre-gl";
import {
  CloudRain,
  Cloudy,
  Minus,
  Pause,
  Play,
  Plus,
  Satellite,
  Thermometer,
  Wind as WindIcon,
  X,
} from "lucide-react";
import { getCurrentBrief, getGridSample, type CurrentBrief, type GridPoint } from "@/lib/open-meteo";
import { getRainViewer, radarTileUrl, type RainViewerData } from "@/lib/rainviewer";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { localizedCondition } from "@/lib/weather-codes";
import { fmtNum, fmtSpeed, fmtTemp } from "@/lib/units";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { CardEdge } from "@/components/ui/CardEdge";
import { WeatherCanvas, type FieldBounds } from "./WeatherCanvas";

type LayerKey = "precip" | "clouds" | "temp" | "wind" | "satellite";

const LAYERS: { key: LayerKey; labelKey: string; icon: typeof CloudRain }[] = [
  { key: "precip", labelKey: "map.layerPrecip", icon: CloudRain },
  { key: "clouds", labelKey: "map.layerClouds", icon: Cloudy },
  { key: "temp", labelKey: "map.layerTemp", icon: Thermometer },
  { key: "wind", labelKey: "map.layerWind", icon: WindIcon },
  { key: "satellite", labelKey: "map.layerSatellite", icon: Satellite },
];

/** Trailing debounce — collapses bursts of map `moveend` into one request. */
function debounce<A extends unknown[]>(fn: (...a: A) => void, ms: number) {
  let t: ReturnType<typeof setTimeout> | undefined;
  return (...a: A) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...a), ms);
  };
}

/** Grid resolution for the sampled temp/cloud/wind fields (n×n in one request). */
const GRID_N = 11;

/** Honour the OS "reduce motion" setting — when set, the radar loop starts
 *  paused (the user can still scrub/play manually). */
function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

/** Two double-buffered radar raster layers, cross-faded per frame (instead of
 *  one source/layer per frame), so we only ever hold two live tile sources. */
const RADAR_BUFFERS = ["a", "b"] as const;

/** Radar raster opacity — kept rich while the basemap/cities stay readable
 * (place labels are drawn on a dedicated layer above the radar). */
const PRECIP_OPACITY = 0.92;

// All basemap/label tiles load through the SAME-ORIGIN tile proxy
// (/api/tiles/...), which maps these back to Esri / Carto from a server-side
// allowlist — the browser never names an upstream tile origin.

// Esri World Imagery — true-colour satellite basemap, the app-wide default look
// (shared with the city map). Note the {z}/{y}/{x} order (y before x).
function satelliteTiles(): string[] {
  return ["/api/tiles/arcgis/{z}/{y}/{x}"];
}

// City / place labels as a separate transparent raster, kept ON TOP of the
// weather overlays so town names stay readable on every layer.
function cartoLabelTiles(): string[] {
  const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
  const suffix = dpr >= 1.5 ? "@2x" : "";
  return [`/api/tiles/carto/dark_only_labels/{z}/{x}/{y}${suffix}.png`];
}

function baseStyle() {
  return {
    version: 8 as const,
    sources: {
      carto: {
        type: "raster" as const,
        tiles: satelliteTiles(),
        tileSize: 256,
        attribution: "© Esri, Maxar, Earthstar Geographics · Labels © CARTO · Radar: RainViewer · Data: Open-Meteo",
      },
      "carto-labels": {
        type: "raster" as const,
        tiles: cartoLabelTiles(),
        tileSize: 256,
      },
    },
    layers: [
      { id: "bg", type: "background" as const, paint: { "background-color": "#05070f" } },
      { id: "carto", type: "raster" as const, source: "carto", paint: { "raster-opacity": 1 } },
      // Radar/field overlays are inserted *below* this labels layer (beforeId),
      // so city names read clearly through precipitation and over the fields.
      { id: "carto-labels", type: "raster" as const, source: "carto-labels", paint: { "raster-opacity": 0.95 } },
    ],
  };
}

export function RadarMap() {
  const { place, units } = useLocation();
  const { t, code, tag } = useLocale();
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const markerRef = useRef<Marker | null>(null);
  const rvRef = useRef<RainViewerData | null>(null);
  const sampleRef = useRef<() => void>(() => {});

  const [ready, setReady] = useState(false);
  const [mapInstance, setMapInstance] = useState<MLMap | null>(null);
  const [rv, setRv] = useState<RainViewerData | null>(null);
  const [layer, setLayer] = useState<LayerKey>("precip");
  const [frame, setFrame] = useState(0);
  // Start paused when the OS requests reduced motion (still scrubbable / playable).
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());
  const [opacity] = useState(0.78);
  // Live zoom level — only used to enrich the sr-only spoken summary so a
  // screen-reader user knows how far in/out the (otherwise opaque) map is.
  const [zoom, setZoom] = useState(6);
  const [sampling, setSampling] = useState(false);
  const [points, setPoints] = useState<GridPoint[]>([]);
  const [sampleBounds, setSampleBounds] = useState<FieldBounds | null>(null);
  // `brief: null` while loading (shows the `…` placeholder); `failed: true` once
  // the point-inspect request errors, so the popup shows a clear `—` instead of
  // hanging on `…` forever.
  const [inspect, setInspect] = useState<{ lat: number; lon: number; brief: CurrentBrief | null; failed?: boolean } | null>(null);
  const inspectMarkerRef = useRef<Marker | null>(null);
  const inspectReqRef = useRef(0);

  // Load-failure state for the two async data sources, surfaced as a retry toast.
  const [rvError, setRvError] = useState(false);
  const [sampleError, setSampleError] = useState(false);
  const [rvReload, setRvReload] = useState(0);

  // Field sampler request sequencing: abort the in-flight request on a new
  // sample, and drop any response whose id is no longer the latest.
  const sampleReqRef = useRef(0);
  const sampleCtrlRef = useRef<AbortController | null>(null);

  // Which radar buffer ("a"/"b") is currently front, and which frame index each
  // buffer holds — so a frame change can load tiles into the *back* buffer and
  // cross-fade, instead of mounting a layer per frame.
  const radarFrontRef = useRef<0 | 1>(0);
  const radarFrameRef = useRef<[number, number]>([-1, -1]);

  /* ---- init map once ---- */
  useEffect(() => {
    if (mapRef.current || !containerRef.current) return;
    let disposed = false;

    (async () => {
      const maplibre = (await import("maplibre-gl")).default;
      if (disposed || !containerRef.current) return;
      const map = new maplibre.Map({
        container: containerRef.current,
        style: baseStyle(),
        center: [place.longitude, place.latitude],
        // Frame the place at zoom 6 up-front so the initial ready transition needs
        // no animated fly (see the recenter effect below).
        zoom: 6,
        attributionControl: false,
        cooperativeGestures: true, // one-finger pan; two-finger / Ctrl+wheel to zoom — never traps page scroll (matches the city map)
        dragRotate: false, // flat raster basemap — no accidental rotation / pitch
        pitchWithRotate: false,
        touchPitch: false,
        // Localize MapLibre's cooperative-gesture overlay (otherwise English-only).
        locale: {
          "CooperativeGesturesHandler.WindowsHelpText": t("map.zoomHint"),
          "CooperativeGesturesHandler.MacHelpText": t("map.zoomHint"),
        },
      });
      map.addControl(new maplibre.AttributionControl({ compact: true }), "bottom-left");
      // Default zoom buttons replaced by custom glass controls in the overlay
      // (bottom-right collided with the radar timeline).
      mapRef.current = map;
      if (!disposed) setMapInstance(map);

      const el = document.createElement("div");
      el.style.cssText =
        "width:16px;height:16px;border-radius:50%;background:#4cc9ff;box-shadow:0 0 0 4px rgba(76,201,255,0.3),0 0 14px rgba(76,201,255,0.9);border:2px solid #fff";
      markerRef.current = new maplibre.Marker({ element: el })
        .setLngLat([place.longitude, place.latitude])
        .addTo(map);

      map.on("load", () => {
        if (disposed) return;
        map.resize();
        setZoom(map.getZoom());
        setReady(true);
      });

      map.on("moveend", debounce(() => sampleRef.current(), 450));
      // Keep the sr-only summary's zoom reading current (cheap, fires on settle).
      map.on("moveend", () => {
        if (!disposed) setZoom(map.getZoom());
      });

      // Tap anywhere on the map to inspect that exact point's live weather.
      map.on("click", (e) => {
        const { lng, lat } = e.lngLat;
        const reqId = ++inspectReqRef.current;
        if (inspectMarkerRef.current) {
          inspectMarkerRef.current.setLngLat([lng, lat]);
        } else {
          const dot = document.createElement("div");
          dot.style.cssText =
            "width:14px;height:14px;border-radius:50%;background:#ffd24c;box-shadow:0 0 0 3px rgba(255,210,76,0.35),0 0 10px rgba(255,210,76,0.85);border:2px solid #fff";
          inspectMarkerRef.current = new maplibre.Marker({ element: dot }).setLngLat([lng, lat]).addTo(map);
        }
        setInspect({ lat, lon: lng, brief: null });
        getCurrentBrief(lat, lng)
          .then((b) => {
            if (inspectReqRef.current === reqId) setInspect({ lat, lon: lng, brief: b });
          })
          .catch((e) => {
            // A superseded click (newer reqId) is ignored — its own request owns
            // the popup now. Aborts aren't surfaced as errors. Any real failure
            // flips the popup to a clear `—`/unavailable state instead of leaving
            // it stuck on the `…` loading placeholder indefinitely.
            if (inspectReqRef.current !== reqId) return;
            if ((e as { name?: string })?.name === "AbortError") return;
            setInspect({ lat, lon: lng, brief: null, failed: true });
          });
      });
    })();

    return () => {
      disposed = true;
      mapRef.current?.remove();
      mapRef.current = null;
      inspectMarkerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---- fetch radar frames (retried via rvReload) ---- */
  // `rvError` is cleared by retryLoad before it bumps rvReload (and starts false),
  // so this effect never needs to reset it synchronously.
  useEffect(() => {
    const ctrl = new AbortController();
    getRainViewer(ctrl.signal)
      .then((d) => {
        rvRef.current = d;
        setRv(d);
        setFrame(Math.max(0, d.radar.length - 4));
      })
      .catch((e) => {
        // Aborted (unmount / retry) is expected — only a real failure is an error.
        if ((e as { name?: string })?.name !== "AbortError") setRvError(true);
      });
    return () => ctrl.abort();
  }, [rvReload]);

  /* ---- recenter when the place changes ---- */
  // The map is already created centred on the initial place (zoom 6), so the
  // first false→true ready transition needs no animated fly — that auto-zoom on
  // every page load was jarring. Only fly on *subsequent* place changes.
  const framedRef = useRef(false);
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    markerRef.current?.setLngLat([place.longitude, place.latitude]);
    if (!framedRef.current) {
      framedRef.current = true;
      return;
    }
    map.flyTo({ center: [place.longitude, place.latitude], zoom: 6, speed: 1.2 });
  }, [place, ready]);

  /* ---- build the two double-buffered radar raster layers once data is ready ---- */
  // Previously this mounted one source + one layer per radar frame (~15 live tile
  // sources) and toggled visibility per frame. Now we hold exactly TWO raster
  // sources ("radar-a"/"radar-b") whose tiles are swapped per frame via
  // setTiles(); the active-frame effect cross-fades opacity between the pair so
  // the visual playback (and the timeline scrubber) is unchanged.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready || !rv) return;
    // Reset the buffer bookkeeping so a fresh dataset (re-fetch) re-loads tiles.
    radarFrontRef.current = 0;
    radarFrameRef.current = [-1, -1];
    RADAR_BUFFERS.forEach((b) => {
      const sid = `radar-${b}`;
      if (!map.getSource(sid)) {
        map.addSource(sid, {
          type: "raster",
          // Seeded with the first frame; setTiles() swaps the path per frame.
          tiles: [radarTileUrl(rv.host, rv.radar[0]?.path ?? "")],
          tileSize: 256,
          // RainViewer radar data only exists up to z7; cap here so MapLibre
          // overzooms (smoothly scales) the z7 tiles when the user zooms in,
          // instead of requesting the "Zoom Level Not Supported" placeholder
          // tiles RainViewer returns at z8+.
          maxzoom: 7,
        });
      }
      if (!map.getLayer(`radar-l-${b}`)) {
        map.addLayer(
          {
            id: `radar-l-${b}`,
            type: "raster",
            source: sid,
            layout: { visibility: "none" },
            paint: { "raster-opacity": 0, "raster-opacity-transition": { duration: 220 } },
          },
          // Keep radar beneath the city-labels layer so place names stay readable.
          map.getLayer("carto-labels") ? "carto-labels" : undefined,
        );
      }
    });
  }, [ready, rv]);

  /* ---- NASA GIBS satellite imagery (added once, toggled by the layer state) ---- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready || map.getSource("gibs")) return;
    // True-colour imagery is published with a ~1 day delay; use yesterday's pass.
    const date = new Date(Date.now() - 24 * 3600_000).toISOString().slice(0, 10);
    map.addSource("gibs", {
      type: "raster",
      // Same-origin tile proxy → NASA GIBS (date validated server-side).
      tiles: [`/api/tiles/gibs/${date}/{z}/{y}/{x}.jpg`],
      tileSize: 256,
      maxzoom: 9,
      attribution: "Satellite: NASA EOSDIS GIBS",
    });
    map.addLayer(
      {
        id: "gibs-l",
        type: "raster",
        source: "gibs",
        layout: { visibility: "none" },
        paint: { "raster-opacity": 0.95 },
      },
      // Keep city labels readable on top of the imagery.
      map.getLayer("carto-labels") ? "carto-labels" : undefined,
    );
  }, [ready]);

  /* ---- sampler for temp / clouds / wind fields ---- */
  useEffect(() => {
    sampleRef.current = async () => {
      const map = mapRef.current;
      if (!map || layer === "precip" || layer === "satellite") return;
      const bb = map.getBounds();
      const bounds: FieldBounds = {
        minLat: bb.getSouth(),
        maxLat: bb.getNorth(),
        minLon: bb.getWest(),
        maxLon: bb.getEast(),
      };
      // Sequence requests: abort the prior sample, tag this one, and only apply
      // the response (or surface its error) if it's still the latest — panning
      // fast must never race stale data onto the map.
      const reqId = ++sampleReqRef.current;
      sampleCtrlRef.current?.abort();
      const ctrl = new AbortController();
      sampleCtrlRef.current = ctrl;
      setSampling(true);
      setSampleError(false);
      try {
        const pts = await getGridSample(
          bounds.minLat,
          bounds.maxLat,
          bounds.minLon,
          bounds.maxLon,
          GRID_N,
          ctrl.signal,
        );
        if (sampleReqRef.current !== reqId) return; // superseded by a newer sample
        setPoints(pts);
        setSampleBounds(bounds);
      } catch (e) {
        // Aborted (superseded) responses are dropped silently; real failures surface.
        if (sampleReqRef.current === reqId && (e as { name?: string })?.name !== "AbortError") {
          setSampleError(true);
        }
      } finally {
        if (sampleReqRef.current === reqId) setSampling(false);
      }
    };
  }, [layer]);

  /* ---- react to active layer ---- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (ready) {
      // Leaving precip: hide both radar buffers (the active-frame effect re-shows
      // the front buffer when precip is active again).
      RADAR_BUFFERS.forEach(
        (b) =>
          map.getLayer(`radar-l-${b}`) &&
          map.setLayoutProperty(`radar-l-${b}`, "visibility", "none"),
      );
      if (map.getLayer("gibs-l")) {
        map.setLayoutProperty("gibs-l", "visibility", layer === "satellite" ? "visible" : "none");
      }
    }
    if (layer !== "precip" && layer !== "satellite") sampleRef.current();
  }, [layer, ready]);

  /* ---- active radar frame (double-buffered cross-fade) ---- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready || layer !== "precip" || !rv) return;
    const f = rv.radar[frame];
    const backIdx = (radarFrontRef.current ^ 1) as 0 | 1;
    const backB = RADAR_BUFFERS[backIdx];
    const frontB = RADAR_BUFFERS[radarFrontRef.current];
    const backLayer = `radar-l-${backB}`;
    const frontLayer = `radar-l-${frontB}`;
    if (!f || !map.getLayer(backLayer) || !map.getLayer(frontLayer)) return;

    // Load the requested frame's tiles into the *back* buffer only if it isn't
    // already showing it (avoids a redundant tile reload when re-applying).
    if (radarFrameRef.current[backIdx] !== frame) {
      const src = map.getSource(`radar-${backB}`) as { setTiles?: (t: string[]) => void } | undefined;
      src?.setTiles?.([radarTileUrl(rv.host, f.path)]);
      radarFrameRef.current[backIdx] = frame;
    }

    // Cross-fade: reveal the back buffer at full opacity, fade the front out.
    // The 220ms raster-opacity-transition on each layer animates the swap.
    map.setLayoutProperty(backLayer, "visibility", "visible");
    map.setPaintProperty(backLayer, "raster-opacity", PRECIP_OPACITY);
    map.setPaintProperty(frontLayer, "raster-opacity", 0);
    radarFrontRef.current = backIdx;
  }, [frame, layer, ready, rv]);

  /* ---- animation loop ---- */
  useEffect(() => {
    if (!playing || layer !== "precip" || !rv || rv.radar.length === 0) return;
    // Respect prefers-reduced-motion: never auto-advance frames (manual scrub
    // and an explicit play press still work — they drive `frame` directly).
    if (prefersReducedMotion()) return;
    let id: ReturnType<typeof setInterval> | undefined;
    const tick = () => setFrame((f) => (f + 1) % rv.radar.length);
    const run = () => {
      // Don't advance frames in a backgrounded tab — nothing is visible.
      if (id || (typeof document !== "undefined" && document.hidden)) return;
      // Slower cadence so the full ~2 h recording reads as a longer loop.
      id = setInterval(tick, 900);
    };
    const stop = () => {
      if (id) clearInterval(id);
      id = undefined;
    };
    const onVis = () => (document.hidden ? stop() : run());
    run();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [playing, layer, rv]);

  // Localize the radar timeline clock through the active locale `tag` (every
  // other time in the app already does), so Arabic/Persian/German etc. get
  // native digits + 24h formatting instead of a hardcoded en-US AM/PM clock.
  const fmtClock = (unix: number) =>
    new Date(unix * 1000).toLocaleTimeString(tag, { hour: "numeric", minute: "2-digit" });
  const spd = units === "imperial" ? "mph" : "km/h";
  const closeInspect = () => {
    inspectMarkerRef.current?.remove();
    inspectMarkerRef.current = null;
    setInspect(null);
  };
  // Retry whichever load failed: re-run the RainViewer fetch (via rvReload) and/or
  // re-sample the current field. Either toast offers the same Retry affordance.
  const retryLoad = () => {
    if (rvError) {
      setRvError(false);
      setRvReload((n) => n + 1);
    }
    if (sampleError) {
      setSampleError(false);
      sampleRef.current();
    }
  };
  const activeFrame = rv?.radar[frame];
  const frameTime = activeFrame ? fmtClock(activeFrame.time) : "";
  const spanStart = rv?.radar.length ? fmtClock(rv.radar[0].time) : "";
  const spanEnd = rv?.radar.length ? fmtClock(rv.radar[rv.radar.length - 1].time) : "";

  // Accessible name + live readout for the (otherwise opaque) MapLibre canvas.
  // Composed entirely from existing localized keys + live state (no new i18n key):
  // the view name (nav.radar), the centred place, and the active overlay's label.
  const activeLayerLabel = t(LAYERS.find((l) => l.key === layer)?.labelKey ?? "map.layerPrecip");
  const zoomLabel = `${t("map.zoomLevel")} ${fmtNum(Math.round(zoom), tag)}`;
  const mapLabel = `${t("nav.radar")} — ${place.name} — ${activeLayerLabel} — ${zoomLabel}`;

  // Quantitative legend ticks — real values + units per overlay (the legend was
  // a bare gradient with only "light/heavy" before, the #1 UX gap on the maps).
  // Built from the existing formatters so no new i18n key is needed; ranges are
  // the rasters' nominal scales (RainViewer mm/h, the app temperature ramp, a
  // 0-60 km/h wind band, % cloud cover) and respect the user's unit system.
  const spdU = units === "imperial" ? "mph" : "km/h";
  const tempU = units === "imperial" ? "°F" : "°C";
  const legendFor = {
    precip: { title: t("map.legPrecip"), unit: "mm/h", stops: ["#3fb6ff", "#39e0d0", "#7ee06a", "#ffd24c", "#ff5d6c", "#b69cff"], ticks: [0.2, 1, 5, 25].map((v) => fmtNum(v, tag, { maximumFractionDigits: 1 })) },
    clouds: { title: t("map.legClouds"), unit: "%", stops: ["#0b1020", "#3a4a6a", "#8aa0c0", "#e2ecff"], ticks: [0, 50, 100].map((v) => fmtNum(v, tag)) },
    temp: { title: t("map.layerTemp"), unit: tempU, stops: ["#7c5cff", "#3fb6ff", "#7ee06a", "#ffd24c", "#ff5d6c"], ticks: [-15, 3, 20, 38].map((c) => fmtTemp(c, units, true, tag)) },
    wind: { title: t("map.legWind"), unit: spdU, stops: ["#78beff", "#78e6c8", "#ffd24c", "#ff5d6c"], ticks: [0, 20, 40, 60].map((k) => fmtSpeed(k, units, tag)) },
  };

  // Viewport briefing — aggregate the sampled grid currently IN VIEW so the map
  // answers "what's the spread out there" at a glance, not just one tapped point
  // (an analysis gap). Built from the heatmap grid the map already samples.
  const vp = points.length
    ? {
        tMin: Math.min(...points.map((p) => p.temperature)),
        tMax: Math.max(...points.map((p) => p.temperature)),
        wMax: Math.max(...points.map((p) => p.windSpeed)),
        cloud: Math.round(points.reduce((a, p) => a + p.cloudCover, 0) / points.length),
      }
    : null;

  return (
    <div className="relative h-[78vh] min-h-[560px] overflow-hidden rounded-3xl glass-strong">
      <CardEdge variant="ring" />
      <div ref={containerRef} role="img" aria-label={mapLabel} className="h-full w-full" />

      {/* Text equivalent for the canvas map: place + active overlay + zoom,
          announced as it changes so screen-reader users aren't left with an
          opaque region. */}
      <div className="sr-only" aria-live="polite">
        {place.name} · {activeLayerLabel} · {zoomLabel}
      </div>

      {/* Animated weather field overlay (temp / clouds / wind) */}
      <WeatherCanvas
        map={mapInstance}
        layer={layer}
        points={points}
        gridN={GRID_N}
        bounds={sampleBounds}
        opacity={opacity}
      />

      {/* Load-failure toast — radar frames or the sampled field failed to load
          (aborted/superseded requests are ignored, so this only shows on real
          failures). Offers a Retry that re-fetches whatever broke. */}
      {(rvError || sampleError) && (
        <div
          role="alert"
          className="pointer-events-auto absolute bottom-20 left-1/2 z-30 flex max-w-[88vw] -translate-x-1/2 items-center gap-3 rounded-2xl glass-strong px-4 py-2.5 text-sm shadow-xl"
        >
          <span className="text-ink-soft">{t("map.unavailable")}</span>
          <button
            onClick={retryLoad}
            className="shrink-0 rounded-lg bg-brand/20 px-2.5 py-1 text-xs font-semibold text-brand transition hover:bg-brand/30"
          >
            {t("map.retry")}
          </button>
        </div>
      )}

      {/* Point inspector — tap the map to read that location's live weather */}
      {inspect && (
        <div className="pointer-events-auto absolute left-1/2 top-20 z-20 flex max-w-[min(88vw,420px)] -translate-x-1/2 items-center gap-3 rounded-2xl glass-strong px-4 py-2.5 shadow-xl sm:top-4">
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
            // Inspect request failed — show a clear unavailable readout (with a
            // leading `—`) instead of an indefinite `…` loading placeholder.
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

      {/* Layer switcher */}
      <div className="pointer-events-auto absolute start-4 top-4 z-10 flex flex-col gap-1 rounded-2xl glass-strong p-1.5">
        {LAYERS.map((l) => (
          <button
            key={l.key}
            onClick={() => setLayer(l.key)}
            title={t(l.labelKey)}
            aria-label={t(l.labelKey)}
            aria-pressed={layer === l.key}
            className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition ${
              layer === l.key ? "bg-brand/20 text-brand" : "text-ink-soft hover:bg-white/5 hover:text-ink"
            }`}
          >
            <l.icon className="size-4" />
            <span className="hidden sm:inline">{t(l.labelKey)}</span>
          </button>
        ))}
      </div>

      {/* Legend */}
      <div className="absolute end-4 top-4 z-10 rounded-2xl glass px-3 py-2 text-xs text-ink-soft">
        {layer === "precip" && <Legend {...legendFor.precip} anchors={[t("map.scLight"), t("map.scHeavy")]} />}
        {layer === "clouds" && <Legend {...legendFor.clouds} />}
        {layer === "temp" && <Legend {...legendFor.temp} />}
        {layer === "wind" && <Legend {...legendFor.wind} />}
        {layer === "satellite" && (
          <div>
            <div className="font-semibold text-ink">{t("map.layerSatellite")}</div>
            <div className="text-ink-dim">MODIS · NASA</div>
          </div>
        )}
        {sampling && <div className="mt-1 text-brand">{t("map.sampling")}</div>}
      </div>

      {/* Viewport briefing — temp spread, peak wind + mean cloud over the grid
          currently in view, so the map answers "what's it like out there" not
          just at one tapped point. A slim centred glass pill; hidden on phones
          where it would crowd the small map between the corner controls. */}
      {vp && (
        <div className="pointer-events-none absolute left-1/2 top-4 z-10 hidden -translate-x-1/2 items-center gap-3 rounded-2xl glass px-3.5 py-2 text-xs lg:flex">
          <span className="flex items-center gap-1.5">
            <Thermometer className="size-3.5 text-warn" aria-hidden="true" />
            <span className="tnum font-semibold text-ink">{fmtTemp(vp.tMin, units, true, tag)}–{fmtTemp(vp.tMax, units, true, tag)}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <WindIcon className="size-3.5 text-brand" aria-hidden="true" />
            <span className="tnum font-semibold text-ink">{fmtSpeed(vp.wMax, units, tag)} {spdU}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <Cloudy className="size-3.5 text-ink-soft" aria-hidden="true" />
            <span className="tnum font-semibold text-ink">{fmtNum(vp.cloud, tag)}%</span>
          </span>
        </div>
      )}

      {/* Zoom controls — glass buttons pinned to the BOTTOM-right so they own that
          corner: the legend keeps the top-right and the timeline spans the bottom,
          so on short viewports nothing crowds the vertically-centred old position. */}
      <div className="pointer-events-auto absolute bottom-24 end-4 z-10 flex flex-col gap-1.5">
        <button
          onClick={() => mapRef.current?.zoomIn({ duration: 300 })}
          aria-label={t("map.zoomIn")}
          title={t("map.zoomIn")}
          className="grid size-10 place-items-center rounded-2xl glass text-ink-soft transition hover:bg-white/5 hover:text-ink active:scale-95"
        >
          <Plus className="size-5" />
        </button>
        <button
          onClick={() => mapRef.current?.zoomOut({ duration: 300 })}
          aria-label={t("map.zoomOut")}
          title={t("map.zoomOut")}
          className="grid size-10 place-items-center rounded-2xl glass text-ink-soft transition hover:bg-white/5 hover:text-ink active:scale-95"
        >
          <Minus className="size-5" />
        </button>
      </div>

      {/* Radar timeline */}
      {layer === "precip" && rv && rv.radar.length > 0 && (
        <div className="absolute inset-x-4 bottom-4 z-10 flex items-center gap-3 rounded-2xl glass-strong px-3 py-2.5">
          <button onClick={() => setPlaying((p) => !p)} aria-label={playing ? t("map.pauseRadar") : t("map.playRadar")} title={playing ? t("map.pauseRadar") : t("map.playRadar")} className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand/20 text-brand active:scale-95">
            {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
          </button>
          <div className="min-w-0 flex-1">
            <input
              type="range"
              min={0}
              max={rv.radar.length - 1}
              value={frame}
              onChange={(e) => { setPlaying(false); setFrame(Number(e.target.value)); }}
              aria-label={t("map.radarTime")}
              aria-valuetext={frameTime}
              className="w-full rounded-full accent-brand outline-none focus-visible:ring-2 focus-visible:ring-brand/60 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
            />
            {/* Recording span — oldest frame → most-recent/forecast, so the loop length is legible. */}
            <div className="mt-1 flex items-center justify-between text-[10px] tnum text-ink-dim">
              <span>{spanStart}</span>
              <span>{spanEnd}</span>
            </div>
          </div>
          <span className={`shrink-0 rounded-lg px-2 py-1 font-mono text-xs ${activeFrame?.kind === "nowcast" ? "bg-accent/20 text-accent" : "bg-white/8 text-ink-soft"}`}>
            {activeFrame?.kind === "nowcast" ? "+" : ""}{frameTime}
          </span>
        </div>
      )}
    </div>
  );
}

function Legend({ title, stops, ticks, unit, anchors }: { title: string; stops: string[]; ticks: string[]; unit?: string; anchors?: [string, string] }) {
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <span className="font-semibold text-ink">{title}</span>
        {unit && <span className="text-[10px] font-medium text-ink-dim">{unit}</span>}
      </div>
      <div className="h-2 w-36 rounded-full" style={{ background: `linear-gradient(90deg, ${stops.join(",")})` }} />
      <div className="mt-0.5 flex w-36 justify-between tnum text-[10px] text-ink-dim">
        {ticks.map((tk, i) => (
          <span key={i}>{tk}</span>
        ))}
      </div>
      {/* Qualitative light→heavy anchor beneath the numeric ticks, so the ramp
          reads as a scale and not just unlabelled numbers (precip only). */}
      {anchors && (
        <div className="mt-0.5 flex w-36 justify-between text-[10px] font-medium text-ink-dim/70">
          <span>{anchors[0]}</span>
          <span>{anchors[1]}</span>
        </div>
      )}
    </div>
  );
}
