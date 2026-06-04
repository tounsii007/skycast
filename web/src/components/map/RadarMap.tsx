"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef, useState } from "react";
import type { Map as MLMap, Marker, GeoJSONSource } from "maplibre-gl";
import {
  CloudRain,
  Cloudy,
  Pause,
  Plane,
  Play,
  Thermometer,
  Wind as WindIcon,
} from "lucide-react";
import { getGridSample, type GridPoint } from "@/lib/open-meteo";
import { getRainViewer, radarTileUrl, type RainViewerData } from "@/lib/rainviewer";
import { getFlights } from "@/lib/airwatch";
import { useLocation } from "@/lib/location-context";
import { useT } from "@/lib/i18n";
import { WeatherCanvas, type FieldBounds } from "./WeatherCanvas";

type LayerKey = "precip" | "clouds" | "temp" | "wind" | "flights";

const LAYERS: { key: LayerKey; labelKey: string; icon: typeof CloudRain }[] = [
  { key: "precip", labelKey: "map.layerPrecip", icon: CloudRain },
  { key: "clouds", labelKey: "map.layerClouds", icon: Cloudy },
  { key: "temp", labelKey: "map.layerTemp", icon: Thermometer },
  { key: "wind", labelKey: "map.layerWind", icon: WindIcon },
  { key: "flights", labelKey: "map.layerFlights", icon: Plane },
];

/** Trailing debounce — collapses bursts of map `moveend` into one request. */
function debounce<A extends unknown[]>(fn: (...a: A) => void, ms: number) {
  let t: ReturnType<typeof setTimeout> | undefined;
  return (...a: A) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...a), ms);
  };
}

/** Draws a top-down airplane glyph (pointing north) for the flights symbol layer. */
function planeImage(): ImageData | null {
  if (typeof document === "undefined") return null;
  const s = 44;
  const cv = document.createElement("canvas");
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext("2d");
  if (!ctx) return null;
  ctx.translate(s / 2, s / 2);
  ctx.fillStyle = "#eaf4ff";
  ctx.strokeStyle = "rgba(8,16,34,0.65)";
  ctx.lineWidth = 1.4;
  ctx.lineJoin = "round";
  const pts: [number, number][] = [
    [0, -17], [2.5, -7], [3, -2], [17, 5], [17, 8], [3, 4], [2.5, 11], [6, 15],
    [6, 17.5], [0, 15.5], [-6, 17.5], [-6, 15], [-2.5, 11], [-3, 4], [-17, 8],
    [-17, 5], [-3, -2], [-2.5, -7],
  ];
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  return ctx.getImageData(0, 0, s, s);
}

/** Grid resolution for the sampled temp/cloud/wind fields (n×n in one request). */
const GRID_N = 11;

// Serve @2x (512px) basemap tiles only to hi-DPR screens. On a 1x display the
// retina tiles are pure wasted decode/memory (4x pixels for the same logical
// 256px tile), so fall back to the plain 1x tiles there.
function cartoTiles(): string[] {
  const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
  const suffix = dpr >= 1.5 ? "@2x" : "";
  return ["a", "b", "c"].map(
    (h) => `https://${h}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}${suffix}.png`,
  );
}

function baseStyle() {
  return {
    version: 8 as const,
    sources: {
      carto: {
        type: "raster" as const,
        tiles: cartoTiles(),
        tileSize: 256,
        attribution: "© OpenStreetMap © CARTO · Radar: RainViewer · Data: Open-Meteo",
      },
    },
    layers: [
      { id: "bg", type: "background" as const, paint: { "background-color": "#05070f" } },
      { id: "carto", type: "raster" as const, source: "carto", paint: { "raster-opacity": 0.92 } },
    ],
  };
}

