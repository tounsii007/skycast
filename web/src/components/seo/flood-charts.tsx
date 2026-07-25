// Server-rendered SVG charts for the flood-risk / river-weather views. All pure (no client
// JS): they take already-computed numbers and emit static, crawlable SVG that scales to its
// container. Colours come from the shared --color-* tokens via ACCENTS so light/dark both work.
// Gradients + legends give the views a modern, dashboard-grade look without any runtime code.
import { fmtNum } from "@/lib/units";
import { ACCENTS } from "@/lib/colors";
import type { FloodForecastDay } from "@/lib/flood-server";

const num = (v: number, bcp: string) =>
  fmtNum(v, bcp, v >= 100 ? { maximumFractionDigits: 0 } : { maximumFractionDigits: v >= 10 ? 1 : 2 });

/** Round a value up to a clean axis maximum (1/2/5 × 10ⁿ). */
function niceMax(v: number): number {
  if (v <= 0) return 1;
  const exp = Math.floor(Math.log10(v));
  const base = Math.pow(10, exp);
  const f = v / base;
  const step = f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10;
  return step * base;
}

/** p-quantile of an unsorted numeric array (used to clip chart axes to a robust upper bound). */
function pctl(arr: number[], p: number): number {
  const s = [...arr].sort((a, b) => a - b);
  if (s.length === 0) return 0;
  const i = (s.length - 1) * p;
  const lo = Math.floor(i);
  const hi = Math.ceil(i);
  return lo === hi ? s[lo] : s[lo] + (s[hi] - s[lo]) * (i - lo);
}

/** A small colour dot + label for a chart legend. */
function LegendItem({ color, label, faint }: { color: string; label: string; faint?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] text-ink-dim">
      <span className="inline-block h-2.5 w-2.5 rounded-[3px]" style={{ background: color, opacity: faint ? 0.28 : 1 }} aria-hidden="true" />
      {label}
    </span>
  );
}

