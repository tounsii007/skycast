// Server-rendered presentation for the per-city climate-CHANGE pages
// (/climate/<city>/future | temperature-change | heat-risk | rainfall-change).
//
// Everything here is a pure server component: the numbers are baked into the HTML
// (no client JS, no hydration) so the projection data is fully crawlable and the
// pages stay CWV-clean. Colour comes from the design-system tokens (theme-aware)
// except the warming-stripe/diverging ramp, which is a deliberate data encoding.
import type { ReactNode } from "react";
import { anomalyColor, type ProjMetric, type SeasonChange, type Season } from "@/lib/climate-change-projection";
import { EN_DICT, fmt, type ClimateChangeDict } from "@/lib/seo/climate-change-i18n";
import { ScrubOverlay, type ScrubCol } from "@/components/ui/ScrubOverlay";
import { HoverTip } from "@/components/ui/chart-tooltip";
import { numRange } from "@/lib/i18n-punctuation";
import { fmtNum } from "@/lib/units";
import { BCP47, type PageLang } from "@/lib/seo/i18n-seo";
import { monthName } from "@/lib/seo/month-name";

export { anomalyColor };

/* --------------------------------- format ---------------------------------- */

// DAS DEZIMALTRENNZEICHEN GEHOERT DER SPRACHE. `toFixed` schreibt immer einen Punkt; auf
// /de/climate/<ort>/future stand deshalb "+1.8 °C" in der Kennzahlkachel, "10.4 °C" im
// Trajektorien-Tooltip und "Modelle +1.2 °C … +2.4 °C" in der Spannweite — mitten in einer
// Seite, deren uebriger Text durchweg das Komma benutzt. Das Vorzeichen bleibt handgesetzt
// (typografisches Minus U+2212); lokalisiert wird nur der ABSOLUTE Wert.
//
// `lang` steht VORN und ist Pflicht: die drei Helfer wurden an 15 Stellen gerufen, und eine
// per Vorgabewert still auf Englisch zu lassen waere genau der Fehler, der hier behoben wird.
const nz = (lang: string, v: number, digits: number): string =>
  fmtNum(Math.abs(v), BCP47[lang as PageLang] ?? "en", { minimumFractionDigits: digits, maximumFractionDigits: digits });
export const signed = (lang: string, v: number, digits = 1): string =>
  `${v > 0 ? "+" : v < 0 ? "−" : ""}${nz(lang, v, digits)}`;
const signedInt = (lang: string, v: number): string =>
  `${v > 0 ? "+" : v < 0 ? "−" : ""}${nz(lang, Math.round(v), 0)}`;
/** Eine Nachkommastelle unter 10, darueber gerundet — so bleibt "9.8 °C" genau und "312 mm"
 *  lesbar. Die Rundungsregel ist unveraendert, nur die Schreibweise ist jetzt die der Sprache. */
const num1 = (lang: string, v: number): string => (Math.abs(v) >= 10 ? nz(lang, Math.round(v), 0) : nz(lang, v, 1));

/** Sentiment of a change, for colour: warming/more-heat/less-cold reads "hot", the
 *  reverse "cold"; precip changes are neutral-informational. */
type Tone = "hot" | "cold" | "wet" | "dry" | "neutral";
const toneColor: Record<Tone, string> = {
  hot: "var(--color-hot)",
  cold: "var(--color-cold)",
  wet: "var(--color-info)",
  dry: "var(--color-warn)",
  neutral: "var(--color-m-neutral)",
};

/* --------------------------------- chips ----------------------------------- */

export function DeltaChip({ metric, unit, tone, lang, pct = false }: { metric: ProjMetric; unit: string; tone: Tone; lang: string; pct?: boolean }) {
  const value = pct && metric.pctChange != null ? `${signedInt(lang, metric.pctChange)} %` : `${signed(lang, metric.delta)}${unit}`;
  const color = metric.delta === 0 ? "var(--color-m-neutral)" : toneColor[tone];
  return (
    <span className="tnum inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold" style={{ color, background: `color-mix(in srgb, ${color} 14%, transparent)` }}>
      {value}
    </span>
  );
}

