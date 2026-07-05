"use client";
import { useEffect, useMemo, useState } from "react";
import { CloudRain, Sun } from "lucide-react";
import type { DetailedMinute } from "@/lib/types";
import type { HourlyLiveStrings } from "@/lib/hourly-i18n";
import { interpolateMinutes, liveMinutecast, wallClockPlus, subQuarterOffset } from "@/lib/minutecast";
import { Card, CardTitle } from "@/components/ui/Card";

// Live minute-by-minute precipitation nowcast. The data is fetched server-side and passed in;
// this thin client shell only advances a "now" marker in real time and re-derives the headline.
// All maths lives in lib/minutecast (unit-tested); the SVG shape is deterministic from props so
// it server-renders cleanly, with the ticking parts gated behind `mounted` to avoid hydration drift.

const W = 820, H = 168, PX = 6, PT = 20, PB = 22;
const WINDOW = 120; // minutes covered (2 h)

export function LiveMinutecast({
  minutes, t, heading, sub, nowLabel,
}: {
  minutes: DetailedMinute[];
  t: HourlyLiveStrings;
  heading: string;
  sub: string;
  nowLabel: string;
}) {
  const series = useMemo(() => interpolateMinutes(minutes), [minutes]);
  const [nowOffset, setNowOffset] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const mountMs = Date.now();
    const seed = subQuarterOffset(new Date());
    const tick = () => setNowOffset(Math.min(WINDOW, seed + (Date.now() - mountMs) / 60000));
    tick();
    // Advance the marker every 15 s, but only while the tab is visible — a background tab
    // shouldn't burn cycles, and a pending timer never lets the page reach an idle state.
    let id: ReturnType<typeof setInterval> | undefined;
    const start = () => { if (id == null) id = setInterval(tick, 15000); };
    const stop = () => { if (id != null) { clearInterval(id); id = undefined; } };
    const onVis = () => { if (document.hidden) stop(); else { tick(); start(); } };
    start();
    document.addEventListener("visibilitychange", onVis);
    return () => { stop(); document.removeEventListener("visibilitychange", onVis); };
  }, []);

  if (!series.length) return null;

  const live = liveMinutecast(series, mounted ? nowOffset : 0)!;
  const raining = live.state === "raining";

  // Scales
  const maxMm = Math.max(0.3, ...series.map((p) => p.precipitation));
  const x = (min: number) => PX + (min / WINDOW) * (W - 2 * PX);
  const yP = (mm: number) => PT + (1 - mm / maxMm) * (H - PT - PB);
  const yProb = (p: number) => PT + (1 - p / 100) * (H - PT - PB);

  const areaTop = series.map((p) => `${x(p.offset).toFixed(1)},${yP(p.precipitation).toFixed(1)}`);
  const areaPath = `M ${x(0).toFixed(1)},${(H - PB).toFixed(1)} L ${areaTop.join(" L ")} L ${x(WINDOW).toFixed(1)},${(H - PB).toFixed(1)} Z`;
  const linePath = `M ${areaTop.join(" L ")}`;
  const probPath = `M ${series.map((p) => `${x(p.offset).toFixed(1)},${yProb(p.probability).toFixed(1)}`).join(" L ")}`;

  const nx = x(mounted ? nowOffset : 0);
  const nowMm = series[Math.max(0, Math.min(series.length - 1, Math.round(mounted ? nowOffset : 0)))].precipitation;

  // Countdown chip text
  const change = live.changeInMin;
  const chip = change != null
    ? `${raining ? t.stopsIn : t.startsIn} ${change} ${t.min}`
    : null;

  const start = minutes[0]?.time ?? "";
  const ticks = [0, 30, 60, 90, 120];

  return (
    <Card className="card-pad" hover={false}>
      <CardTitle
        right={
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-red-400">
            <span className="h-1.5 w-1.5 rounded-full bg-red-500 shadow-[0_0_5px_1px_rgba(239,68,68,0.7)]" />
            {t.badge}
          </span>
        }
      >
        {heading} <span className="ml-1 text-[11px] font-normal text-ink-muted">· {sub}</span>
      </CardTitle>

      {/* Live headline */}
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${raining ? "bg-cyan/15 text-cyan" : "bg-sun/15 text-sun"}`}>
          {raining ? <CloudRain className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
        </span>
        <span className="text-lg font-semibold text-ink" suppressHydrationWarning>
          {raining ? t.rainingNow : t.dryNow}
        </span>
        {raining && (
          <span className="text-lg font-bold tabular-nums text-cyan" suppressHydrationWarning>
            {live.rateNow.toFixed(1)} <span className="text-xs font-medium text-ink-muted">{t.rate}</span>
          </span>
        )}
        {chip && (
          <span className="ml-auto rounded-lg bg-white/[0.06] px-2.5 py-1 text-xs font-medium text-ink" suppressHydrationWarning>
            {chip}
          </span>
        )}
      </div>

      {/* Per-minute chart */}
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full" role="img" aria-label={heading}>
        <defs>
          <linearGradient id="mc-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* quarter-hour gridlines */}
        {ticks.map((m) => (
          <line key={`g${m}`} x1={x(m)} y1={PT} x2={x(m)} y2={H - PB} stroke="currentColor" className="text-ink-faint" strokeWidth="0.5" strokeOpacity="0.25" />
        ))}

        {/* probability (faint, dashed) */}
        <path d={probPath} fill="none" stroke="#7dd3fc" strokeWidth="1.2" strokeOpacity="0.45" strokeDasharray="3 3" />

        {/* precipitation area + line */}
        <path d={areaPath} fill="url(#mc-fill)" />
        <path d={linePath} fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />

        {/* now marker — glides to each new position on the 15 s tick (no perpetual repaint,
            so the page still reaches idle and Core Web Vitals stay clean) */}
        <g transform={`translate(${nx} 0)`} style={{ transition: "transform 1s linear" }}>
          <line x1={0} y1={PT - 4} x2={0} y2={H - PB} stroke="#22d3ee" strokeWidth="1.6" strokeOpacity="0.9" />
          <circle cx={0} cy={yP(nowMm)} r="9" fill="#22d3ee" opacity="0.18" />
          <circle cx={0} cy={yP(nowMm)} r="4" fill="#22d3ee" />
        </g>

        {/* axis labels */}
        {ticks.map((m, i) => (
          <text key={`t${m}`} x={x(m)} y={H - 6} textAnchor={i === 0 ? "start" : i === ticks.length - 1 ? "end" : "middle"} fontSize="10" className="fill-ink-muted" suppressHydrationWarning>
            {i === 0 ? nowLabel : start ? wallClockPlus(start, m) : `+${m}`}
          </text>
        ))}
      </svg>

      {/* legend */}
      <div className="mt-1 flex items-center gap-4 text-[11px] text-ink-muted">
        <span className="flex items-center gap-1.5"><span className="h-2 w-3 rounded-sm bg-cyan/70" /> {t.rate}</span>
        <span className="flex items-center gap-1.5"><span className="h-0 w-3 border-t border-dashed border-cyan/60" /> {t.chance}</span>
      </div>
    </Card>
  );
}
