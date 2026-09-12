"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, m as motion, useReducedMotion } from "framer-motion";
import { AlertTriangle, CloudRain, Droplets, Flame, Snowflake, Wind, Zap } from "lucide-react";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { useSevere } from "@/lib/hooks";
import { fetchOfficialWarnings } from "@/lib/warnings";
import { severityColor as alertSeverityColor, type WeatherAlert } from "@/lib/alerts";
import {
  CONVECTIVE_TIERS,
  hazardTier,
  rainCategory,
  type ConvectiveTier,
  type HazardKey,
  type Severe,
} from "@/lib/severe";
import { compass, fmtNum, fmtSpeed, speedUnit } from "@/lib/units";
import type { UnitSystem } from "@/lib/types";
import { ACCENTS, tint } from "@/lib/colors";
import { cn } from "@/lib/cn";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { Gauge } from "@/components/ui/Gauge";
import { HeatStrip } from "@/components/ui/HeatStrip";
import { BarSeries } from "@/components/ui/BarSeries";
import { TOOLTIP_BOX, TooltipCard } from "@/components/ui/chart-tooltip";
import { CountUp } from "@/components/ui/CountUp";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/ErrorState";
import { StaleBadge } from "@/components/ui/StaleBadge";
import { useLocationGate } from "@/lib/location-gate";

type T = (k: string) => string;

/** A 0-100 severity score → a calm→extreme colour. */
function sevColor(score: number): string {
  if (score < 15) return ACCENTS.good;
  if (score < 40) return ACCENTS.mod;
  if (score < 70) return ACCENTS.warn;
  return ACCENTS.bad;
}

const TIER_COLOR: Record<ConvectiveTier, string> = {
  none: ACCENTS.good,
  marginal: ACCENTS.teal,
  slight: ACCENTS.mod,
  enhanced: ACCENTS.warn,
  moderate: ACCENTS.bad,
  high: ACCENTS.extreme,
};

const HAZARD_ICON: Record<HazardKey, typeof Wind> = {
  wind: Wind,
  hail: CloudRain,
  flood: Droplets,
  lightning: Zap,
  heat: Flame,
  cold: Snowflake,
};

const n0 = (v: number, tag: string) => fmtNum(Math.round(v) + 0, tag);

const MM_TO_IN = 0.0393701;
/** Rain-rate string in the user's unit system: mm/h (metric) or in/h (imperial).
 *  The category thresholds in severe.ts stay in mm — only the DISPLAY converts. */
function fmtRate(mmh: number, units: UnitSystem, tag: string): string {
  if (units === "imperial") {
    const v = Math.round(mmh * MM_TO_IN * 100) / 100;
    return `${fmtNum(v, tag, { maximumFractionDigits: 2 })} in/h`;
  }
  return `${fmtNum(Math.round(mmh * 10) / 10, tag, { maximumFractionDigits: 1 })} mm/h`;
}
/** Storm/steering speed in the user's unit system: km/h (metric) or mph (imperial). */
function fmtWind(kmh: number, units: UnitSystem, tag: string): string {
  return `${fmtSpeed(kmh, units, tag)} ${speedUnit(units, tag)}`;
}