/** Small five-dot ensemble-agreement meter: how many of the models concur on the sign. */
export function AgreementMeter({ agreement, models, d = EN_DICT }: { agreement: number; models: number; d?: ClimateChangeDict }) {
  const filled = Math.round(agreement * 5);
  const pct = Math.round(agreement * 100);
  const consensus = fmt(d.ui.agreeTitle, { n: Math.round(agreement * models), total: models });
  return (
    <HoverTip
      className="inline-flex items-center gap-1"
      ariaLabel={consensus}
      tip={{ label: fmt(d.ui.agree, { pct }), value: consensus, accent: "var(--color-good)" }}
    >
      <span className="flex gap-0.5" aria-hidden>
        {Array.from({ length: 5 }, (_, i) => (
          <span key={i} className="h-1.5 w-1.5 rounded-full" style={{ background: i < filled ? "var(--color-good)" : "color-mix(in srgb, var(--color-m-neutral) 30%, transparent)" }} />
        ))}
      </span>
      <span className="text-[10px] text-ink-dim">{fmt(d.ui.agree, { pct })}</span>
    </HoverTip>
  );
}

/* ------------------------------- change card ------------------------------- */

export interface ChangeCardProps {
  label: string;
  sub: string;
  metric: ProjMetric;
  unit: string;
  tone: Tone;
  models: number;
  pct?: boolean;
  /** How to render the baseline/future numbers (default one decimal).
   *  Nimmt die SPRACHE als ersten Parameter — die Vorgabe `num1` und die beiden Varianten
   *  aus climate-change-content (`round`, `oneDp`) teilen dieselbe Signatur. */
  format?: (lang: string, v: number) => string;
  lang: string;
  d?: ClimateChangeDict;
}

/** A single indicator's baseline → future story: the two period values, the change
 *  chip, the model-spread range, and the ensemble-agreement meter. */
export function ChangeCard({ label, sub, metric, unit, tone, models, lang, pct = false, format = num1, d = EN_DICT }: ChangeCardProps) {
  return (
    <div className="inset-surface flex flex-col rounded-2xl p-4">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xs font-semibold text-ink-soft">{label}</span>
        <DeltaChip metric={metric} unit={unit} tone={tone} lang={lang} pct={pct} />
      </div>
      <div dir="ltr" className="mt-2 flex items-baseline gap-1.5">
        <span className="tnum text-lg font-semibold text-ink-soft">{format(lang, metric.baseline)}{unit}</span>
        <span className="text-ink-dim" aria-hidden>→</span>
        <span className="tnum text-2xl font-bold text-ink">{format(lang, metric.future)}{unit}</span>
      </div>
      <p className="mt-0.5 text-[11px] text-ink-soft">{sub}</p>
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/5 pt-2">
        {!pct ? (
          <span className="tnum text-[10px] text-ink-dim">
            {fmt(d.ui.modelsRange, { low: `${signed(lang, metric.deltaLow)}${unit}`, high: `${signed(lang, metric.deltaHigh)}${unit}` }, lang)}
          </span>
        ) : (
          <span className="text-[10px] text-ink-dim">{fmt(d.ui.baselineTag, { value: `${num1(lang, metric.baseline)}${unit}` }, lang)}</span>
        )}
        <AgreementMeter agreement={metric.agreement} models={models} d={d} />
      </div>
    </div>
  );
}

/* ---------------------------- warming stripes ------------------------------ */

/** The iconic "warming stripes": one vertical band per year, coloured by that year's
 *  temperature anomaly against the baseline mean. Pure SVG, fully server-rendered. */
export function WarmingStripes({ trajectory, baselineMean, lang, height = 56 }: { trajectory: Array<{ year: number; temp: number }>; baselineMean: number; lang: string; height?: number }) {
  if (!trajectory.length) return null;
  const first = trajectory[0].year;
  const last = trajectory[trajectory.length - 1].year;
  const span = Math.max(1, last - first);
  const w = 1000;
  const bw = w / (span + 1);
  // One hover column per year — the year, its annual-mean temperature and the anomaly
  // versus the baseline mean (the exact quantity the stripe's colour encodes).
  const cols: ScrubCol[] = trajectory.map((d) => {
    const anom = d.temp - baselineMean;
    const accent = anomalyColor(anom);
    return {
      xPct: ((d.year - first + 0.5) / (span + 1)) * 100,
      accent,
      content: { label: String(d.year), value: `${num1(lang, d.temp)} °C`, delta: `${signed(lang, anom)}°`, deltaColor: accent, accent },
    };
  });
  return (
    <ScrubOverlay cols={cols} ariaLabel={`Annual temperature anomaly stripes, ${first} to ${last}`}>
      <svg viewBox={`0 0 ${w} ${height}`} preserveAspectRatio="none" className="h-14 w-full rounded-lg" aria-hidden="true">
        {trajectory.map((d) => (
          <rect key={d.year} x={((d.year - first) / (span + 1)) * w} y={0} width={bw + 0.5} height={height} fill={anomalyColor(d.temp - baselineMean)} />
        ))}
      </svg>
    </ScrubOverlay>
  );
}