export function RadarMap() {
  const { place } = useLocation();
  const t = useT();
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
  const [playing, setPlaying] = useState(true);
  const [opacity] = useState(0.78);
  const [sampling, setSampling] = useState(false);
  const [points, setPoints] = useState<GridPoint[]>([]);
  const [sampleBounds, setSampleBounds] = useState<FieldBounds | null>(null);
  const [flightCount, setFlightCount] = useState<number | null>(null);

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
        zoom: 5,
        attributionControl: false,
      });
      map.addControl(new maplibre.AttributionControl({ compact: true }), "bottom-left");
      map.addControl(new maplibre.NavigationControl({ showCompass: false }), "bottom-right");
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
        setReady(true);
      });

      map.on("moveend", debounce(() => sampleRef.current(), 450));
    })();

    return () => {
      disposed = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---- fetch radar frames ---- */
  useEffect(() => {
    const ctrl = new AbortController();
    getRainViewer(ctrl.signal)
      .then((d) => {
        rvRef.current = d;
        setRv(d);
        setFrame(Math.max(0, d.radar.length - 4));
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, []);

  /* ---- recenter when place changes ---- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    map.flyTo({ center: [place.longitude, place.latitude], zoom: 6, speed: 1.2 });
    markerRef.current?.setLngLat([place.longitude, place.latitude]);
  }, [place, ready]);

  /* ---- build radar raster layers once data ready ---- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready || !rv) return;

    rv.radar.forEach((f, i) => {
      const sid = `radar-${i}`;
      if (map.getSource(sid)) return;
      map.addSource(sid, {
        type: "raster",
        tiles: [radarTileUrl(rv.host, f.path)],
        tileSize: 256,
      });
      map.addLayer({
        id: `radar-l-${i}`,
        type: "raster",
        source: sid,
        layout: { visibility: "none" },
        paint: { "raster-opacity": 0, "raster-opacity-transition": { duration: 220 } },
      });
    });
  }, [ready, rv]);

  /* ---- sampler for temp / clouds / wind fields ---- */
  useEffect(() => {
    sampleRef.current = async () => {
      const map = mapRef.current;
      if (!map || layer === "precip" || layer === "flights") return;
      const bb = map.getBounds();
      const bounds: FieldBounds = {
        minLat: bb.getSouth(),
        maxLat: bb.getNorth(),
        minLon: bb.getWest(),
        maxLon: bb.getEast(),
      };
      setSampling(true);
      try {
        const pts = await getGridSample(bounds.minLat, bounds.maxLat, bounds.minLon, bounds.maxLon, GRID_N);
        setPoints(pts);
        setSampleBounds(bounds);
      } catch {
        /* ignore */
      } finally {
        setSampling(false);
      }
    };
  }, [layer]);

  /* ---- react to active layer ---- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (ready) {
      rvRef.current?.radar.forEach(
        (_, i) => map.getLayer(`radar-l-${i}`) && map.setLayoutProperty(`radar-l-${i}`, "visibility", "none"),
      );
    }
    if (layer !== "precip" && layer !== "flights") sampleRef.current();
  }, [layer, ready]);

  /* ---- live flights from airwatch-api (real aircraft over the weather) ---- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const hide = () => {
      if (map.getLayer("flights-l")) map.setLayoutProperty("flights-l", "visibility", "none");
    };

    if (layer !== "flights") {
      hide();
      setFlightCount(null);
      return;
    }

    // Create the plane icon + symbol layer once the style is ready (retried via
    // load/styledata + each refresh, so it survives the flaky `load` event).
    const ensureLayer = (): boolean => {
      if (!map.isStyleLoaded()) return false;
      if (!map.hasImage("aw-plane")) {
        const img = planeImage();
        if (img) {
          try {
            map.addImage("aw-plane", img, { pixelRatio: 2 });
          } catch {
            /* concurrent add */
          }
        }
      }
      if (!map.getSource("flights")) {
        try {
          map.addSource("flights", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
          map.addLayer({
            id: "flights-l",
            type: "symbol",
            source: "flights",
            layout: {
              "icon-image": "aw-plane",
              "icon-rotate": ["get", "heading"],
              "icon-rotation-alignment": "map",
              "icon-allow-overlap": true,
              "icon-size": ["interpolate", ["linear"], ["zoom"], 3, 0.45, 7, 0.85],
            },
          });
        } catch {
          return false;
        }
      }
      if (map.getLayer("flights-l")) map.setLayoutProperty("flights-l", "visibility", "visible");
      return true;
    };

    let cancelled = false;
    const ctrl = new AbortController();
    const refresh = async () => {
      // Don't poll airwatch-api while the tab is backgrounded — browsers clamp
      // hidden-tab timers but still let the fetch through, which is pure waste.
      if (typeof document !== "undefined" && document.hidden) return;
      ensureLayer();
      const bb = map.getBounds();
      const flights = await getFlights(
        { minLat: bb.getSouth(), maxLat: bb.getNorth(), minLon: bb.getWest(), maxLon: bb.getEast() },
        600,
        ctrl.signal,
      );
      if (cancelled) return;
      setFlightCount(flights.length);
      const src = map.getSource("flights") as GeoJSONSource | undefined;
      src?.setData({
        type: "FeatureCollection",
        features: flights.map((a) => ({
          type: "Feature" as const,
          properties: { heading: a.heading ?? 0, callsign: a.callsign ?? "" },
          geometry: { type: "Point" as const, coordinates: [a.longitude, a.latitude] },
        })),
      });
    };

    const debouncedRefresh = debounce(refresh, 450);
    ensureLayer();
    map.on("load", ensureLayer);
    map.on("styledata", ensureLayer);
    map.on("moveend", debouncedRefresh);
    refresh();
    const timer = window.setInterval(refresh, 20000);
    // Catch up immediately when the tab returns to the foreground.
    const onVis = () => {
      if (typeof document !== "undefined" && !document.hidden) refresh();
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      cancelled = true;
      ctrl.abort();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVis);
      map.off("moveend", debouncedRefresh);
      map.off("load", ensureLayer);
      map.off("styledata", ensureLayer);
      hide();
    };
  }, [layer, mapInstance]);

  /* ---- active radar frame ---- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready || layer !== "precip" || !rv) return;
    rv.radar.forEach((_, i) => {
      const id = `radar-l-${i}`;
      if (!map.getLayer(id)) return;
      const active = i === frame;
      map.setLayoutProperty(id, "visibility", active ? "visible" : "none");
      map.setPaintProperty(id, "raster-opacity", active ? opacity : 0);
    });
  }, [frame, layer, ready, rv, opacity]);

  /* ---- animation loop ---- */
  useEffect(() => {
    if (!playing || layer !== "precip" || !rv || rv.radar.length === 0) return;
    let id: ReturnType<typeof setInterval> | undefined;
    const tick = () => setFrame((f) => (f + 1) % rv.radar.length);
    const run = () => {
      // Don't advance frames in a backgrounded tab — nothing is visible.
      if (id || (typeof document !== "undefined" && document.hidden)) return;
      id = setInterval(tick, 700);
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

  const activeFrame = rv?.radar[frame];
  const frameTime = activeFrame
    ? new Date(activeFrame.time * 1000).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
    : "";

  return (
    <div className="relative h-[78vh] min-h-[560px] overflow-hidden rounded-3xl glass-strong">
      <div ref={containerRef} className="h-full w-full" />

      {/* Animated weather field overlay (temp / clouds / wind) */}
      <WeatherCanvas
        map={mapInstance}
        layer={layer}
        points={points}
        gridN={GRID_N}
        bounds={sampleBounds}
        opacity={opacity}
      />

      {/* Layer switcher */}
      <div className="pointer-events-auto absolute start-4 top-4 z-10 flex flex-col gap-1 rounded-2xl glass p-1.5">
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
        {layer === "precip" && <Legend title={t("map.legPrecip")} stops={["#3fb6ff", "#39e0d0", "#7ee06a", "#ffd24c", "#ff5d6c", "#b69cff"]} a={t("map.scLight")} b={t("map.scHeavy")} />}
        {layer === "clouds" && <Legend title={t("map.legClouds")} stops={["#0b1020", "#3a4a6a", "#8aa0c0", "#e2ecff"]} a={t("map.scClear")} b={t("map.scOvercast")} />}
        {layer === "temp" && <Legend title={t("map.layerTemp")} stops={["#7c5cff", "#3fb6ff", "#7ee06a", "#ffd24c", "#ff5d6c"]} a={t("map.scCold")} b={t("map.scHot")} />}
        {layer === "wind" && <Legend title={t("map.legWind")} stops={["#78beff", "#78e6c8", "#ffd24c", "#ff5d6c"]} a={t("map.scCalm")} b={t("map.scStrong")} />}
        {layer === "flights" && (
          <div className="max-w-[180px]">
            <div className="mb-1 flex items-center gap-1.5 font-semibold text-ink">
              <Plane className="size-3.5 text-brand" /> {t("map.liveFlights")}
            </div>
            <div className="text-ink-dim">
              {flightCount == null
                ? t("map.connecting")
                : flightCount > 0
                  ? `${flightCount} ${t("map.aircraft")} · airwatch-api`
                  : t("map.noFlightData")}
            </div>
          </div>
        )}
        {sampling && <div className="mt-1 text-brand">{t("map.sampling")}</div>}
      </div>

      {/* Radar timeline */}
      {layer === "precip" && rv && (
        <div className="absolute inset-x-4 bottom-4 z-10 flex items-center gap-3 rounded-2xl glass-strong px-3 py-2.5">
          <button onClick={() => setPlaying((p) => !p)} aria-label={playing ? t("map.pauseRadar") : t("map.playRadar")} className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand/20 text-brand">
            {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
          </button>
          <input
            type="range"
            min={0}
            max={rv.radar.length - 1}
            value={frame}
            onChange={(e) => { setPlaying(false); setFrame(Number(e.target.value)); }}
            aria-label={t("map.radarTime")}
            aria-valuetext={frameTime}
            className="flex-1 accent-brand"
          />
          <span className={`shrink-0 rounded-lg px-2 py-1 font-mono text-xs ${activeFrame?.kind === "nowcast" ? "bg-accent/20 text-accent" : "bg-white/8 text-ink-soft"}`}>
            {activeFrame?.kind === "nowcast" ? "+" : ""}{frameTime}
          </span>
        </div>
      )}
    </div>
  );
}

function Legend({ title, stops, a, b }: { title: string; stops: string[]; a: string; b: string }) {
  return (
    <div>
      <div className="mb-1 font-semibold text-ink">{title}</div>
      <div className="h-2 w-32 rounded-full" style={{ background: `linear-gradient(90deg, ${stops.join(",")})` }} />
      <div className="mt-0.5 flex justify-between text-ink-dim"><span>{a}</span><span>{b}</span></div>
    </div>
  );
}
