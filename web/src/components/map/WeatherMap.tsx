"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { m as motion } from "framer-motion";
import type { Map as MLMap, Marker, RasterTileSource, StyleSpecification } from "maplibre-gl";
import { Ban, ChevronDown, CloudRain, Cloudy, Loader2, LocateFixed, Minus, Pause, Play, Plus, Repeat, Share2, Thermometer, Wind as WindIcon, X } from "lucide-react";
import {
  getCurrentBrief,
  getCurrentForCoords,
  getGridSample,
  type CurrentBrief,
  type GridPoint,
  type PointNow,
} from "@/lib/open-meteo";
import { RADAR_PROVIDERS, RADAR_PROVIDER_IDS, radarAttribution, type RadarProviderId } from "@/lib/radar/providers";
import { fetchRadarFrames } from "@/lib/radar/client";
import { buildRadarTimeline, radarProviderInView, type RadarSlot } from "@/lib/radar/timeline";
import { radarProviderIdFor } from "@/lib/radar/coverage";
import { RADAR_MIN_ZOOM } from "@/lib/radar/tile-request";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { WeatherExample } from "@/components/weather/WeatherExample";
import { ErrorState } from "@/components/ui/ErrorState";
import { numRange } from "@/lib/i18n-punctuation";
import { useGeolocate } from "@/lib/use-geolocate";
import { legendAriaLabel } from "@/lib/legend";
import { localizedCondition, weatherKind } from "@/lib/weather-codes";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { prunePillOverlaps } from "@/lib/pill-overlap";
import { fmtNum, fmtPercent, fmtSpeed, fmtTemp, fmtUnixClock, speedUnit } from "@/lib/units";
import { hotCls, hotStyle } from "@/lib/hot";
import { tempLegendStops } from "@/lib/outlook-layers";
import type { City } from "@/lib/world-cities";
import { fetchMapCities, fetchCountryAnchors, type CountryAnchor } from "@/lib/map-cities-client";
import { readMapViewport, sharedMapUrl } from "@/lib/map-share";
import { shareCopy, shareLink } from "@/lib/share";
import {
  BASEMAPS,
  BASEMAP_LIST,
  DEFAULT_BASEMAP,
  baseTilesFor,
  imageryLabelTiles,
  isBasemapKey,
  type BasemapKey,
} from "@/lib/map-styles";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { WeatherIcon } from "@/components/ui/WeatherIcon";
import { CardEdge } from "@/components/ui/CardEdge";
import { WeatherCanvas, type FieldBounds } from "./WeatherCanvas";
import { MapWeatherFx } from "./MapWeatherFx";

/** Weather overlay axis — orthogonal to the basemap style. */
type OverlayKey = "none" | "precip" | "clouds" | "temp" | "wind";
const OVERLAYS: { key: OverlayKey; labelKey: string; icon: typeof CloudRain }[] = [
  { key: "none", labelKey: "map.overlayNone", icon: Ban },
  { key: "precip", labelKey: "map.layerPrecip", icon: CloudRain },
  { key: "clouds", labelKey: "map.layerClouds", icon: Cloudy },
  { key: "temp", labelKey: "map.layerTemp", icon: Thermometer },
  { key: "wind", labelKey: "map.layerWind", icon: WindIcon },
];

const GRID_N = 11;
const RADAR_BUFFERS = ["a", "b"] as const;
const PRECIP_OPACITY = 0.92;

function debounce<A extends unknown[]>(fn: (...a: A) => void, ms: number) {
  let t: ReturnType<typeof setTimeout> | undefined;
  return (...a: A) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...a), ms);
  };
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

/** Cap on city pills, scaled by zoom and thinned on narrow viewports. */
function pillCap(zoom: number): number {
  const base = zoom >= 8 ? 120 : 50;
  if (typeof window === "undefined") return base;
  const w = window.innerWidth;
  const factor = w < 640 ? 0.4 : w < 1024 ? 0.6 : 1;
  return Math.max(12, Math.round(base * factor));
}

/** Below this zoom the place-label layer shows COUNTRY names; at/above it, CITY
 *  names. So zoomed out you see which country each coloured region is, and zoomed
 *  in you see the towns near the view — always legible over a vivid overlay. */
const COUNTRY_ZOOM = 5.2;

interface PlaceLabel {
  key: string;
  lat: number;
  lon: number;
  text: string;
  prio: number;
  country: boolean;
}



/** Initial MapLibre style: base + labels rasters for the default basemap. Radar /
 *  field overlays are inserted later, BELOW the labels layer (so place names stay
 *  readable through precipitation). Basemap switches re-add only the base layer.
 *
 *  NOTE on i18n: the basemap label RASTER (Esri since v1.35.27) bakes place names into the
 *  tile image, so they render in the provider's script (mostly local/English) and CANNOT
 *  be localized client-side — localizing them would require a VECTOR basemap with
 *  per-language label layers. The interactive overlays WE draw (city/country pills
 *  and labels) ARE localized via localizedCity/localizedCountry below. */
function buildInitialStyle(key: BasemapKey): StyleSpecification {
  const bm = BASEMAPS[key];
  return {
    version: 8,
    sources: {
      // Unique, monotonically-numbered base ids ("base-0", "base-1", …) — see
      // applyBasemap for why ids are never reused.
      "base-0": {
        type: "raster",
        tiles: baseTilesFor(key),
        tileSize: 256,
        maxzoom: bm.maxzoom,
        attribution: bm.attribution,
      },
      // Seeded with dark labels; setTiles swaps these per style (or the layer is
      // hidden for self-labelled basemaps like streets / NatGeo).
      labels: { type: "raster", tiles: bm.labels ?? imageryLabelTiles(), tileSize: 256 },
    },
    layers: [
      { id: "bg", type: "background", paint: { "background-color": bm.bg } },
      { id: "base-0", type: "raster", source: "base-0", paint: { "raster-opacity": 1 } },
      {
        id: "labels",
        type: "raster",
        source: "labels",
        layout: { visibility: bm.labels ? "visible" : "none" },
        // Full opacity + a contrast boost so the raster place-name labels read
        // crisply on EVERY basemap — it deepens both the glyph and its halo, which
        // is what lifts the white labels out of bright satellite/terrain imagery and
        // sharpens the dark labels on the light map.
        paint: { "raster-opacity": 1, "raster-contrast": 0.4 },
      },
    ],
  };
}

/** Switch the basemap WITHOUT a full setStyle (which would wipe the radar/field
 *  overlay layers). A NEW base raster — with a FRESH, never-reused id ("base-N") —
 *  is added just above the previous base but below the overlay/label layers, faded
 *  in, and every older base layer/source is removed. The labels raster is re-pointed
 *  or hidden and the background colour is repainted. Overlay + label layers above
 *  survive intact.
 *
 *  Why a fresh id each time instead of ping-ponging two fixed ids: rapidly removing
 *  and re-adding a source under the SAME id within the cross-fade window corrupts
 *  MapLibre's source cache — the final basemap then never requests its tiles (a
 *  pan doesn't recover it), so the map shows a blank/washed-out base and the radar
 *  appears to vanish. Unique ids sidestep the race entirely. */
function applyBasemap(
  map: MLMap,
  key: BasemapKey,
  animate: boolean,
  seqRef: { current: number },
  fadeTimerRef: { current: ReturnType<typeof setTimeout> | null },
) {
  const bm = BASEMAPS[key];
  if (map.getLayer("bg")) map.setPaintProperty("bg", "background-color", bm.bg);
  // Labels: re-point or hide (self-labelled basemaps keep the label layer off).
  if (bm.labels) {
    (map.getSource("labels") as RasterTileSource | undefined)?.setTiles?.(bm.labels);
    if (map.getLayer("labels")) map.setLayoutProperty("labels", "visibility", "visible");
  } else if (map.getLayer("labels")) {
    map.setLayoutProperty("labels", "visibility", "none");
  }

  // Cancel any pending fade-out cleanup from a previous (possibly mid-fade) switch.
  if (fadeTimerRef.current) {
    clearTimeout(fadeTimerRef.current);
    fadeTimerRef.current = null;
  }

  const remove = (id: string) => {
    if (map.getLayer(id)) map.removeLayer(id);
    if (map.getSource(id)) map.removeSource(id);
  };
  // Existing base layers, oldest→newest. The newest stays under the incoming layer
  // for a cross-fade; any OLDER ones (left over from rapid switching) go now so they
  // can't pile up.
  const bases = map.getStyle().layers.map((l) => l.id).filter((id) => id.startsWith("base-"));
  const prev = bases[bases.length - 1];
  for (const id of bases.slice(0, -1)) remove(id);

  const newId = `base-${++seqRef.current}`;
  map.addSource(newId, {
    type: "raster",
    tiles: baseTilesFor(key),
    tileSize: 256,
    maxzoom: bm.maxzoom,
    attribution: bm.attribution,
  });
  // Insert just above the previous base but BELOW the first overlay/label layer.
  const beforeId = map.getStyle().layers.find((l) => l.id !== "bg" && !l.id.startsWith("base-"))?.id;
  map.addLayer(
    {
      id: newId,
      type: "raster",
      source: newId,
      paint: { "raster-opacity": animate ? 0 : 1, "raster-opacity-transition": { duration: animate ? 260 : 0 } },
    },
    beforeId,
  );

  if (animate) {
    requestAnimationFrame(() => {
      if (map.getLayer(newId)) map.setPaintProperty(newId, "raster-opacity", 1);
    });
    if (prev) {
      fadeTimerRef.current = setTimeout(() => {
        fadeTimerRef.current = null;
        remove(prev);
      }, 320);
    }
  } else if (prev) {
    remove(prev);
  }
}

