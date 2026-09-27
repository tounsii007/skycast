"use client";
// The MapLibre half of the per-city rain radar (see CityRadarMap.tsx). This module — and with it
// maplibre-gl and its stylesheet — is only ever reached through the lazy import in CityRadarMap,
// after the block has scrolled near the viewport. Nothing here runs on the server.
//
// Frames: the OBSERVED frames of the last ~2 h of the national radar covering the city (DWD, NOAA/NWS
// MRMS, ECCC/MSC or FMI — lib/radar/providers.ts), listed by the same-origin /api/radar?provider=…
// and streamed as WMS tiles through /api/tiles/radar/<provider>/<time>/{z}/{x}/{y}.png. The sources
// are capped at the provider's maxZoom (1-km composites) and its radar box, so deeper zooms overzoom
// and MapLibre never asks for a tile outside the composite.
import "maplibre-gl/dist/maplibre-gl.css";
import { dtf } from "@/lib/intl-cache";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Map as MLMap, RasterTileSource, StyleSpecification } from "maplibre-gl";
import { Pause, Play } from "lucide-react";
import { RADAR_PROVIDERS, type RadarProviderId } from "@/lib/radar/providers";
import { RADAR_MIN_ZOOM } from "@/lib/radar/tile-request";
import { fetchRadarFrames, type RadarFrame } from "@/lib/radar/client";
import { CANVAS_MAXZOOM, canvasBaseTiles, canvasLabelTiles } from "@/lib/map-styles";

export interface CityRadarLabels {
  play: string;
  pause: string;
  timeline: string;
  /** "Radar image {time}" — {time} is filled with the frame's local clock time. */
  updated: string;
  legendLight: string;
  legendHeavy: string;
  unavailable: string;
}

interface Props {
  provider: RadarProviderId;
  lat: number;
  lon: number;
  cityName: string;
  bcp: string;
  labels: CityRadarLabels;
}

const BUFFERS = ["a", "b"] as const;
const FRAME_MS = 700;
const HOLD_LAST_MS = 1800;
const RADAR_OPACITY = 0.85;

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

type Theme = "dark" | "light";
const themeOf = (): Theme =>
  typeof document !== "undefined" && document.documentElement.dataset.theme === "light" ? "light" : "dark"; // CSS is dark-first
// Grundkarte und Beschriftung kommen aus map-styles — dem einzigen Ort, an dem eine
// Kacheladresse entsteht. Vorher stand hier CARTO, das ohne API-Schluessel eine Kachel mit
// dem Aufdruck "API KEY REQUIRED" liefert (Status 200, also lautlos).
const baseTiles = (t: Theme) => canvasBaseTiles(t);
const labelTiles = (t: Theme) => canvasLabelTiles(t);

function initialStyle(t: Theme): StyleSpecification {
  return {
    version: 8,
    sources: {
      base: { type: "raster", tiles: baseTiles(t), tileSize: 256, maxzoom: CANVAS_MAXZOOM },
      labels: { type: "raster", tiles: labelTiles(t), tileSize: 256, maxzoom: CANVAS_MAXZOOM },
    },
    layers: [
      { id: "bg", type: "background", paint: { "background-color": t === "dark" ? "#0b1020" : "#e6ebf2" } },
      { id: "base", type: "raster", source: "base" },
      { id: "labels", type: "raster", source: "labels" },
    ],
  };
}