/* ── Ensemble forecast spread ─────────────────────────────────────────────────── */
export function EnsembleChart({
  days,
  bcp,
  unit,
  maxDays = 120,
  medianLabel,
  rangeLabel,
}: {
  days: FloodForecastDay[];
  bcp: string;
  unit: string;
  maxDays?: number;
  medianLabel: string;
  rangeLabel: string;
}) {
  const rows = days.slice(0, maxDays).filter((d) => d.discharge != null || d.median != null);
  if (rows.length < 3) return null;
  const W = 720;
  const H = 240;
  const padL = 48;
  const padR = 14;
  const padT = 12;
  const padB = 24;
  const iw = W - padL - padR;
  const ih = H - padT - padB;

  // Robust upper bound: clip to the 92nd-percentile of the ensemble upper edge so a rare far-out
  // spike can't compress the median + IQR into a flat line at the bottom (the band clips cleanly).
  const uppers = rows.map((d) => d.p75 ?? d.max ?? d.discharge ?? 0).filter((v) => v > 0);
  const robustHi = Math.max(pctl(uppers, 0.92), ...rows.map((d) => d.median ?? d.discharge ?? 0));
  const yMax = niceMax(robustHi * 1.1);
  const x = (i: number) => padL + (i / (rows.length - 1)) * iw;
  const y = (v: number) => padT + ih - (Math.max(0, Math.min(yMax, v)) / yMax) * ih;
  const val = (d: FloodForecastDay, k: keyof FloodForecastDay) => (typeof d[k] === "number" ? (d[k] as number) : d.discharge ?? d.median ?? 0);

  const band = (lo: keyof FloodForecastDay, up: keyof FloodForecastDay) => {
    const top = rows.map((d, i) => `${x(i).toFixed(1)},${y(val(d, up)).toFixed(1)}`);
    const bot = rows.map((d, i) => `${x(i).toFixed(1)},${y(val(d, lo)).toFixed(1)}`).reverse();
    return `M${top.join(" L")} L${bot.join(" L")} Z`;
  };
  const line = (k: keyof FloodForecastDay) => `M${rows.map((d, i) => `${x(i).toFixed(1)},${y(val(d, k)).toFixed(1)}`).join(" L")}`;

  const ticks: { i: number; label: string }[] = [];
  let lastM = "";
  rows.forEach((d, i) => {
    const m = d.date.slice(0, 7);
    if (m !== lastM) {
      lastM = m;
      ticks.push({ i, label: new Intl.DateTimeFormat(bcp, { month: "short" }).format(new Date(`${d.date}T00:00:00Z`)) });
    }
  });
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({ v: yMax * f, yy: y(yMax * f) }));

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" className="max-w-full" style={{ height: "auto" }} aria-label={`${rangeLabel} · ${medianLabel}`}>
        <defs>
          <linearGradient id="ens-band" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={ACCENTS.info} stopOpacity={0.26} />
            <stop offset="100%" stopColor={ACCENTS.info} stopOpacity={0.05} />
          </linearGradient>
          <linearGradient id="ens-iqr" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={ACCENTS.info} stopOpacity={0.5} />
            <stop offset="100%" stopColor={ACCENTS.info} stopOpacity={0.18} />
          </linearGradient>
        </defs>
        {yTicks.map((t) => (
          <g key={t.v}>
            <line x1={padL} x2={W - padR} y1={t.yy} y2={t.yy} stroke="currentColor" strokeOpacity={0.1} strokeWidth={1} />
            <text x={padL - 7} y={t.yy + 3} textAnchor="end" fontSize={10} fill="currentColor" fillOpacity={0.5}>{num(t.v, bcp)}</text>
          </g>
        ))}
        <path d={band("min", "max")} fill="url(#ens-band)" />
        <path d={band("p25", "p75")} fill="url(#ens-iqr)" />
        <path d={line("median")} fill="none" stroke={ACCENTS.info} strokeWidth={2.4} strokeLinejoin="round" />
        <circle cx={x(0)} cy={y(val(rows[0], "median"))} r={3.4} fill={ACCENTS.info} stroke="var(--color-surface, #fff)" strokeWidth={1.5} />
        {ticks.map((t) => (
          <text key={t.i} x={x(t.i)} y={H - 7} textAnchor="middle" fontSize={10} fill="currentColor" fillOpacity={0.5}>{t.label}</text>
        ))}
        <text x={padL} y={padT + 6} fontSize={10} fill="currentColor" fillOpacity={0.5}>{unit}</text>
      </svg>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
        <LegendItem color={ACCENTS.info} label={medianLabel} />
        <LegendItem color={ACCENTS.info} label="25–75%" />
        <LegendItem color={ACCENTS.info} label={rangeLabel} faint />
      </div>
    </div>
  );
}