/* --------------------------- trajectory line chart ------------------------- */

/** SVG line of the ensemble-mean annual temperature, with the baseline and future
 *  period means drawn as reference bands. The 2021–2030 gap (not fetched) renders as a
 *  natural break because there are no points there. */
export function TrajectoryChart({
  trajectory,
  baselineMean,
  futureMean,
  lang,
  height = 220,
  d = EN_DICT,
}: {
  trajectory: Array<{ year: number; temp: number }>;
  baselineMean: number;
  futureMean: number;
  lang: string;
  height?: number;
  d?: ClimateChangeDict;
}) {
  if (trajectory.length < 2) return null;
  const w = 1000;
  const padL = 44, padR = 16, padT = 16, padB = 26;
  const years = trajectory.map((d) => d.year);
  const temps = trajectory.map((d) => d.temp);
  const minY = Math.floor(Math.min(...temps, baselineMean) - 0.5);
  const maxY = Math.ceil(Math.max(...temps, futureMean) + 0.5);
  const x0 = Math.min(...years), x1 = Math.max(...years);
  const sx = (yr: number) => padL + ((yr - x0) / Math.max(1, x1 - x0)) * (w - padL - padR);
  const sy = (t: number) => padT + (1 - (t - minY) / Math.max(1, maxY - minY)) * (height - padT - padB);

  // Split the polyline at year gaps > 3 so the 2021–2030 hole isn't bridged by a line.
  const segments: Array<Array<{ year: number; temp: number }>> = [];
  let cur: Array<{ year: number; temp: number }> = [];
  for (const d of trajectory) {
    if (cur.length && d.year - cur[cur.length - 1].year > 3) { segments.push(cur); cur = []; }
    cur.push(d);
  }
  if (cur.length) segments.push(cur);

  const ticks = [minY, Math.round((minY + maxY) / 2), maxY];

  // One hover column per plotted year — a tracking dot rides the curve (yPct) and the
  // chip reads the ensemble-mean temperature for that year.
  const cols: ScrubCol[] = trajectory.map((dp) => {
    const accent = anomalyColor(dp.temp - baselineMean);
    return {
      xPct: (sx(dp.year) / w) * 100,
      yPct: (sy(dp.temp) / height) * 100,
      accent,
      content: { label: String(dp.year), value: `${num1(lang, dp.temp)} °C`, accent },
    };
  });

  return (
    <ScrubOverlay cols={cols} ariaLabel={fmt(d.ui.trajektorieAria, { from: x0, to: x1, a: num1(lang, baselineMean), b: num1(lang, futureMean) }, lang)}>
    <svg viewBox={`0 0 ${w} ${height}`} className="w-full" aria-hidden="true">
      {/* baseline & future reference bands */}
      <line x1={padL} x2={w - padR} y1={sy(baselineMean)} y2={sy(baselineMean)} stroke="var(--color-cold)" strokeWidth={1} strokeDasharray="4 4" opacity={0.7} />
      <line x1={padL} x2={w - padR} y1={sy(futureMean)} y2={sy(futureMean)} stroke="var(--color-hot)" strokeWidth={1} strokeDasharray="4 4" opacity={0.7} />
      {ticks.map((t) => (
        <g key={t}>
          <text x={padL - 6} y={sy(t) + 3} textAnchor="end" className="fill-[var(--color-m-neutral)] text-[11px]" opacity={0.6}>{t}°</text>
        </g>
      ))}
      {[x0, Math.round((x0 + x1) / 2), x1].map((yr) => (
        <text key={yr} x={sx(yr)} y={height - 8} textAnchor="middle" className="fill-[var(--color-m-neutral)] text-[11px]" opacity={0.6}>{yr}</text>
      ))}
      {segments.map((seg, si) => (
        <polyline
          key={si}
          fill="none"
          stroke="url(#climGrad)"
          strokeWidth={2.5}
          strokeLinejoin="round"
          strokeLinecap="round"
          points={seg.map((d) => `${sx(d.year)},${sy(d.temp)}`).join(" ")}
        />
      ))}
      <defs>
        <linearGradient id="climGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="var(--color-cold)" />
          <stop offset="100%" stopColor="var(--color-hot)" />
        </linearGradient>
      </defs>
    </svg>
    </ScrubOverlay>
  );
}

/* ------------------------------ seasonal bars ------------------------------ */