export function SevereView() {
  const { place, units } = useLocation();
  const { t, tag, code } = useLocale();
  const { data: sv, loading, error, retry, staleTs } = useSevere(place.latitude, place.longitude);

  // Official government warnings (NWS / Meteoalarm) — best-effort, never blocks.
  const [warnings, setWarnings] = useState<WeatherAlert[]>([]);
  // Never fetch for the San-Francisco placeholder — wait for the real place.
  const deferred = useLocationGate(place.latitude, place.longitude);

  useEffect(() => {
    if (deferred) return;
    const ctrl = new AbortController();
    fetchOfficialWarnings(place, code, ctrl.signal)
      .then((w) => { if (!ctrl.signal.aborted) setWarnings(w); })
      .catch(() => { if (!ctrl.signal.aborted) setWarnings([]); });
    return () => ctrl.abort();
  }, [place, code]);

  if (loading) {
    return (
      <div className="space-y-4 sm:space-y-5">
        <Skeleton className="h-44 rounded-3xl glass" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Skeleton className="h-56 rounded-3xl glass lg:col-span-2" />
          <Skeleton className="h-56 rounded-3xl glass" />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-3xl glass" />
          ))}
        </div>
        <Skeleton className="h-24 rounded-3xl glass" />
        <Skeleton className="h-28 rounded-3xl glass" />
      </div>
    );
  }
  if (error || !sv) return <ErrorState onRetry={retry} />;

  return (
    <div className="space-y-4 sm:space-y-5">
      {staleTs != null && (
        <div className="flex justify-end">
          <StaleBadge ts={staleTs} />
        </div>
      )}
      <ConvectiveOutlook sv={sv} t={t} tag={tag} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <PrecipNowcast sv={sv} t={t} tag={tag} units={units} />
        <StormMotion sv={sv} t={t} tag={tag} units={units} />
      </div>

      <HazardMatrix sv={sv} t={t} tag={tag} />

      <SeverityTimeline sv={sv} t={t} tag={tag} />

      <Warnings warnings={warnings} t={t} tag={tag} />

      <div className="flex items-start gap-2 rounded-2xl border border-amber-400/20 bg-amber-400/[0.06] px-4 py-3 text-xs text-ink-soft">
        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-300/90" aria-hidden="true" />
        <span>{t("sev.disclaimer")}</span>
      </div>
    </div>
  );
}

/* --------------------------- convective outlook hero ----------------------- */

const CHIP_VARIANT = {
  hidden: { opacity: 0, y: 6 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.2, 0.8, 0.2, 1] } },
} as const;