/* ── Monthly flow pattern (12 bars: mean + high-water cap) ─────────────────────── */
export function MonthlyFlowChart({
  monthlyNormal,
  monthlyHigh,
  currentMonth,
  bcp,
  meanLabel,
  highLabel,
}: {
  monthlyNormal: (number | null)[];
  monthlyHigh: (number | null)[];
  currentMonth: number;
  bcp: string;
  meanLabel: string;
  highLabel: string;
}) {
  const hi = Math.max(1, ...monthlyHigh.map((v) => v ?? 0), ...monthlyNormal.map((v) => v ?? 0));
  const yMax = niceMax(hi);
  const W = 720;
  const H = 210;
  const padL = 48;
  const padR = 14;
  const padT = 12;
  const padB = 24;
  const iw = W - padL - padR;
  const ih = H - padT - padB;
  const bw = iw / 12;
  const y = (v: number) => padT + ih - (Math.max(0, Math.min(yMax, v)) / yMax) * ih;
  const months = Array.from({ length: 12 }, (_, m) => new Intl.DateTimeFormat(bcp, { month: "narrow" }).format(new Date(2021, m, 1)));
  const yTicks = [0, 0.5, 1].map((f) => ({ v: yMax * f, yy: y(yMax * f) }));

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" className="max-w-full" style={{ height: "auto" }} aria-label={`${meanLabel} · ${highLabel}`}>
        <defs>
          <linearGradient id="mon-mean" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={ACCENTS.info} stopOpacity={0.95} />
            <stop offset="100%" stopColor={ACCENTS.info} stopOpacity={0.55} />
          </linearGradient>
        </defs>
        {yTicks.map((t) => (
          <g key={t.v}>
            <line x1={padL} x2={W - padR} y1={t.yy} y2={t.yy} stroke="currentColor" strokeOpacity={0.1} strokeWidth={1} />
            <text x={padL - 7} y={t.yy + 3} textAnchor="end" fontSize={10} fill="currentColor" fillOpacity={0.5}>{num(t.v, bcp)}</text>
          </g>
        ))}
        {monthlyNormal.map((mean, m) => {
          const cx = padL + m * bw;
          const isCur = m === currentMonth;
          const high = monthlyHigh[m];
          const barW = bw * 0.64;
          const bx = cx + (bw - barW) / 2;
          return (
            <g key={m}>
              {high != null && (
                <rect x={bx} y={y(high)} width={barW} height={Math.max(0, y(0) - y(high))} rx={3} fill={ACCENTS.info} fillOpacity={isCur ? 0.26 : 0.14} />
              )}
              {mean != null && (
                <rect x={bx} y={y(mean)} width={barW} height={Math.max(0, y(0) - y(mean))} rx={3} fill="url(#mon-mean)" stroke={isCur ? ACCENTS.info : "none"} strokeWidth={isCur ? 2 : 0} />
              )}
              {isCur && <circle cx={cx + bw / 2} cy={padT + 3} r={2.5} fill={ACCENTS.info} />}
              <text x={cx + bw / 2} y={H - 7} textAnchor="middle" fontSize={10} fill="currentColor" fillOpacity={isCur ? 0.9 : 0.45} fontWeight={isCur ? 700 : 400}>{months[m]}</text>
            </g>
          );
        })}
      </svg>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
        <LegendItem color={ACCENTS.info} label={meanLabel} />
        <LegendItem color={ACCENTS.info} label={highLabel} faint />
      </div>
    </div>
  );
}