/** localStorage keys for the persisted map axes (sticky across visits). */
const LS_STYLE = "weathervio.mapStyle";
const LS_OVERLAY = "weathervio.mapOverlay";
const LS_CITIES = "weathervio.mapCities";
const isOverlayKey = (v: string | null | undefined): v is OverlayKey => !!v && OVERLAYS.some((o) => o.key === v);
function lsGet(key: string): string | null {
  try {
    return typeof window !== "undefined" ? window.localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}
function lsSet(key: string, val: string) {
  try {
    window.localStorage.setItem(key, val);
  } catch {
    /* quota / private mode — never break the map over a persistence write */
  }
}

/** A z3 tile from each basemap as a tiny live thumbnail for its style swatch. */
function swatchTile(key: BasemapKey): string {
  return baseTilesFor(key)[0].replace("{z}", "3").replace("{x}", "4").replace("{y}", "3");
}

interface CityMark {
  key: string;
  city: City;
  w: PointNow;
}

export function WeatherMap() {
  const { place, resolved, units, setPlace } = useLocation();
  const { t, code, tag } = useLocale();
  const { locate, status: geoStatus } = useGeolocate();
  const sp = useSearchParams();
  const [initialViewport] = useState(() => readMapViewport(sp?.get("view")));
  const [shareResult, setShareResult] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const markerRef = useRef<Marker | null>(null);
  const sampleRef = useRef<() => void>(() => {});
  const refreshRef = useRef<() => void>(() => {});
  const repositionRef = useRef<() => void>(() => {});
  const computeLabelsRef = useRef<() => void>(() => {});

  const [ready, setReady] = useState(false);
  const [mapInstance, setMapInstance] = useState<MLMap | null>(null);
  const [mapInitFailed, setMapInitFailed] = useState(false);

  // Orthogonal axes — seeded from the URL (?style=&overlay=&cities=) for shareable
  // deep links, falling back to the last-used choice in localStorage, then the
  // hard defaults. WeatherMap is client-only (loaded via dynamic ssr:false), so
  // reading window/localStorage in the initialiser is safe (no hydration mismatch).
  const [basemap, setBasemap] = useState<BasemapKey>(() => {
    const u = sp?.get("style");
    if (isBasemapKey(u)) return u;
    const s = lsGet(LS_STYLE);
    return isBasemapKey(s) ? s : DEFAULT_BASEMAP;
  });
  const [overlay, setOverlay] = useState<OverlayKey>(() => {
    const u = sp?.get("overlay");
    if (isOverlayKey(u)) return u;
    const s = lsGet(LS_OVERLAY);
    return isOverlayKey(s) ? s : "precip";
  });
  const [showCities, setShowCities] = useState<boolean>(() => {
    const u = sp?.get("cities");
    if (u === "off") return false;
    if (u === "on") return true;
    const s = lsGet(LS_CITIES);
    if (s === "off") return false;
    if (s === "on") return true;
    return true;
  });

  // Radar overlay state: one shared timeline over the licence-safe national composites
  // (DWD, NOAA/NWS MRMS, ECCC/MSC, FMI — lib/radar). Outside their coverage there is no radar layer;
  // the other overlays are unaffected.
  const [radar, setRadar] = useState<RadarSlot[] | null>(null);
  // The composite the legend describes (the one under the view centre / in view), or null.
  const [radarFocus, setRadarFocus] = useState<RadarProviderId | null>(null);
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());
  // Playback speed (1×/2×/4×) and whether the loop wraps at the end or stops on the
  // newest frame. Premium radar-player controls (Windy/Ventusky feel).
  const [speed, setSpeed] = useState<1 | 2 | 4>(1);
  const [loop, setLoop] = useState(true);
  const [opacity] = useState(0.78);

  // Field-overlay (temp/clouds/wind) state.
  const [sampling, setSampling] = useState(false);
  const [points, setPoints] = useState<GridPoint[]>([]);
  const [sampleBounds, setSampleBounds] = useState<FieldBounds | null>(null);

  // City-pill state.
  const [cityMarks, setCityMarks] = useState<CityMark[]>([]);
  // Always-legible place labels (country names zoomed out, nearby city names
  // zoomed in) — app-rendered so they stay readable over a vivid overlay.
  const [placeLabels, setPlaceLabels] = useState<PlaceLabel[]>([]);
  const [grid, setGrid] = useState<GridPoint[]>([]);
  const [citiesLoading, setCitiesLoading] = useState(false);
  const [centerNow, setCenterNow] = useState<PointNow | null>(null);
  const [centerName, setCenterName] = useState<string | null>(null);

  const [zoom, setZoom] = useState(initialViewport?.zoom ?? 6);
  // True while the camera is mid-zoom — fades the app-rendered labels/pills so they
  // don't snap to new positions during the zoom (cinematic; see the map effect).
  const [zooming, setZooming] = useState(false);
  // Optional 5 °C isotherm contour lines over the temperature field.
  const [showIsotherms, setShowIsotherms] = useState(false);
  const [inspect, setInspect] = useState<{ lat: number; lon: number; brief: CurrentBrief | null; failed?: boolean } | null>(null);

  // Failure toasts + retry.
  const [rvError, setRvError] = useState(false);
  const [sampleError, setSampleError] = useState(false);
  const [cityError, setCityError] = useState(false);
  const [rvReload, setRvReload] = useState(0);
  // True once ANY radar tile has rendered — after that, isolated tile errors are
  // ignored (they're routine), so a single missing/flaky tile never trips the toast.
  const radarTileOkRef = useRef(false);

  // Request sequencing.
  const sampleReqRef = useRef(0);
  const sampleCtrlRef = useRef<AbortController | null>(null);
  const cityReqRef = useRef(0);
  const cityCtrlRef = useRef<AbortController | null>(null);
  // Place-label (zoomed-in city names) fetch sequencing — its own controller so a
  // pan supersedes the previous label query without touching the pill request.
  const labelReqRef = useRef(0);
  const labelCtrlRef = useRef<AbortController | null>(null);
  // Per-country label anchors, loaded once from the server (a small derived
  // summary — NOT the worldwide dataset) and filtered to the view client-side.
  const countryAnchorsRef = useRef<CountryAnchor[]>([]);
  const inspectReqRef = useRef(0);
  const inspectCtrlRef = useRef<AbortController | null>(null);
  const inspectMarkerRef = useRef<Marker | null>(null);
  const pendingZoomRef = useRef<number | null>(null);
  const moveRafRef = useRef<number | null>(null);
  // Cross-fade bookkeeping: a monotonic counter for the unique base layer id
  // ("base-N") and the pending old-layer removal timer.
  const baseSeqRef = useRef<number>(0);
  const baseFadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Radar double-buffer bookkeeping, per provider: which buffer is in front, and which frame
  // time each buffer currently holds.
  const radarFrontRef = useRef<Partial<Record<RadarProviderId, 0 | 1>>>({});
  const radarFrameRef = useRef<Partial<Record<RadarProviderId, [number, number]>>>({});

  // City pill + place-label DOM refs (positioned imperatively each map move).
  // `pill` ranks markers in the overlap pass: weather pills always win over plain
  // place labels, so a label only shows where no pill already sits.
  const markerRefs = useRef<Map<string, { el: HTMLDivElement; lng: number; lat: number; w: number; h: number; prio: number; pill: boolean }>>(new Map());

  /* ---- init map once ---- */
  useEffect(() => {
    const markers = markerRefs.current;
    const clearBaseFadeTimer = () => {
      if (baseFadeTimerRef.current != null) clearTimeout(baseFadeTimerRef.current);
    };
    if (mapRef.current || !containerRef.current) return;
    let disposed = false;

    (async () => {
      const maplibre = await import("maplibre-gl");
      if (disposed || !containerRef.current) return;
      const map = new maplibre.Map({
        container: containerRef.current,
        // Seed with the (possibly URL/localStorage-restored) basemap so a deep link
        // renders the right style from the first frame — appliedBasemapRef matches
        // it, so the apply-basemap effect is a no-op until the user switches.
        style: buildInitialStyle(basemap),
        center: initialViewport ? [initialViewport.lon, initialViewport.lat] : [place.longitude, place.latitude],
        zoom: initialViewport?.zoom ?? 6,
        attributionControl: false,
        cooperativeGestures: true,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        keyboard: true,
        locale: {
          "CooperativeGesturesHandler.WindowsHelpText": t("map.zoomHint"),
          "CooperativeGesturesHandler.MacHelpText": t("map.zoomHint"),
          // The MOBILE hint was falling back to MapLibre's English default
          // ("Use two fingers to move the map") in every non-English locale.
          "CooperativeGesturesHandler.MobileHelpText": t("map.zoomHintTouch"),
        },
      });
      mapRef.current = map;
      map.addControl(new maplibre.AttributionControl({ compact: true }), "bottom-left");
      if (!disposed) setMapInstance(map);

      // Living "you are here" marker: a breathing core dot with two staggered
      // sonar rings (styles + reduced-motion handling in globals.css). The root is
      // a 0×0 anchor so MapLibre's positioning transform never collides with the
      // children's animation transforms.
      const el = document.createElement("div");
      el.className = "sc-geo-marker";
      el.innerHTML =
        '<span class="sc-geo-pulse"></span><span class="sc-geo-pulse sc-geo-pulse--delay"></span><span class="sc-geo-dot"></span>';
      markerRef.current = new maplibre.Marker({ element: el })
        .setLngLat([place.longitude, place.latitude])
        .addTo(map);

      // Imperative city-pill repositioning + overlap pruning (priority = pop).
      const reposition = () => {
        const m = mapRef.current;
        if (!m) return;
        const cw = m.getContainer().clientWidth;
        const ch = m.getContainer().clientHeight;
        // Pills are placed before labels (a → b when a.pill), so a place label
        // is only shown where it doesn't collide with a weather pill.
        const entries = [...markerRefs.current.values()].sort((a, b) =>
          a.pill === b.pill ? b.prio - a.prio : a.pill ? -1 : 1,
        );
        // Project every pill, then prune overlaps with the O(n) spatial hash —
        // prunePillOverlaps is property-tested identical to the old all-pairs pass,
        // so labels keep the exact same visibility, just computed far cheaper.
        const proj = entries.map((en) => {
          const p = m.project([en.lng, en.lat]);
          return { x: p.x, y: p.y, w: en.w, h: en.h, onScreen: !(p.x < -60 || p.y < -40 || p.x > cw + 60 || p.y > ch + 40) };
        });
        const hidden = prunePillOverlaps(proj);
        entries.forEach((en, i) => {
          const pr = proj[i];
          en.el.style.transform = `translate(${pr.x}px, ${pr.y}px) translate(-50%, -50%)`;
          en.el.style.opacity = hidden[i] ? "0" : "1";
        });
      };
      repositionRef.current = reposition;
      // Coalesce 'move' to one reposition per animation frame (still wasteful to run
      // the projection + O(n) prune on every raw move event; one per frame is plenty).
      const onMove = () => {
        if (moveRafRef.current != null) return;
        moveRafRef.current = requestAnimationFrame(() => {
          moveRafRef.current = null;
          reposition();
        });
      };
      map.on("move", onMove);

      // Cinematic zoom: while the camera is zooming, fade the app-rendered labels
      // and pills out (and let them re-settle + fade back in on zoomend) so they
      // don't visibly snap to new positions mid-zoom. Reduced motion: the CSS
      // transition collapses, so it's an instant hide/show.
      map.on("zoomstart", () => setZooming(true));
      map.on("zoomend", () => setZooming(false));

      const updateRadarFocus = () => {
        const c = map.getCenter();
        const b = map.getBounds();
        setRadarFocus(
          radarProviderInView({ lat: c.lat, lon: c.lng }, { west: b.getWest(), south: b.getSouth(), east: b.getEast(), north: b.getNorth() }, radarProviderIdFor),
        );
      };

      map.on("load", () => {
        if (disposed) return;
        map.resize();
        setZoom(map.getZoom());
        updateRadarFocus();
        setReady(true);
      });

      // One settle handler drives all data: zoom readout, field sampling, city pills.
      map.on(
        "moveend",
        debounce(() => {
          const m = mapRef.current;
          if (!m) return;
          setZoom(m.getZoom());
          updateRadarFocus();
          sampleRef.current();
          refreshRef.current();
          computeLabelsRef.current();
        }, 420),
      );

      // Tap anywhere to inspect that exact point's live weather.
      map.on("click", (e) => {
        const { lng, lat } = e.lngLat;
        const reqId = ++inspectReqRef.current;
        inspectCtrlRef.current?.abort();
        const ctrl = new AbortController();
        inspectCtrlRef.current = ctrl;
        if (inspectMarkerRef.current) {
          inspectMarkerRef.current.setLngLat([lng, lat]);
        } else {
          const dot = document.createElement("div");
          dot.style.cssText =
            "width:14px;height:14px;border-radius:50 %;background:#ffd24c;box-shadow:0 0 0 3px rgba(255,210,76,0.35),0 0 10px rgba(255,210,76,0.85);border:2px solid #fff";
          inspectMarkerRef.current = new maplibre.Marker({ element: dot }).setLngLat([lng, lat]).addTo(map);
        }
        setInspect({ lat, lon: lng, brief: null });
        getCurrentBrief(lat, lng, ctrl.signal)
          .then((b) => {
            if (inspectReqRef.current === reqId) setInspect({ lat, lon: lng, brief: b });
          })
          .catch((err) => {
            if (inspectReqRef.current !== reqId) return;
            if ((err as { name?: string })?.name === "AbortError") return;
            setInspect({ lat, lon: lng, brief: null, failed: true });
          });
      });

      // Radar TILE errors are ROUTINE — a frame legitimately has no tile where there is
      // no precipitation (now served transparent by the tile proxy) plus the odd upstream
      // 5xx. Treat them as a real failure ONLY when NO radar tile has rendered at all this
      // session (a genuine total outage); once any tile loads we trust the layer and ignore
      // isolated tile errors. A successful tile load also CLEARS a stale error (so the map
      // auto-recovers instead of leaving the toast stuck). This is what previously made the
      // "map data could not be loaded" toast appear constantly over oceans/no-data areas.
      map.on("error", (ev) => {
        const sid = (ev as { sourceId?: string }).sourceId;
        if (sid && sid.startsWith("radar-") && !radarTileOkRef.current) setRvError(true);
      });
      map.on("sourcedata", (ev) => {
        const e = ev as { sourceId?: string; tile?: unknown };
        if (e.sourceId && e.sourceId.startsWith("radar-") && e.tile) {
          radarTileOkRef.current = true;
          setRvError((v) => (v ? false : v));
        }
      });
    })().catch(() => {
      if (disposed) return;
      mapRef.current?.remove();
      mapRef.current = null;
      setMapInstance(null);
      setMapInitFailed(true);
    });

    return () => {
      disposed = true;
      if (moveRafRef.current != null) cancelAnimationFrame(moveRafRef.current);
      clearBaseFadeTimer();
      sampleCtrlRef.current?.abort();
      cityCtrlRef.current?.abort();
      labelCtrlRef.current?.abort();
      inspectCtrlRef.current?.abort();
      mapRef.current?.remove();
      mapRef.current = null;
      inspectMarkerRef.current = null;
      markers.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Die Stilgalerie startet zugeklappt (siehe die Begruendung an der Schaltflaeche unten).
  const [stylesOpen, setStylesOpen] = useState(false);
  const activeBasemap = BASEMAP_LIST.find((b) => b.key === basemap);

  /* ---- apply basemap on change (skip the initial — built with DEFAULT_BASEMAP) ---- */
  const appliedBasemapRef = useRef<BasemapKey>(basemap);
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready || appliedBasemapRef.current === basemap) return;
    appliedBasemapRef.current = basemap;
    applyBasemap(map, basemap, !prefersReducedMotion(), baseSeqRef, baseFadeTimerRef);
  }, [basemap, ready]);

  /* ---- persist the axis choices + reflect them in a shareable URL ---- */
  useEffect(() => lsSet(LS_STYLE, basemap), [basemap]);
  useEffect(() => lsSet(LS_OVERLAY, overlay), [overlay]);
  useEffect(() => lsSet(LS_CITIES, showCities ? "on" : "off"), [showCities]);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const shared = readMapViewport(params.get("view")) !== null;
    if (!shared && basemap === DEFAULT_BASEMAP) params.delete("style");
    else params.set("style", basemap);
    if (!shared && overlay === "precip") params.delete("overlay");
    else params.set("overlay", overlay);
    if (!shared && showCities) params.delete("cities");
    else params.set("cities", showCities ? "on" : "off");
    const qs = params.toString();
    window.history.replaceState(null, "", window.location.pathname + (qs ? `?${qs}` : "") + window.location.hash);
  }, [basemap, overlay, showCities]);

  /* ---- fetch radar frames of every provider (retried via rvReload) ---- */
  // Four small same-origin JSON lists (cached 60 s server-side). One failing service only drops
  // its own composite; the toast appears only when none answers.
  useEffect(() => {
    const ctrl = new AbortController();
    Promise.allSettled(RADAR_PROVIDER_IDS.map((id) => fetchRadarFrames(id, ctrl.signal))).then((results) => {
      if (ctrl.signal.aborted) return;
      const lists = results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
      const slots = buildRadarTimeline(lists);
      if (!slots.length) {
        setRvError(true);
        return;
      }
      setRadar(slots);
      setFrame(slots.length - 1);
    });
    return () => ctrl.abort();
  }, [rvReload]);

  /* ---- load the per-country label anchors once (server-selected, not bundled) ---- */
  useEffect(() => {
    const ctrl = new AbortController();
    fetchCountryAnchors(ctrl.signal)
      .then((a) => {
        countryAnchorsRef.current = a;
        computeLabelsRef.current(); // re-label now that anchors exist (no-op until ready)
      })
      .catch(() => {
        /* anchors are decorative — a failed load just means no country labels */
      });
    return () => ctrl.abort();
  }, []);

  /* ---- recenter when the place changes ---- */
  const lastFramedPlace = useRef<string | null>(null);
  const lat = place.latitude;
  const lon = place.longitude;
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    markerRef.current?.setLngLat([lon, lat]);
    if (initialViewport && !resolved && pendingZoomRef.current === null) return;
    const first = lastFramedPlace.current === null;
    const key = `${lat},${lon}`;
    if (lastFramedPlace.current === key && pendingZoomRef.current === null) return;
    lastFramedPlace.current = key;
    if (first && initialViewport && pendingZoomRef.current === null) return;
    const center = map.getCenter();
    if (Math.abs(center.lat - lat) > 1e-5 || Math.abs(center.lng - lon) > 1e-5 || pendingZoomRef.current !== null) {
      map.flyTo({ center: [lon, lat], zoom: pendingZoomRef.current ?? 6, speed: 1.2 });
    }
    pendingZoomRef.current = null;
  }, [initialViewport, lat, lon, ready, resolved]);

  /* ---- build two double-buffered radar raster layers PER provider once data is ready ---- */
  // Each source is fenced to its composite's box (MapLibre never requests a tile outside it) and
  // capped at the provider's native depth; its attribution shows while it is on screen.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready || !radar) return;
    radarFrontRef.current = {};
    radarFrameRef.current = {};
    for (const id of RADAR_PROVIDER_IDS) {
      const first = radar.find((sl) => sl.frames[id])?.frames[id];
      if (!first) continue;
      const meta = RADAR_PROVIDERS[id];
      RADAR_BUFFERS.forEach((b) => {
        const sid = `radar-${id}-${b}`;
        if (!map.getSource(sid)) {
          map.addSource(sid, {
            type: "raster",
            tiles: [first.tiles],
            tileSize: 256,
            minzoom: RADAR_MIN_ZOOM,
            maxzoom: meta.maxZoom,
            bounds: [...meta.bounds],
            attribution: radarAttribution(id, code),
          });
        }
        if (!map.getLayer(`radar-l-${id}-${b}`)) {
          map.addLayer(
            {
              id: `radar-l-${id}-${b}`,
              type: "raster",
              source: sid,
              layout: { visibility: "none" },
              paint: { "raster-opacity": 0, "raster-opacity-transition": { duration: 220 } },
            },
            map.getLayer("labels") ? "labels" : undefined,
          );
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, radar]);

  /* ---- sampler for temp / clouds / wind fields ---- */
  useEffect(() => {
    sampleRef.current = async () => {
      const map = mapRef.current;
      if (!map || overlay === "precip" || overlay === "none") return;
      const bb = map.getBounds();
      const bounds: FieldBounds = {
        minLat: bb.getSouth(),
        maxLat: bb.getNorth(),
        minLon: bb.getWest(),
        maxLon: bb.getEast(),
      };
      const reqId = ++sampleReqRef.current;
      sampleCtrlRef.current?.abort();
      const ctrl = new AbortController();
      sampleCtrlRef.current = ctrl;
      setSampling(true);
      setSampleError(false);
      try {
        const pts = await getGridSample(bounds.minLat, bounds.maxLat, bounds.minLon, bounds.maxLon, GRID_N, ctrl.signal);
        if (sampleReqRef.current !== reqId) return;
        setPoints(pts);
        setSampleBounds(bounds);
      } catch (e) {
        if (sampleReqRef.current === reqId && (e as { name?: string })?.name !== "AbortError") setSampleError(true);
      } finally {
        if (sampleReqRef.current === reqId) setSampling(false);
      }
    };
  }, [overlay]);

  /* ---- react to active overlay ---- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (ready) {
      for (const id of RADAR_PROVIDER_IDS) {
        RADAR_BUFFERS.forEach(
          (b) => map.getLayer(`radar-l-${id}-${b}`) && map.setLayoutProperty(`radar-l-${id}-${b}`, "visibility", "none"),
        );
      }
    }
    if (overlay !== "precip" && overlay !== "none") sampleRef.current();
    else {
      // Leaving a field overlay clears its sampled grid so the canvas blanks.
      const frame = requestAnimationFrame(() => setPoints([]));
      return () => cancelAnimationFrame(frame);
    }
  }, [overlay, ready]);

  /* ---- auto-recover a failed field-overlay sample ---- */
  // A field overlay's data (temp/clouds/wind) can miss on a transient upstream hiccup
  // (e.g. an Open-Meteo 429 under load). Rather than leave the user to tap "retry",
  // re-sample after a short delay while still on that overlay — the error clears itself
  // as soon as one sample succeeds (setSampleError(false) at the top of sampleRef).
  useEffect(() => {
    if (!sampleError || overlay === "precip" || overlay === "none") return;
    const id = window.setTimeout(() => sampleRef.current(), 6000);
    return () => window.clearTimeout(id);
  }, [sampleError, overlay]);

  /* ---- active radar frame (double-buffered cross-fade, per provider) ---- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready || overlay !== "precip" || !radar) return;
    const slot = radar[frame];
    if (!slot) return;
    for (const id of RADAR_PROVIDER_IDS) {
      const front = radarFrontRef.current[id] ?? 0;
      const back = (front ^ 1) as 0 | 1;
      const held = (radarFrameRef.current[id] ??= [-1, -1]);
      const backLayer = `radar-l-${id}-${RADAR_BUFFERS[back]}`;
      const frontLayer = `radar-l-${id}-${RADAR_BUFFERS[front]}`;
      if (!map.getLayer(backLayer) || !map.getLayer(frontLayer)) continue;
      const f = slot.frames[id];
      if (!f) {
        // This service has no recent frame for this step: show nothing rather than a stale image.
        map.setPaintProperty(backLayer, "raster-opacity", 0);
        map.setPaintProperty(frontLayer, "raster-opacity", 0);
        continue;
      }
      map.setLayoutProperty(backLayer, "visibility", "visible");
      map.setLayoutProperty(frontLayer, "visibility", "visible");
      if (held[front] === f.time) {
        // Same frame as the step before (slower service) — keep it, no reload.
        map.setPaintProperty(frontLayer, "raster-opacity", PRECIP_OPACITY);
        continue;
      }
      if (held[back] !== f.time) {
        const src = map.getSource(`radar-${id}-${RADAR_BUFFERS[back]}`) as { setTiles?: (t: string[]) => void } | undefined;
        src?.setTiles?.([f.tiles]);
        held[back] = f.time;
      }
      map.setPaintProperty(backLayer, "raster-opacity", PRECIP_OPACITY);
      map.setPaintProperty(frontLayer, "raster-opacity", 0);
      radarFrontRef.current[id] = back;
    }
  }, [frame, overlay, ready, radar]);

  /* ---- animation loop ---- */
  useEffect(() => {
    if (!playing || overlay !== "precip" || !radar || radar.length === 0) return;
    if (prefersReducedMotion()) return;
    let id: ReturnType<typeof setInterval> | undefined;
    const last = radar.length - 1;
    const tick = () =>
      setFrame((f) => {
        if (f >= last) {
          // End of the loop: wrap when looping, otherwise rest on the newest frame.
          if (loop) return 0;
          setPlaying(false);
          return f;
        }
        return f + 1;
      });
    const run = () => {
      if (id || (typeof document !== "undefined" && document.hidden)) return;
      // 900 ms at 1×; faster steps at 2×/4× for a quick scrub through the loop.
      id = setInterval(tick, 900 / speed);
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
  }, [playing, overlay, radar, speed, loop]);

  /* ---- city pills data refresh ---- */
  useEffect(() => {
    refreshRef.current = async () => {
    const map = mapRef.current;
    if (!map || !ready) return;
    if (!showCities) {
      setCityMarks([]);
      setGrid([]);
      setCenterNow(null);
      return;
    }
    const reqId = ++cityReqRef.current;
    cityCtrlRef.current?.abort();
    const ctrl = new AbortController();
    cityCtrlRef.current = ctrl;
    setCitiesLoading(true);
    setCityError(false);
    try {
      const b = map.getBounds();
      const z = map.getZoom();
      const c0 = map.getCenter();
      const w = b.getWest();
      const e = b.getEast();
      const s = b.getSouth();
      const n = b.getNorth();
      // The bbox + population selection runs SERVER-SIDE over the worldwide dataset
      // (/api/map/places) — the browser never ships or scans it. pillCap is
      // viewport-derived, so the client passes it as the cap.
      const inView = await fetchMapCities({ w, s, e, n }, z, pillCap(z), ctrl.signal);
      if (cityReqRef.current !== reqId) return;
      const lats = [c0.lat, ...inView.map((c) => c.lat)];
      const lons = [c0.lng, ...inView.map((c) => c.lon)];
      const cw = await getCurrentForCoords(lats, lons, ctrl.signal);
      if (cityReqRef.current !== reqId) return;
      const marks = inView
        .map((c, i) => ({ key: `${c.name}|${c.countryCode}|${c.lat},${c.lon}`, city: c, w: cw[i + 1] }))
        .filter((mk): mk is CityMark => !!mk.w);
      setCenterNow(cw[0] ?? null);
      setCityMarks(marks);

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

      // Close-in surroundings that ADD information (drop ones matching a city pill).
      // Skipped while a field overlay is active: WeatherCanvas already samples and
      // paints the same bbox grid, so a second getGridSample would be a redundant
      // Open-Meteo round-trip on every pan.
      const fieldActive = overlay === "clouds" || overlay === "temp" || overlay === "wind";
      if (z >= 10 && !fieldActive) {
        const g = await getGridSample(s, n, w, e, 6, ctrl.signal);
        if (cityReqRef.current !== reqId) return;
        const centerT = cw[0] ? Math.round(cw[0].temperature) : null;
        const cityPx = marks.map((mk) => ({ p: map.project([mk.city.lon, mk.city.lat]), t: Math.round(mk.w.temperature) }));
        const keptPx: { x: number; y: number; t: number }[] = [];
        const kept: GridPoint[] = [];
        for (const gp of g) {
          const tp = Math.round(gp.temperature);
          if (centerT !== null && tp === centerT) continue;
          const px = map.project([gp.lon, gp.lat]);
          if (cityPx.some((a) => Math.hypot(a.p.x - px.x, a.p.y - px.y) < 56)) continue;
          if (cityPx.some((a) => a.t === tp && Math.hypot(a.p.x - px.x, a.p.y - px.y) < 120)) continue;
          if (keptPx.some((k) => k.t === tp && Math.hypot(k.x - px.x, k.y - px.y) < 96)) continue;
          kept.push(gp);
          keptPx.push({ x: px.x, y: px.y, t: tp });
        }
        setGrid(kept);
      } else {
        setGrid([]);
      }
    } catch (e) {
      // Aborted (superseded) requests are dropped silently; a real failure (e.g.
      // open-meteo 429/502) surfaces the same retry toast as the field path.
      if (cityReqRef.current === reqId && (e as { name?: string })?.name !== "AbortError") setCityError(true);
    } finally {
      if (cityReqRef.current === reqId) setCitiesLoading(false);
    }
    };
    return () => {
      refreshRef.current = () => {};
    };
  }, [ready, showCities, overlay]);

  /* ---- place labels: country names zoomed out, nearby cities zoomed in ----
     Reads the map directly so it sees the live zoom + bounds on every settle
     (including pure pans, where the zoom state is unchanged). Reassigned each
     render so it closes over the current locale + cities toggle. */
  useEffect(() => {
    computeLabelsRef.current = async () => {
    const m = mapRef.current;
    if (!m || !ready) return;
    const z = m.getZoom();
    const b = m.getBounds();
    const west = b.getWest();
    const east = b.getEast();
    const south = b.getSouth();
    const north = b.getNorth();

    if (z < COUNTRY_ZOOM) {
      // Zoomed out: name each country from the server-loaded anchors (a small
      // ~200-entry summary, NOT the worldwide dataset). East < west straddles the
      // antimeridian — accept either side.
      const lonOk = (lon: number) => (east >= west ? lon >= west && lon <= east : lon >= west || lon <= east);
      const next: PlaceLabel[] = countryAnchorsRef.current
        .filter((a) => a.lat >= south && a.lat <= north && lonOk(a.lon))
        .slice(0, 26)
        .map((a) => ({ key: `co:${a.cc}`, lat: a.lat, lon: a.lon, text: localizedCountry(a.cc, code, a.cc), prio: a.pop, country: true }));
      labelReqRef.current++; // supersede any in-flight city-label fetch
      labelCtrlRef.current?.abort();
      setPlaceLabels(next);
    } else if (!showCities) {
      // Zoomed in with pills off: name the towns near the view (pills carry the
      // city names when they're on, so labels would just duplicate them). The
      // bbox + population selection runs SERVER-SIDE over the worldwide dataset.
      const reqId = ++labelReqRef.current;
      labelCtrlRef.current?.abort();
      const ctrl = new AbortController();
      labelCtrlRef.current = ctrl;
      try {
        const cities = await fetchMapCities({ w: west, s: south, e: east, n: north }, z, 80, ctrl.signal);
        if (labelReqRef.current !== reqId) return;
        setPlaceLabels(
          cities.map((c) => ({ key: `ci:${c.name}:${c.countryCode}`, lat: c.lat, lon: c.lon, text: localizedCity(c.name, code, c.countryCode), prio: c.pop, country: false })),
        );
      } catch (err) {
        if ((err as { name?: string })?.name !== "AbortError" && labelReqRef.current === reqId) setPlaceLabels([]);
      }
    } else {
      // Zoomed in with pills ON: the pills carry the city names, so no labels.
      labelReqRef.current++;
      labelCtrlRef.current?.abort();
      setPlaceLabels([]);
    }
    };
    return () => {
      computeLabelsRef.current = () => {};
    };
  }, [ready, showCities, code]);

  /* ---- first load + re-fetch when cities toggle / ready changes ---- */
  useEffect(() => {
    if (!ready) return;
    refreshRef.current();
    computeLabelsRef.current();
  }, [ready, showCities, code]);

  /* ---- reposition pills + labels whenever either set changes ---- */
  useEffect(() => {
    repositionRef.current();
    const id = requestAnimationFrame(() => repositionRef.current());
    return () => cancelAnimationFrame(id);
  }, [cityMarks, grid, placeLabels]);

  const onLocate = async () => {
    const p = await locate();
    if (p) {
      if (p.latitude === lat && p.longitude === lon) {
        mapRef.current?.flyTo({ center: [lon, lat], zoom: 12, speed: 1.2 });
      } else {
        pendingZoomRef.current = 12;
      }
      setPlace(p);
    }
  };

  const closeInspect = () => {
    inspectCtrlRef.current?.abort();
    inspectReqRef.current++;
    inspectMarkerRef.current?.remove();
    inspectMarkerRef.current = null;
    setInspect(null);
  };

  const retryLoad = () => {
    if (rvError) {
      setRvError(false);
      setRvReload((n) => n + 1);
    }
    if (sampleError) {
      setSampleError(false);
      sampleRef.current();
    }
    if (cityError) {
      setCityError(false);
      refreshRef.current();
    }
  };

  const setMarkerRef =
    (key: string, lng: number, lat: number, w: number, h: number, prio: number, pill = true) =>
    (el: HTMLDivElement | null) => {
      if (el) markerRefs.current.set(key, { el, lng, lat, w, h, prio, pill });
      else markerRefs.current.delete(key);
    };

  /* ---- derived labels / legend / briefing ---- */
  const fmtClock = (unix: number) => fmtUnixClock(unix, tag);
  const spd = speedUnit(units, code);
  const spdU = spd;
  const tempU = units === "imperial" ? "°F" : "°C";

  const activeFrame = radar?.[frame];
  const slotClock = (ms: number) => fmtClock(Math.round(ms / 1000));
  const frameTime = activeFrame ? slotClock(activeFrame.time) : "";
  const spanStart = radar?.length ? slotClock(radar[0].time) : "";
  const spanEnd = radar?.length ? slotClock(radar[radar.length - 1].time) : "";
  // "Live" = the newest real observation (every frame is observed; the services' forecast steps
  // are never listed). Used by the Live button + its lit-when-current state.
  const liveFrame = radar ? Math.max(0, radar.length - 1) : 0;
  const atLive = !!activeFrame && frame === liveFrame;
  const jumpToLive = () => {
    setFrame(liveFrame);
    setPlaying(false);
  };

  const activeOverlayLabel = t(OVERLAYS.find((o) => o.key === overlay)?.labelKey ?? "map.overlayNone");
  const activeBasemapLabel = t(BASEMAPS[basemap].labelKey);
  const zoomLabel = `${t("map.zoomLevel")} ${fmtNum(Math.round(zoom), tag)}`;
  const share = shareCopy(code);
  const shareViewport = async () => {
    const map = mapRef.current;
    if (!map || !ready) return;
    const center = map.getCenter();
    const url = sharedMapUrl(window.location.href, { lat: center.lat, lon: center.lng, zoom: map.getZoom() },
      { basemap, overlay, showCities }).href;
    setShareResult(null);
    const result = await shareLink({ title: t("nav.map"), url });
    if (result === "copied") setShareResult("copied");
    if (result === "manual") setShareResult(url);
  };
  const mapLabel = `${t("nav.map")} — ${place.name} — ${activeBasemapLabel} — ${activeOverlayLabel} — ${zoomLabel}`;

  const legendFor = {
    // The ramp of the composite in view, exactly as its tiles paint it; no composite in view → no legend.
    precip: radarFocus
      ? {
          title: t("map.legPrecip"),
          unit: RADAR_PROVIDERS[radarFocus].legendUnit,
          stops: [...RADAR_PROVIDERS[radarFocus].legend],
          ticks: RADAR_PROVIDERS[radarFocus].legendTicks.map((v) => fmtNum(v, tag, { maximumFractionDigits: 2 })),
        }
      : null,
    clouds: { title: t("map.legClouds"), unit: "%", stops: ["#0b1020", "#3a4a6a", "#8aa0c0", "#e2ecff"], ticks: [0, 50, 100].map((v) => fmtNum(v, tag)) },
    temp: { title: t("map.layerTemp"), unit: tempU, stops: tempLegendStops.map((s) => `${s.hex} ${s.pos}%`), ticks: [-30, -20, -10, 0, 10, 20, 30, 40, 50].map((c) => fmtTemp(c, units, true, tag)), wide: true },
    wind: { title: t("map.legWind"), unit: spdU, stops: ["#78beff", "#78e6c8", "#ffd24c", "#ff5d6c"], ticks: [0, 20, 40, 60].map((k) => fmtSpeed(k, units, tag)) },
  };

  const vp = points.length
    ? {
        tMin: Math.min(...points.map((p) => p.temperature)),
        tMax: Math.max(...points.map((p) => p.temperature)),
        wMax: Math.max(...points.map((p) => p.windSpeed)),
        cloud: Math.round(points.reduce((a, p) => a + p.cloudCover, 0) / points.length),
      }
    : null;

  const fieldLayer: "clouds" | "temp" | "wind" | "precip" =
    overlay === "clouds" || overlay === "temp" || overlay === "wind" ? overlay : "precip";

  // App-rendered place labels must stay legible on EVERY basemap. On dark bases they
  // are white with a dark halo; on LIGHT bases (light/streets/terrain/NatGeo) they flip
  // to near-black text with a WHITE halo so the fill itself contrasts, not just the halo.
  const lightBase = BASEMAPS[basemap].light;
  const labelText = lightBase ? "text-[#0b1424]" : "text-white/95";
  const labelDot = lightBase ? "bg-[#0b1424]" : "bg-white";
  const labelDotShadow = lightBase ? "0 0 0 1.5px rgba(255,255,255,.9)" : "0 0 0 1.5px rgba(0,0,0,.7)";
  const labelShadowStrong = lightBase
    ? "0 1px 2px rgba(255,255,255,.95), 0 0 6px rgba(255,255,255,.95)"
    : "0 1px 2px rgba(0,0,0,.95), 0 0 5px rgba(0,0,0,.85)";
  const labelShadowSoft = lightBase
    ? "0 1px 2px rgba(255,255,255,.95), 0 0 4px rgba(255,255,255,.9)"
    : "0 1px 2px rgba(0,0,0,.95), 0 0 3px rgba(0,0,0,.8)";

  if (mapInitFailed) {
    return <ErrorState message={t("map.unavailable")} />;
  }

  return (
    <div className="relative flex h-[calc(100dvh-13.5rem-env(safe-area-inset-bottom))] min-h-[360px] flex-col overflow-hidden rounded-3xl glass-strong lg:h-[calc(100dvh-5.5rem)] lg:min-h-[520px]">
      <CardEdge variant="ring" />
      {/* Map area — the WebGL canvas plus every floating control. It flex-GROWS so
          the basemap swatch row (a real flex child, below) always sits UNDERNEATH
          the map and can never slide up onto it: the old row was absolute-positioned
          at the card's bottom, and a sticky-card drift on scroll dragged it up over
          the map. min-h-0 lets it shrink so the row stays visible. */}
      <div className="relative min-h-0 flex-1">
      {/* A labelled GROUP, not role="img": this is an interactive pan/zoom/click
          MapLibre canvas, not a static image. The group carries the accessible
          name; the live state is mirrored in the sr-only aria-live region below. */}
      <div ref={containerRef} role="group" aria-label={mapLabel} className="h-full w-full" />

      <div className="sr-only" aria-live="polite">
        {place.name} · {activeBasemapLabel} · {activeOverlayLabel} · {zoomLabel}
      </div>

      {/* Animated weather field overlay (temp / clouds / wind) */}
      <WeatherCanvas map={mapInstance} layer={fieldLayer} points={points} gridN={GRID_N} bounds={sampleBounds} opacity={opacity} lightBase={BASEMAPS[basemap].light} isotherms={showIsotherms} />

      {/* Ambient weather animation for the focused area — only in the calm
          "cities" mode (overlay none), so it never competes with radar/fields. */}
      {ready && showCities && overlay === "none" && centerNow && (
        <MapWeatherFx kind={weatherKind(centerNow.weatherCode)} isDay={centerNow.isDay} />
      )}

      {/* Grid surroundings (close-in temps that differ from the city centre) */}
      {showCities && (
        <div className={`pointer-events-none absolute inset-0 z-[2] overflow-hidden transition-[opacity,filter] duration-200 ${zooming ? "opacity-30 blur-[1px]" : "opacity-100"}`}>
          {grid.map((p, i) => (
            <div key={`g${i}`} ref={setMarkerRef(`g${i}`, p.lon, p.lat, 46, 18, 0)} className="absolute left-0 top-0 will-change-transform">
              <div className="flex items-center gap-0.5 rounded-full bg-bg-soft/80 px-1.5 py-0.5 ring-1 ring-white/15">
                <WeatherIcon code={p.weatherCode} className="size-3 text-ink-soft" />
                <span className={hotCls("text-[10px] font-semibold tnum text-ink", p.temperature)} style={hotStyle(p.temperature)}>{fmtTemp(p.temperature, units, true, tag)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* City pills */}
      {showCities && (
        <div className={`pointer-events-none absolute inset-0 z-[3] overflow-hidden transition-[opacity,filter] duration-200 ${zooming ? "opacity-30 blur-[1px]" : "opacity-100"}`}>
          {cityMarks.map((m) => (
            <div
              key={m.key}
              ref={setMarkerRef(m.key, m.city.lon, m.city.lat, 64 + Math.min(m.city.name.length, 12) * 6.4, 26, m.city.pop)}
              className="absolute left-0 top-0 will-change-transform"
            >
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
                  <span className={hotCls("text-sm font-bold tnum text-ink", m.w.temperature)} style={hotStyle(m.w.temperature)}>{fmtTemp(m.w.temperature, units, true, tag)}</span>
                  <span className="max-w-[120px] truncate text-xs font-medium text-ink-soft">{localizedCity(m.city.name, code, m.city.countryCode)}</span>
                </motion.div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Always-legible place labels — country names zoomed out, nearby city
          names zoomed in. White text + dark halo so they read over any vivid
          overlay; registered into the same overlap pass as the pills (pill=false)
          so a label only appears where no weather pill already sits. */}
      <div className={`pointer-events-none absolute inset-0 z-[3] overflow-hidden transition-[opacity,filter] duration-200 ${zooming ? "opacity-30 blur-[1px]" : "opacity-100"}`} aria-hidden>
        {placeLabels.map((l) => (
          <div
            key={l.key}
            ref={setMarkerRef(
              l.key,
              l.lon,
              l.lat,
              (l.country ? 8.2 : 6.6) * Math.min(l.text.length, 18) + (l.country ? 12 : 16),
              l.country ? 18 : 16,
              l.prio,
              false,
            )}
            className="absolute left-0 top-0 will-change-transform"
          >
            {l.country ? (
              <span
                className={`whitespace-nowrap text-[13px] font-extrabold uppercase tracking-[0.14em] ${labelText}`}
                style={{ textShadow: labelShadowStrong }}
              >
                {l.text}
              </span>
            ) : (
              <span className="flex items-center gap-1 whitespace-nowrap">
                <span className={`size-1.5 shrink-0 rounded-full ${labelDot}`} style={{ boxShadow: labelDotShadow }} />
                <span
                  className={`text-[11px] font-semibold ${labelText}`}
                  style={{ textShadow: labelShadowSoft }}
                >
                  {l.text}
                </span>
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Failure toast — only for the ACTIVE weather layer's own data (radar frames or
          the sampled field). City pills/labels are an optional enhancement: if they fail
          (e.g. a places-DB or Open-Meteo hiccup) the basemap + overlay still work, so a
          label failure must NOT claim the whole map is unavailable — it just shows no
          pills and silently retries on the next pan. */}
      {(rvError || sampleError) && (
        <div role="alert" className="pointer-events-auto absolute bottom-3 left-1/2 z-30 w-max max-w-[88vw] -translate-x-1/2 space-y-3 rounded-2xl glass-strong px-4 py-2.5 text-sm shadow-xl">
          <div className="flex items-center gap-3">
            <span className="text-ink-soft">{t("map.unavailable")}</span>
            <button onClick={retryLoad} className="shrink-0 rounded-lg bg-brand/20 px-2.5 py-1 text-xs font-semibold text-brand transition hover:bg-brand/30">
              {t("map.retry")}
            </button>
          </div>
          {sampleError && resolved && <WeatherExample place={{ ...place, name: localizedCity(place.name, code, place.countryCode) }} />}
        </div>
      )}

      {/* Point inspector — tap anywhere to read that exact spot's live conditions.
          A compact premium card: headline temp + condition, then a metric grid
          (feels-like, humidity, wind, UV). Everything comes from the SINGLE brief
          already fetched on click — no extra round-trip. */}
      {inspect && (
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          style={{ x: "-50%" }}
          transition={{ type: "spring", stiffness: 440, damping: 32 }}
          className="pointer-events-auto absolute left-1/2 top-20 z-20 w-[min(90vw,296px)] rounded-2xl glass-strong p-3 shadow-xl sm:top-4">
          {inspect.brief ? (
            <>
              <div className="flex items-center gap-3">
                <AnimatedWeatherIcon code={inspect.brief.weatherCode} isDay={inspect.brief.isDay} temp={inspect.brief.temperature} label={localizedCondition(inspect.brief.weatherCode, code)} className="size-10 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className={hotCls("text-2xl font-semibold text-ink", inspect.brief.temperature)} style={hotStyle(inspect.brief.temperature)}>{fmtTemp(inspect.brief.temperature, units, true, tag)}</span>
                    <span className="truncate text-xs text-ink-soft">{localizedCondition(inspect.brief.weatherCode, code)}</span>
                  </div>
                  <div className="tnum text-[10px] text-ink-dim">{inspect.lat.toFixed(2)}, {inspect.lon.toFixed(2)}</div>
                </div>
                <button onClick={closeInspect} aria-label={t("act.close")} className="grid size-7 shrink-0 place-items-center self-start rounded-lg bg-veil text-ink-dim transition hover:bg-veil-strong hover:text-ink active:scale-95">
                  <X className="size-4" />
                </button>
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                <PointMetric label={t("lbl.feelsLike")} value={fmtTemp(inspect.brief.apparentTemperature, units, true, tag)} />
                <PointMetric label={t("m.humidity")} value={fmtPercent(Math.round(inspect.brief.humidity), tag)} />
                <PointMetric label={t("m.wind")} value={`${fmtSpeed(inspect.brief.windSpeed, units, tag)} ${spd}`} />
                <PointMetric label="UV" value={fmtNum(Math.round(inspect.brief.uvIndexMax), tag)} />
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              {inspect.failed ? (
                <span className="px-1 text-sm text-ink-soft">— {t("map.unavailable")}</span>
              ) : (
                <>
                  <Loader2 className="size-4 shrink-0 animate-spin text-brand" />
                  <span className="text-sm text-ink-soft">…</span>
                </>
              )}
              <button onClick={closeInspect} aria-label={t("act.close")} className="ms-auto grid size-7 shrink-0 place-items-center rounded-lg bg-veil text-ink-dim transition hover:bg-veil-strong hover:text-ink active:scale-95">
                <X className="size-4" />
              </button>
            </div>
          )}
        </motion.div>
      )}

      {/* Layer switcher (top-left).
          MIT sichtbarer Beschriftung, nicht nur Symbol. Die Spalte trug bis v1.24.13
          ausschliesslich Piktogramme -- der Name stand nur im Tooltip und im aria-label
          (Befund vom 31.08.2026). Ein Wolkensymbol und ein Niederschlagssymbol sind auf
          18 px nicht zuverlaessig zu unterscheiden, und auf dem Handy gibt es gar keinen
          Tooltip: dort war die Spalte schlicht nicht bedienbar, ohne zu raten.
          Die Beschriftung kostet ~24 px Kartenbreite von 1058 -- der Tausch lohnt sich. */}
      {/* Phones and small tablets (< md): ONE flat row across the top instead of a 5-button column. The column
          was ~300 px tall on a ~440 px map and sat on top of the "now" panel, the legend and
          the zoom cluster (reported 11.09.2026). The row is 48 px; everything else starts
          below it (top-[4.25rem]). From md up the column stays as it was. */}
      <div className="pointer-events-auto absolute start-3 end-3 top-3 z-10 flex flex-row gap-0.5 rounded-2xl glass-strong p-1 md:end-auto md:start-4 md:top-4 md:flex-col md:gap-1 md:p-1.5">
        {OVERLAYS.map((o) => (
          <button
            key={o.key}
            onClick={() => setOverlay(o.key)}
            title={t(o.labelKey)}
            aria-label={t(o.labelKey)}
            aria-pressed={overlay === o.key}
            className={`relative flex min-h-10 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-0 py-1 transition-colors md:min-h-11 md:w-full md:flex-none md:px-2 md:py-1.5 ${
              overlay === o.key ? "text-brand" : "text-ink-soft hover:bg-veil hover:text-ink"
            }`}
          >
            {/* Gliding active pill — one indicator slides between overlays, the same
                motion language as the outlook day/layer switchers. */}
            {overlay === o.key && (
              <motion.span
                layoutId="map-overlay-indicator"
                aria-hidden
                className="absolute inset-0 -z-[1] rounded-xl bg-brand/20 ring-1 ring-brand/30"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            <o.icon className="size-4 shrink-0 md:size-[18px]" />
            <span className="max-w-full truncate whitespace-nowrap text-[10px] font-medium leading-none tracking-tight md:text-[10px] md:tracking-normal">{t(o.labelKey)}</span>
          </button>
        ))}
      </div>

      {/* Legend (top-right) — only for weather overlays */}
      {overlay !== "none" && !(overlay === "precip" && !legendFor.precip) && (
        <motion.div
          key={overlay}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="absolute end-3 top-[4.25rem] z-10 max-w-[52%] rounded-2xl glass px-2.5 py-1.5 text-[10px] text-ink-soft md:end-4 md:top-4 md:max-w-none md:px-3 md:py-2 md:text-xs">
          {overlay === "precip" && legendFor.precip && <Legend {...legendFor.precip} anchors={[t("map.scLight"), t("map.scHeavy")]} />}
          {overlay === "clouds" && <Legend {...legendFor.clouds} />}
          {overlay === "temp" && <Legend {...legendFor.temp} />}
          {overlay === "wind" && <Legend {...legendFor.wind} />}
          {overlay === "temp" && (
            <button
              onClick={() => setShowIsotherms((v) => !v)}
              aria-pressed={showIsotherms}
              title={t("map.isotherms")}
              className="mt-2 flex w-full items-center justify-between gap-4 rounded-lg text-[11px] font-medium text-ink-soft transition hover:text-ink"
            >
              <span>{t("map.isotherms")}</span>
              <span className={`relative h-4 w-7 shrink-0 rounded-full transition-colors ${showIsotherms ? "bg-brand/70" : "bg-veil-strong"}`}>
                <span className={`absolute top-0.5 start-0.5 size-3 rounded-full bg-white shadow transition-transform ${showIsotherms ? "translate-x-3 rtl:-translate-x-3" : "translate-x-0"}`} />
              </span>
            </button>
          )}
          {sampling && <div className="mt-1 text-brand">{t("map.sampling")}</div>}
        </motion.div>
      )}

      {/* Focused-area "now" panel (cities mode) */}
      {showCities && centerNow && (
        <div className="pointer-events-none absolute start-3 top-[4.25rem] z-10 flex max-w-[44%] items-center gap-1.5 rounded-2xl glass px-2 py-1.5 md:start-[7.5rem] md:top-4 md:max-w-[34%] md:gap-2.5 md:px-3 md:py-2">
          <AnimatedWeatherIcon code={centerNow.weatherCode} isDay={centerNow.isDay} temp={centerNow.temperature} label={localizedCondition(centerNow.weatherCode, code)} className="size-6 shrink-0 md:size-8" />
          <div className="min-w-0 leading-tight">
            <div className="flex items-baseline gap-1.5">
              <span className={hotCls("text-base font-bold tnum text-ink md:text-lg", centerNow.temperature)} style={hotStyle(centerNow.temperature)}>{fmtTemp(centerNow.temperature, units, true, tag)}</span>
              <span className="min-w-0 max-w-[150px] truncate text-xs font-medium text-ink-soft md:text-sm">{centerName ? localizedCity(centerName, code) : t("cities.nowCenter")}</span>
            </div>
            <div className="hidden text-[11px] text-ink-dim md:block">{localizedCondition(centerNow.weatherCode, code)}</div>
          </div>
          {citiesLoading && <Loader2 className="size-3.5 shrink-0 animate-spin text-brand" />}
        </div>
      )}

      {/* Viewport briefing (field overlays, large screens) */}
      {vp && (
        <div className="pointer-events-none absolute left-1/2 top-4 z-10 hidden -translate-x-1/2 items-center gap-3 rounded-2xl glass px-3.5 py-2 text-xs lg:flex">
          <span className="flex items-center gap-1.5">
            <Thermometer className="size-3.5 text-warn" aria-hidden="true" />
            <span className="tnum font-semibold text-ink">{numRange(fmtTemp(vp.tMin, units, true, tag), fmtTemp(vp.tMax, units, true, tag), tag)}</span>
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

      {/* Navigation cluster (right) — zoom + cities toggle + locate */}
      <div className="pointer-events-auto absolute end-3 bottom-3 z-10 flex flex-col gap-0.5 rounded-2xl glass p-1 md:end-4 md:gap-1 [&>button]:size-9 md:[&>button]:size-10">
        <button type="button" onClick={shareViewport} disabled={!ready} aria-label={share.share} title={share.share} className="grid place-items-center rounded-xl text-ink-soft transition hover:bg-veil hover:text-ink disabled:opacity-40">
          <Share2 className="size-5" aria-hidden="true" />
        </button>
        <button onClick={() => mapRef.current?.zoomIn({ duration: 300 })} aria-label={t("map.zoomIn")} title={t("map.zoomIn")} className="grid size-10 place-items-center rounded-xl text-ink-soft transition hover:bg-veil hover:text-ink hover:scale-110 active:scale-95">
          <Plus className="size-5" />
        </button>
        <button onClick={() => mapRef.current?.zoomOut({ duration: 300 })} aria-label={t("map.zoomOut")} title={t("map.zoomOut")} className="grid size-10 place-items-center rounded-xl text-ink-soft transition hover:bg-veil hover:text-ink hover:scale-110 active:scale-95">
          <Minus className="size-5" />
        </button>
        <div className="mx-auto my-0.5 h-px w-5 bg-veil-strong" />
        <button
          onClick={() => setShowCities((v) => !v)}
          aria-label={t("map.toggleCities")}
          aria-pressed={showCities}
          title={t("map.toggleCities")}
          className={`grid size-10 place-items-center rounded-xl transition active:scale-95 ${showCities ? "bg-brand/20 text-brand" : "text-ink-soft hover:bg-veil hover:text-ink hover:scale-110"}`}
        >
          <MapPinnedIcon />
        </button>
        <button
          onClick={onLocate}
          disabled={geoStatus === "locating"}
          aria-label={t("map.myLocation")}
          title={
            geoStatus === "denied" ? t("map.locateDenied") : geoStatus === "unavailable" ? t("map.locateUnavailable") : geoStatus === "locating" ? t("map.locating") : t("map.myLocation")
          }
          className={`grid size-10 place-items-center rounded-xl transition active:scale-95 ${geoStatus === "locating" ? "sc-locating bg-brand/15 text-brand" : geoStatus === "denied" || geoStatus === "unavailable" ? "text-rose-300/80" : "text-ink-soft hover:bg-veil hover:text-ink hover:scale-110"}`}
        >
          {geoStatus === "locating" ? <Loader2 className="size-5 animate-spin text-brand" /> : <LocateFixed className="size-5" />}
        </button>
      </div>
      {shareResult !== null && (
        <div className="absolute bottom-28 end-16 z-20 max-w-[calc(100%-5rem)] rounded-2xl glass-strong p-2 text-sm text-ink sm:end-20">
          {shareResult === "copied" ? <span role="status">{share.copied}</span> : (
            <input aria-label={t("act.copy")} dir="ltr" readOnly value={shareResult} onFocus={(event) => event.currentTarget.select()} className="max-w-full rounded-lg bg-veil px-2 py-1" />
          )}
          <button type="button" onClick={() => setShareResult(null)} aria-label={t("act.close")} className="ms-2 inline-flex rounded-lg p-1 align-middle hover:bg-veil"><X className="size-4" aria-hidden="true" /></button>
        </div>
      )}

      {/* Radar timeline (precip) — sits ABOVE the basemap swatch row, and always stops
          short of the right-side nav cluster (it used to run under it from sm up). */}
      {overlay === "precip" && radar && radar.length > 0 && (
        <div className="absolute start-3 end-[3.75rem] bottom-3 z-10 flex items-center gap-1.5 rounded-2xl glass-strong px-2 py-1.5 md:start-4 md:end-20 md:gap-3 md:px-3 md:py-2.5">
          <button onClick={() => setPlaying((p) => !p)} aria-label={playing ? t("map.pauseRadar") : t("map.playRadar")} title={playing ? t("map.pauseRadar") : t("map.playRadar")} className="grid size-8 shrink-0 place-items-center rounded-xl bg-brand/20 text-brand transition hover:bg-brand/30 active:scale-95 md:size-9">
            {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
          </button>
          {/* Live: jump to the newest real observation; lit with a pulsing dot when
              the current frame IS live. Visible "LIVE" doubles as the a11y name. */}
          <button
            onClick={jumpToLive}
            aria-pressed={atLive}
            title={t("map.radarLive")}
            className={`hidden shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wide transition active:scale-95 sm:inline-flex ${atLive ? "bg-accent/20 text-accent" : "text-ink-soft hover:bg-veil hover:text-ink"}`}
          >
            <span className={`size-1.5 rounded-full ${atLive ? "bg-accent sc-live-dot" : "bg-ink-dim"}`} />
            {t("map.radarLive")}
          </button>
          <div className="min-w-0 flex-1">
            <input
              type="range"
              min={0}
              max={radar.length - 1}
              value={frame}
              onChange={(e) => { setPlaying(false); setFrame(Number(e.target.value)); }}
              aria-label={t("map.radarTime")}
              aria-valuetext={frameTime}
              // h-6: der Regler war 16 px hoch. Er wird GEZOGEN, nicht angetippt — unter
              // 24 px trifft man ihn auf dem Handy schlicht nicht (WCAG 2.2 / 2.5.8). Die
              // sichtbare Schiene bleibt schmal, nur die Trefferflaeche waechst.
              className="h-6 w-full cursor-pointer rounded-full accent-brand outline-none focus-visible:ring-2 focus-visible:ring-brand/60 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
            />
            <div className="mt-1 flex items-center justify-between text-[10px] tnum text-ink-dim">
              <span>{spanStart}</span>
              <span>{spanEnd}</span>
            </div>
          </div>
          {/* Loop toggle + speed cycle (1×/2×/4×) — the speed text is its own a11y name. */}
          <button
            onClick={() => setLoop((v) => !v)}
            aria-pressed={loop}
            aria-label={t("map.radarLoop")}
            title={t("map.radarLoop")}
            className={`hidden size-9 shrink-0 place-items-center rounded-xl transition active:scale-95 sm:grid ${loop ? "bg-brand/20 text-brand" : "text-ink-soft hover:bg-veil hover:text-ink"}`}
          >
            <Repeat className="size-4" />
          </button>
          <button
            onClick={() => setSpeed((s) => (s === 1 ? 2 : s === 2 ? 4 : 1))}
            title={t("map.radarSpeed")}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-xl font-mono text-xs font-semibold text-ink-soft transition hover:bg-veil hover:text-ink active:scale-95 md:h-9 md:w-10"
          >
            {speed}×
          </button>
          <span className="hidden shrink-0 rounded-lg bg-veil-strong px-2 py-1 font-mono text-xs text-ink-soft sm:inline">
            {frameTime}
          </span>
        </div>
      )}

      </div>{/* /map area */}

      {/* Basemap style swatch row — a REAL flex child BELOW the map (not an absolute
          overlay), so it always sits under the map and can never drift onto it on
          scroll. Live z3 thumbnails; toggle buttons (aria-pressed) consistent with
          the overlay switcher. A native scrollbar shows on phones (where the 8
          styles overflow) so the horizontal scroll is discoverable, and keyboard
          focus scrolls the active swatch into view. */}
      <div className="pointer-events-auto shrink-0 border-t border-white/10 px-2.5 pb-2.5 pt-2">
        {/* Zugeklappt als EINE Zeile. Die acht Kacheln standen dauerhaft unter der Karte und
            kosteten 123 px Hoehe -- auf einem Handy fast ein Sechstel des Bildschirms, fuer
            eine Auswahl, die man einmal trifft und dann monatelang nicht mehr anfasst
            (Befund vom 31.08.2026). Zugeklappt bleiben 44 px, und der aktuell gewaehlte Stil
            steht weiter da, man verliert also keine Information. Keine neue Zeichenkette:
            `map.basemap` ist die vorhandene Beschriftung der Gruppe. */}
        <button
          type="button"
          onClick={() => setStylesOpen((v) => !v)}
          aria-expanded={stylesOpen}
          aria-controls="map-basemap-gallery"
          className="flex min-h-11 w-full items-center gap-2 rounded-2xl bg-black/15 px-3 py-2 text-start text-ink-soft transition hover:text-ink"
        >
          <span
            className="size-7 shrink-0 rounded-md bg-cover bg-center ring-1 ring-white/15"
            style={{ backgroundImage: `url("${swatchTile(basemap)}")`, backgroundColor: activeBasemap?.bg }}
            aria-hidden="true"
          />
          <span className="min-w-0 flex-1">
            <span className="block text-[11px] font-medium text-ink-dim">{t("map.basemap")}</span>
            <span className="block truncate text-xs font-semibold text-ink">{activeBasemap ? t(activeBasemap.labelKey) : ""}</span>
          </span>
          <ChevronDown className={`size-4 shrink-0 transition-transform ${stylesOpen ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
        <div
          id="map-basemap-gallery"
          role="group"
          aria-label={t("map.basemap")}
          hidden={!stylesOpen}
          className="sm:no-scrollbar mt-2 flex items-stretch gap-2 overflow-x-auto rounded-2xl bg-black/15 p-2"
        >
          {BASEMAP_LIST.map((bm) => {
            const active = basemap === bm.key;
            return (
              <button
                key={bm.key}
                onClick={() => setBasemap(bm.key)}
                onFocus={(e) => e.currentTarget.scrollIntoView({ inline: "nearest", block: "nearest" })}
                aria-pressed={active}
                aria-label={t(bm.labelKey)}
                title={`${t(bm.labelKey)} — ${t(bm.descKey)}`}
                className={`group relative flex w-[116px] shrink-0 flex-col gap-1.5 rounded-2xl p-1.5 text-start transition-transform duration-200 ease-out will-change-transform hover:scale-[1.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 ${active ? "bg-brand/10" : "hover:bg-veil"}`}
              >
                {/* Landscape live-tile preview, like an Apple Maps style card. Active
                    gets a brand ring + a soft outer glow so the choice is obvious. */}
                <span
                  className={`block h-11 w-full overflow-hidden rounded-lg bg-cover bg-center ring-1 transition ${
                    active ? "shadow-[0_0_16px_-3px_rgba(56,189,248,0.6)] ring-2 ring-brand" : "ring-white/15 group-hover:ring-white/35"
                  }`}
                  style={{ backgroundImage: `url("${swatchTile(bm.key)}")`, backgroundColor: bm.bg }}
                  aria-hidden="true"
                />
                <span className="min-w-0">
                  <span className={`block truncate text-[11px] font-semibold leading-tight ${active ? "text-brand" : "text-ink"}`}>{t(bm.labelKey)}</span>
                  <span className="block truncate text-[10px] leading-tight text-ink-dim">{t(bm.descKey)}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** Inline city-pin toggle icon (avoids importing the lucide MapPinned twice). */
function MapPinnedIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-5" aria-hidden="true">
      <path d="M18 8c0 3.613-3.869 7.429-5.393 8.795a1 1 0 0 1-1.214 0C9.87 15.429 6 11.613 6 8a6 6 0 0 1 12 0Z" />
      <circle cx="12" cy="8" r="2" />
      <path d="M8.714 14h-3.71a1 1 0 0 0-.948.683l-2.004 6A1 1 0 0 0 3 22h18a1 1 0 0 0 .948-1.316l-2-6a1 1 0 0 0-.949-.684h-3.712" />
    </svg>
  );
}

/** One metric tile in the click-inspector's grid (feels-like, humidity, wind, UV). */
function PointMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-veil/60 px-2 py-1.5">
      <div className="truncate text-[11px] font-medium text-ink-dim">{label}</div>
      <div className="tnum text-sm font-semibold text-ink">{value}</div>
    </div>
  );
}

function Legend({ title, stops, ticks, unit, anchors, wide }: { title: string; stops: string[]; ticks: string[]; unit?: string; anchors?: [string, string]; wide?: boolean }) {
  const { tag } = useLocale();
  // Pinned LTR: the colour ramp is a fixed `linear-gradient(90deg, …)`, so its
  // tick / anchor rows must lay out left-to-right too, or they desync in RTL.
  // `wide` is the premium temperature legend — a large horizontal colour bar
  // (~300 px, clamped on phones) reading the full −30…50 °C scale at a glance.
  // Phones: the bar shares its row with the "now" panel, so it may take ~half the map only.
  const barW = wide ? "w-[34vw] md:w-[min(310px,30vw)]" : "w-28 md:w-36";
  return (
    <div dir="ltr">
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <span className="font-semibold text-ink">{title}</span>
        {unit && <span className="text-[10px] font-medium text-ink-dim">{unit}</span>}
      </div>
      <div
        role="img"
        aria-label={legendAriaLabel(title, ticks, unit, tag)}
        className={`${wide ? "h-2.5" : "h-2"} ${barW} rounded-full ring-1 ring-white/15`}
        style={{ background: `linear-gradient(90deg, ${stops.join(",")})` }}
      />
      <div className={`mt-1 flex ${barW} justify-between tnum ${wide ? "text-[10px]" : "text-[10px]"} text-ink-dim`}>
        {ticks.map((tk, i) => (
          <span key={i}>{tk}</span>
        ))}
      </div>
      {anchors && (
        <div className={`mt-0.5 flex ${barW} justify-between text-[10px] font-medium text-ink-dim`}>
          <span>{anchors[0]}</span>
          <span>{anchors[1]}</span>
        </div>
      )}
    </div>
  );
}