function ConvectiveOutlook({ sv, t, tag }: { sv: Severe; t: T; tag: string }) {
  const reduce = useReducedMotion();
  const o = sv.outlook;
  const color = TIER_COLOR[o.tier];
  const driverText = o.drivers
    .map((d) => (d === "shear" ? t("sev.driverShear") : d === "lowTrigger" ? t("sev.driverLowTrigger") : t("sev.driverPulse")))
    .join(" · ");
  return (
    <GlassCard edge="spotlight" edgeColor={color}>
      <CardLabel>{t("sev.outlook")}</CardLabel>
      <div className="mt-2 grid grid-cols-1 items-center gap-4 sm:grid-cols-[150px_1fr]">
        <div className="mx-auto sm:mx-0">
          <Gauge value={o.score} max={100} color={color} size={140} label={n0(o.score, tag)} labelNode={<CountUp value={o.score} format={(v) => n0(v, tag)} />} sublabel={t(`sev.tier.${o.tier}`)} name={t("sev.outlook")} tip={{ label: t("sev.outlook"), value: `${n0(o.score, tag)} · ${t(`sev.tier.${o.tier}`)}`, sub: `CAPE ${n0(o.capePeak, tag)} J/kg · ${t("sev.shear")} ${sv.shearKnown ? `${n0(o.shearMs, tag)} m/s` : t("sev.naData")}`, accent: color }} />
        </div>
        <div className="min-w-0">
          {/* SPC-style categorical ladder. */}
          <SeverityScale active={o.tierIdx} t={t} />
          <motion.div
            className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-dim"
            initial={reduce ? false : "hidden"}
            animate="show"
            variants={{ hidden: {}, show: { transition: { staggerChildren: reduce ? 0 : 0.08, delayChildren: 0.1 } } }}
          >
            <motion.span className="tnum" variants={CHIP_VARIANT}>CAPE <span className="font-semibold text-ink-soft">{n0(o.capePeak, tag)}</span> J/kg</motion.span>
            <motion.span className="tnum" variants={CHIP_VARIANT}>
              {t("sev.shear")}{" "}
              <span className="font-semibold text-ink-soft">{sv.shearKnown ? n0(o.shearMs, tag) : t("sev.naData")}</span>
              {sv.shearKnown ? " m/s" : ""}
            </motion.span>
          </motion.div>
          {driverText && (
            <motion.div
              className="mt-1.5 text-xs font-medium"
              style={{ color }}
              initial={reduce ? false : { opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduce ? 0 : 0.3, duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
            >
              {driverText}
            </motion.div>
          )}
        </div>
      </div>
      {sv.capeSeries.some((c) => c > 0) && (
        <div className="mt-3 border-t border-white/[0.06] pt-3">
          <div className="mb-1 text-[11px] text-ink-dim">CAPE · 12 h</div>
          <HeatStrip
            values={sv.capeSeries}
            colorFor={(v) => sevColor(Math.min(100, (v / 3500) * 100))}
            times={sv.capeTimes.map((x) => x.slice(11, 16))}
            height={28}
            tickEvery={3}
            tickLabel={(i) => sv.capeTimes[i]?.slice(11, 16) ?? ""}
            formatValue={(v) => `${n0(v, tag)} J/kg`}
            tip={(i) => {
              const cape = sv.capeSeries[i];
              const norm = Math.min(100, (cape / 3500) * 100);
              return {
                label: sv.capeTimes[i]?.slice(11, 16),
                value: `${n0(cape, tag)} J/kg`,
                sub: [t("sev.lvlNone"), t("sev.lvlLow"), t("sev.lvlElevated"), t("sev.lvlHigh")][hazardTier(norm)],
                accent: sevColor(norm),
              };
            }}
            ariaLabel="CAPE · 12 h"
          />
        </div>
      )}
    </GlassCard>
  );
}

/** The 6-tier SPC ladder; the active tier is filled + labelled. */
function SeverityScale({ active, t }: { active: number; t: T }) {
  const reduce = useReducedMotion();
  return (
    <div className="flex gap-1" role="img" aria-label={`${t(`sev.tier.${CONVECTIVE_TIERS[active]}`)}`}>
      {CONVECTIVE_TIERS.map((tier, i) => {
        const on = i <= active;
        return (
          <div key={tier} className="flex-1">
            <div className="h-1.5 overflow-hidden rounded-full" style={{ background: "rgba(148,168,214,0.16)" }}>
              {/* The active ladder fills in left-to-right with a short stagger. */}
              <motion.div
                className="h-full origin-left rounded-full"
                style={{ background: TIER_COLOR[tier] }}
                initial={reduce ? false : { scaleX: 0 }}
                animate={{ scaleX: on ? 1 : 0 }}
                transition={{ duration: 0.4, delay: reduce ? 0 : i * 0.07, ease: [0.2, 0.8, 0.2, 1] }}
              />
            </div>
            <div
              className={cn(
                "mt-1 truncate text-center text-[10px] font-medium transition",
                i === active ? "text-ink" : "text-ink-dim",
              )}
            >
              {t(`sev.tier.${tier}`)}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------ precip nowcast ----------------------------- */

function PrecipNowcast({ sv, t, tag, units }: { sv: Severe; t: T; tag: string; units: UnitSystem }) {
  const reduce = useReducedMotion();
  const nc = sv.nowcast;
  const headline =
    nc.rainingNow && nc.stopsInMin != null
      ? t("sev.rainStopsIn").replace("{n}", fmtNum(nc.stopsInMin, tag))
      : nc.rainingNow
        ? t("sev.rainNow")
        : nc.startsInMin != null
          ? t("sev.rainStartsIn").replace("{n}", fmtNum(nc.startsInMin, tag))
          : // Dry now but it rained in the observed window → say so, instead of a
            // misleading "no rain" that ignores the shower that just passed.
            nc.stoppedMinAgo != null
            ? t("sev.rainStoppedAgo").replace("{n}", fmtNum(nc.stoppedMinAgo, tag))
            : t("sev.noRain");
  const catColor = nc.category === "violent" ? ACCENTS.extreme : nc.category === "heavy" ? ACCENTS.bad : nc.category === "moderate" ? ACCENTS.warn : nc.category === "light" ? ACCENTS.info : ACCENTS.good;
  return (
    <GlassCard edge="ring" className="lg:col-span-2">
      <CardLabel>{t("sev.nowcast")}</CardLabel>
      <div className="mt-2 flex items-baseline gap-2">
        <CloudRain className="size-5 self-center" style={{ color: catColor }} aria-hidden="true" />
        <motion.div
          key={headline}
          className="text-lg font-semibold text-ink"
          initial={reduce ? false : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}
        >
          {headline}
        </motion.div>
      </div>
      {nc.peakRateMmH > 0 && (
        <div className="tnum mt-0.5 text-xs text-ink-dim">
          {t(`sev.rain.${nc.category}`)} · {fmtRate(nc.peakRateMmH, units, tag)}
        </div>
      )}
      {/* Observed past (solid) → NOW divider → forecast future (muted), so a
          shower that already passed is visible and clearly separated from the
          forecast half. */}
      <div className="relative mt-3">
        <BarSeries
          values={nc.ratesMmH}
          color={(v, i) => {
            const base = v <= 0 ? "rgba(120,150,210,0.18)" : v < 2.5 ? ACCENTS.info : v < 10 ? ACCENTS.warn : ACCENTS.bad;
            // Forecast (future) bars are muted so the observed past reads as real.
            return i >= nc.nowIndex && v > 0 ? `color-mix(in srgb, ${base} 50 %, transparent)` : base;
          }}
          times={sv.nowcastTimes.map((x) => x.slice(11, 16))}
          height={72}
          tickEvery={Math.max(2, Math.round(nc.ratesMmH.length / 4))}
          tickLabel={(i) => sv.nowcastTimes[i]?.slice(11, 16) ?? ""}
          formatValue={(v) => fmtRate(v, units, tag)}
          tip={(i) => {
            const r = nc.ratesMmH[i];
            const cat = rainCategory(r);
            return {
              label: `${sv.nowcastTimes[i]?.slice(11, 16) ?? ""}${i < nc.nowIndex ? ` · ${t("lbl.recent")}` : ""}`,
              value: fmtRate(r, units, tag),
              sub: cat === "none" ? t("sev.noRain") : t(`sev.rain.${cat}`),
              accent: r <= 0 ? "rgba(140,165,220,0.7)" : r < 2.5 ? ACCENTS.info : r < 10 ? ACCENTS.warn : ACCENTS.bad,
            };
          }}
          ariaLabel={t("sev.nowcast")}
        />
        {nc.nowIndex > 0 && nc.nowIndex < nc.ratesMmH.length && (
          <div
            className="pointer-events-none absolute top-0 z-10 -translate-x-1/2"
            style={{ left: `${(nc.nowIndex / nc.ratesMmH.length) * 100} %` }}
            aria-hidden="true"
          >
            <div className="h-[72px] w-px bg-gradient-to-b from-ink/0 via-ink/50 to-ink/0" />
            <span className="absolute -top-2 left-1/2 -translate-x-1/2 rounded bg-bg-soft/85 px-1 text-[10px] font-semibold uppercase tracking-wide text-ink-soft ring-1 ring-white/10">
              {t("lbl.now")}
            </span>
          </div>
        )}
      </div>
    </GlassCard>
  );
}

/* ------------------------------- storm motion ------------------------------ */

function StormMotion({ sv, t, tag, units }: { sv: Severe; t: T; tag: string; units: UnitSystem }) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState(false);
  const { bearingDeg, speedKmh } = sv.storm;
  // A near-calm steering wind has no meaningful direction — show n/a, not a
  // confident arrow at 0 km/h on an arbitrary bearing.
  const indeterminate = speedKmh <= 0;
  return (
    <GlassCard edge="aurora" edgeColor={ACCENTS.info}>
      <CardLabel>{t("sev.stormMotion")}</CardLabel>
      <div className="mt-3 flex flex-col items-center gap-2">
        <div
          className="relative rounded-full outline-none focus-visible:ring-2 focus-visible:ring-white/40"
          tabIndex={indeterminate ? undefined : 0}
          role={indeterminate ? undefined : "img"}
          aria-label={indeterminate ? undefined : `${t("sev.stormMotion")}: ${compass(bearingDeg)} ${Math.round(bearingDeg)}° · ${fmtWind(speedKmh, units, tag)}`}
          onPointerEnter={() => setHover(true)}
          onPointerLeave={() => setHover(false)}
          onFocus={() => setHover(true)}
          onBlur={() => setHover(false)}
        >
          <AnimatePresence>
            {hover && !indeterminate && (
              <motion.div
                // BELOW the dial (translate-y-full from the bottom): the card clips
                // (overflow-hidden) and the dial sits just under the card label, so
                // anchoring the tip above would cut it off at the card's top edge.
                className={`${TOOLTIP_BOX} -bottom-1 left-1/2 -translate-x-1/2 translate-y-full`}
                initial={reduce ? false : { opacity: 0, y: -4, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.14, ease: [0.2, 0.8, 0.2, 1] }}
              >
                <TooltipCard
                  content={{
                    label: t("sev.stormMotion"),
                    value: `${compass(bearingDeg)} ${Math.round(bearingDeg)}°`,
                    sub: `${fmtWind(speedKmh, units, tag)} · ${t("sev.estimated")}`,
                    accent: ACCENTS.info,
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        <svg viewBox="0 0 120 120" width={120} height={120} aria-hidden="true">
          <circle cx={60} cy={60} r={54} fill="none" stroke="var(--color-border)" strokeWidth={1} />
          {[0, 90, 180, 270].map((a) => {
            const r = (a * Math.PI) / 180;
            return <line key={a} x1={60 + 48 * Math.sin(r)} y1={60 - 48 * Math.cos(r)} x2={60 + 54 * Math.sin(r)} y2={60 - 54 * Math.cos(r)} stroke="var(--color-border-strong)" strokeWidth={1} />;
          })}
          {!indeterminate && (
            // Snaps in on mount, then rotates smoothly to the new steering bearing
            // whenever the storm motion updates (no teleporting needle).
            <motion.g
              initial={false}
              animate={{ rotate: bearingDeg }}
              transition={reduce ? { duration: 0 } : { duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
              style={{ transformBox: "view-box", transformOrigin: "center" }}
            >
              {/* the storm-motion vector draws in (shaft sweeps, head pops). */}
              <motion.line x1={60} y1={88} x2={60} y2={32} stroke={ACCENTS.info} strokeWidth={3} strokeLinecap="round" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }} />
              <motion.path d="M60,26 l-6,11 l12,0 z" fill={ACCENTS.info} style={{ transformOrigin: "60px 30px" }} initial={reduce ? false : { opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: reduce ? 0 : 0.5, duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }} />
            </motion.g>
          )}
        </svg>
        </div>
        <div className="text-center">
          <div className="text-sm font-semibold text-ink">
            {indeterminate ? t("sev.naData") : `${compass(bearingDeg)} · ${fmtWind(speedKmh, units, tag)}`}
          </div>
          <div className="text-[11px] text-ink-dim">{t("sev.estimated")}</div>
        </div>
      </div>
    </GlassCard>
  );
}

/* ------------------------------ hazard matrix ------------------------------ */

function HazardMatrix({ sv, t, tag }: { sv: Severe; t: T; tag: string }) {
  const reduce = useReducedMotion();
  const tierLabel = (s: number) => [t("sev.lvlNone"), t("sev.lvlLow"), t("sev.lvlElevated"), t("sev.lvlHigh")][hazardTier(s)];
  return (
    <div>
      <CardLabel as="h2" className="mb-3 text-[11px]">{t("sev.hazards")}</CardLabel>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {sv.hazards.map((h, i) => {
          const Icon = HAZARD_ICON[h.key];
          const na = h.score == null;
          const score = h.score ?? 0;
          const color = na ? "rgba(148,168,214,0.4)" : sevColor(score);
          return (
            <motion.div
              key={h.key}
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduce ? 0 : i * 0.05, duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
              whileHover={reduce ? undefined : { y: -3 }}
            >
              <GlassCard padded={false} className="p-3" edge={!na && score >= 70 ? "spin" : undefined} edgeColor={color}>
                <div className="flex items-center gap-1.5">
                  <Icon className="size-3.5 shrink-0" style={{ color }} aria-hidden="true" />
                  <span className="truncate text-[11px] font-medium text-ink-dim">{t(`sev.haz.${h.key}`)}</span>
                </div>
                <div className="mt-1.5 grid place-items-center">
                  <Gauge value={na ? 0 : score} max={100} color={color} size={76} thickness={7} label={na ? t("sev.naData") : n0(score, tag)} labelNode={na ? undefined : <CountUp value={score} format={(v) => n0(v, tag)} />} name={t(`sev.haz.${h.key}`)} tip={{ label: t(`sev.haz.${h.key}`), value: na ? t("sev.naData") : `${n0(score, tag)} / 100`, sub: na ? undefined : tierLabel(score), accent: color }} />
                </div>
                <motion.div
                  className="mt-1 truncate text-center text-[10px] font-medium"
                  style={{ color }}
                  animate={!na && score >= 70 && !reduce ? { opacity: [1, 0.5, 1] } : undefined}
                  transition={!na && score >= 70 && !reduce ? { repeat: Infinity, duration: 1.8, ease: "easeInOut" } : undefined}
                >
                  {na ? t("sev.naData") : tierLabel(score)}
                </motion.div>
              </GlassCard>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

/* ----------------------------- severity timeline --------------------------- */

function SeverityTimeline({ sv, t, tag }: { sv: Severe; t: T; tag: string }) {
  const reduce = useReducedMotion();
  const hours = sv.timeline;
  const labels = hours.map((h) => h.time.slice(11, 16));
  // Mark when severity peaks (only if it's actually elevated) so the worst
  // window jumps out of the strip.
  const peakIdx = hours.reduce((best, h, i, arr) => (h.composite > arr[best].composite ? i : best), 0);
  const peak = hours[peakIdx]?.composite ?? 0;
  const peakColor = sevColor(peak);
  return (
    <GlassCard edge="breathe">
      <CardLabel>{t("sev.timeline")}</CardLabel>
      <div className="relative mt-3">
        <HeatStrip
          values={hours.map((h) => h.composite)}
          colorFor={sevColor}
          times={labels}
          height={34}
          tickEvery={Math.max(1, Math.ceil(hours.length / 8))}
          tickLabel={(i) => labels[i]}
          formatValue={(v) => n0(v, tag)}
          tip={(i) => ({
            label: labels[i],
            value: `${n0(hours[i].composite, tag)} · ${[t("sev.lvlNone"), t("sev.lvlLow"), t("sev.lvlElevated"), t("sev.lvlHigh")][hazardTier(hours[i].composite)]}`,
            sub: hours[i].leading ? t(`sev.haz.${hours[i].leading}`) : undefined,
            accent: sevColor(hours[i].composite),
          })}
          ariaLabel={t("sev.timeline")}
        />
        {hours.length > 0 && peak >= 40 && (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 z-10 size-2 -translate-x-1/2 rounded-full"
            style={{ left: `${((peakIdx + 0.5) / hours.length) * 100}%`, background: peakColor, boxShadow: `0 0 8px ${peakColor}` }}
            initial={reduce ? false : { scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, delay: reduce ? 0 : 0.3, ease: [0.2, 0.8, 0.2, 1] }}
          />
        )}
      </div>
    </GlassCard>
  );
}

/* -------------------------------- warnings --------------------------------- */

function Warnings({ warnings, t, tag }: { warnings: WeatherAlert[]; t: T; tag: string }) {
  const reduce = useReducedMotion();
  return (
    <GlassCard edge="ring">
      <div className="flex items-center justify-between">
        <CardLabel>{t("sev.warnings")}</CardLabel>
        {warnings.length > 0 && (
          <motion.span
            className="tnum rounded-md px-1.5 py-0.5 text-[10px] font-semibold"
            style={{ background: tint(ACCENTS.bad, 13), color: ACCENTS.bad }}
            initial={reduce ? false : { scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 24 }}
          >
            {fmtNum(warnings.length, tag)}
          </motion.span>
        )}
      </div>
      {warnings.length === 0 ? (
        <p className="mt-3 text-sm text-ink-dim">{t("sev.noWarnings")}</p>
      ) : (
        <div className="mt-3 flex flex-col gap-2" aria-live="polite">
          {warnings.map((w, i) => (
            <motion.div
              key={w.id}
              className="metric-tile flex items-start gap-3 p-3"
              initial={reduce ? false : { opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: reduce ? 0 : i * 0.06, duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <span aria-hidden="true" className="pointer-events-none absolute -right-7 -top-7 size-20 rounded-full opacity-30 blur-2xl" style={{ background: alertSeverityColor[w.severity] }} />
              <span className="relative text-lg" aria-hidden="true">{w.icon}</span>
              <div className="relative min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-ink">{w.title}</span>
                  {/* `??` griff nur bei null/undefined — seit die selbst berechneten
                      Meldungen einen LEEREN Herkunftsnamen tragen (statt der internen
                      Kennung "weathervio-backend") waere daraus ein leeres Abzeichen
                      geworden. Truthiness statt Nullish, und 10 px statt 9. */}
                  <span className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold" style={{ background: `${alertSeverityColor[w.severity]}22`, color: alertSeverityColor[w.severity] }}>
                    {w.source || t("sev.derived")}
                  </span>
                </div>
                <div className="mt-0.5 text-xs text-ink-soft">{w.detail}</div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </GlassCard>
  );
}