/* ── Log-scaled discharge position bar with return-level markers ───────────────── */
export function DischargeScale({
  current,
  min,
  max,
  return2,
  return5,
  return20,
  bcp,
  unit,
  currentLabel,
  labels,
}: {
  current: number;
  min: number;
  max: number;
  return2: number | null;
  return5: number | null;
  return20: number | null;
  bcp: string;
  unit: string;
  currentLabel: string;
  labels: { r2: string; r5: string; r20: string };
}) {
  const lo = Math.max(1, min * 0.9);
  const hi = Math.max(lo * 1.2, (return20 ?? max) * 1.1, current * 1.1, max);
  const L = Math.log10(lo);
  const R = Math.log10(hi);
  const posOf = (v: number) => Math.max(0, Math.min(100, ((Math.log10(Math.max(lo, v)) - L) / (R - L)) * 100));
  const marks = [
    return2 != null ? { v: return2, label: labels.r2, color: ACCENTS.mod } : null,
    return5 != null ? { v: return5, label: labels.r5, color: ACCENTS.warn } : null,
    return20 != null ? { v: return20, label: labels.r20, color: ACCENTS.bad } : null,
  ].filter(Boolean) as { v: number; label: string; color: string }[];
  const curPos = posOf(current);

  return (
    <div className="pt-7" dir="ltr">
      <div className="relative">
        <div className="absolute bottom-full z-10 mb-1.5 flex -translate-x-1/2 flex-col items-center" style={{ left: `${curPos}%` }}>
          <span className="tnum rounded-md px-1.5 py-0.5 text-[11px] font-bold text-white shadow-md" style={{ background: ACCENTS.info }}>
            {num(current, bcp)}
          </span>
          <span className="size-0 border-x-[5px] border-t-[6px] border-x-transparent" style={{ borderTopColor: ACCENTS.info }} aria-hidden="true" />
        </div>
        <div className="h-3 rounded-full shadow-inner" style={{ background: `linear-gradient(to right, ${ACCENTS.good}, ${ACCENTS.mod}, ${ACCENTS.warn}, ${ACCENTS.bad})` }} />
        {marks.map((m) => (
          <div key={m.label} className="absolute top-full mt-1 flex -translate-x-1/2 flex-col items-center" style={{ left: `${posOf(m.v)}%` }}>
            <span className="size-0 border-x-[4px] border-b-[6px] border-x-transparent" style={{ borderBottomColor: m.color }} aria-hidden="true" />
            <span className="mt-0.5 whitespace-nowrap text-[9px] font-semibold" style={{ color: m.color }}>{m.label}</span>
          </div>
        ))}
      </div>
      <div className="mt-8 flex justify-between text-[9px] text-ink-dim tnum">
        <span>{num(lo, bcp)} {unit}</span>
        <span className="font-medium text-ink-dim">↑ {currentLabel}</span>
        <span>{num(hi, bcp)} {unit}</span>
      </div>
    </div>
  );
}

/* ── Compact past-90-day sparkline ────────────────────────────────────────────── */
export function DischargeSparkline({ values, bcp, label }: { values: number[]; bcp: string; label: string }) {
  const clean = values.filter((v) => Number.isFinite(v));
  if (clean.length < 3) return null;
  const W = 320;
  const H = 52;
  const lo = Math.min(...clean);
  const hi = Math.max(...clean);
  const span = hi - lo || 1;
  const x = (i: number) => (i / (clean.length - 1)) * W;
  const y = (v: number) => H - 5 - ((v - lo) / span) * (H - 10);
  const d = `M${clean.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" L")}`;
  const area = `${d} L${W},${H} L0,${H} Z`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" className="max-w-full" style={{ height: "auto" }} aria-label={label}>
      <defs>
        <linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={ACCENTS.info} stopOpacity={0.28} />
          <stop offset="100%" stopColor={ACCENTS.info} stopOpacity={0.02} />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#spark-fill)" />
      <path d={d} fill="none" stroke={ACCENTS.info} strokeWidth={1.8} strokeLinejoin="round" />
      <circle cx={x(clean.length - 1)} cy={y(clean[clean.length - 1])} r={3} fill={ACCENTS.info} stroke="var(--color-surface, #fff)" strokeWidth={1.5} />
      <title>{`${num(lo, bcp)}–${num(hi, bcp)}`}</title>
    </svg>
  );
}