export default function CityRadarMapCanvas({ provider, lat, lon, cityName, bcp, labels }: Props) {
  const meta = RADAR_PROVIDERS[provider];
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const frontRef = useRef<0 | 1>(0);
  const loadedRef = useRef<[number, number]>([-1, -1]);
  const [ready, setReady] = useState(false);
  const [frames, setFrames] = useState<RadarFrame[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [frame, setFrame] = useState(0);
  // No autoplay under prefers-reduced-motion: the newest frame rests until the reader presses play.
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());

  /* ---- map ---- */
  useEffect(() => {
    let disposed = false;
    let observer: MutationObserver | null = null;
    (async () => {
      const maplibre = (await import("maplibre-gl")).default;
      if (disposed || !containerRef.current) return;
      let theme = themeOf();
      const map = new maplibre.Map({
        container: containerRef.current,
        style: initialStyle(theme),
        center: [lon, lat],
        zoom: 7,
        minZoom: 3,
        maxZoom: 10,
        attributionControl: false, // attribution is static text under the map (no layout shift)
        cooperativeGestures: true, // page scroll is never captured by the map
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        keyboard: true,
      });
      map.touchZoomRotate.disableRotation();
      mapRef.current = map;

      const el = document.createElement("div");
      el.className = "sc-geo-marker";
      el.setAttribute("aria-hidden", "true");
      el.innerHTML = '<span class="sc-geo-dot"></span>';
      new maplibre.Marker({ element: el }).setLngLat([lon, lat]).addTo(map);

      map.on("load", () => {
        if (!disposed) setReady(true);
      });

      // Follow the site theme toggle live: swap the Carto canvas, keep the radar.
      observer = new MutationObserver(() => {
        const next = themeOf();
        if (next === theme) return;
        theme = next;
        (map.getSource("base") as RasterTileSource | undefined)?.setTiles(baseTiles(next));
        (map.getSource("labels") as RasterTileSource | undefined)?.setTiles(labelTiles(next));
        if (map.getLayer("bg")) map.setPaintProperty("bg", "background-color", next === "dark" ? "#0b1020" : "#e6ebf2");
      });
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    })().catch(() => {
      if (!disposed) setFailed(true);
    });
    return () => {
      disposed = true;
      observer?.disconnect();
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [lat, lon]);

  /* ---- frame index ---- */
  useEffect(() => {
    const ctrl = new AbortController();
    fetchRadarFrames(provider, ctrl.signal)
      .then((list) => {
        if (list.length === 0) return setFailed(true);
        setFrames(list);
        // Rest on the newest observation until the loop starts (every listed frame is observed).
        setFrame(list.length - 1);
      })
      .catch((e) => {
        if ((e as { name?: string })?.name !== "AbortError") setFailed(true);
      });
    return () => ctrl.abort();
  }, [provider]);

  /* ---- two raster buffers, inserted below the place labels ---- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready || !frames) return;
    for (const b of BUFFERS) {
      if (!map.getSource(`radar-${b}`)) {
        map.addSource(`radar-${b}`, {
          type: "raster",
          tiles: [frames[0].tiles],
          tileSize: 256,
          minzoom: RADAR_MIN_ZOOM,
          maxzoom: meta.maxZoom,
          bounds: [...meta.bounds],
        });
      }
      if (!map.getLayer(`radar-l-${b}`)) {
        map.addLayer(
          { id: `radar-l-${b}`, type: "raster", source: `radar-${b}`, paint: { "raster-opacity": 0, "raster-opacity-transition": { duration: 200 } } },
          "labels",
        );
      }
    }
  }, [ready, frames, meta]);

  /* ---- show the active frame: load it into the back buffer, then cross-fade ---- */
  useEffect(() => {
    const map = mapRef.current;
    const f = frames?.[frame];
    if (!map || !ready || !frames || !f) return;
    const back = (frontRef.current ^ 1) as 0 | 1;
    const backLayer = `radar-l-${BUFFERS[back]}`;
    const frontLayer = `radar-l-${BUFFERS[frontRef.current]}`;
    if (!map.getLayer(backLayer) || !map.getLayer(frontLayer)) return;
    if (loadedRef.current[back] !== frame) {
      (map.getSource(`radar-${BUFFERS[back]}`) as RasterTileSource | undefined)?.setTiles([f.tiles]);
      loadedRef.current[back] = frame;
    }
    map.setPaintProperty(backLayer, "raster-opacity", RADAR_OPACITY);
    map.setPaintProperty(frontLayer, "raster-opacity", 0);
    frontRef.current = back;
  }, [frame, ready, frames]);

  /* ---- loop: pauses in a hidden tab, holds briefly on the newest frame ---- */
  const frameRef = useRef(frame);
  useEffect(() => {
    frameRef.current = frame;
  }, [frame]);
  useEffect(() => {
    if (!playing || !frames || frames.length < 2) return;
    let id: ReturnType<typeof setTimeout> | undefined;
    const last = frames.length - 1;
    const schedule = (ms: number) => {
      id = setTimeout(() => {
        if (document.hidden) return schedule(FRAME_MS);
        const next = frameRef.current >= last ? 0 : frameRef.current + 1;
        frameRef.current = next;
        setFrame(next);
        schedule(next === last ? HOLD_LAST_MS : FRAME_MS);
      }, ms);
    };
    schedule(FRAME_MS);
    return () => clearTimeout(id);
  }, [playing, frames]);

  const clock = useMemo(() => dtf(bcp, { hour: "2-digit", minute: "2-digit" }), [bcp]);
  const current = frames?.[frame];
  const stamp = current ? labels.updated.replace("{time}", clock.format(new Date(current.time))) : "";

  return (
    <div className="absolute inset-0">
      <div
        ref={containerRef}
        className="absolute inset-0"
        role="region"
        aria-label={`${cityName} — ${stamp || labels.timeline}`}
      />

      {/* Legend — the colour ramp reads left to right in every script. */}
      <div dir="ltr" className="pointer-events-none absolute end-2 top-2 rounded-xl bg-bg/80 px-2.5 py-1.5 text-[10px] text-ink-soft shadow backdrop-blur-sm">
        <div aria-hidden className="h-1.5 w-24 rounded-full" style={{ background: `linear-gradient(90deg, ${meta.legend.join(",")})` }} />
        <div className="mt-0.5 flex w-24 justify-between">
          <span>{labels.legendLight}</span>
          <span>{labels.legendHeavy}</span>
        </div>
      </div>

      {failed ? (
        <div className="absolute inset-x-2 bottom-2 rounded-xl bg-bg/85 px-3 py-2 text-[12px] text-ink-soft backdrop-blur-sm">{labels.unavailable}</div>
      ) : frames && frames.length > 0 ? (
        <div className="absolute inset-x-2 bottom-2 flex items-center gap-2 rounded-xl bg-bg/85 px-2 py-1.5 shadow backdrop-blur-sm">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? labels.pause : labels.play}
            aria-pressed={playing}
            className="grid size-9 shrink-0 place-items-center rounded-full text-ink transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
          </button>
          <input
            type="range"
            dir="ltr"
            min={0}
            max={frames.length - 1}
            step={1}
            value={frame}
            aria-label={labels.timeline}
            aria-valuetext={stamp}
            onChange={(e) => {
              setPlaying(false);
              setFrame(Number(e.target.value));
            }}
            className="h-9 min-w-0 flex-1 accent-sky-500"
          />
          <span className="tnum shrink-0 text-[11px] font-medium text-ink-soft" aria-live="off">
            {stamp}
          </span>
        </div>
      ) : null}
    </div>
  );
}
