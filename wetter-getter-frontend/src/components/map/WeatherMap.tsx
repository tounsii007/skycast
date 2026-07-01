"use client";
import { useEffect, useState } from "react";
import { Play, Pause, Plus, Minus, Layers, Locate } from "lucide-react";
import { RadarMini } from "@/components/weather/RadarMini";
import { cn } from "@/lib/utils";

export interface MapCell { color: string; x: number; y: number; r: number }
export interface MapLayer {
  key: string;
  label: string;
  legend: { color: string; label: string }[];
  gradient: string;
  cells?: MapCell[];
}

const CITIES = [
  { name: "Hamburg", x: 40, y: 22 }, { name: "Berlin", x: 68, y: 36 },
  { name: "Köln", x: 22, y: 53 }, { name: "Frankfurt", x: 37, y: 63 },
  { name: "München", x: 58, y: 84 }, { name: "Stuttgart", x: 34, y: 78 },
];

export function WeatherMap({ layers, hours = 12, mode = "map" }: { layers: MapLayer[]; hours?: number; mode?: "map" | "radar" }) {
  const [active, setActive] = useState(layers[0].key);
  const [playing, setPlaying] = useState(false);
  const mid = mode === "radar" ? hours - 1 : Math.floor(hours / 2);
  const [frame, setFrame] = useState(mid);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setFrame((f) => (f + 1) % hours), 750);
    return () => clearInterval(id);
  }, [playing, hours]);

  const layer = layers.find((l) => l.key === active)!;
  // Weather drifts eastward over the forecast window — the timeline actually animates.
  const driftX = (frame - mid) * 2.2;
  const zoomStyle = { transform: `scale(${zoom})`, transformOrigin: "center", transition: "transform 0.25s ease" };
  const frameLabel = mode === "radar"
    ? (frame === hours - 1 ? "Jetzt" : `-${(hours - 1 - frame) * 10} Min`)
    : `${String((frame + 6) % 24).padStart(2, "0")}:00`;

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 shadow-glass">
      {/* Layer tabs */}
      <div className="flex gap-1 overflow-x-auto border-b border-white/[0.06] bg-base-800/70 p-2 no-scrollbar backdrop-blur">
        {layers.map((l) => (
          <button
            key={l.key}
            onClick={() => setActive(l.key)}
            className={cn(
              "shrink-0 rounded-lg px-4 py-1.5 text-sm font-medium transition",
              active === l.key ? "bg-gradient-to-r from-primary to-cyan text-white shadow-glow" : "text-ink-muted hover:bg-white/5 hover:text-ink"
            )}
          >
            {l.label}
          </button>
        ))}
      </div>

      {/* Canvas */}
      <div className="relative aspect-[16/11] w-full overflow-hidden bg-base-900 sm:aspect-[16/8]">
       <div className="absolute inset-0" style={zoomStyle}>
        {/* colored weather layer */}
        <div className="absolute inset-0 transition-[background] duration-500" style={{ background: layer.gradient, opacity: 0.62 }} />
        {/* map terrain (no cells/labels) subtly textures the layer */}
        <RadarMini showLabels={false} showCells={false} className="absolute inset-0 h-full w-full opacity-60 mix-blend-soft-light" />
        {/* soft weather cells for a dynamic heat-map feel — drift with the timeline */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {(layer.cells ?? []).map((c, i) => (
            <div
              key={i}
              className="absolute rounded-full transition-all duration-700 ease-linear"
              style={{
                left: `${c.x + driftX + (i % 2 ? 0.5 : -0.5) * driftX}%`, top: `${c.y}%`, width: `${c.r}%`, height: `${c.r}%`,
                transform: "translate(-50%,-50%)",
                background: `radial-gradient(circle, ${c.color}, transparent 70%)`,
                filter: "blur(14px)", opacity: 0.8,
              }}
            />
          ))}
        </div>
       </div>
        {/* vignette + top scrim for readability */}
        <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(120% 90% at 50% 45%, transparent 55%, rgba(2,8,23,0.55) 100%)" }} />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-base-900/50 to-transparent" />

        {/* Fixed-size HTML city labels */}
        <div className="pointer-events-none absolute inset-0">
          {CITIES.map((c) => (
            <div key={c.name} className="absolute flex items-center gap-1.5" style={{ left: `${c.x}%`, top: `${c.y}%`, transform: "translate(-2px,-50%)" }}>
              <span className="h-2 w-2 rounded-full bg-white shadow-[0_0_0_3px_rgba(255,255,255,0.18)]" />
              <span className="text-[11px] font-semibold text-white [text-shadow:0_1px_4px_rgba(0,0,0,0.85)]">{c.name}</span>
            </div>
          ))}
        </div>

        {/* Zoom / layer controls (glass) */}
        <div className="absolute right-3 top-3 flex flex-col gap-1.5">
          {[
            { I: Plus, on: () => setZoom((z) => Math.min(2.5, +(z + 0.3).toFixed(2))) },
            { I: Minus, on: () => setZoom((z) => Math.max(1, +(z - 0.3).toFixed(2))) },
            { I: Layers, on: () => setActive((k) => layers[(layers.findIndex((l) => l.key === k) + 1) % layers.length].key) },
            { I: Locate, on: () => setZoom(1) },
          ].map(({ I, on }, i) => (
            <button key={i} onClick={on} aria-label="map control" className="grid h-9 w-9 place-items-center rounded-xl border border-white/15 bg-base-900/60 text-ink-muted backdrop-blur-md transition hover:border-cyan/40 hover:text-white active:scale-95">
              <I className="h-4 w-4" />
            </button>
          ))}
        </div>

        {/* Legend (glass) */}
        <div className="absolute left-3 top-3 rounded-xl border border-white/15 bg-base-900/60 p-2.5 backdrop-blur-md">
          <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-ink-muted">{layer.label}</div>
          <div className="h-2.5 w-44 rounded-full shadow-inner" style={{ background: layer.gradient }} />
          <div className="mt-1 flex justify-between text-[10px] text-ink-muted">
            {layer.legend.map((l) => <span key={l.label}>{l.label}</span>)}
          </div>
        </div>

        {/* Timeline (glass) */}
        <div className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-2xl border border-white/15 bg-base-900/70 px-3 py-2.5 backdrop-blur-md">
          <button onClick={() => setPlaying((p) => !p)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-primary to-cyan text-white shadow-glow">
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-[1px]" />}
          </button>
          <div className="relative flex-1">
            <input
              type="range" min={0} max={hours - 1} value={frame}
              onChange={(e) => setFrame(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-cyan"
            />
          </div>
          <span className="w-16 shrink-0 rounded-md bg-white/5 py-0.5 text-center text-[11px] font-medium tabular-nums text-cyan">{frameLabel}</span>
        </div>
      </div>
    </div>
  );
}
