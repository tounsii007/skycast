import { Footprints, Activity, Bike, Dumbbell, Tent } from "lucide-react";
import type { LucideIcon } from "lucide-react";

// Activity suitability rows (0–10) derived from the AQI — breathing intensity
// weights the penalty, so running reacts harder to bad air than a short walk.
const TEN_COLORS = ["#8b5cf6", "#991b1b", "#dc2626", "#ef4444", "#f97316", "#f59e0b", "#facc15", "#a3e635", "#84cc16", "#22c55e", "#15803d"];

export function scoreFor(aqi: number, intensity: number): number {
  return Math.max(0, Math.min(10, Math.round(10 - (aqi / 16) * intensity)));
}

export function ActivityScores({
  aqi,
  labels,
  suitWords,
}: {
  aqi: number;
  labels: { walking: string; running: string; cycling: string; outdoorSport: string; camping: string };
  suitWords: { veryGood: string; good: string; moderate: string; poor: string };
}) {
  const rows: { icon: LucideIcon; label: string; intensity: number }[] = [
    { icon: Footprints, label: labels.walking, intensity: 0.8 },
    { icon: Activity, label: labels.running, intensity: 1.4 },
    { icon: Bike, label: labels.cycling, intensity: 1.2 },
    { icon: Dumbbell, label: labels.outdoorSport, intensity: 1.5 },
    { icon: Tent, label: labels.camping, intensity: 0.9 },
  ];
  return (
    <div className="grid gap-2" role="list">
      {rows.map((r) => {
        const s = scoreFor(aqi, r.intensity);
        const c = TEN_COLORS[s];
        const word = s >= 8 ? suitWords.veryGood : s >= 6 ? suitWords.good : s >= 4 ? suitWords.moderate : suitWords.poor;
        return (
          <div key={r.label} role="listitem" className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2.5 transition hover:border-cyan/20 hover:bg-white/[0.05]">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg" style={{ background: `${c}1a`, color: c }}>
              <r.icon className="h-[18px] w-[18px]" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold text-ink">{r.label}</div>
              <div className="text-[11px]" style={{ color: c }}>{word}</div>
            </div>
            <div className="text-right">
              <span className="text-lg font-bold tabular-nums" style={{ color: c }}>{s}</span>
              <span className="text-xs text-ink-faint"> /10</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
