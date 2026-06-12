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
import { fmtSpeed, fmtTemp } from "@/lib/units";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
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

/** Radar raster opacity — kept rich while the basemap/cities stay readable
 * (place labels are drawn on a dedicated layer above the radar). */
const PRECIP_OPACITY = 0.92;

// Esri World Imagery — true-colour satellite basemap, the app-wide default look
// (shared with the city map). Note the {z}/{y}/{x} order (y before x).
function satelliteTiles(): string[] {
  return ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"];
}

// City / place labels as a separate transparent raster, kept ON TOP of the
// weather overlays so town names stay readable on every layer.
function cartoLabelTiles(): string[] {
  const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
  const suffix = dpr >= 1.5 ? "@2x" : "";
  return ["a", "b", "c"].map(
    (h) => `https://${h}.basemaps.cartocdn.com/dark_only_labels/{z}/{x}/{y}${suffix}.png`,
  );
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
  const { t, code } = useLocale();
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
  const [inspect, setInspect] = useState<{ lat: number; lon: number; brief: CurrentBrief | null } | null>(null);
  const inspectMarkerRef = useRef<Marker | null>(null);
  const inspectReqRef = useRef(0);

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
        setReady(true);
      });

      map.on("moveend", debounce(() => sampleRef.current(), 450));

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
          .catch(() => {});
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
        // RainViewer radar data only exists up to z7; cap here so MapLibre
        // overzooms (smoothly scales) the z7 tiles when the user zooms in,
        // instead of requesting the "Zoom Level Not Supported" placeholder
        // tiles RainViewer returns at z8+.
        maxzoom: 7,
      });
      map.addLayer(
        {
          id: `radar-l-${i}`,
          type: "raster",
          source: sid,
          layout: { visibility: "none" },
          paint: { "raster-opacity": 0, "raster-opacity-transition": { duration: 220 } },
        },
        // Keep radar beneath the city-labels layer so place names stay readable.
        map.getLayer("carto-labels") ? "carto-labels" : undefined,
      );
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
      tiles: [
        `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_CorrectedReflectance_TrueColor/default/${date}/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg`,
      ],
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
      if (map.getLayer("gibs-l")) {
        map.setLayoutProperty("gibs-l", "visibility", layer === "satellite" ? "visible" : "none");
      }
    }
    if (layer !== "precip" && layer !== "satellite") sampleRef.current();
  }, [layer, ready]);

  /* ---- active radar frame ---- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready || layer !== "precip" || !rv) return;
    rv.radar.forEach((_, i) => {
      const id = `radar-l-${i}`;
      if (!map.getLayer(id)) return;
      const active = i === frame;
      map.setLayoutProperty(id, "visibility", active ? "visible" : "none");
      map.setPaintProperty(id, "raster-opacity", active ? PRECIP_OPACITY : 0);
    });
  }, [frame, layer, ready, rv]);

  /* ---- animation loop ---- */
  useEffect(() => {
    if (!playing || layer !== "precip" || !rv || rv.radar.length === 0) return;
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

  const fmtClock = (unix: number) =>
    new Date(unix * 1000).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const spd = units === "imperial" ? "mph" : "km/h";
  const closeInspect = () => {
    inspectMarkerRef.current?.remove();
    inspectMarkerRef.current = null;
    setInspect(null);
  };
  const activeFrame = rv?.radar[frame];
  const frameTime = activeFrame ? fmtClock(activeFrame.time) : "";
  const spanStart = rv?.radar.length ? fmtClock(rv.radar[0].time) : "";
  const spanEnd = rv?.radar.length ? fmtClock(rv.radar[rv.radar.length - 1].time) : "";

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

      {/* Point inspector — tap the map to read that location's live weather */}
      {inspect && (
        <div className="pointer-events-auto absolute left-1/2 top-4 z-20 flex max-w-[88vw] -translate-x-1/2 items-center gap-3 rounded-2xl glass-strong px-4 py-2.5 shadow-xl">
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
                  <span className="text-xl font-semibold text-ink">{fmtTemp(inspect.brief.temperature, units)}</span>
                  <span className="truncate text-xs text-ink-soft">{localizedCondition(inspect.brief.weatherCode, code)}</span>
                </div>
                <div className="text-[11px] tabular-nums text-ink-dim">
                  {fmtSpeed(inspect.brief.windSpeed, units)} {spd} · {inspect.brief.precipProbMax}% · {inspect.lat.toFixed(2)}, {inspect.lon.toFixed(2)}
                </div>
              </div>
            </>
          ) : (
            <span className="px-2 text-sm text-ink-soft">…</span>
          )}
          <button
            onClick={closeInspect}
            aria-label="Close"
            className="ms-1 grid size-7 shrink-0 place-items-center rounded-lg text-ink-dim transition hover:bg-white/10 hover:text-ink"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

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
        {layer === "satellite" && (
          <div>
            <div className="font-semibold text-ink">{t("map.layerSatellite")}</div>
            <div className="text-ink-dim">MODIS · NASA</div>
          </div>
        )}
        {sampling && <div className="mt-1 text-brand">{t("map.sampling")}</div>}
      </div>

      {/* Zoom controls — restyled glass buttons, centered on the right so they
          never sit behind the radar timeline or the legend. */}
      <div className="pointer-events-auto absolute end-4 top-1/2 z-10 flex -translate-y-1/2 flex-col gap-1.5">
        <button
          onClick={() => mapRef.current?.zoomIn({ duration: 300 })}
          aria-label="Zoom in"
          className="grid size-10 place-items-center rounded-2xl glass text-ink-soft transition hover:text-ink active:scale-95"
        >
          <Plus className="size-5" />
        </button>
        <button
          onClick={() => mapRef.current?.zoomOut({ duration: 300 })}
          aria-label="Zoom out"
          className="grid size-10 place-items-center rounded-2xl glass text-ink-soft transition hover:text-ink active:scale-95"
        >
          <Minus className="size-5" />
        </button>
      </div>

      {/* Radar timeline */}
      {layer === "precip" && rv && rv.radar.length > 0 && (
        <div className="absolute inset-x-4 bottom-4 z-10 flex items-center gap-3 rounded-2xl glass-strong px-3 py-2.5">
          <button onClick={() => setPlaying((p) => !p)} aria-label={playing ? t("map.pauseRadar") : t("map.playRadar")} className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand/20 text-brand">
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
              className="w-full accent-brand"
            />
            {/* Recording span — oldest frame → most-recent/forecast, so the loop length is legible. */}
            <div className="mt-1 flex items-center justify-between text-[10px] tabular-nums text-ink-dim">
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

function Legend({ title, stops, a, b }: { title: string; stops: string[]; a: string; b: string }) {
  return (
    <div>
      <div className="mb-1 font-semibold text-ink">{title}</div>
      <div className="h-2 w-32 rounded-full" style={{ background: `linear-gradient(90deg, ${stops.join(",")})` }} />
      <div className="mt-0.5 flex justify-between text-ink-dim"><span>{a}</span><span>{b}</span></div>
    </div>
  );
}
