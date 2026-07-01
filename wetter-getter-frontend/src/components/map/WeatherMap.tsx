"use client";
import { useEffect, useState } from "react";
import { Play, Pause, Plus, Minus, Layers, Locate } from "lucide-react";
import { RadarMini } from "@/components/weather/RadarMini";
import { cn } from "@/lib/utils";

export interface MapLayer { key: string; label: string; legend: { color: string; label: string }[]; gradient: string; }

export function WeatherMap({ layers, hours = 12, mode = "map" }: { layers: MapLayer[]; hours?: number; mode?: "map" | "radar" }) {
  const [active, setActive] = useState(layers[0].key);
  const [playing, setPlaying] = useState(false);
  const [frame, setFrame] = useState(mode === "radar" ? hours - 1 : Math.floor(hours / 2));

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setFrame((f) => (f + 1) % hours), 750);
    return () => clearInterval(id);
  }, [playing, hours]);

  const layer = layers.find((l) => l.key === active)!;
  const frameLabel = mode === "radar"
    ? (frame === hours - 1 ? "Jetzt" : `-${(hours - 1 - frame) * 10} Min`)
    : `${String((frame + 6) % 24).padStart(2, "0")}:00`;

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 shadow-glass">
      {/* Layer tabs */}
      <div className="flex gap-1 overflow-x-auto border-b border-white/[0.06] bg-base-800/60 p-2 no-scrollbar">
        {layers.map((l) => (
          <button
            key={l.key}
            onClick={() => setActive(l.key)}
            className={cn(
              "shrink-0 rounded-lg px-3.5 py-1.5 text-sm font-medium transition",
              active === l.key ? "bg-primary text-white shadow-glow" : "text-ink-muted hover:bg-white/5 hover:text-ink"
            )}
          >
            {l.label}
          </button>
        ))}
      </div>

      {/* Canvas */}
      <div className="relative aspect-[16/10] w-full sm:aspect-[16/8]">
        <div className="absolute inset-0" style={{ background: layer.gradient, opacity: 0.5, mixBlendMode: "screen" }} />
        <RadarMini showLabels={false} className="h-full w-full" />
        <div className="pointer-events-none absolute inset-0" style={{ background: layer.gradient, opacity: 0.35, mixBlendMode: "overlay" }} />
        {/* Fixed-size HTML city labels (SVG text would scale up with the stretched map) */}
        <div className="pointer-events-none absolute inset-0">
          {[
            { name: "Hamburg", x: 40, y: 23 }, { name: "Berlin", x: 68, y: 37 },
            { name: "Köln", x: 23, y: 54 }, { name: "Frankfurt", x: 37, y: 64 },
            { name: "München", x: 58, y: 83 },
          ].map((c) => (
            <div key={c.name} className="absolute flex items-center gap-1.5" style={{ left: `${c.x}%`, top: `${c.y}%`, transform: "translate(-2px,-50%)" }}>
              <span className="h-2 w-2 rounded-full bg-white ring-2 ring-white/30" />
              <span className="text-xs font-medium text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.7)]">{c.name}</span>
            </div>
          ))}
        </div>

        {/* Controls */}
        <div className="absolute right-3 top-3 flex flex-col gap-1.5">
          {[Plus, Minus, Layers, Locate].map((I, i) => (
            <button key={i} className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 bg-base-900/80 text-ink-muted backdrop-blur transition hover:text-ink">
              <I className="h-4 w-4" />
            </button>
          ))}
        </div>

        {/* Legend */}
        <div className="absolute left-3 top-3 rounded-lg border border-white/10 bg-base-900/80 p-2 backdrop-blur">
          <div className="mb-1.5 h-2 w-40 rounded-full" style={{ background: layer.gradient }} />
          <div className="flex justify-between text-[10px] text-ink-muted">
            {layer.legend.map((l) => <span key={l.label}>{l.label}</span>)}
          </div>
        </div>

        {/* Frame label */}
        <div className="absolute bottom-16 left-3 rounded-lg bg-base-900/80 px-2.5 py-1 text-xs font-medium text-cyan backdrop-blur">
          {frameLabel}
        </div>

        {/* Timeline */}
        <div className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-xl border border-white/10 bg-base-900/85 px-3 py-2 backdrop-blur">
          <button onClick={() => setPlaying((p) => !p)} className="grid h-8 w-8 place-items-center rounded-full bg-primary text-white">
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <input
            type="range" min={0} max={hours - 1} value={frame}
            onChange={(e) => setFrame(Number(e.target.value))}
            className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-white/15 accent-cyan"
          />
          <span className="w-14 text-right text-[11px] tabular-nums text-ink-muted">{frameLabel}</span>
        </div>
      </div>
    </div>
  );
}
