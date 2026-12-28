"use client";

import { Notice } from "@/components/ui/Notice";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, m as motion, useReducedMotion } from "framer-motion";
import { area as d3area, curveMonotoneX, line as d3line } from "d3-shape";
import { Droplet, Layers, Sparkles } from "lucide-react";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { numRange, wideRange } from "@/lib/i18n-punctuation";
import { useLongrange } from "@/lib/hooks";
import { confidenceBand, trendWord, trimToSentence, WET_DAY_MM, type ConeDay, type Longrange, type LrDay } from "@/lib/longrange";
import { countAtLeast, dryRuns, longestRun, planableDays, temperaturePhases, wetRuns, type Phase, type Run } from "@/lib/longrange-phases";
import { fmtNum, fmtTemp, tempColor, tempInk } from "@/lib/units";
import { dtf } from "@/lib/intl-cache";
import { ACCENTS, BRAND, tint } from "@/lib/colors";
import { cn } from "@/lib/cn";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { WeatherIcon } from "@/components/ui/WeatherIcon";
import { kindAccent, localizedCondition, weatherKind } from "@/lib/weather-codes";
import { Gauge } from "@/components/ui/Gauge";
import { CountUp } from "@/components/ui/CountUp";
import { BarSeries } from "@/components/ui/BarSeries";
import { TOOLTIP_BOX, TooltipCard } from "@/components/ui/chart-tooltip";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/ErrorState";
import { StaleBadge } from "@/components/ui/StaleBadge";

type T = (k: string) => string;
const EASE = [0.2, 0.8, 0.2, 1] as const;
const n0 = (v: number, tag: string) => fmtNum(Math.round(v) + 0, tag);

export function LongrangeView() {
  const { place, units } = useLocation();
  const { t, tag, code } = useLocale();
  const { data: lr, loading, error, retry, staleTs } = useLongrange(place.latitude, place.longitude);

  if (loading) {
    return (
      <div className="space-y-4 sm:space-y-5">
        <Skeleton className="h-20 rounded-3xl glass" />
        <Skeleton className="h-64 rounded-3xl glass" />
        <Skeleton className="h-72 rounded-3xl glass" />
        <Skeleton className="h-44 rounded-3xl glass" />
        <Skeleton className="h-40 rounded-3xl glass" />
      </div>
    );
  }
  if (error || !lr) return <ErrorState onRetry={retry} examplePlace={place} />;

  return (
    <div className="space-y-4 sm:space-y-5">
      {staleTs != null && (
        <div className="flex justify-end">
          <StaleBadge ts={staleTs} />
        </div>
      )}
      <SkillBanner lr={lr} t={t} tag={tag} />
      <Spine lr={lr} units={units} t={t} tag={tag} />
      {lr.cone.length > 0 ? (
        <ConfidenceCone lr={lr} units={units} t={t} tag={tag} />
      ) : (
        <GlassCard edge="ring">
          <CardLabel>{t("lr.cone")}</CardLabel>
          <p className="mt-3 text-sm text-ink-dim">{t("lr.noCone")}</p>
        </GlassCard>
      )}
      {lr.precipProb.length > 0 && <PrecipProb lr={lr} units={units} t={t} tag={tag} />}
      {/* Keyed by coordinate so a place switch REMOUNTS the AI narrative — its
          state resets (no stale summary for the previous place) and any in-flight
          copilot request from the old place is abandoned on unmount. */}
      <Narrative key={`${place.latitude},${place.longitude}`} lr={lr} place={place} units={units} t={t} tag={tag} code={code} />
      <Notice>{t("lr.disclaimer")}</Notice>
    </div>
  );
}

/* ------------------------------- skill banner ------------------------------ */

