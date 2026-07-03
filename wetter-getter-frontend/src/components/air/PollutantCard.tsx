import type { LucideIcon } from "lucide-react";

// Reusable pollutant tile: icon, name + short subtitle, value, rating word,
// animated gradient bar and a glassmorphism hover tooltip with the WHO note.
export function PollutantCard({
  icon: Icon,
  name,
  sub,
  value,
  unit,
  ratio,
  ratingLabel,
  color,
  desc,
}: {
  icon: LucideIcon;
  name: string;
  sub: string;
  value: string;
  unit: string;
  ratio: number; // 0..1+ share of the guideline value
  ratingLabel: string;
  color: string;
  desc: string;
}) {
  const pct = Math.min(100, Math.round(ratio * 100));
  return (
    <div className="group relative rounded-xl border border-white/[0.06] bg-white/[0.03] p-3.5 transition duration-200 hover:-translate-y-0.5 hover:border-cyan/25 hover:bg-white/[0.05]">
      {/* glass tooltip */}
      <div
        role="tooltip"
        className="pointer-events-none absolute inset-x-2 bottom-[calc(100%+6px)] z-20 rounded-xl border border-white/15 bg-[#0c182ae6] p-3 text-xs leading-relaxed text-slate-200 opacity-0 shadow-2xl backdrop-blur-xl transition duration-200 group-hover:opacity-100"
      >
        {desc}
      </div>
      {/* mock layout: icon + name/sub left, value + rating right */}
      <div className="flex items-center gap-2.5">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg" style={{ background: `${color}1a`, color }}>
          <Icon className="h-[18px] w-[18px]" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold text-ink">{name}</div>
          <div className="truncate text-[11px] text-ink-muted">{sub}</div>
        </div>
        <div className="shrink-0 text-right">
          <div className="text-xl font-bold leading-tight tabular-nums text-ink">
            {value} <span className="text-[10px] font-normal text-ink-faint">{unit}</span>
          </div>
          <div className="text-xs font-semibold" style={{ color }}>{ratingLabel}</div>
        </div>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full" style={{ background: "var(--seg-off)" }}>
        <div
          className="bar-grow h-full rounded-full"
          style={{ width: `${pct}%`, background: `linear-gradient(90deg, #22c55e, ${color})` }}
        />
      </div>
    </div>
  );
}