/* ── 50-member ensemble fan (spaghetti) ───────────────────────────────────────── */
export function EnsembleFanChart({
  dates,
  members,
  bcp,
  unit,
  maxDays = 120,
  medianLabel,
  membersLabel,
}: {
  dates: string[];
  members: number[][];
  bcp: string;
  unit: string;
  maxDays?: number;
  medianLabel: string;
  membersLabel: string;
}) {
  const n = Math.min(maxDays, dates.length);
  if (n < 3 || members.length < 5) return null;
  const W = 720;
  const H = 260;
  const padL = 48;
  const padR = 14;
  const padT = 12;
  const padB = 24;
  const iw = W - padL - padR;
  const ih = H - padT - padB;

  // Per-day median + min/max envelope from the real members.
  const med: number[] = [];
  const lo: number[] = [];
  const hi: number[] = [];
  const allUpper: number[] = [];
  for (let d = 0; d < n; d++) {
    const col = members.map((m) => m[d]).filter((v) => Number.isFinite(v)) as number[];
    if (col.length === 0) { med.push(NaN); lo.push(NaN); hi.push(NaN); continue; }
    col.sort((a, b) => a - b);
    med.push(col[Math.floor(col.length / 2)]);
    lo.push(col[0]);
    hi.push(col[col.length - 1]);
    allUpper.push(col[col.length - 1]);
  }
  const yMax = niceMax(pctl(allUpper, 0.94) * 1.08);
  const x = (i: number) => padL + (i / (n - 1)) * iw;
  const y = (v: number) => padT + ih - (Math.max(0, Math.min(yMax, v)) / yMax) * ih;
  const lineFor = (series: number[]) => {
    let dstr = "";
    let pen = false;
    for (let i = 0; i < n; i++) {
      const v = series[i];
      if (!Number.isFinite(v)) { pen = false; continue; }
      dstr += `${pen ? " L" : " M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`;
      pen = true;
    }
    return dstr.trim();
  };
  // min-max envelope polygon.
  const envTop = [];
  const envBot = [];
  for (let i = 0; i < n; i++) if (Number.isFinite(hi[i]) && Number.isFinite(lo[i])) { envTop.push(`${x(i).toFixed(1)},${y(hi[i]).toFixed(1)}`); }
  for (let i = n - 1; i >= 0; i--) if (Number.isFinite(hi[i]) && Number.isFinite(lo[i])) { envBot.push(`${x(i).toFixed(1)},${y(lo[i]).toFixed(1)}`); }
  const envelope = envTop.length ? `M${envTop.join(" L")} L${envBot.join(" L")} Z` : "";

  const ticks: { i: number; label: string }[] = [];
  let lastM = "";
  for (let i = 0; i < n; i++) {
    const m = dates[i].slice(0, 7);
    if (m !== lastM) { lastM = m; ticks.push({ i, label: new Intl.DateTimeFormat(bcp, { month: "short" }).format(new Date(`${dates[i]}T00:00:00Z`)) }); }
  }
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({ v: yMax * f, yy: y(yMax * f) }));

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" className="max-w-full" style={{ height: "auto" }} aria-label={`${membersLabel} · ${medianLabel}`}>
        <defs>
          <linearGradient id="fan-env" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={ACCENTS.info} stopOpacity={0.12} />
            <stop offset="100%" stopColor={ACCENTS.info} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        {yTicks.map((t) => (
          <g key={t.v}>
            <line x1={padL} x2={W - padR} y1={t.yy} y2={t.yy} stroke="currentColor" strokeOpacity={0.1} strokeWidth={1} />
            <text x={padL - 7} y={t.yy + 3} textAnchor="end" fontSize={10} fill="currentColor" fillOpacity={0.5}>{num(t.v, bcp)}</text>
          </g>
        ))}
        {envelope && <path d={envelope} fill="url(#fan-env)" />}
        {/* the 50 member threads */}
        {members.map((m, idx) => {
          const d = lineFor(m);
          return d ? <path key={idx} d={d} fill="none" stroke={ACCENTS.info} strokeOpacity={0.16} strokeWidth={0.8} /> : null;
        })}
        {/* the median, emphasised */}
        <path d={lineFor(med)} fill="none" stroke={ACCENTS.info} strokeWidth={2.6} strokeLinejoin="round" />
        {ticks.map((t) => (
          <text key={t.i} x={x(t.i)} y={H - 7} textAnchor="middle" fontSize={10} fill="currentColor" fillOpacity={0.5}>{t.label}</text>
        ))}
        <text x={padL} y={padT + 6} fontSize={10} fill="currentColor" fillOpacity={0.5}>{unit}</text>
      </svg>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
        <LegendItem color={ACCENTS.info} label={medianLabel} />
        <LegendItem color={ACCENTS.info} label={membersLabel} faint />
      </div>
    </div>
  );
}