function SkillBanner({ lr, t, tag }: { lr: Longrange; t: T; tag: string }) {
  const reduce = useReducedMotion();
  const band = confidenceBand(lr.confidence);
  const color = band === "high" ? ACCENTS.good : band === "mid" ? ACCENTS.mod : ACCENTS.warn;
  const bandWord = t(`lr.conf${band === "high" ? "High" : band === "mid" ? "Mid" : "Low"}`);
  const pct = Math.round(lr.confidence * 100);
  const pulse = (delay: number) => (reduce ? undefined : { animate: { opacity: [1, 0.45, 1], scale: [1, 1.3, 1] }, transition: { repeat: Infinity, duration: 2.4, delay, ease: "easeInOut" as const } });
  const fmtDay = (iso: string) => dtf(tag, { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
  // One shared day scale for both sources: the deterministic run to its last day, the ensemble to
  // its last day with real members (the mapper cuts the empty tail), the skill horizon marked on it.
  const total = Math.max(lr.days.length, lr.cone.length, 1);
  const detPct = (lr.days.length / total) * 100;
  const ensPct = (lr.cone.length / total) * 100;
  const skillPct = Math.min(100, (lr.skillHorizonDay / total) * 100);
  const firstDate = lr.days[0]?.date ?? lr.cone[0]?.date;
  const skillDate = lr.days[lr.skillHorizonDay]?.date ?? lr.cone[lr.skillHorizonDay]?.date;
  const lastDet = lr.days[lr.days.length - 1]?.date;
  const lastDate = lr.cone.length > lr.days.length ? lr.cone[lr.cone.length - 1]?.date : lastDet;
  return (
    <GlassCard className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1" style={{ background: tint(ACCENTS.good, 12), boxShadow: `inset 0 0 0 1px ${tint(ACCENTS.good, 28)}` }}>
            <motion.span className="size-2 rounded-full" style={{ background: ACCENTS.good }} {...pulse(0)} />
            <span className="font-medium text-ink-soft">{t("lr.deterministic")}</span>
          </span>
          {lr.cone.length > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1" style={{ background: tint(BRAND, 12), boxShadow: `inset 0 0 0 1px ${tint(BRAND, 28)}` }}>
              <motion.span className="size-2 rounded-full" style={{ background: BRAND }} {...pulse(1.2)} />
              <span className="font-medium text-ink-soft">{t("lr.ensemble")}</span>
            </span>
          )}
        </div>
        <div className="mt-4" dir="ltr" aria-hidden="true">
          <div className="relative h-2.5 rounded-full" style={{ background: tint(BRAND, 8) }}>
            {lr.cone.length > 0 && (
              <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${ensPct}%`, background: `linear-gradient(90deg, ${tint(BRAND, 55)}, ${tint(BRAND, 22)})` }} />
            )}
            <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${detPct}%`, background: `linear-gradient(90deg, ${ACCENTS.good}, ${tint(ACCENTS.good, 40)})` }} />
            <div className="absolute -inset-y-1 w-0.5 -translate-x-1/2 rounded-full" style={{ left: `${skillPct}%`, background: BRAND }} />
          </div>
          <div className="tnum relative mt-1.5 h-3.5 text-[10px] text-ink-dim">
            {firstDate && <span className="absolute left-0">{fmtDay(firstDate)}</span>}
            {skillDate && (
              <span className="absolute -translate-x-1/2 whitespace-nowrap font-semibold" style={{ left: `${skillPct}%`, color: BRAND }}>{fmtDay(skillDate)}</span>
            )}
            {lastDet && lr.cone.length > lr.days.length + 4 && (
              <span className="absolute hidden -translate-x-1/2 whitespace-nowrap sm:inline" style={{ left: `${detPct}%` }}>{fmtDay(lastDet)}</span>
            )}
            {lastDate && <span className="absolute right-0 whitespace-nowrap">{fmtDay(lastDate)}</span>}
          </div>
        </div>
      </div>
      {lr.cone.length > 0 && (
        <div className="flex items-center gap-3 sm:border-s sm:border-veil-strong sm:ps-6">
          <Gauge value={pct} max={100} color={color} size={72} thickness={7} label={fmtNum(pct, tag)} labelNode={<CountUp value={pct} format={(v) => fmtNum(Math.round(v), tag)} />} sublabel={bandWord} name={t("lr.confidence")} tip={{ label: t("lr.confidence"), value: `${fmtNum(pct, tag)} % · ${bandWord}`, sub: `${t("lr.spread")} ${n0(lr.meanSpreadK, tag)} K`, accent: color }} />
          <div className="min-w-0 text-xs leading-relaxed">
            <div className="text-[11px] font-medium text-ink-dim">{t("lr.confidence")}</div>
            <div className="font-semibold" style={{ color }}>{bandWord}</div>
            <div className="tnum text-ink-dim">⌀ {t("lr.spread")} {n0(lr.meanSpreadK, tag)} K</div>
            {lr.members > 0 && <div className="tnum text-ink-dim">{t("lr.members").replace("{n}", fmtNum(lr.members, tag))}</div>}
          </div>
        </div>
      )}
    </GlassCard>
  );
}

/* ------------------------------- Abschnitte -------------------------------- */

/**
 * Was die sechzehn Balken als GESTALT sagen: waermere und kuehlere Strecken, die laengste
 * nasse und die laengste trockene. Wer auf eine Langfristprognose schaut, sucht nicht den Wert
 * des elften Tages - er sucht, ab wann es kippt. Das musste der Leser bisher selbst
 * zusammensetzen, obwohl beide Reihen (tmean, precipProb) laengst da lagen.
 *
 * Das Band liegt auf derselben Tagesachse wie die Balken darueber, damit ein Abschnitt an der
 * Stelle sitzt, die er meint; die Chips nennen ihn in Worten, und dieselben Worte stehen als
 * vorgelesener Satz da - eine Farbstrecke allein ist fuer einen Screenreader nichts.
 */
// Kein `units`: die Chips nennen Differenzen in K, und eine Differenz ist in K und °C
// dieselbe Zahl — in °F umzurechnen waere genau der Fehler, den lr.fallback schon einmal hatte.
function PhaseStrip({ days, t, tag }: { days: LrDay[]; t: T; tag: string }) {
  const n = days.length;
  const phases = useMemo(() => temperaturePhases(days.map((d) => d.tmean)), [days]);
  const wet = useMemo(() => longestRun(wetRuns(days.map((d) => d.precipProb))), [days]);
  const dry = useMemo(() => longestRun(dryRuns(days.map((d) => d.precipProb))), [days]);
  if (n === 0 || (phases.length === 0 && !wet && !dry)) return null;

  const fmtDay = (iso: string) => dtf(tag, { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
  const span = (from: number, to: number) => (from === to ? fmtDay(days[from].date) : wideRange(fmtDay(days[from].date), fmtDay(days[to].date), tag));
  // Ein Temperaturabschnitt traegt die Farbe seiner eigenen Mitteltemperatur, keine Signalfarbe:
  // "warm" heisst hier waermer ALS DIESE ZWEI WOCHEN, nicht heiss.
  const phaseColor = (ph: Phase) => tempColor(days.slice(ph.from, ph.to + 1).reduce((s2, d) => s2 + d.tmean, 0) / (ph.to - ph.from + 1));
  const kindWord = (ph: Phase) => (ph.kind === "warm" ? t("lr.warmPhase") : t("lr.coldPhase"));
  const deltaStr = (k: number) => `${k >= 0 ? "+" : ""}${fmtNum(Math.round(k * 10) / 10, tag, { maximumFractionDigits: 1 })} K`;
  const runChip = (r: Run, wetRun: boolean) => (
    <span
      className="tnum inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold"
      style={{ background: tint(wetRun ? ACCENTS.info : ACCENTS.mod, 12), color: wetRun ? ACCENTS.info : ACCENTS.mod }}
    >
      <Droplet className="size-3" aria-hidden="true" />
      {wetRun ? t("lr.wetRun") : t("lr.dryRun")} {span(r.from, r.to)} · {fmtNum(r.meanProb, tag)} %
    </span>
  );

  const spoken = [
    ...phases.map((ph) => `${kindWord(ph)} ${span(ph.from, ph.to)} ${deltaStr(ph.deltaK)}`),
    ...(wet ? [`${t("lr.wetRun")} ${span(wet.from, wet.to)} ${fmtNum(wet.meanProb, tag)} %`] : []),
    ...(dry ? [`${t("lr.dryRun")} ${span(dry.from, dry.to)} ${fmtNum(dry.meanProb, tag)} %`] : []),
  ].join(". ");

  return (
    <div className="mt-4">
      <div className="text-[11px] font-medium text-ink-dim">{t("lr.phases")}</div>
      {phases.length > 0 && (
        <div className="mt-1.5 flex gap-1.5" dir="ltr" aria-hidden="true">
          {/* Dieselbe Randspalte wie Achse und Balken darueber, damit die Strecken senkrecht
              unter den Tagen liegen, die sie meinen. */}
          <div className="w-9 shrink-0" />
          <div className="relative h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-veil">
            {phases.map((ph) => (
              <span
                key={`${ph.kind}-${ph.from}`}
                className="absolute inset-y-0 rounded-full"
                style={{ left: `${(ph.from / n) * 100}%`, width: `${((ph.to - ph.from + 1) / n) * 100}%`, background: phaseColor(ph) }}
              />
            ))}
          </div>
        </div>
      )}
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {phases.map((ph) => (
          <span
            key={`${ph.kind}-${ph.from}`}
            className="tnum inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold"
            style={{ background: tint(phaseColor(ph), 14), color: tempInk(days[ph.from].tmean) }}
          >
            {kindWord(ph)} {span(ph.from, ph.to)}
            <span className="font-medium opacity-80">{deltaStr(ph.deltaK)}</span>
          </span>
        ))}
        {wet && runChip(wet, true)}
        {dry && runChip(dry, false)}
      </div>
      <p className="sr-only">{`${t("lr.phases")}: ${spoken}`}</p>
    </div>
  );
}

/* --------------------------- 16-day deterministic spine -------------------- */

function Spine({ lr, units, t, tag }: { lr: Longrange; units: "metric" | "imperial"; t: T; tag: string }) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  const selectionId = useId();
  const days = lr.days;
  if (days.length === 0) return null; // guard: no spine → no Infinity-based geometry
  const lo = Math.min(...days.map((d) => d.tmin));
  const hi = Math.max(...days.map((d) => d.tmax));
  const span = hi - lo || 1;
  const height = 150;
  const yFrac = (v: number) => Math.max(0, Math.min(1, (v - lo) / span));
  const at = (iso: string) => new Date(`${iso}T00:00:00Z`);
  const fmtDay = (iso: string) => dtf(tag, { day: "numeric", month: "short", timeZone: "UTC" }).format(at(iso));
  const fmtWd = (iso: string) => dtf(tag, { weekday: "short", timeZone: "UTC" }).format(at(iso));
  const fmtDn = (iso: string) => dtf(tag, { day: "numeric", timeZone: "UTC" }).format(at(iso));
  const skillFrac = Math.min(1, lr.skillHorizonDay / days.length);
  const selectedIndex = Math.min(hover ?? 0, days.length - 1);
  const selected = days[selectedIndex];
  const selectedRange = numRange(fmtTemp(selected.tmin, units, true, tag), fmtTemp(selected.tmax, units, true, tag), tag);
  const selectedText = [fmtWd(selected.date), fmtDay(selected.date), selectedRange, localizedCondition(selected.weatherCode, tag)].join(", ");

  // Achse und Extrempunkte (Befund vom 31.08.2026: ohne Skala liess sich nichts ablesen). Ab sm
  // traegt jeder Balken seine beiden Werte; auf dem Handy nur die Extreme, sonst waere es unlesbar.
  const ticks = [hi, lo + span / 2, lo];
  const warmestIdx = days.reduce((best, d, i) => (d.tmax > days[best].tmax ? i : best), 0);
  const coldestIdx = days.reduce((best, d, i) => (d.tmin < days[best].tmin ? i : best), 0);
  const pick = (e: { clientX: number; currentTarget: Element }) => {
    const r = e.currentTarget.getBoundingClientRect();
    const frac = Math.max(0, Math.min(0.9999, (e.clientX - r.left) / r.width));
    setHover(Math.floor(frac * days.length));
  };

  return (
    <GlassCard edge="ring">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <CardLabel>{t("lr.spine")}</CardLabel>
        <span className="tnum inline-flex items-center gap-2 rounded-full bg-veil px-2.5 py-1 text-[11px] font-semibold" dir="ltr">
          <span style={{ color: tempInk(lo) }}>↓ {fmtTemp(lo, units, true, tag)}</span>
          <span style={{ color: tempInk(hi) }}>↑ {fmtTemp(hi, units, true, tag)}</span>
        </span>
      </div>
      <span id={selectionId} className="sr-only">{selectedText}</span>
      <div className="mt-6 flex items-stretch gap-1.5" dir="ltr">
        {/* Y-Achse. Ausserhalb des Diagramm-Elements, damit die Zeiger-Rechnung darin
            (clientX - left) / width unveraendert auf die Tage abbildet. */}
        <div className="relative w-9 shrink-0" aria-hidden="true" style={{ height }}>
          {ticks.map((v, i) => (
            <span key={i} className="tnum absolute end-0 -translate-y-1/2 text-[10px] leading-none text-ink-dim" style={{ top: `${(i / (ticks.length - 1)) * 100}%` }}>
              {fmtTemp(v, units, true, tag)}
            </span>
          ))}
        </div>
        <div
          className="relative flex flex-1 cursor-crosshair items-end gap-px outline-none focus-visible:ring-2 focus-visible:ring-brand"
          style={{ height, touchAction: "pan-y" }}
          role="slider"
          aria-label={t("lr.spine")}
          aria-valuemin={1}
          aria-valuemax={days.length}
          aria-valuenow={selectedIndex + 1}
          aria-valuetext={selectedText}
          aria-describedby={selectionId}
          tabIndex={0}
          onPointerMove={pick}
          onPointerDown={pick}
          onPointerLeave={() => setHover(null)}
          onBlur={() => setHover(null)}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowUp") { setHover((h) => Math.min(days.length - 1, (h ?? 0) + 1)); e.preventDefault(); }
            else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { setHover((h) => Math.max(0, (h ?? 0) - 1)); e.preventDefault(); }
            else if (e.key === "Home") { setHover(0); e.preventDefault(); }
            else if (e.key === "End") { setHover(days.length - 1); e.preventDefault(); }
            else if (e.key === "Escape") setHover(null);
          }}
        >
          {ticks.map((_, i) => (
            <div key={`grid-${i}`} className="pointer-events-none absolute inset-x-0 border-t border-veil-strong" style={{ top: `${(i / (ticks.length - 1)) * 100}%` }} aria-hidden="true" />
          ))}
          {/* Past the skill horizon: a hatched zone behind the bars and a dashed line in both themes. */}
          {skillFrac < 1 && (
            <>
              <div className="pointer-events-none absolute -inset-y-2 right-0 rounded-e-lg" style={{ left: `${skillFrac * 100}%`, background: `repeating-linear-gradient(135deg, ${tint(BRAND, 10)} 0 1px, transparent 1px 7px)` }} aria-hidden="true" />
              <div className="pointer-events-none absolute -inset-y-2 border-l border-dashed" style={{ left: `${skillFrac * 100}%`, borderColor: tint(BRAND, 60) }} aria-hidden="true" />
            </>
          )}
          {days.map((d, i) => {
            const top = (1 - yFrac(d.tmax)) * 100;
            const bottom = (1 - yFrac(d.tmin)) * 100;
            const active = hover === i;
            return (
              <div key={d.date} className="relative h-full flex-1">
                <motion.div
                  className="absolute left-1/2 w-[62%] max-w-7 -translate-x-1/2 rounded-full"
                  style={{
                    top: `${top}%`,
                    bottom: `${100 - bottom}%`,
                    transformOrigin: "bottom",
                    background: `linear-gradient(180deg, ${tempColor(d.tmax)}, ${tempColor(d.tmin)})`,
                    opacity: hover !== null && !active ? 0.4 : d.beyondSkill ? 0.55 : 1,
                    boxShadow: active ? `0 0 0 2px ${tint(tempColor(d.tmean), 45)}, 0 8px 18px -8px ${tempColor(d.tmean)}` : undefined,
                  }}
                  initial={reduce ? false : { scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.5, delay: reduce ? 0 : Math.min(i * 0.02, 0.3), ease: EASE }}
                />
                <span
                  className={cn("tnum pointer-events-none absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] leading-none", i === warmestIdx ? "font-semibold text-ink" : "hidden font-medium text-ink-dim sm:block")}
                  style={{ top: `calc(${top}% - 13px)` }}
                >
                  {fmtTemp(d.tmax, units, true, tag)}
                </span>
                <span
                  className={cn("tnum pointer-events-none absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] leading-none", i === coldestIdx ? "font-semibold text-ink" : "hidden font-medium text-ink-dim sm:block")}
                  style={{ top: `calc(${bottom}% + 4px)` }}
                >
                  {fmtTemp(d.tmin, units, true, tag)}
                </span>
              </div>
            );
          })}
          <AnimatePresence>
            {hover !== null && days[hover] && (
              <motion.div
                key="spine-tip"
                className={cn(TOOLTIP_BOX, "top-0 -translate-x-1/2")}
                style={{ left: `${Math.max(12, Math.min(88, ((hover + 0.5) / days.length) * 100))}%` }}
                initial={reduce ? false : { opacity: 0, y: 4, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.14, ease: EASE }}
                aria-hidden="true"
              >
                <div className="flex items-center gap-1.5">
                  <span className="size-1.5 shrink-0 rounded-full" style={{ background: tempColor(days[hover].tmax), boxShadow: `0 0 6px ${tempColor(days[hover].tmax)}` }} />
                  <span className="text-[10px] font-medium tabular-nums leading-none text-ink-dim">{fmtWd(days[hover].date)} {fmtDay(days[hover].date)}</span>
                </div>
                <div className="tnum mt-0.5 flex items-center gap-2 text-[12px] font-semibold leading-tight">
                  <span style={{ color: tempInk(days[hover].tmax) }}>↑{fmtTemp(days[hover].tmax, units, true, tag)}</span>
                  <span style={{ color: tempInk(days[hover].tmin) }}>↓{fmtTemp(days[hover].tmin, units, true, tag)}</span>
                </div>
                <div className="tnum mt-0.5 flex items-center gap-1 text-[10px] font-medium leading-tight text-ink-soft">
                  <Droplet className="size-3" style={{ color: ACCENTS.info }} aria-hidden="true" />
                  {fmtNum(Math.round(days[hover].precipProb), tag)} %
                </div>
                <div className="mt-0.5 flex items-center gap-1 text-[10px] font-medium leading-tight text-ink-soft">
                  <WeatherIcon code={days[hover].weatherCode} className="size-3" style={{ color: kindAccent(weatherKind(days[hover].weatherCode)) }} aria-hidden="true" />
                  {localizedCondition(days[hover].weatherCode, tag)}
                </div>
                {days[hover].beyondSkill && <div className="mt-0.5 text-[10px] font-medium leading-tight text-ink-soft">{t("lr.ensemble")}</div>}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      {/* Tagesachse: ab sm Wochentag + Tag je Balken, auf dem Handy jeder dritte Tag. */}
      <div className="mt-5 flex gap-1.5" dir="ltr">
        <div className="w-9 shrink-0" />
        {/* min-w-0: without it this row grows to the width of sixteen unwrapped date labels and
            runs off the card on a phone (measured 14.09.2026 at 375 px). */}
        <div className="flex min-w-0 flex-1 gap-px">
          {days.map((d, i) => (
            <div key={d.date} className={cn("min-w-0 flex-1 whitespace-nowrap text-center leading-tight", (i % 3 !== 0 || i > days.length - 3) && "max-sm:invisible")}>
              <div className={cn("hidden text-[10px] sm:block", hover === i ? "text-ink" : "text-ink-dim")}>{fmtWd(d.date)}</div>
              <div className={cn("tnum text-[10px] font-medium", hover === i ? "text-ink" : "text-ink-soft")}>
                <span className="sm:hidden">{fmtDay(d.date)}</span>
                <span className="hidden sm:inline lg:hidden">{fmtDn(d.date)}</span>
                <span className="hidden lg:inline">{i === 0 || d.date.endsWith("-01") ? fmtDay(d.date) : fmtDn(d.date)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* Das Wetterbild des Tages. weatherCode lag seit jeher im Datensatz (LrDay.weatherCode)
          und wurde nirgends gezeichnet - die Ansicht sprach ueber sechzehn Tage, ohne zu sagen,
          ob einer davon ein Regentag ist. Die Farbe kommt aus derselben Tabelle wie ueberall
          sonst (kindAccent), das Wort steht im Tooltip und im title. Auf dem Handy jeder dritte
          Tag, wie bei der Datumsachse darueber - sechzehn Symbole nebeneinander waeren auf
          320 px je 9 px breit. */}
      <div className="mt-2 flex items-center gap-1.5" dir="ltr">
        <div className="w-9 shrink-0" />
        <div className="flex min-w-0 flex-1 items-center gap-px">
          {days.map((d, i) => (
            <div key={d.date} className={cn("flex min-w-0 flex-1 justify-center", i % 3 !== 0 && "max-sm:invisible")}>
              <WeatherIcon
                code={d.weatherCode}
                className="size-3.5 shrink-0 sm:size-4"
                style={{ color: kindAccent(weatherKind(d.weatherCode)), opacity: hover !== null && hover !== i ? 0.4 : d.beyondSkill ? 0.6 : 1 }}
                aria-hidden="true"
              />
            </div>
          ))}
        </div>
      </div>
      {/* Regenwahrscheinlichkeit je Tag: ab sm als Zahl, auf dem Handy als Mini-Balken. */}
      <div className="mt-2 flex items-center gap-1.5" dir="ltr" aria-hidden="true">
        <div className="flex w-9 shrink-0 justify-end" title={t("lr.precipProb")}>
          <Droplet className="size-3" style={{ color: ACCENTS.info }} />
        </div>
        <div className="flex min-w-0 flex-1 items-center gap-px">
          {days.map((d) => {
            const p = Math.max(0, Math.min(100, d.precipProb));
            const c = p >= 60 ? BRAND : p >= 30 ? ACCENTS.info : tint(ACCENTS.info, 45);
            return (
              <div key={d.date} className="flex min-w-0 flex-1 justify-center">
                <span className={cn("tnum hidden text-[10px] sm:block", p >= 30 ? "font-semibold" : "text-ink-dim")} style={p >= 30 ? { color: c } : undefined}>{fmtNum(Math.round(p), tag)}%</span>
                <span className="block h-1 w-[62%] overflow-hidden rounded-full sm:hidden" style={{ background: tint(ACCENTS.info, 14) }}>
                  <span className="block h-full rounded-full" style={{ width: `${p}%`, background: c }} />
                </span>
              </div>
            );
          })}
        </div>
      </div>
      {/* Die Balken sind ein Bild mit einem aria-label ("16-Tage-Verlauf") und sonst nichts.
          Hier stehen dieselben Tage als Liste - Datum, Spanne, Bedingung -, damit ein
          Screenreader den Verlauf durchgehen kann statt nur seinen Titel zu hoeren. */}
      <ul className="sr-only">
        {days.map((d) => (
          <li key={d.date}>
            {`${fmtWd(d.date)} ${fmtDay(d.date)}: ${numRange(fmtTemp(d.tmin, units, true, tag), fmtTemp(d.tmax, units, true, tag), tag)}, ${localizedCondition(d.weatherCode, tag)}, ${t("lr.precipProb")} ${fmtNum(Math.round(d.precipProb), tag)} %`}
          </li>
        ))}
      </ul>
      <PhaseStrip days={days} t={t} tag={tag} />
      <div className="mt-3 flex items-center gap-2 text-[11px] text-ink-dim">
        <span className="h-3 w-4 shrink-0 rounded-sm border border-dashed" style={{ borderColor: tint(BRAND, 60), background: `repeating-linear-gradient(135deg, ${tint(BRAND, 18)} 0 1px, transparent 1px 4px)` }} aria-hidden="true" />
        {t("lr.skillHorizon").replace("{d}", fmtNum(lr.skillHorizonDay, tag))}
      </div>
    </GlassCard>
  );
}

/* ----------------------------- confidence cone ----------------------------- */

/** Breite des 80-%-Bandes, ab der eine Tagesangabe fuer eine Planung nichts mehr hergibt.
 *  6 K ist bewusst grosszuegig: bei 6 K zwischen P10 und P90 kann ein Tag noch "mild" oder
 *  "kuehl" heissen, aber keine Zahl mehr tragen. */
const PLANABLE_SPREAD_K = 6;

/** Axis step for a temperature span: a handful of round gridlines, never a crowd. */
const niceStep = (span: number) => (span <= 8 ? 2 : span <= 20 ? 5 : 10);

function ConfidenceCone({ lr, units, t, tag }: { lr: Longrange; units: "metric" | "imperial"; t: T; tag: string }) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  const selectionId = useId();
  const W = 1000;
  const H = 240;
  const PAD = 10;
  const cone = lr.cone;
  const N = cone.length;
  if (N === 0) return null;
  const selectedIndex = Math.min(hover ?? 0, N - 1);
  const selected = cone[selectedIndex];
  const conv = (c: number) => (units === "imperial" ? c * 1.8 + 32 : c);
  const all = cone.flatMap((c) => [conv(c.p10), conv(c.p90)]);
  const step = niceStep(Math.max(...all) - Math.min(...all));
  const lo = Math.floor(Math.min(...all) / step) * step;
  const hi = Math.max(lo + step, Math.ceil(Math.max(...all) / step) * step);
  const span = hi - lo;
  const xFrac = (i: number) => (N > 1 ? i / (N - 1) : 0.5);
  const x = (i: number) => xFrac(i) * W;
  const y = (v: number) => PAD + (1 - (v - lo) / span) * (H - PAD * 2);
  const yPct = (v: number) => (y(v) / H) * 100;
  const yTicks: number[] = [];
  for (let v = lo; v <= hi + 1e-9; v += step) yTicks.push(v);

  // The SVG stretches to the box (preserveAspectRatio="none", non-scaling strokes); every label,
  // dot and gridline is HTML positioned by the same percentages, so nothing distorts on a phone.
  const bandPts = cone.map((c, i) => ({ i, lo: conv(c.p10), hi: conv(c.p90) }));
  const areaGen = d3area<{ i: number; lo: number; hi: number }>().x((d) => x(d.i)).y0((d) => y(d.lo)).y1((d) => y(d.hi)).curve(curveMonotoneX);
  const lineOf = (k: "p10" | "p50" | "p90") => d3line<ConeDay>().x((_, i) => x(i)).y((c) => y(conv(c[k]))).curve(curveMonotoneX)(cone) ?? "";
  const bandPath = areaGen(bandPts) ?? "";

  const fmtDay = (iso: string) => dtf(tag, { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
  const selectedRange = numRange(fmtTemp(selected.p10, units, true, tag), fmtTemp(selected.p90, units, true, tag), tag);
  const selectedText = [
    fmtDay(selected.date),
    t("lr.likely") + " " + fmtTemp(selected.p50, units, true, tag),
    t("lr.range80") + " " + selectedRange,
  ].join(", ");
  // Weekly date ticks plus the last day (a weekly tick too close to it is dropped).
  const xTicks = [...new Set([0, 7, 14, 21, 28].filter((i) => i === 0 || i < N - 3).concat(N - 1))];
  const skillIdx = lr.skillHorizonDay < N - 1 ? lr.skillHorizonDay : null;
  // Der Guete-Horizont ist eine feste Modellzahl (Tag 10) - er sagt, wo der deterministische
  // Lauf endet, nicht, wie weit DIESE Lage tragbar ist. Ein ruhiges Hoch haelt den Kegel zwei
  // Wochen schmal, eine Umstellung sprengt ihn nach vier Tagen. Das stand in den Quantilen und
  // wurde nie ausgesprochen.
  const planable = planableDays(cone.map((c) => c.p90 - c.p10), PLANABLE_SPREAD_K);
  const planIdx = planable > 0 && planable < N ? planable - 1 : null;
  const last = cone[N - 1];
  const ariaLabel =
    `${t("lr.cone")}: ${t("lr.likely")} ${n0(conv(cone[0].p50), tag)}° → ${n0(conv(last.p50), tag)}°, ` +
    `${t("lr.range80")} ${numRange(n0(conv(last.p10), tag), n0(conv(last.p90), tag), tag)}°, ⌀ ${t("lr.spread")} ${n0(lr.meanSpreadK, tag)} K`;

  // Week-by-week read-out of the cone: the real numbers behind the shape.
  const avg = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;
  const gLo = Math.min(...cone.map((c) => c.p10));
  const gHi = Math.max(...cone.map((c) => c.p90));
  const gPct = (v: number) => ((v - gLo) / (gHi - gLo || 1)) * 100;
  const weeks: Array<{ from: string; to: string; med: number; lo: number; hi: number; spread: number }> = [];
  for (let s = 0; s < N; s += 7) {
    const seg = cone.slice(s, s + 7);
    weeks.push({
      from: seg[0].date,
      to: seg[seg.length - 1].date,
      med: avg(seg.map((c) => c.p50)),
      lo: Math.min(...seg.map((c) => c.p10)),
      hi: Math.max(...seg.map((c) => c.p90)),
      spread: avg(seg.map((c) => c.p90 - c.p10)),
    });
  }

  const pick = (e: { clientX: number; currentTarget: Element }) => {
    const r = e.currentTarget.getBoundingClientRect();
    const frac = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    setHover(Math.round(frac * (N - 1)));
  };
  const chip = "tnum inline-flex items-center gap-1.5 rounded-full bg-veil px-2.5 py-1 text-[11px] font-medium text-ink-soft";

  return (
    <GlassCard edge="aurora" edgeColor={BRAND}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <CardLabel>{t("lr.cone")}</CardLabel>
        <div className="flex flex-wrap items-center gap-1.5">
          {lr.members > 0 && (
            <span className={chip}>
              <Layers className="size-3.5" style={{ color: BRAND }} aria-hidden="true" />
              {t("lr.members").replace("{n}", fmtNum(lr.members, tag))}
            </span>
          )}
          <span className={chip}>⌀ {t("lr.spread")} {n0(lr.meanSpreadK, tag)} K</span>
          {planIdx != null && (
            <span className="tnum inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold" style={{ background: tint(ACCENTS.good, 12), color: ACCENTS.good }}>
              {t("lr.planable")} {fmtDay(cone[planIdx].date)}
            </span>
          )}
        </div>
      </div>
      <p className="mt-1 text-[11px] text-ink-dim">{t("lr.coneCaption")}</p>
      <span id={selectionId} className="sr-only">{selectedText}</span>
      <div className="mt-4 flex items-stretch gap-1.5" dir="ltr">
        <div className="relative h-52 w-9 shrink-0 sm:h-60" aria-hidden="true">
          {yTicks.map((v) => (
            <span key={v} className="tnum absolute end-0 -translate-y-1/2 text-[10px] leading-none text-ink-dim" style={{ top: `${yPct(v)}%` }}>
              {n0(v, tag)}°
            </span>
          ))}
        </div>
        <div
          className="relative h-52 flex-1 cursor-crosshair outline-none focus-visible:ring-2 focus-visible:ring-brand sm:h-60"
          style={{ touchAction: "pan-y" }}
          role="slider"
          aria-label={ariaLabel}
          aria-valuemin={1}
          aria-valuemax={N}
          aria-valuenow={selectedIndex + 1}
          aria-valuetext={selectedText}
          aria-describedby={selectionId}
          tabIndex={0}
          onPointerMove={pick}
          onPointerDown={pick}
          onPointerLeave={() => setHover(null)}
          onBlur={() => setHover(null)}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowUp") { setHover((h) => Math.min(N - 1, (h ?? 0) + 1)); e.preventDefault(); }
            else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { setHover((h) => Math.max(0, (h ?? 0) - 1)); e.preventDefault(); }
            else if (e.key === "Home") { setHover(0); e.preventDefault(); }
            else if (e.key === "End") { setHover(N - 1); e.preventDefault(); }
            else if (e.key === "Escape") setHover(null);
          }}
        >
          {yTicks.map((v) => (
            <div key={v} className="pointer-events-none absolute inset-x-0 border-t border-veil-strong" style={{ top: `${yPct(v)}%` }} aria-hidden="true" />
          ))}
          {xTicks.slice(1, -1).map((i) => (
            <div key={i} className="pointer-events-none absolute inset-y-0 border-l border-dashed border-veil-strong" style={{ left: `${xFrac(i) * 100}%` }} aria-hidden="true" />
          ))}
          {skillIdx != null && (
            <>
              <div className="pointer-events-none absolute inset-y-0 right-0" style={{ left: `${xFrac(skillIdx) * 100}%`, background: `linear-gradient(90deg, ${tint(BRAND, 8)}, transparent 70%)` }} aria-hidden="true" />
              <div className="pointer-events-none absolute inset-y-0 border-l-2 border-dashed" style={{ left: `${xFrac(skillIdx) * 100}%`, borderColor: tint(BRAND, 55) }} aria-hidden="true" />
            </>
          )}
          {planIdx != null && (
            <div className="pointer-events-none absolute inset-y-0 border-l" style={{ left: `${xFrac(planIdx) * 100}%`, borderColor: tint(ACCENTS.good, 70) }} aria-hidden="true" />
          )}
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
            <defs>
              <linearGradient id="coneFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={BRAND} stopOpacity="0.32" />
                <stop offset="100%" stopColor={BRAND} stopOpacity="0.1" />
              </linearGradient>
            </defs>
            <motion.g initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.7, delay: 0.1, ease: EASE }}>
              <path d={bandPath} fill="url(#coneFill)" />
              <path d={lineOf("p90")} fill="none" stroke={BRAND} strokeOpacity={0.4} strokeWidth={1} vectorEffect="non-scaling-stroke" />
              <path d={lineOf("p10")} fill="none" stroke={BRAND} strokeOpacity={0.4} strokeWidth={1} vectorEffect="non-scaling-stroke" />
              <path d={lineOf("p50")} fill="none" stroke={BRAND} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            </motion.g>
          </svg>
          {/* End value: where the most likely temperature lands on the last day. */}
          <span
            className="tnum pointer-events-none absolute right-0 -translate-y-1/2 rounded-full px-1.5 py-0.5 text-[10px] font-semibold text-white shadow-sm"
            style={{ top: `${yPct(conv(last.p50))}%`, background: BRAND }}
            aria-hidden="true"
          >
            {n0(conv(last.p50), tag)}°
          </span>
          {hover !== null && cone[hover] && (
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              <div className="absolute inset-y-0 w-px" style={{ left: `${xFrac(hover) * 100}%`, background: tint(BRAND, 50) }} />
              {(["p90", "p10"] as const).map((k) => (
                <span key={k} className="absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ left: `${xFrac(hover) * 100}%`, top: `${yPct(conv(cone[hover][k]))}%`, background: BRAND, opacity: 0.7 }} />
              ))}
              <span className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow" style={{ left: `${xFrac(hover) * 100}%`, top: `${yPct(conv(cone[hover].p50))}%`, background: BRAND }} />
            </div>
          )}
          <AnimatePresence>
            {hover !== null && cone[hover] && (
              <motion.div
                key="cone-tip"
                className={cn(TOOLTIP_BOX, "top-0 -translate-x-1/2")}
                style={{ left: `${Math.max(14, Math.min(86, xFrac(hover) * 100))}%` }}
                initial={reduce ? false : { opacity: 0, y: 4, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.14, ease: EASE }}
              >
                {(() => {
                  const c = cone[hover];
                  const dd = conv(c.p50) - conv(cone[0].p50);
                  return (
                    <TooltipCard
                      content={{
                        label: fmtDay(c.date),
                        value: `${n0(conv(c.p50), tag)}°`,
                        sub: `${t("lr.range80")}: ${numRange(n0(conv(c.p10), tag), n0(conv(c.p90), tag), tag)}°`,
                        delta: hover > 0 ? `${dd >= 0 ? "+" : ""}${n0(dd, tag)}° ${t("lr.vsDay")} ${fmtDay(cone[0].date)}` : undefined,
                        deltaColor: dd >= 0 ? tempColor(28) : tempColor(0),
                        accent: tempColor(c.p50),
                      }}
                    />
                  );
                })()}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <div className="mt-1.5 flex gap-1.5" dir="ltr">
        <div className="w-9 shrink-0" />
        <div className="relative h-4 flex-1 text-[10px] text-ink-dim">
          {xTicks.map((i, k) => (
            <span
              key={i}
              // On a phone a week is ~60 px, narrower than a date label: keep the first, day 14 and the last.
              className={cn("tnum absolute whitespace-nowrap", k === 0 ? "" : k === xTicks.length - 1 ? "-translate-x-full" : "-translate-x-1/2", k > 0 && k < xTicks.length - 1 && i !== 14 && "max-sm:hidden")}
              style={{ left: `${xFrac(i) * 100}%` }}
            >
              {fmtDay(cone[i].date)}
            </span>
          ))}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-ink-soft">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-[3px] w-4 rounded-full" style={{ background: BRAND }} aria-hidden="true" />
          {t("lr.likely")} <span className="text-ink-dim">(P50)</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-4 rounded-sm" style={{ background: tint(BRAND, 27), boxShadow: `inset 0 0 0 1px ${tint(BRAND, 40)}` }} aria-hidden="true" />
          {t("lr.range80")} <span className="text-ink-dim">(P10–P90)</span>
        </span>
        {skillIdx != null && (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 border-l-2 border-dashed" style={{ borderColor: tint(BRAND, 55) }} aria-hidden="true" />
            {t("lr.skillHorizon").replace("{d}", fmtNum(lr.skillHorizonDay, tag))}
          </span>
        )}
        {planIdx != null && (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 border-l" style={{ borderColor: tint(ACCENTS.good, 70) }} aria-hidden="true" />
            {t("lr.planable")} {fmtDay(cone[planIdx].date)} <span className="text-ink-dim">({t("lr.spread")} ≤ {fmtNum(PLANABLE_SPREAD_K, tag)} K)</span>
          </span>
        )}
      </div>
      <ul className="sr-only">
        {weeks.map((w) => (
          <li key={`spoken-${w.from}`}>
            {`${wideRange(fmtDay(w.from), fmtDay(w.to), tag)}: ${t("lr.likely")} ${fmtTemp(w.med, units, true, tag)}, ${t("lr.range80")} ${numRange(fmtTemp(w.lo, units, true, tag), fmtTemp(w.hi, units, true, tag), tag)}, ${t("lr.spread")} ${n0(w.spread, tag)} K`}
          </li>
        ))}
      </ul>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {weeks.map((w, i) => (
          // Ungerade Zahl → die letzte Kachel fuellt am Telefon beide Spalten, wie in "Heute" auf
          // Uebersicht und Wetterseite: ein Raster, das in einem Loch endet, sieht nach Fehler aus.
          <div key={w.from} className={`metric-tile px-3 py-2.5${weeks.length % 2 === 1 && i === weeks.length - 1 ? " max-sm:col-span-2" : ""}`}>
            <div className="tnum truncate text-[10px] font-medium text-ink-dim">{wideRange(fmtDay(w.from), fmtDay(w.to), tag)}</div>
            <div className="mt-1 flex items-baseline gap-1.5" title={t("lr.likely")}>
              <span className="tnum text-xl font-semibold leading-tight" style={{ color: tempInk(w.med) }}>{fmtTemp(w.med, units, true, tag)}</span>
              <span className="text-[10px] font-medium text-ink-dim">P50</span>
            </div>
            <div className="relative mt-2 h-1.5 rounded-full" style={{ background: tint(BRAND, 10) }} dir="ltr" aria-hidden="true">
              <div className="absolute inset-y-0 rounded-full" style={{ left: `${gPct(w.lo)}%`, right: `${100 - gPct(w.hi)}%`, background: `linear-gradient(90deg, ${tempColor(w.lo)}, ${tempColor(w.hi)})` }} />
              <span className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-sm" style={{ left: `${gPct(w.med)}%`, background: tempColor(w.med) }} />
            </div>
            <div className="tnum mt-1.5 text-[10px] text-ink-soft" title={t("lr.range80")}>
              <span dir="ltr">{numRange(fmtTemp(w.lo, units, true, tag), fmtTemp(w.hi, units, true, tag), tag)}</span>
              <span className="text-ink-dim"> · {t("lr.spread")} {n0(w.spread, tag)} K</span>
            </div>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}

/* --------------------------- ensemble precip prob -------------------------- */

function PrecipProb({ lr, units, t, tag }: { lr: Longrange; units: "metric" | "imperial"; t: T; tag: string }) {
  const reduce = useReducedMotion();
  // Localized day + short month (e.g. "20. Juni" / "Jun 20") instead of a raw
  // MM-DD ISO slice, so the axis reads correctly in every locale.
  const fmtMd = (iso: string) => dtf(tag, { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
  const times = lr.cone.map((c) => fmtMd(c.date));
  const precipColor = (v: number) => (v < 20 ? "rgba(140,165,220,0.7)" : v < 50 ? ACCENTS.info : v < 75 ? BRAND : ACCENTS.teal);
  // Mark the wettest day in the outlook (only if it's actually a wet signal).
  const peakIdx = lr.precipProb.reduce((best, v, i, arr) => (v > arr[best] ? i : best), 0);
  const peak = lr.precipProb[peakIdx] ?? 0;
  return (
    <GlassCard edge="breathe">
      {/* Header doubles as the legend for the in-chart peak dot: same teal marker
          + the peak probability + its day, so the glowing dot is self-explanatory. */}
      <div className="flex items-center justify-between gap-2">
        <CardLabel>{t("lr.precipProb")}</CardLabel>
        {peak >= 50 && (
          <span className="tnum flex items-center gap-1.5 text-xs">
            <span className="size-1.5 shrink-0 rounded-full" style={{ background: ACCENTS.teal, boxShadow: `0 0 6px ${ACCENTS.teal}` }} aria-hidden="true" />
            <span className="font-semibold" style={{ color: ACCENTS.teal }}>{n0(peak, tag)}%</span>
            <span className="text-ink-dim">{times[peakIdx]}</span>
          </span>
        )}
      </div>
      {/* Dieselben Worte trugen zwei Leitern: oben die deterministische Regenwahrscheinlichkeit
          (3 % am 24.09.2026), hier der Anteil der Ensemble-Laeufe mit einem Regentag. Die Zeile
          nennt jetzt Quelle und Schwelle, damit die beiden Zahlen vergleichbar bleiben. */}
      <p className="mt-1 text-[11px] text-ink-dim">{t("lr.ensemble")} · ≥ {fmtNum(WET_DAY_MM, tag)} mm</p>
      {/* Das Balkenfeld traegt nur ein aria-label. Was man daraus liest - wo die Spitze liegt
          und an wie vielen Tagen es ueberhaupt nass werden kann -, steht hier als Satz. */}
      <p className="sr-only">
        {`${t("lr.precipProb")}: ${t("chart.peak")} ${n0(peak, tag)} % ${times[peakIdx] ?? ""} · ≥ 50 %: ${fmtNum(countAtLeast(lr.precipProb, 50), tag)} / ${fmtNum(lr.precipProb.length, tag)}`}
      </p>
      <div className="relative mt-3">
        <BarSeries
          values={lr.precipProb}
          max={100}
          color={(v) => (v < 20 ? "rgba(120,150,210,0.2)" : v < 50 ? ACCENTS.info : v < 75 ? BRAND : ACCENTS.teal)}
          times={times}
          height={60}
          tickEvery={5}
          tickLabel={(i) => times[i] ?? ""}
          formatValue={(v) => `${n0(v, tag)}%`}
          tip={(i) => {
            // Cross-reference the deterministic median temp ONLY within the skill
            // horizon — beyond it the cone p50 collapses toward 0 and would read as
            // a bogus "0°". Past the horizon, show the ensemble descriptor instead.
            const day = lr.cone[i];
            const beyondSkill = i >= lr.skillHorizonDay;
            const p50 = day != null && !beyondSkill ? (units === "imperial" ? day.p50 * 1.8 + 32 : day.p50) : null;
            return {
              label: times[i],
              value: `${n0(lr.precipProb[i], tag)} %`,
              sub: p50 != null ? `${t("lr.cone")} ${fmtNum(Math.round(p50), tag)}°` : (beyondSkill ? t("lr.ensemble") : undefined),
              accent: precipColor(lr.precipProb[i]),
            };
          }}
          ariaLabel={t("lr.precipProb")}
        />
        {lr.precipProb.length > 0 && peak >= 50 && (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 z-10 size-2 -translate-x-1/2 rounded-full"
            style={{ left: `${((peakIdx + 0.5) / lr.precipProb.length) * 100}%`, background: ACCENTS.teal, boxShadow: `0 0 8px ${ACCENTS.teal}` }}
            initial={reduce ? false : { scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, delay: reduce ? 0 : 0.3, ease: [0.2, 0.8, 0.2, 1] }}
          />
        )}
      </div>
    </GlassCard>
  );
}

/* ----------------------------- AI trend narrative -------------------------- */

interface PlaceLike {
  name: string;
  admin1?: string;
  country?: string;
  latitude: number;
  longitude: number;
}

function Narrative({ lr, place, units, t, tag, code }: { lr: Longrange; place: PlaceLike; units: "metric" | "imperial"; t: T; tag: string; code: string }) {
  const reduce = useReducedMotion();
  const [ai, setAi] = useState<{ loading: boolean; text: string | null; failed: boolean }>({ loading: false, text: null, failed: false });
  // Abort an in-flight copilot request when this card unmounts (e.g. the keyed
  // remount on a place change) so a stale response can't land on the new place.
  const ctrlRef = useRef<AbortController | null>(null);
  useEffect(() => () => ctrlRef.current?.abort(), []);

  const tw = trendWord(lr.trend16);
  const band = confidenceBand(lr.confidence);
  const trendStr = tw === "warming" ? t("lr.warming") : tw === "cooling" ? t("lr.cooling") : t("lr.steady");
  const confStr = t(`lr.conf${band === "high" ? "High" : band === "mid" ? "Mid" : "Low"}`);
  // Deterministic rule-based summary — always available, the offline fallback.
  // {delta} is a temperature DIFFERENCE under a fixed "K" label, and a difference
  // is identical in K and °C — so it must NOT be °F-scaled (the old ×1.8 in
  // imperial printed e.g. "+3.6 K" for a +2 K trend). Matches {spread}/the LLM prompt.
  const ruleText = useMemo(
    () =>
      t("lr.fallback")
        .replace("{trend}", trendStr)
        .replace("{delta}", `${lr.trend16 >= 0 ? "+" : ""}${fmtNum(Math.round(lr.trend16 * 10) / 10, tag, { maximumFractionDigits: 1 })}`)
        .replace("{horizon}", fmtNum(lr.skillHorizonDay, tag))
        .replace("{spread}", fmtNum(lr.meanSpreadK, tag))
        .replace("{conf}", confStr),
    [t, trendStr, lr.trend16, tag, lr.skillHorizonDay, lr.meanSpreadK, confStr],
  );

  const shown = ai.text ?? ruleText;
  const isAi = ai.text != null;

  const refine = async () => {
    ctrlRef.current?.abort();
    const ctrl = new AbortController();
    ctrlRef.current = ctrl;
    setAi({ loading: true, text: null, failed: false });
    const question =
      `Long-range outlook facts for ${place.name}: 16-day temperature trend ${lr.trend16} K (${tw}); ` +
      `ensemble P90-P10 spread ~${lr.meanSpreadK} K; agreement ${Math.round(lr.confidence * 100)}%; ` +
      `deterministic skill horizon ~day ${lr.skillHorizonDay}, beyond which only the ensemble cone is meaningful. ` +
      // Keep it tight: the copilot route caps a no-tool answer at the small
      // intermediate budget, and a thinking model spends part of it — so ask for
      // a short answer that fits, and trim any trailing fragment below.
      `Summarize this long-range trend and its confidence in TWO short sentences (max ~40 words total). Be honest about uncertainty; never present it as an official forecast.`;
    try {
      const res = await fetch("/api/copilot", {
        method: "POST",
        headers: { "content-type": "application/json" },
        signal: ctrl.signal,
        body: JSON.stringify({
          question,
          lang: code,
          units,
          place: { name: place.name, admin1: place.admin1, country: place.country, latitude: place.latitude, longitude: place.longitude },
        }),
      });
      if (ctrl.signal.aborted) return;
      const raw = res.ok ? (await res.text()).trim() : "";
      // Drop a trailing INCOMPLETE sentence (a token-cap cut leaves "… Die
      // deterministische") so the summary always reads as whole sentences.
      const text = trimToSentence(raw);
      if (!ctrl.signal.aborted) setAi({ loading: false, text: text || null, failed: !text });
    } catch {
      if (!ctrl.signal.aborted) setAi({ loading: false, text: null, failed: true });
    }
  };

  return (
    <GlassCard edge="spotlight" edgeColor={ACCENTS.extreme}>
      <div className="flex items-center justify-between gap-3">
        <CardLabel>{t("lr.narrative")}</CardLabel>
        <span className="rounded-md px-1.5 py-0.5 text-[11px] font-semibold" style={{ background: isAi ? tint(ACCENTS.extreme, 13) : "var(--color-veil-strong)", color: isAi ? ACCENTS.extreme : "var(--color-ink-soft)" }}>
          {isAi ? t("lr.aiTag") : t("lr.ruleTag")}
        </span>
      </div>
      <div className="mt-2 min-h-[2.5rem]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={ai.loading ? "__thinking" : shown}
            className="text-sm leading-relaxed text-ink-soft"
            initial={reduce ? false : { opacity: 0, y: 4 }}
            animate={ai.loading && !reduce ? { opacity: [0.4, 0.85, 0.4], y: 0 } : { opacity: ai.loading ? 0.6 : 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -4 }}
            transition={ai.loading && !reduce ? { opacity: { repeat: Infinity, duration: 1.4, ease: "easeInOut" }, y: { duration: 0.35 } } : { duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {ai.loading ? `${t("lr.aiThinking")}…` : shown}
          </motion.p>
        </AnimatePresence>
      </div>
      {ai.failed && <p className="mt-1 text-[11px] text-ink-dim">{t("lr.aiUnavailable")}</p>}
      <button
        onClick={refine}
        disabled={ai.loading}
        className={cn(
          "mt-3 inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-sm font-medium transition active:scale-95",
          // text-extreme statt des festen #c9a8ff: der Hex war der Dunkelmodus-Violettton und
          // stand im hellen Modus mit 1,94:1 auf hellem Glas (gemessen 31.08.2026).
          ai.loading ? "glass text-ink-dim" : "bg-extreme/15 text-extreme hover:bg-extreme/25",
        )}
      >
        <Sparkles className="size-4" aria-hidden="true" /> {t("lr.refineAi")}
      </button>
    </GlassCard>
  );
}