/** Localised month-range label for a meteorological season, e.g. en "Dec–Feb", de "Dez–Feb".
 *  Uses Intl month names (Gregorian, per the app's language-independent latn convention), so
 *  no per-language translation of month abbreviations is needed. */
export function seasonLabels(lang: string): Record<Season, string> {
  const mon = (m0: number) => monthName(lang, m0, "short");
  const r = (a: number, b: number) => numRange(mon(a), mon(b), lang);
  return { DJF: r(11, 1), MAM: r(2, 4), JJA: r(5, 7), SON: r(8, 10) };
}

/** Horizontal bars of per-season warming (°C) — a compact "when does the warming land". */
export function SeasonWarmingBars({ seasons, labels, lang }: { seasons: SeasonChange[]; labels: Record<Season, string>; lang: string }) {
  const maxDelta = Math.max(0.1, ...seasons.map((s) => Math.abs(s.tempDelta)));
  return (
    <div className="space-y-2">
      {seasons.map((s) => (
        <div key={s.season} className="flex items-center gap-3">
          <span className="w-16 shrink-0 text-[11px] text-ink-dim">{labels[s.season]}</span>
          <HoverTip
            className="relative h-5 flex-1 overflow-hidden rounded bg-veil"
            ariaLabel={`${labels[s.season]} ${signed(lang, s.tempDelta)}°`}
            tip={{ label: labels[s.season], value: `${signed(lang, s.tempDelta)} °C`, accent: anomalyColor(s.tempDelta) }}
          >
            <div
              className="absolute inset-y-0 start-0 rounded"
              style={{ width: `${(Math.abs(s.tempDelta) / maxDelta) * 100}%`, background: anomalyColor(s.tempDelta) }}
            />
          </HoverTip>
          <span className="tnum w-12 shrink-0 text-end text-xs font-semibold text-ink">{signed(lang, s.tempDelta)}°</span>
        </div>
      ))}
    </div>
  );
}

/* --------------------------- model-spread range ---------------------------- */

/** Horizontal bar spanning the model range (deltaLow…deltaHigh) with the ensemble-mean
 *  marker — a compact "how much do the models disagree" visual for the deep pages. */
export function ModelRangeBar({ metric, unit, lang, d = EN_DICT }: { metric: ProjMetric; unit: string; lang: string; d?: ClimateChangeDict }) {
  const lo = Math.min(metric.deltaLow, 0);
  const hi = Math.max(metric.deltaHigh, 0);
  const span = Math.max(0.001, hi - lo);
  const pct = (v: number) => ((v - lo) / span) * 100;
  return (
    <div dir="ltr">
      <HoverTip
        className="relative h-6 rounded-full bg-veil"
        ariaLabel={fmt(d.ui.modelAgreeMeanLabel, { value: `${signed(lang, metric.delta)}${unit}` }, lang)}
        tip={{
          value: fmt(d.ui.modelAgreeMeanLabel, { value: `${signed(lang, metric.delta)}${unit}` }, lang),
          sub: fmt(d.ui.modelsRange, { low: `${signed(lang, metric.deltaLow)}${unit}`, high: `${signed(lang, metric.deltaHigh)}${unit}` }, lang),
          accent: "var(--color-hot)",
        }}
      >
        {/* zero reference */}
        <div className="absolute inset-y-0 w-px bg-white/20" style={{ left: `${pct(0)}%` }} />
        {/* range */}
        <div
          className="absolute inset-y-1.5 rounded-full"
          style={{ left: `${pct(metric.deltaLow)}%`, width: `${pct(metric.deltaHigh) - pct(metric.deltaLow)}%`, background: `color-mix(in srgb, ${toneColor.hot} 45%, transparent)` }}
        />
        {/* mean marker */}
        <div className="absolute inset-y-0 flex items-center" style={{ left: `${pct(metric.delta)}%` }}>
          <div className="h-4 w-1 -translate-x-1/2 rounded bg-[var(--color-hot)]" />
        </div>
      </HoverTip>
      <div className="mt-1 flex justify-between text-[10px] text-ink-dim">
        <span className="tnum">{signed(lang, metric.deltaLow)}{unit}</span>
        <span className="tnum font-semibold text-ink-soft">{fmt(d.ui.modelAgreeMeanLabel, { value: `${signed(lang, metric.delta)}${unit}` }, lang)}</span>
        <span className="tnum">{signed(lang, metric.deltaHigh)}{unit}</span>
      </div>
    </div>
  );
}

/* ------------------------------ compare bars ------------------------------- */

export interface CompareItem {
  label: string;
  baseline: number;
  future: number;
  unit?: string;
}

