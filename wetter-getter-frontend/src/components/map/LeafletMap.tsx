"use client";
import { useEffect, useRef, useState } from "react";
import { Play, Pause } from "lucide-react";
import "leaflet/dist/leaflet.css";

interface Frame { time: number; path: string }

// Real slippy map (dark CartoDB tiles) with nearby-city labels (from Postgres) and an
// optional LIVE precipitation radar overlay (RainViewer) with a play/scrub timeline.
export function LeafletMap({
  lat, lon, name, zoom = 7, radar = false, interactive = true, cities = true,
  controls = false, className = "", locale = "de",
}: {
  lat: number; lon: number; name?: string; zoom?: number;
  radar?: boolean; interactive?: boolean; cities?: boolean; controls?: boolean;
  className?: string; locale?: string;
}) {
  const elRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const LRef = useRef<any>(null);
  const radarLayer = useRef<any>(null);
  const [frames, setFrames] = useState<Frame[]>([]);
  const [host, setHost] = useState("");
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(controls);

  // Init map (re-init when the location changes).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !elRef.current) return;
      LRef.current = L;
      const map = L.map(elRef.current, {
        center: [lat, lon], zoom, zoomControl: false, attributionControl: false,
        dragging: interactive, scrollWheelZoom: false, doubleClickZoom: interactive,
        touchZoom: interactive, boxZoom: interactive, keyboard: interactive,
      });
      mapRef.current = map;
      L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
        subdomains: "abcd", maxZoom: 19,
      }).addTo(map);
      if (interactive) L.control.zoom({ position: "topright" }).addTo(map);
      L.circleMarker([lat, lon], { radius: 6, color: "#38bdf8", fillColor: "#38bdf8", fillOpacity: 1, weight: 2 })
        .addTo(map)
        .bindTooltip(name || "", { permanent: true, direction: "right", className: "wg-tt wg-tt-city", offset: [6, 0] });
      setTimeout(() => map.invalidateSize(), 50);
    })();
    return () => { cancelled = true; mapRef.current?.remove(); mapRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lat, lon]);

  // Nearby city labels.
  useEffect(() => {
    if (!cities) return;
    let alive = true;
    fetch(`/api/map/nearby?lat=${lat}&lon=${lon}`).then((r) => r.json()).then((d) => {
      if (!alive || !mapRef.current || !LRef.current) return;
      const L = LRef.current;
      (d.cities || []).forEach((c: any) => {
        if (Math.abs(c.lat - lat) < 0.05 && Math.abs(c.lon - lon) < 0.05) return; // skip the center
        L.circleMarker([c.lat, c.lon], { radius: 3, color: "#fff", fillColor: "#fff", fillOpacity: 0.9, weight: 1 })
          .addTo(mapRef.current)
          .bindTooltip(c.name, { permanent: true, direction: "right", className: "wg-tt", offset: [5, 0] });
      });
    }).catch(() => {});
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lat, lon, cities]);

  // RainViewer radar frames.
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

  // Apply the active radar frame.
  useEffect(() => {
    if (!radar || !mapRef.current || !LRef.current || !frames[idx]) return;
    const L = LRef.current;
    const url = `${host}${frames[idx].path}/256/{z}/{x}/{y}/4/1_1.png`;
    if (radarLayer.current) mapRef.current.removeLayer(radarLayer.current);
    radarLayer.current = L.tileLayer(url, { opacity: 0.72, maxZoom: 19 }).addTo(mapRef.current);
  }, [idx, frames, host, radar]);

  // Animate.
  useEffect(() => {
    if (!playing || frames.length < 2) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % frames.length), 700);
    return () => clearInterval(t);
  }, [playing, frames.length]);

  const ft = frames[idx]?.time ? new Date(frames[idx].time * 1000) : null;
  const nowIdx = frames.findIndex((f) => f.time * 1000 > Date.now());
  const label = ft
    ? (idx >= (nowIdx === -1 ? frames.length : nowIdx) && nowIdx !== -1
        ? (locale === "en" ? "Now" : locale === "fr" ? "Maint." : "Jetzt")
        : ft.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit", hour12: false }))
    : "";

  return (
    <div className={`relative ${className}`}>
      <div ref={elRef} className="h-full w-full" style={{ background: "#0b1628" }} />
      {controls && frames.length > 1 && (
        <div className="absolute inset-x-3 bottom-3 z-[500] flex items-center gap-3 rounded-2xl border border-white/15 bg-base-900/75 px-3 py-2.5 backdrop-blur-md">
          <button onClick={() => setPlaying((p) => !p)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-primary to-cyan text-white shadow-glow">
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-[1px]" />}
          </button>
          <input type="range" min={0} max={frames.length - 1} value={idx}
            onChange={(e) => { setPlaying(false); setIdx(Number(e.target.value)); }}
            className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-cyan" />
          <span className="w-14 shrink-0 rounded-md bg-white/5 py-0.5 text-center text-[11px] font-medium tabular-nums text-cyan">{label}</span>
        </div>
      )}
    </div>
  );
}
