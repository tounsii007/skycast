"use client";
import { getDict } from "@/i18n/dictionaries";
import { isLocale } from "@/i18n/config";
import { useCallback, useEffect, useRef, useState } from "react";
import { Play, Pause } from "lucide-react";
import "leaflet/dist/leaflet.css";

interface Frame { time: number; path: string }
interface LabelItem { marker: any; name: string; priority: number } // priority: higher wins collisions

// Modern base-map styles (all key-free). Satellite = Esri World Imagery; the CARTO
// styles are retina-aware. `sat` marks imagery so labels get a stronger halo.
// `labelsUrl` = a transparent CARTO "_only_labels" overlay (street/place names). It is
// added ONLY at close zoom (see LABELS_MIN_ZOOM) so the overview keeps our own
// decluttered city labels, while zooming in reveals real street names on top.
interface MapStyle { key: string; url: string; labelsUrl?: string; labelsMaxNativeZoom?: number; subdomains?: string; maxNativeZoom: number; sat?: boolean; attribution: string }
const MAP_STYLES: Record<string, MapStyle> = {
  dark: { key: "dark", url: "https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png", labelsUrl: "https://{s}.basemaps.cartocdn.com/dark_only_labels/{z}/{x}/{y}{r}.png", subdomains: "abcd", maxNativeZoom: 20, attribution: "© CARTO / OpenStreetMap" },
  // Esri imagery ships REAL "Zoom Level Not Supported" placeholder tiles (HTTP 200)
  // beyond the per-region max LOD — cap native zoom at 17 (available worldwide) and
  // let Leaflet upscale beyond that instead of showing the placeholder text.
  // Light label overlay reads best over dark imagery; its own tiles go to z20.
  satellite: { key: "satellite", url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", labelsUrl: "https://{s}.basemaps.cartocdn.com/dark_only_labels/{z}/{x}/{y}{r}.png", labelsMaxNativeZoom: 20, maxNativeZoom: 17, sat: true, attribution: "© Esri, Maxar, Earthstar Geographics" },
  light: { key: "light", url: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager_nolabels/{z}/{x}/{y}{r}.png", labelsUrl: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}{r}.png", subdomains: "abcd", maxNativeZoom: 20, attribution: "© CARTO / OpenStreetMap" },
};
// Below this zoom → our own city labels only; at/above it the street-name overlay fades in.
const LABELS_MIN_ZOOM = 14;
const STYLE_LABELS: Record<string, Record<string, string>> = {
  de: { dark: "Dunkel", satellite: "Satellit", light: "Hell" },
  en: { dark: "Dark", satellite: "Satellite", light: "Light" },
  fr: { dark: "Sombre", satellite: "Satellite", light: "Clair" },
};

// Real slippy map (dark CartoDB tiles) with nearby-city labels (from Postgres) and an
// optional LIVE precipitation radar overlay (RainViewer) with a play/scrub timeline.
export function LeafletMap({
  lat, lon, name, zoom = 7, radar = false, interactive = true, cities = true,
  controls = false, className = "", locale = "de", styleSwitcher = true,
}: {
  lat: number; lon: number; name?: string; zoom?: number;
  radar?: boolean; interactive?: boolean; cities?: boolean; controls?: boolean;
  className?: string; locale?: string; styleSwitcher?: boolean;
}) {
  const elRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const LRef = useRef<any>(null);
  const radarLayer = useRef<any>(null);
  const baseLayer = useRef<any>(null);
  const streetLabels = useRef<any>(null); // CARTO street-name overlay (close zoom only)
  const labelsRef = useRef<LabelItem[]>([]);
  const [style, setStyle] = useState(() =>
    typeof document !== "undefined" && document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark"
  );
  const [frames, setFrames] = useState<Frame[]>([]);
  const [overlay, setOverlay] = useState<"radar" | "sat">("radar");
  const [host, setHost] = useState("");
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(controls);
  // The satellite overlay is a static daily snapshot (no timeline frames).
  const activeFrames = overlay === "sat" ? [] : frames;
  const [ready, setReady] = useState(false); // map instance created — safe to add overlays

  // Greedy label de-clutter: place labels by priority (center city first, then by
  // population) and hide any whose box would overlap an already-placed one. Re-runs on
  // zoom/pan so more labels appear as you zoom in — no overlapping city names.
  const declutter = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const placed: { x0: number; y0: number; x1: number; y1: number }[] = [];
    const items = [...labelsRef.current].sort((a, b) => b.priority - a.priority);
    for (const it of items) {
      const el = it.marker.getTooltip?.()?.getElement?.();
      if (!el) continue;
      const p = map.latLngToContainerPoint(it.marker.getLatLng());
      const fs = it.priority === Infinity ? 12.5 : 11;
      const w = it.name.length * fs * 0.6 + 8; // estimated label width (right of the dot)
      const h = fs + 8;
      const box = { x0: p.x, y0: p.y - h / 2, x1: p.x + 9 + w, y1: p.y + h / 2 };
      const hit = placed.some((b) => box.x0 < b.x1 && box.x1 > b.x0 && box.y0 < b.y1 && box.y1 > b.y0);
      if (hit) { el.style.display = "none"; }
      else { el.style.display = ""; placed.push(box); }
    }
  }, []);

  // Keep the current style in a ref so the zoom handler (bound once at init) always
  // reads the live base style when deciding which label overlay to add.
  const styleRef = useRef(style);
  useEffect(() => { styleRef.current = style; }, [style]);

  // Add/remove the transparent street-name overlay based on zoom. Kept above the base
  // + radar tiles but below our own city tooltips (separate Leaflet pane).
  const syncStreetLabels = useCallback(() => {
    const map = mapRef.current, L = LRef.current;
    if (!map || !L) return;
    const s = MAP_STYLES[styleRef.current] || MAP_STYLES.dark;
    const want = !!s.labelsUrl && map.getZoom() >= LABELS_MIN_ZOOM;
    if (want && !streetLabels.current) {
      streetLabels.current = L.tileLayer(s.labelsUrl, {
        subdomains: s.subdomains || "abc", maxZoom: 20, maxNativeZoom: s.labelsMaxNativeZoom ?? s.maxNativeZoom,
      }).addTo(map);
      streetLabels.current.bringToFront();
    } else if (!want && streetLabels.current) {
      map.removeLayer(streetLabels.current);
      streetLabels.current = null;
    }
  }, []);

  // Init map (re-init when the location changes).
  useEffect(() => {
    let cancelled = false;
    labelsRef.current = [];
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !elRef.current) return;
      LRef.current = L;
      const map = L.map(elRef.current, {
        center: [lat, lon], zoom, minZoom: 3, maxZoom: 20, zoomControl: false, attributionControl: false,
        dragging: interactive, scrollWheelZoom: false, doubleClickZoom: interactive,
        touchZoom: interactive, boxZoom: interactive, keyboard: interactive,
      });
      mapRef.current = map;
      // Base map (swappable via the style switcher). maxNativeZoom per style + a high
      // maxZoom so every zoom level is covered (upscaled beyond the source's native max).
      const s0 = MAP_STYLES[style] || MAP_STYLES.dark;
      baseLayer.current = L.tileLayer(s0.url, { subdomains: s0.subdomains || "abc", maxZoom: 20, maxNativeZoom: s0.maxNativeZoom }).addTo(map);
      elRef.current!.dataset.sat = s0.sat ? "1" : "";
      if (interactive) L.control.zoom({ position: "topright" }).addTo(map);
      const center = L.circleMarker([lat, lon], { radius: 6, color: "#38bdf8", fillColor: "#38bdf8", fillOpacity: 1, weight: 2 })
        .addTo(map)
        .bindTooltip(name || "", { permanent: true, direction: "right", className: "wg-tt wg-tt-city", offset: [7, 0] });
      if (name) labelsRef.current.push({ marker: center, name, priority: Infinity });
      map.on("zoomend moveend", declutter);
      map.on("zoomend", syncStreetLabels);
      setTimeout(() => { if (cancelled || !mapRef.current) return; map.invalidateSize(); declutter(); syncStreetLabels(); }, 50);
      setReady(true);
    })();
    return () => { cancelled = true; setReady(false); mapRef.current?.remove(); mapRef.current = null; streetLabels.current = null; labelsRef.current = []; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lat, lon]);

  // Restore the last-chosen base style (persisted across views/reloads).
  useEffect(() => {
    try { const s = localStorage.getItem("wg-mapstyle"); if (s && MAP_STYLES[s]) setStyle(s); } catch { /* ignore */ }
  }, []);

  // Swap the base tiles when the style changes (keeping the base beneath radar + labels).
  useEffect(() => {
    if (!ready || !mapRef.current || !LRef.current) return;
    const L = LRef.current, s = MAP_STYLES[style] || MAP_STYLES.dark;
    if (baseLayer.current) mapRef.current.removeLayer(baseLayer.current);
    baseLayer.current = L.tileLayer(s.url, { subdomains: s.subdomains || "abc", maxZoom: 20, maxNativeZoom: s.maxNativeZoom }).addTo(mapRef.current);
    baseLayer.current.bringToBack();
    if (elRef.current) elRef.current.dataset.sat = s.sat ? "1" : "";
    // Rebuild the street-name overlay for the new style (drop the old one first).
    if (streetLabels.current) { mapRef.current.removeLayer(streetLabels.current); streetLabels.current = null; }
    syncStreetLabels();
  }, [style, ready, syncStreetLabels]);

  // Nearby city labels (only once the map exists — avoids a fetch-beats-init race).
  useEffect(() => {
    if (!cities || !ready) return;
    let alive = true;
    fetch(`/api/map/nearby?lat=${lat}&lon=${lon}`).then((r) => r.json()).then((d) => {
      if (!alive || !mapRef.current || !LRef.current) return;
      const L = LRef.current;
      (d.cities || []).forEach((c: any) => {
        if (Math.abs(c.lat - lat) < 0.05 && Math.abs(c.lon - lon) < 0.05) return; // skip the center
        const m = L.circleMarker([c.lat, c.lon], { radius: 3, color: "#fff", fillColor: "#fff", fillOpacity: 0.9, weight: 1 })
          .addTo(mapRef.current)
          .bindTooltip(c.name, { permanent: true, direction: "right", className: "wg-tt", offset: [6, 0] });
        // Population drives collision priority so the biggest cities keep their labels.
        labelsRef.current.push({ marker: m, name: c.name, priority: c.population || 0 });
      });
      declutter();
    }).catch(() => {});
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lat, lon, cities, ready]);

  // RainViewer radar frames (past + nowcast).
  useEffect(() => {
    if (!radar) return;
    fetch("https://api.rainviewer.com/public/weather-maps.json").then((r) => r.json()).then((d) => {
      const past: Frame[] = d?.radar?.past || [];
      const nowcast: Frame[] = d?.radar?.nowcast || [];
      const all = [...past, ...nowcast];
      setFrames(all);
      setHost(d.host || "https://tilecache.rainviewer.com");
      setIdx(Math.max(0, past.length - 1));
    }).catch(() => {});
  }, [radar]);

  // Apply the active overlay: animated RainViewer radar OR NASA GIBS true-color
  // satellite (MODIS Terra, yesterday's pass — keyless, shows the real cloud cover).
  useEffect(() => {
    if (!radar || !ready || !mapRef.current || !LRef.current) return;
    const L = LRef.current;
    if (radarLayer.current) { mapRef.current.removeLayer(radarLayer.current); radarLayer.current = null; }
    if (overlay === "sat") {
      const d = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      const url = `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_CorrectedReflectance_TrueColor/default/${d}/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg`;
      radarLayer.current = L.tileLayer(url, { opacity: 0.85, maxZoom: 20, maxNativeZoom: 9 }).addTo(mapRef.current);
      return;
    }
    if (!frames[idx]) return;
    const url = `${host}${frames[idx].path}/256/{z}/{x}/{y}/4/1_1.png`;
    // RainViewer radar tiles only exist up to ~z8; beyond that the API returns a
    // placeholder. maxNativeZoom caps requests and upscales beyond.
    radarLayer.current = L.tileLayer(url, { opacity: 0.72, maxZoom: 20, maxNativeZoom: 8 }).addTo(mapRef.current);
  }, [idx, frames, host, radar, ready, overlay]);

  // Animate.
  useEffect(() => {
    if (!playing || activeFrames.length < 2) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % activeFrames.length), 700);
    return () => clearInterval(t);
  }, [playing, activeFrames.length]);

  const ft = activeFrames[idx]?.time ? new Date(activeFrames[idx].time * 1000) : null;
  const nowIdx = activeFrames.findIndex((f) => f.time * 1000 > Date.now());
  const label = ft
    ? (idx >= (nowIdx === -1 ? activeFrames.length : nowIdx) && nowIdx !== -1
        ? getDict(isLocale(locale ?? "") ? (locale as Parameters<typeof getDict>[0]) : "de").common.now
        : ft.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit", hour12: false }))
    : "";

  const styleLabels = STYLE_LABELS[locale] || STYLE_LABELS.de;

  return (
    <div className={`relative ${className}`}>
      <div ref={elRef} className="h-full w-full" style={{ background: "#0b1628" }} />
      {/* Base-style switcher (Dunkel · Satellit · Hell). */}
      {styleSwitcher && (
        <div className="absolute left-3 top-3 z-500 flex gap-1 rounded-xl border border-white/15 bg-base-900/70 p-1 backdrop-blur-md">
          {Object.keys(MAP_STYLES).map((k) => (
            <button
              key={k}
              onClick={() => { setStyle(k); try { localStorage.setItem("wg-mapstyle", k); } catch { /* ignore */ } }}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                style === k ? "bg-linear-to-br from-primary to-cyan text-white shadow-glow" : "text-[#cbd5e1] hover:bg-white/10 hover:text-white"
              }`}
            >
              {styleLabels[k]}
            </button>
          ))}
        </div>
      )}
      {/* Overlay switcher: precipitation radar vs satellite cloud cover. */}
      {radar && (
        <div className="absolute left-3 top-12 z-500 mt-1 flex gap-1 rounded-xl border border-white/15 bg-base-900/70 p-1 backdrop-blur-md">
          {([
            ["radar", getDict(isLocale(locale ?? "") ? (locale as Parameters<typeof getDict>[0]) : "de").dashboard.rain],
            ["sat", getDict(isLocale(locale ?? "") ? (locale as Parameters<typeof getDict>[0]) : "de").ui.cloudsSat],
          ] as const).map(([k, lbl]) => (
            <button
              key={k}
              onClick={() => { setOverlay(k); setIdx(0); }}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                overlay === k ? "bg-linear-to-br from-primary to-cyan text-white shadow-glow" : "text-[#cbd5e1] hover:bg-white/10 hover:text-white"
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      )}
      {/* Attribution — reflects the active base style (Esri on satellite, CARTO otherwise). */}
      <div className={`pointer-events-none absolute right-2 z-500 rounded-md bg-base-900/55 px-1.5 py-0.5 text-[9px] text-white/55 backdrop-blur-sm ${controls && activeFrames.length > 1 ? "bottom-[calc(9.5rem_+_env(safe-area-inset-bottom))] lg:bottom-16" : "bottom-[calc(5.25rem_+_env(safe-area-inset-bottom))] lg:bottom-2"}`}>
        {(MAP_STYLES[style] || MAP_STYLES.dark).attribution}
      </div>
      {controls && activeFrames.length > 1 && (
        <div className="absolute inset-x-3 bottom-[calc(6rem_+_env(safe-area-inset-bottom))] z-500 flex items-center gap-3 rounded-2xl border border-white/15 bg-base-900/75 px-3 py-2.5 backdrop-blur-md lg:bottom-3">
          <button onClick={() => setPlaying((p) => !p)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-linear-to-br from-primary to-cyan text-white shadow-glow">
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-px" />}
          </button>
          <input type="range" min={0} max={activeFrames.length - 1} value={Math.min(idx, activeFrames.length - 1)}
            onChange={(e) => { setPlaying(false); setIdx(Number(e.target.value)); }}
            className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-cyan" />
          <span className="w-14 shrink-0 rounded-md bg-white/5 py-0.5 text-center text-[11px] font-medium tabular-nums text-cyan">{label}</span>
        </div>
      )}
    </div>
  );
}