/** Paired baseline-vs-future bars for a set of indicators, sharing one scale — the
 *  "typical year now vs mid-century" comparison used on heat-risk / rainfall pages. */
export function CompareBars({ items, tone = "hot", d = EN_DICT }: { items: CompareItem[]; tone?: Tone; d?: ClimateChangeDict }) {
  const max = Math.max(1, ...items.flatMap((i) => [i.baseline, i.future]));
  const color = toneColor[tone];
  return (
    <div className="space-y-3">
      {items.map((it) => (
        <div key={it.label}>
          <div className="flex items-baseline justify-between text-xs">
            <span className="text-ink-soft">{it.label}</span>
            <span dir="ltr" className="tnum text-ink-dim">
              {Math.round(it.baseline)}{it.unit ?? ""} <span className="opacity-50">→</span> <span className="font-semibold text-ink">{Math.round(it.future)}{it.unit ?? ""}</span>
            </span>
          </div>
          <div className="mt-1 space-y-1">
            <HoverTip
              ariaLabel={`${d.ui.now} ${Math.round(it.baseline)}${it.unit ?? ""}`}
              tip={{ label: d.ui.now, value: `${Math.round(it.baseline)}${it.unit ?? ""}`, accent: "var(--color-m-neutral)" }}
            >
              <div className="h-2 rounded-full" style={{ width: `${Math.max(2, (it.baseline / max) * 100)}%`, background: "color-mix(in srgb, var(--color-m-neutral) 35%, transparent)" }} />
            </HoverTip>
            <HoverTip
              ariaLabel={`${d.ui.future} ${Math.round(it.future)}${it.unit ?? ""}`}
              tip={{ label: d.ui.future, value: `${Math.round(it.future)}${it.unit ?? ""}`, accent: color }}
            >
              <div className="h-2 rounded-full" style={{ width: `${Math.max(2, (it.future / max) * 100)}%`, background: color }} />
            </HoverTip>
          </div>
        </div>
      ))}
      <div className="flex gap-4 pt-1 text-[10px] text-ink-dim">
        <span className="inline-flex items-center gap-1"><span className="h-2 w-3 rounded-full" style={{ background: "color-mix(in srgb, var(--color-m-neutral) 35%, transparent)" }} /> {d.ui.now}</span>
        <span className="inline-flex items-center gap-1"><span className="h-2 w-3 rounded-full" style={{ background: color }} /> {d.ui.future}</span>
      </div>
    </div>
  );
}

/* --------------------------- seasonal precip bars -------------------------- */

/** Per-season precipitation % change as diverging bars (green wetter / amber drier),
 *  centred on a zero line — the seasonal-shift visual for the rainfall page. */
export function SeasonPrecipBars({ seasons, labels }: { seasons: SeasonChange[]; labels: Record<Season, string> }) {
  const maxPct = Math.max(10, ...seasons.map((s) => Math.abs(s.precipPct ?? 0)));
  return (
    <div className="space-y-2">
      {seasons.map((s) => {
        const pct = s.precipPct ?? 0;
        const wetter = pct >= 0;
        return (
          <div key={s.season} className="flex items-center gap-3">
            <span className="w-16 shrink-0 text-[11px] text-ink-dim">{labels[s.season]}</span>
            <HoverTip
              className="relative h-5 flex-1"
              ariaLabel={`${labels[s.season]} ${pct > 0 ? "+" : ""}${pct}%`}
              tip={{ label: labels[s.season], value: `${pct > 0 ? "+" : ""}${pct} %`, accent: wetter ? "var(--color-info)" : "var(--color-warn)" }}
            >
              <div className="absolute inset-y-0 left-1/2 w-px bg-white/20" />
              <div
                className="absolute inset-y-0.5 rounded"
                style={{
                  left: wetter ? "50%" : `${50 - (Math.abs(pct) / maxPct) * 50}%`,
                  width: `${(Math.abs(pct) / maxPct) * 50}%`,
                  background: wetter ? "var(--color-info)" : "var(--color-warn)",
                }}
              />
            </HoverTip>
            <span className="tnum w-12 shrink-0 text-end text-xs font-semibold text-ink">{pct > 0 ? "+" : ""}{pct}%</span>
          </div>
        );
      })}
    </div>
  );
}

/* -------------------------------- section ---------------------------------- */

/** Consistent glass section wrapper for the climate-change pages. */
export function Panel({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="rounded-3xl glass p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-semibold text-ink">{title}</h2>
        {aside}
      </div>
      <div className="mt-3">{children}</div>
    </section>
  );
}

export { toneColor };
export type { Tone };
