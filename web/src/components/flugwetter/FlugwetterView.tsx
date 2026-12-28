"use client";

import { Notice } from "@/components/ui/Notice";
import { Fragment, useState } from "react";
import { AnimatePresence, m as motion, useReducedMotion } from "framer-motion";
import {
  ChevronDown,
  ChevronUp,
  Gauge as GaugeIcon,
  Minus,
  Mountain,
  Plus,
  Snowflake,
  Wind,
} from "lucide-react";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { useFlugwetter } from "@/lib/hooks";
import {
  bestRunwayEnd,
  categoryColor,
  crosswindKt,
  crosswindSide,
  gustFactorKt,
  headwindKt,
  oktaColor,
  oktaLabel,
  windShearKtPer1000,
  type FlightCategory,
  type Flugwetter,
  type AloftLevel,
} from "@/lib/flugwetter";
import { categoryRuns, firstRunAbove, nextCategoryChange, peakIndex, worstAhead } from "@/lib/flugwetter-outlook";
import { listJoin, wideRange, labelSep } from "@/lib/i18n-punctuation";
import { compass, fmtNum } from "@/lib/units";
import { ACCENTS, tint } from "@/lib/colors";
import { svgCoord } from "@/lib/svg-coord";
import { cn } from "@/lib/cn";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { Sparkline } from "@/components/ui/Sparkline";
import { HeatStrip } from "@/components/ui/HeatStrip";
import { HoverTip, TOOLTIP_BOX, TooltipCard, type TipContent } from "@/components/ui/chart-tooltip";
import { CountUp } from "@/components/ui/CountUp";
import { Segmented } from "@/components/ui/Segmented";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/ErrorState";
import { StaleBadge } from "@/components/ui/StaleBadge";

/** Wind-speed (kt) → calm→gale colour ramp, shared by the aloft arrows + sparkline. */
function windColor(kt: number): string {
  if (kt < 8) return ACCENTS.good;
  if (kt < 16) return ACCENTS.teal;
  if (kt < 25) return ACCENTS.mod;
  if (kt < 40) return ACCENTS.warn;
  return ACCENTS.bad;
}

/** Seitenwindgrenzen, wie sie die Pistenkarte schon faerbt: ab 8 kt Arbeit, ab 15 kt fuer
 *  viele Muster und Lizenzen Schluss. Eine Stelle fuer beide Darstellungen. */
const XW_WORK_KT = 8;
const XW_LIMIT_KT = 15;
const xwColor = (kt: number) => (kt >= XW_LIMIT_KT ? ACCENTS.bad : kt >= XW_WORK_KT ? ACCENTS.warn : ACCENTS.good);

// `+ 0` collapses a negative-zero (Math.round(-0.3) === -0) so a tiny sub-zero
// value never renders a misleading "-0" ft/kt/°.
const n0 = (v: number, tag: string) => fmtNum(Math.round(v) + 0, tag);

const CAT_ORDER = ["VFR", "MVFR", "IFR", "LIFR"] as const;
/** Map a (possibly-interpolated) category rank back to a FlightCategory, clamped
 *  to [0,3] so an out-of-range round never yields undefined (→ broken colour /
 *  "undefined" tooltip). */
const catAt = (v: number): FlightCategory => CAT_ORDER[Math.max(0, Math.min(3, Math.round(v)))];

const tileVariant = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.2, 0.8, 0.2, 1] } },
} as const;

export function FlugwetterView() {
  const { place } = useLocation();
  const { t, tag } = useLocale();
  const reduce = useReducedMotion();
  const { data: fw, loading, error, retry, staleTs } = useFlugwetter(place.latitude, place.longitude);
  const [picked, setPicked] = useState<{ key: string; heading: number } | null>(null);

  if (loading) {
    return (
      <div className="space-y-4 sm:space-y-5">
        <Skeleton className="h-32 rounded-3xl glass" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Skeleton className="h-72 rounded-3xl glass lg:col-span-2" />
          <Skeleton className="h-72 rounded-3xl glass" />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-3xl glass" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Skeleton className="h-64 rounded-3xl glass lg:col-span-2" />
          <Skeleton className="h-64 rounded-3xl glass" />
        </div>
      </div>
    );
  }
  if (error || !fw) {
    return <ErrorState onRetry={retry} examplePlace={place} />;
  }

  // Die Pistenrichtung gehoert jetzt der Ansicht, nicht mehr nur der Pistenkarte: die
  // Zeitleiste rechnet die Seitenwindkomponente derselben Piste ueber die naechsten 24 h.
  // Der Ortsschluessel ersetzt das fruehere `key` auf der Karte — wechselt der Ort, faellt die
  // Vorgabe wieder auf "in den Wind gedreht" zurueck, eine getippte Richtung bleibt bis dahin.
  // Die Hoehen, in denen Vereisung moeglich ist — die Schichten tragen sie laengst als
  // Marke, aber nur zeilenweise; als Band gelesen ist es die Auskunft, die man beim Planen
  // der Flughoehe braucht.
  // Ohne Modellfeld UND ohne Profil bleibt die Nullgradgrenze unbekannt — dann steht dort
  // ein Strich. Vorher machte num() aus dem fehlenden Feld eine 0, und die Kachel behauptete
  // "0 ft" (Bergen, 24.09.2026: Frostgrenze auf Meereshoehe bei +15 Grad am Boden).
  const fzKnown = Number.isFinite(fw.freezingLevelFt);
  const icingLevels = fw.levels.filter((l) => l.icing !== "none");
  const icing = icingLevels.length
    ? {
        fromFt: Math.round(Math.min(...icingLevels.map((l) => l.altitudeFt))),
        toFt: Math.round(Math.max(...icingLevels.map((l) => l.altitudeFt))),
        likely: icingLevels.some((l) => l.icing === "likely"),
      }
    : null;
  const placeKey = `${fw.latitude.toFixed(2)},${fw.longitude.toFixed(2)}`;
  const heading = picked && picked.key === placeKey ? picked.heading : (Math.round(fw.surface.windDir / 10) * 10) % 360;
  const setHeading = (h: number) => setPicked({ key: placeKey, heading: (((h % 360) + 360) % 360) });

  return (
    <div className="space-y-4 sm:space-y-5">
      {staleTs != null && (
        <div className="flex justify-end">
          <StaleBadge ts={staleTs} />
        </div>
      )}
      <CategoryBanner fw={fw} t={t} tag={tag} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <RunwayWind fw={fw} t={t} tag={tag} heading={heading} onHeading={setHeading} />
        <WindsAloft fw={fw} t={t} tag={tag} />
      </div>

      <motion.div
        className="grid grid-cols-2 gap-3 sm:grid-cols-4"
        initial={reduce ? false : "hidden"}
        animate="show"
        variants={{ hidden: {}, show: { transition: { staggerChildren: reduce ? 0 : 0.07 } } }}
      >
        <motion.div variants={tileVariant}>
          <PerfTile
            tag={tag}
            icon={Mountain}
            color={fw.densityAltitudeFt > fw.elevationFt + 2000 ? ACCENTS.warn : ACCENTS.info}
            label={t("fw.densityAltitude")}
            value={<CountUp value={fw.densityAltitudeFt} format={(v) => `${n0(v, tag)} ft`} />}
            caption={`${t("fw.fieldElev")} ${n0(fw.elevationFt, tag)} ft`}
            alert={fw.densityAltitudeFt > fw.elevationFt + 3000}
            tip={{
              label: t("fw.densityAltitude"),
              value: `${n0(fw.densityAltitudeFt, tag)} ft`,
              sub: `${t("fw.fieldElev")} ${n0(fw.elevationFt, tag)} ft`,
              delta: `${fw.densityAltitudeFt - fw.elevationFt >= 0 ? "+" : ""}${n0(fw.densityAltitudeFt - fw.elevationFt, tag)} ft`,
              deltaColor: fw.densityAltitudeFt > fw.elevationFt + 2000 ? ACCENTS.warn : ACCENTS.info,
              accent: fw.densityAltitudeFt > fw.elevationFt + 2000 ? ACCENTS.warn : ACCENTS.info,
            }}
          />
        </motion.div>
        <motion.div variants={tileVariant}>
          {/* Die Kachel nannte die Nullgradgrenze und darunter "0 °C" — eine Wiederholung
              dessen, was die Zahl schon sagt. Die Frage dahinter ist aber die Vereisung, und
              welche Niveaus sie betrifft, steht im Datensatz (icingRisk je Schicht). */}
          <PerfTile
            tag={tag}
            icon={Snowflake}
            color={icing ? (icing.likely ? ACCENTS.bad : ACCENTS.warn) : ACCENTS.cold}
            label={t("fw.freezingLevel")}
            value={fzKnown ? <CountUp value={fw.freezingLevelFt} format={(v) => `${n0(v, tag)} ft`} /> : "—"}
            caption={icing ? `${t("fw.icing")} ${wideRange(n0(icing.fromFt, tag), n0(icing.toFt, tag), tag)} ft` : "0 °C"}
            alert={!!icing?.likely}
            tip={{
              label: t("fw.freezingLevel"),
              value: fzKnown ? `${n0(fw.freezingLevelFt, tag)} ft` : "—",
              sub: icing ? `${t("fw.icing")}${labelSep(tag)}${wideRange(n0(icing.fromFt, tag), n0(icing.toFt, tag), tag)} ft` : "0 °C",
              delta: fzKnown ? `${fw.freezingLevelFt - fw.elevationFt >= 0 ? "+" : ""}${n0(fw.freezingLevelFt - fw.elevationFt, tag)} ft · ${t("fw.fieldElev")}` : undefined,
              deltaColor: icing ? (icing.likely ? ACCENTS.bad : ACCENTS.warn) : ACCENTS.cold,
              accent: icing ? (icing.likely ? ACCENTS.bad : ACCENTS.warn) : ACCENTS.cold,
            }}
          />
        </motion.div>
        <motion.div variants={tileVariant}>
          <QnhTile fw={fw} t={t} tag={tag} />
        </motion.div>
        <motion.div variants={tileVariant}>
          <PerfTile
            tag={tag}
            icon={Wind}
            color={windColor(fw.surface.gustKt)}
            label={t("fw.gustFactor")}
            value={<CountUp value={gustFactorKt(fw.surface.windKt, fw.surface.gustKt)} format={(v) => `${n0(v, tag)} kt`} />}
            caption={`${n0(fw.surface.windKt, tag)} / ${n0(fw.surface.gustKt, tag)} kt`}
            alert={gustFactorKt(fw.surface.windKt, fw.surface.gustKt) >= 10}
            tip={{
              label: t("fw.gustFactor"),
              value: `${n0(gustFactorKt(fw.surface.windKt, fw.surface.gustKt), tag)} kt`,
              sub: `${t("m.wind")} ${n0(fw.surface.windKt, tag)} kt`,
              delta: `G ${n0(fw.surface.gustKt, tag)} kt`,
              deltaColor: windColor(fw.surface.gustKt),
              accent: windColor(fw.surface.gustKt),
            }}
          />
        </motion.div>
      </motion.div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <CategoryTimeline fw={fw} t={t} tag={tag} heading={heading} />
        <CloudDecks fw={fw} t={t} tag={tag} />
      </div>

      {/* Honesty: this is a decision-support estimate, not a certified product. */}
      <Notice tone="warn">{t("fw.disclaimer")}</Notice>
    </div>
  );
}

type T = (k: string) => string;

/* ------------------------------- the banner ------------------------------- */

/** A thin scale split into the four flight-category bands (LIFR→IFR→MVFR→VFR)
 *  with a marker animating to where the current ceiling / visibility sits — so a
 *  pilot reads at a glance how close the limiting factor is to the next band. */
function ThresholdScale({
  label,
  valueNode,
  value,
  max,
  bounds,
  colors,
  reduce,
}: {
  label: string;
  valueNode: React.ReactNode;
  value: number;
  max: number;
  bounds: [number, number, number];
  colors: [string, string, string, string];
  reduce: boolean;
}) {
  const segs = [
    { w: bounds[0] / max, c: colors[0] },
    { w: (bounds[1] - bounds[0]) / max, c: colors[1] },
    { w: (bounds[2] - bounds[1]) / max, c: colors[2] },
    { w: (max - bounds[2]) / max, c: colors[3] },
  ];
  const pos = Math.max(0, Math.min(1, value / max)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between text-[11px]">
        <span className="text-ink-dim">{label}</span>
        <span className="tnum font-medium text-ink-soft">{valueNode}</span>
      </div>
      <div className="relative mt-1.5 flex h-1.5 w-full overflow-hidden rounded-full" aria-hidden="true">
        {segs.map((s, i) => (
          <div key={i} style={{ width: `${s.w * 100}%`, background: `${tint(s.c, 35)}` }} />
        ))}
        <motion.span
          className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink ring-2 ring-bg"
          initial={reduce ? false : { left: "0%" }}
          animate={{ left: `${pos}%` }}
          transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
        />
      </div>
    </div>
  );
}

function CategoryBanner({ fw, t, tag }: { fw: Flugwetter; t: T; tag: string }) {
  const reduce = useReducedMotion();
  const color = categoryColor(fw.category);
  const decode =
    fw.limitedBy === "ceiling"
      ? t("fw.byCeiling")
      : fw.limitedBy === "visibility"
        ? t("fw.byVis")
        : fw.limitedBy === "both"
          ? t("fw.byBoth")
          : t("fw.byNone");
  const ceilFinite = Number.isFinite(fw.ceilingFt);
  const visKm = fw.surface.visibilityM / 1000;
  // Band colours left→right = worst→best (LIFR, IFR, MVFR, VFR).
  const catColors: [string, string, string, string] = [
    categoryColor("LIFR"),
    categoryColor("IFR"),
    categoryColor("MVFR"),
    categoryColor("VFR"),
  ];
  return (
    <GlassCard edge="spotlight" edgeColor={color} className="overflow-hidden">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <motion.span
            role="img"
            aria-label={`${t("fw.category")}${labelSep(tag)}${fw.category} — ${decode}`}
            // Four-letter categories (MVFR, LIFR) are wider than the badge at text-2xl/3xl — "MVFR"
            // measured 67 px in a 64 px box, 83 in 80 (15.09.2026) — so they get one step smaller.
            className={`grid size-16 shrink-0 place-items-center rounded-2xl font-bold tracking-tight sm:size-20 ${fw.category.length > 3 ? "text-xl sm:text-2xl" : "text-2xl sm:text-3xl"}`}
            style={{ background: `${tint(color, 12)}`, color }}
            animate={reduce ? { boxShadow: `0 0 24px ${tint(color, 27)}` } : { boxShadow: [`0 0 18px ${tint(color, 20)}`, `0 0 32px ${tint(color, 40)}`, `0 0 18px ${tint(color, 20)}`] }}
            transition={reduce ? undefined : { repeat: Infinity, duration: 3.2, ease: "easeInOut" }}
          >
            {fw.category}
          </motion.span>
          <div className="min-w-0">
            <CardLabel>{t("fw.category")}</CardLabel>
            <div className="mt-0.5 text-lg font-semibold text-ink">{decode}</div>
          </div>
        </div>
        <div className="flex gap-2" aria-hidden="true">
          {(["VFR", "MVFR", "IFR", "LIFR"] as FlightCategory[]).map((c) => {
            const on = c === fw.category;
            return (
              <span key={c} className="relative rounded-xl px-2.5 py-1 text-[11px] font-semibold">
                {on && (
                  // Shared-layout highlight: slides to the active category when it
                  // changes (place switch) instead of hard-cutting. Off for reduced motion.
                  <motion.span
                    layoutId={reduce ? undefined : "fw-cat-active"}
                    className="absolute inset-0 rounded-xl"
                    style={{ background: `${categoryColor(c)}26` }}
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <span className={cn("relative z-10", !on && "text-ink-dim")} style={on ? { color: categoryColor(c) } : undefined}>
                  {c}
                </span>
              </span>
            );
          })}
        </div>
      </div>
      {/* How close the limiting factor is to the next category — ceiling (ft) and
          visibility (km), each with the four bands + an animated marker. */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <ThresholdScale
          label={t("fw.ceiling")}
          valueNode={ceilFinite ? <CountUp value={fw.ceilingFt} format={(n) => `${n0(n, tag)} ft`} /> : t("fw.unlimited")}
          value={ceilFinite ? fw.ceilingFt : 4000}
          max={4000}
          bounds={[500, 1000, 3000]}
          colors={catColors}
          reduce={reduce ?? false}
        />
        <ThresholdScale
          label={t("m.visibility")}
          valueNode={<CountUp value={visKm} format={(n) => `${fmtNum(Math.round(n * 10) / 10, tag, { maximumFractionDigits: 1 })} km`} />}
          value={visKm}
          max={11}
          bounds={[1.6, 4.8, 8]}
          colors={catColors}
          reduce={reduce ?? false}
        />
      </div>
    </GlassCard>
  );
}

/* --------------------------- runway wind analyzer -------------------------- */

function designator(headingDeg: number): string {
  const d = Math.round((((headingDeg % 360) + 360) % 360) / 10);
  const num = d === 0 ? 36 : d;
  return String(num).padStart(2, "0");
}

function RunwayWind({ fw, t, tag, heading, onHeading }: { fw: Flugwetter; t: T; tag: string; heading: number; onHeading: (h: number) => void }) {
  const { windKt, gustKt, windDir } = fw.surface;
  const xw = crosswindKt(windKt, windDir, heading);
  const xwGust = crosswindKt(gustKt, windDir, heading);
  const hw = headwindKt(windKt, windDir, heading);
  const side = crosswindSide(windDir, heading);
  const tail = hw < 0;
  // Bei Rueckenwind ist die Antwort keine Warnung, sondern die andere Pistenrichtung. Welche
  // das ist, rechnete die Bibliothek laengst (bestRunwayEnd, getestet) - benutzt hat es nie
  // jemand, und der Leser durfte das Dreieck im Kopf drehen.
  const better = bestRunwayEnd(windDir, heading);
  const betterHw = Math.abs(headwindKt(windKt, windDir, better));
  const step = (delta: number) => onHeading(heading + delta);

  return (
    <GlassCard edge="ring" className="lg:col-span-2">
      <div className="flex items-center justify-between">
        <CardLabel>{t("fw.runway")} {designator(heading)}/{designator(heading + 180)}</CardLabel>
        <div className="flex items-center gap-1.5">
          <button onClick={() => step(-10)} aria-label="-10°" className="grid size-9 place-items-center rounded-lg glass text-ink-soft transition hover:text-ink active:scale-95">
            <Minus className="size-3.5" />
          </button>
          <span className="tnum w-12 text-center text-sm font-semibold text-ink">{n0(heading, tag)}°</span>
          <button onClick={() => step(10)} aria-label="+10°" className="grid size-9 place-items-center rounded-lg glass text-ink-soft transition hover:text-ink active:scale-95">
            <Plus className="size-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 items-center gap-4 sm:grid-cols-[160px_1fr]">
        <HoverTip
          className="mx-auto w-fit rounded-2xl"
          ariaLabel={`${t("fw.runway")} ${designator(heading)}/${designator(heading + 180)} · ${n0(windKt, tag)} kt ${compass(windDir, tag)} · ${t("fw.crosswind")} ${n0(xw, tag)} · ${tail ? t("fw.tailwind") : t("fw.headwind")} ${n0(Math.abs(hw), tag)} kt`}
          tip={{
            label: `${t("fw.runway")} ${designator(heading)}/${designator(heading + 180)}`,
            value: `${n0(windKt, tag)} kt ${compass(windDir, tag)}`,
            sub: `${t("fw.crosswind")} ${n0(xw, tag)} · ${tail ? t("fw.tailwind") : t("fw.headwind")} ${n0(Math.abs(hw), tag)} kt`,
            accent: windColor(windKt),
          }}
        >
          <RunwayDiagram heading={heading} windDir={windDir} windColor={windColor(windKt)} />
        </HoverTip>
        <div className="grid grid-cols-2 gap-3">
          {tail && better !== heading && (
            <button
              type="button"
              onClick={() => onHeading(better)}
              className="col-span-2 rounded-xl bg-veil px-3 py-2 text-start text-[11px] font-semibold text-ink-soft transition hover:text-ink"
            >
              {t("fw.runway")} {designator(better)} · {t("fw.headwind")} {n0(betterHw, tag)} kt
            </button>
          )}
          <WindComp
            label={t("fw.crosswind")}
            value={xw}
            gust={xwGust}
            unit="kt"
            tag={tag}
            color={xwColor(xw)}
            sub={side === "none" ? "" : side === "left" ? "←" : "→"}
            alert={xw >= XW_LIMIT_KT}
            tip={{
              label: t("fw.crosswind"),
              value: `${n0(xw, tag)} kt`,
              sub: side === "none" ? undefined : `${side === "left" ? "←" : "→"} ${compass(windDir, tag)}`,
              delta: xwGust > xw + 0.5 ? `G ${n0(xwGust, tag)} kt` : undefined,
              deltaColor: xwColor(xw),
              accent: xwColor(xw),
            }}
          />
          <WindComp
            label={tail ? t("fw.tailwind") : t("fw.headwind")}
            value={Math.abs(hw)}
            unit="kt"
            tag={tag}
            color={tail ? ACCENTS.bad : ACCENTS.good}
            sub={tail ? "⚠" : ""}
            alert={tail}
            tip={{
              label: tail ? t("fw.tailwind") : t("fw.headwind"),
              value: `${n0(Math.abs(hw), tag)} kt`,
              sub: `${t("m.wind")} ${n0(windKt, tag)} kt ${compass(windDir, tag)}`,
              delta: Math.abs(headwindKt(gustKt, windDir, heading)) > Math.abs(hw) + 0.5 ? `G ${n0(Math.abs(headwindKt(gustKt, windDir, heading)), tag)} kt` : undefined,
              deltaColor: tail ? ACCENTS.bad : ACCENTS.good,
              accent: tail ? ACCENTS.bad : ACCENTS.good,
            }}
          />
        </div>
      </div>
    </GlassCard>
  );
}

function WindComp({ label, value, gust, unit, tag, color, sub, alert, tip }: { label: string; value: number; gust?: number; unit: string; tag: string; color: string; sub?: string; alert?: boolean; tip?: TipContent }) {
  const reduce = useReducedMotion();
  const pulse = alert && !reduce;
  const card = (
    <motion.div
      className="metric-tile p-3"
      animate={pulse ? { boxShadow: [`0 0 0 0 ${tint(color, 0)}`, `0 0 0 3px ${tint(color, 33)}`, `0 0 0 0 ${tint(color, 0)}`] } : undefined}
      transition={pulse ? { repeat: Infinity, duration: 1.8, ease: "easeInOut" } : undefined}
    >
      <span aria-hidden="true" className="pointer-events-none absolute -right-7 -top-7 size-20 rounded-full opacity-40 blur-2xl" style={{ background: color }} />
      <div className="relative flex items-center justify-between text-[11px] font-medium text-ink-dim">
        <span>{label}</span>
        {sub && <span aria-hidden="true" style={{ color }}>{sub}</span>}
      </div>
      <div className="relative tnum mt-1 text-2xl font-semibold leading-none" style={{ color }}>
        <CountUp value={value} format={(v) => `${fmtNum(Math.round(v), tag)} ${unit}`} />
      </div>
      {gust != null && gust > value + 0.5 && (
        <div className="relative tnum mt-1 text-[11px] text-ink-dim">G {fmtNum(Math.round(gust), tag)} {unit}</div>
      )}
    </motion.div>
  );
  return tip ? (
    <HoverTip
      tip={tip}
      className="rounded-2xl"
      ariaLabel={`${label}${labelSep(tag)}${tip.value}${tip.sub ? ` · ${tip.sub}` : ""}${tip.delta ? ` · ${tip.delta}` : ""}`}
    >
      {card}
    </HoverTip>
  ) : (
    card
  );
}

/** A small runway strip (rotated to heading) with the wind arrow over it. */
function RunwayDiagram({ heading, windDir, windColor }: { heading: number; windDir: number; windColor: string }) {
  const reduce = useReducedMotion();
  const size = 150;
  const c = size / 2;
  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} className="mx-auto" aria-hidden="true">
      <defs>
        <clipPath id="rwClip">
          <circle cx={c} cy={c} r={c - 4} />
        </clipPath>
      </defs>
      <circle cx={c} cy={c} r={c - 4} fill="none" stroke="var(--color-border)" strokeWidth={1} />
      {/* Flowing wind streaks drifting along the wind axis (toward where the wind
          blows) — makes the static diagram read as a live wind field. Off for
          reduced motion. Mirrors the dashboard WindCompass streak idiom. */}
      {!reduce && (
        <g clipPath="url(#rwClip)">
          <g style={{ transformBox: "view-box", transformOrigin: "center", transform: `rotate(${(windDir + 90) % 360}deg)` }}>
            {[0, 1, 2, 3, 4].map((i) => {
              const yOff = -32 + i * 16;
              return (
                <motion.line
                  key={i}
                  x1={c - 11}
                  x2={c + 11}
                  y1={c + yOff}
                  y2={c + yOff}
                  stroke={windColor}
                  strokeWidth={2}
                  strokeLinecap="round"
                  initial={{ x: -c, opacity: 0 }}
                  animate={{ x: [-c, c], opacity: [0, 0.55, 0.55, 0] }}
                  transition={{ duration: 3, repeat: Infinity, delay: i * 0.55, ease: "linear" }}
                />
              );
            })}
          </g>
        </g>
      )}
      {/* compass ticks */}
      {[0, 90, 180, 270].map((a) => {
        const r = (a * Math.PI) / 180;
        return <line key={a} x1={svgCoord(c + (c - 10) * Math.sin(r))} y1={svgCoord(c - (c - 10) * Math.cos(r))} x2={svgCoord(c + (c - 4) * Math.sin(r))} y2={svgCoord(c - (c - 4) * Math.cos(r))} stroke="var(--color-border-strong)" strokeWidth={1} />;
      })}
      {/* runway, rotated so heading points up — smoothly rotates when the user
          steps the heading (CSS transform around the viewBox centre). */}
      <g
        style={{
          transformBox: "view-box",
          transformOrigin: "center",
          transform: `rotate(${heading}deg)`,
          transition: reduce ? undefined : "transform 0.45s cubic-bezier(0.2,0.8,0.2,1)",
        }}
      >
        <rect x={c - 9} y={c - (c - 18)} width={18} height={2 * (c - 18)} rx={3} fill="rgba(230,238,255,0.16)" stroke="rgba(230,238,255,0.35)" strokeWidth={1} />
        <line x1={c} y1={c - (c - 22)} x2={c} y2={c + (c - 22)} stroke="rgba(230,238,255,0.5)" strokeWidth={1} strokeDasharray="4 5" />
      </g>
      {/* wind arrow: points the way the wind BLOWS (from windDir toward center+180) */}
      <g transform={`rotate(${(windDir + 180) % 360} ${c} ${c})`}>
        <line x1={c} y1={c - (c - 8)} x2={c} y2={c + (c - 26)} stroke={windColor} strokeWidth={2.5} strokeLinecap="round" />
        <path d={`M${c},${c + (c - 12)} l-5,-9 l10,0 z`} fill={windColor} />
      </g>
    </svg>
  );
}

/* ------------------------------- winds aloft ------------------------------ */

function WindsAloft({ fw, t, tag }: { fw: Flugwetter; t: T; tag: string }) {
  if (fw.levels.length === 0) {
    return (
      <GlassCard edge="ring">
        <CardLabel>{t("fw.windsAloft")}</CardLabel>
        <p className="mt-4 text-sm text-ink-dim">{t("fw.noLevels")}</p>
      </GlassCard>
    );
  }
  // top→down (highest level first) so the stack reads like an altitude column.
  const ordered = [...fw.levels].sort((a, b) => b.altitudeFt - a.altitudeFt);
  // Die Stelle in der Saeule, an der die Nullgradgrenze liegt: vor der ersten Zeile, die
  // tiefer liegt als sie. Liegt sie unter allen Niveaus, steht der Strich zuunterst;
  // ueber allen, zuoberst. Ohne brauchbare Zahl gar nicht.
  // Der Boden gehoert an den Fuss der Saeule: die Scherung zwischen Platzhoehe und 925 hPa
  // ist die, die beim Start und im Anflug zaehlt - sie war nicht ablesbar, weil die unterste
  // Zeile bisher 925 hPa war und der Bodenwind nur in der Pistenkarte stand.
  const ground: AloftSlot = {
    altitudeFt: fw.elevationFt,
    windKt: fw.surface.windKt,
    windDir: fw.surface.windDir,
    tempC: fw.surface.tempC,
    rh: null,
    icing: "none",
  };
  const fzFt = fw.freezingLevelFt;
  const freezingAt = Number.isFinite(fzFt) && fzFt > 0 ? ordered.findIndex((l) => l.altitudeFt < fzFt) : -1;
  return (
    <GlassCard edge="aurora" edgeColor={windColor(fw.surface.windKt)}>
      <CardLabel>{t("fw.windsAloft")}</CardLabel>
      <div className="mt-2 flex flex-col gap-1.5">
        {ordered.map((lvl, i) => {
          // Bulk wind shear to the adjacent level (the layer below, or above for
          // the lowest row) — the turbulence cue for that level.
          const nb = ordered[i + 1] ?? ordered[i - 1];
          const shearBand = nb && nb !== lvl
            ? windShearKtPer1000(lvl.windKt, lvl.windDir, nb.windKt, nb.windDir, Math.abs(nb.altitudeFt - lvl.altitudeFt)).band
            : undefined;
          return (
            <Fragment key={lvl.hPa}>
              {/* Die Nullgradgrenze gehoert IN die Hoehensaeule: die Spalte beantwortet
                  "was ist wo oben", und die Vereisungsmarken der Zeilen haengen an genau
                  dieser Hoehe - sie stand aber nur als Kachel weiter unten auf der Seite.
                  Der Strich laeuft dort, wo er in der Saeule tatsaechlich liegt. */}
              {freezingAt === i && <FreezingLine ft={fw.freezingLevelFt} t={t} tag={tag} />}
              <AloftRow lvl={lvl} t={t} tag={tag} index={i} shearBand={shearBand} />
            </Fragment>
          );
        })}
        {freezingAt === ordered.length && <FreezingLine ft={fw.freezingLevelFt} t={t} tag={tag} />}
        {(() => {
          const lowest = ordered[ordered.length - 1];
          const shearBand = lowest
            ? windShearKtPer1000(ground.windKt, ground.windDir, lowest.windKt, lowest.windDir, Math.abs(lowest.altitudeFt - ground.altitudeFt)).band
            : undefined;
          return <AloftRow lvl={ground} label={t("fw.fieldElev")} t={t} tag={tag} index={ordered.length} shearBand={shearBand} />;
        })()}
      </div>
    </GlassCard>
  );
}

/** Der 0-°C-Strich zwischen zwei Hoehenzeilen. */
function FreezingLine({ ft, t, tag }: { ft: number; t: T; tag: string }) {
  return (
    <div className="flex items-center gap-2 px-2" role="group" aria-label={`${t("fw.freezingLevel")}${labelSep(tag)}${n0(ft, tag)} ft`}>
      <span className="tnum w-14 shrink-0 text-[10px] font-semibold" style={{ color: ACCENTS.cold }}>
        {n0(ft, tag)} ft
      </span>
      <span
        className="h-px flex-1"
        style={{ background: `repeating-linear-gradient(to right, ${ACCENTS.cold} 0 5px, transparent 5px 10px)` }}
        aria-hidden="true"
      />
      <span className="shrink-0 text-[10px] font-semibold" style={{ color: ACCENTS.cold }}>
        0 °C
      </span>
    </div>
  );
}

/** Eine Zeile der Hoehensaeule — ein Druckniveau oder der Boden, der keine Druckflaeche hat
 *  und stattdessen ein Wort traegt. */
type AloftSlot = Omit<AloftLevel, "hPa"> & { hPa?: AloftLevel["hPa"] };

function AloftRow({ lvl, label, t, tag, index, shearBand }: { lvl: AloftSlot; label?: string; t: T; tag: string; index: number; shearBand?: "light" | "moderate" | "strong" }) {
  const col = windColor(lvl.windKt);
  const reduce = useReducedMotion();
  const [hover, setHover] = useState(false);
  const icingWord = lvl.icing === "likely" ? t("fw.iceLikely") : lvl.icing === "possible" ? t("fw.icePossible") : "";
  const shearWord = shearBand === "strong" ? t("fw.shearStrong") : shearBand === "moderate" ? t("fw.shearMod") : shearBand === "light" ? t("fw.shearLight") : "";
  const tempStr = `${Math.round(lvl.tempC) > 0 ? "+" : ""}${n0(lvl.tempC, tag)}°`;
  return (
    <motion.div
      className="relative grid grid-cols-[44px_28px_1fr_auto] items-center gap-2 rounded-xl px-2 py-1.5 outline-none transition hover:bg-veil focus-visible:bg-veil focus-visible:ring-1 focus-visible:ring-white/30"
      initial={reduce ? false : { opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.35, delay: reduce ? 0 : index * 0.05, ease: [0.2, 0.8, 0.2, 1] }}
      tabIndex={0}
      role="group"
      aria-label={`${label ?? `${lvl.hPa} hPa`} · ${n0(lvl.altitudeFt, tag)} ft · ${n0(lvl.windKt, tag)} kt ${compass(lvl.windDir, tag)} · ${tempStr}${icingWord ? ` · ${icingWord}` : ""}`}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      onClick={() => setHover(true)}
    >
      <AnimatePresence>
        {hover && (
          <motion.div
            className={`${TOOLTIP_BOX} -top-1 left-3 -translate-y-full`}
            initial={reduce ? false : { opacity: 0, y: 4, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.14, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <TooltipCard
              content={{
                label: `${label ?? `${lvl.hPa} hPa`} · ${n0(lvl.altitudeFt, tag)} ft`,
                value: `${n0(lvl.windKt, tag)} kt ${compass(lvl.windDir, tag)}`,
                sub: `${tempStr}${icingWord ? ` · ${icingWord}` : ""}`,
                delta: shearWord ? `${t("fw.turbulence")}${labelSep(tag)}${shearWord}` : undefined,
                deltaColor: shearBand === "strong" ? ACCENTS.bad : shearBand === "moderate" ? ACCENTS.warn : ACCENTS.info,
                accent: col,
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
      <div className="min-w-0">
        {/* Die Bodenzeile traegt ein Wort statt einer Druckflaeche — „925" und „Platzhoehe"
            stehen fuer dasselbe Konzept in der Spalte, aber nur eines davon ist eine Zahl. */}
        <div className={label ? "hyphens-auto break-words text-[10px] font-semibold leading-tight text-ink" : "tnum text-xs font-semibold text-ink"}>{label ?? lvl.hPa}</div>
        <div className="tnum text-[10px] text-ink-dim">{n0(lvl.altitudeFt, tag)} ft</div>
      </div>
      {/* wind arrow pointing the way the wind blows — rotates smoothly to the
          level's direction (no snap when the data updates) */}
      <svg viewBox="0 0 24 24" width={24} height={24} aria-hidden="true">
        <motion.g
          initial={false}
          animate={{ rotate: (lvl.windDir + 180) % 360 }}
          transition={reduce ? { duration: 0 } : { duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
          style={{ transformBox: "view-box", transformOrigin: "center" }}
        >
          <line x1={12} y1={3} x2={12} y2={20} stroke={col} strokeWidth={2} strokeLinecap="round" />
          <path d="M12,21 l-3.5,-6 l7,0 z" fill={col} />
        </motion.g>
      </svg>
      <div className="tnum text-sm" style={{ color: col }}>
        <span className="font-semibold">{n0(lvl.windKt, tag)}</span> <span className="text-[11px] text-ink-dim">kt {compass(lvl.windDir, tag)}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="tnum text-xs text-ink-soft">{Math.round(lvl.tempC) > 0 ? "+" : ""}{n0(lvl.tempC, tag)}°</span>
        {lvl.icing !== "none" && (
          <span
            className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold"
            style={{ background: `${lvl.icing === "likely" ? ACCENTS.bad : ACCENTS.warn}22`, color: lvl.icing === "likely" ? ACCENTS.bad : ACCENTS.warn }}
            aria-hidden="true"
          >
            {lvl.icing === "likely" ? t("fw.iceLikely") : t("fw.icePossible")}
          </span>
        )}
      </div>
    </motion.div>
  );
}

/* ------------------------------ QNH + perf tiles -------------------------- */

function PerfTile({ icon: Icon, color, label, value, caption, alert, tip, tag }: { icon: typeof Wind; color: string; label: string; value: React.ReactNode; caption: string; alert?: boolean; tip?: TipContent; tag: string }) {
  const reduce = useReducedMotion();
  const pulse = alert && !reduce;
  const card = (
    <motion.div
      className="h-full rounded-3xl"
      animate={pulse ? { boxShadow: [`0 0 0 0 ${tint(color, 0)}`, `0 0 0 3px ${tint(color, 33)}`, `0 0 0 0 ${tint(color, 0)}`] } : undefined}
      transition={pulse ? { repeat: Infinity, duration: 1.8, ease: "easeInOut" } : undefined}
    >
      <GlassCard padded={false} className="h-full p-3.5">
        <div className="flex items-center gap-2">
          <span className="grid size-7 shrink-0 place-items-center rounded-xl" style={{ background: `${tint(color, 12)}`, color }}>
            <Icon className="size-4" aria-hidden="true" />
          </span>
          {/* Kein truncate: bei 320 px stand dort „Nullgradgrenz…" — der Name der Kachel ist
              das Einzige, was sagt, was die Zahl darunter bedeutet. Zwei Zeilen sind besser
              als ein abgeschnittenes Wort; die Kacheln einer Reihe bleiben gleich hoch. */}
          <span className="hyphens-auto break-words text-[11px] font-medium leading-tight text-ink-dim">{label}</span>
        </div>
        <div className="tnum mt-2 text-2xl font-semibold leading-none text-ink">{value}</div>
        <div className="mt-1 truncate text-[11px] text-ink-dim">{caption}</div>
      </GlassCard>
    </motion.div>
  );
  return tip ? (
    <HoverTip
      tip={tip}
      className="h-full rounded-3xl"
      ariaLabel={`${label}${labelSep(tag)}${tip.value}${tip.sub ? ` · ${tip.sub}` : ""}${tip.delta ? ` · ${tip.delta}` : ""}`}
    >
      {card}
    </HoverTip>
  ) : (
    card
  );
}

function QnhTile({ fw, t, tag }: { fw: Flugwetter; t: T; tag: string }) {
  const TrendIcon = fw.qnhTrend === "rising" ? ChevronUp : fw.qnhTrend === "falling" ? ChevronDown : Minus;
  const trendColor = fw.qnhTrend === "rising" ? ACCENTS.good : fw.qnhTrend === "falling" ? ACCENTS.warn : ACCENTS.info;
  const trendWord = fw.qnhTrend === "rising" ? t("fw.rising") : fw.qnhTrend === "falling" ? t("fw.falling") : t("fw.steady");
  return (
    <GlassCard padded={false} className="p-3.5">
      <div className="flex items-center gap-2">
        <span className="grid size-7 shrink-0 place-items-center rounded-xl" style={{ background: tint(ACCENTS.info, 12), color: ACCENTS.info }}>
          <GaugeIcon className="size-4" aria-hidden="true" />
        </span>
        <span className="truncate text-[11px] font-medium text-ink-dim">QNH</span>
      </div>
      <div className="tnum mt-2 flex items-baseline gap-1 text-2xl font-semibold leading-none text-ink">
        <CountUp value={fw.surface.qnhHpa} format={(v) => fmtNum(Math.round(v), tag)} />
        <span className="text-[11px] font-medium text-ink-dim">hPa</span>
        <TrendIcon className="size-4" style={{ color: trendColor }} aria-hidden="true" />
      </div>
      {fw.pressureSeriesHpa.length >= 2 ? (
        <div className="mt-1">
          <Sparkline
            values={fw.pressureSeriesHpa}
            color={trendColor}
            height={20}
            // A 20 px inline trend next to the QNH reading: no room for min/max labels.
            extremes={false}
            dot={false}
            live={false}
            fill={false}
            animate={false}
            interactive
            ariaLabel="QNH · hPa"
            formatValue={(v) => `${fmtNum(Math.round(v), tag)} hPa`}
            tip={(i) => {
              const dHpa = fw.pressureSeriesHpa[i] - fw.pressureSeriesHpa[0];
              return {
                // Die Reihe ist die KOMMENDE Druckentwicklung (slice(idx, idx+12)) — sie wurde
                // aber als Rueckschau beschriftet: der letzte Punkt hiess „jetzt", die frueheren
                // „−1 h". Damit las man den Verlauf seitenverkehrt, und die Pfeilrichtung der
                // Kachel (die aus derselben Vorwaertsreihe kommt) widersprach dem Tooltip.
                label: i === 0 ? t("lbl.now") : `+${fmtNum(i, tag)} h`,
                value: `${fmtNum(Math.round(fw.pressureSeriesHpa[i]), tag)} hPa`,
                sub: trendWord,
                delta: i > 0 ? `${dHpa >= 0 ? "+" : ""}${fmtNum(Math.round(dHpa * 10) / 10, tag, { maximumFractionDigits: 1 })} hPa` : undefined,
                deltaColor: trendColor,
                accent: trendColor,
              };
            }}
          />
        </div>
      ) : (
        <div className="mt-1 truncate text-[11px]" style={{ color: trendColor }}>{trendWord}</div>
      )}
    </GlassCard>
  );
}

/* --------------------------- 24h category timeline ------------------------ */

function CategoryTimeline({ fw, t, tag, heading }: { fw: Flugwetter; t: T; tag: string; heading: number }) {
  const reduce = useReducedMotion();
  const [metric, setMetric] = useState<"cat" | "ceil" | "vis" | "xw">("cat");
  const hours = fw.hours;
  const labels = hours.map((h) => h.time.slice(11, 16));
  const tickEvery = Math.max(1, Math.ceil(hours.length / 6));
  // Die Leiste ZEIGTE den Verlauf, sagte ihn aber nicht: wer wissen wollte, wann es kippt,
  // musste die Farbstreifen absuchen. Die Frage vor einem Flug ist aber nicht "wie sieht es
  // aus", sondern "wie lange haelt es".
  const change = nextCategoryChange(hours);
  const worst = worstAhead(hours);
  // Die Leiste selbst ist eine Farbfolge — am Screenreader bleibt davon nichts. Derselbe
  // Verlauf als Satz: "VFR 13:00–04:00, LIFR 05:00–09:00". Die Fugen kommen aus den
  // Sprachhelfern, damit japanisch nicht mitten im Satz ASCII-Kommas stehen.
  // Seitenwind der gewaehlten Piste ueber die naechsten 24 h. Die stuendlichen Windreihen
  // wurden immer schon geholt, gelesen wurde bisher nur die aktuelle Stunde — die Pistenkarte
  // beantwortete damit "jetzt", nicht "heute Nachmittag", und genau das plant man.
  const xwSeries = hours.map((h) => crosswindKt(h.windKt, h.windDir, heading));
  const xwPeak = peakIndex(xwSeries);
  const xwLimitRun = firstRunAbove(xwSeries, XW_LIMIT_KT);
  const spoken = listJoin(
    categoryRuns(hours).map((r) =>
      r.from === r.to ? `${r.category} ${labels[r.from]}` : `${r.category} ${wideRange(labels[r.from], labels[r.to], tag)}`,
    ),
    tag,
  );
  if (hours.length === 0) {
    // Degrade gracefully (like WindsAloft) instead of a header + Segmented over a
    // blank strip — the HeatStrip/Sparkline both early-return null when empty.
    return (
      <GlassCard edge="ring" className="lg:col-span-2">
        <CardLabel>{t("fw.timeline")}</CardLabel>
        <p className="mt-4 text-sm text-ink-dim">{t("fw.noLevels")}</p>
      </GlassCard>
    );
  }
  return (
    <GlassCard edge="ring" className="lg:col-span-2">
      {/* Mit dem vierten Reiter passt die Leiste neben dem Titel nicht mehr in eine schmale
          Karte - der Titel brach um und die Reiter schoben sich darueber (gemessen bei 400 px,
          24.09.2026). Unter sm steht die Leiste daher unter dem Titel. */}
      <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <CardLabel>{t("fw.timeline")}</CardLabel>
        <Segmented
          ariaLabel={t("fw.timeline")}
          value={metric}
          onChange={(m) => setMetric(m)}
          items={[
            { key: "cat", label: t("fw.category") },
            { key: "ceil", label: t("fw.ceiling") },
            { key: "vis", label: t("m.visibility") },
            { key: "xw", label: t("fw.crosswind") },
          ]}
        />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
        {metric === "xw" ? (
          <>
            {xwPeak != null && (
              <span
                className="rounded-lg px-2 py-1"
                style={{ background: tint(xwColor(xwSeries[xwPeak]), 12), color: xwColor(xwSeries[xwPeak]) }}
              >
                {t("chart.peak")} · {n0(xwSeries[xwPeak], tag)} kt {labels[xwPeak]}
              </span>
            )}
            {/* Ab wann es zu viel wird und wie lange - die Frage, die eine Kurve allein nicht
                beantwortet, weil man dafuer an der 15-kt-Linie entlangfahren muesste. */}
            {xwLimitRun && (
              <span className="rounded-lg px-2 py-1" style={{ background: tint(ACCENTS.bad, 12), color: ACCENTS.bad }}>
                {XW_LIMIT_KT} kt+ · {xwLimitRun.from === xwLimitRun.to ? labels[xwLimitRun.from] : wideRange(labels[xwLimitRun.from], labels[xwLimitRun.to], tag)}
              </span>
            )}
            <span className="rounded-lg bg-veil px-2 py-1 text-ink-dim">
              {t("fw.runway")} {designator(heading)}/{designator(heading + 180)}
            </span>
          </>
        ) : change ? (
          <span className="rounded-lg px-2 py-1" style={{ background: tint(categoryColor(change.to), 12), color: categoryColor(change.to) }}>
            {t("fw.nextChange")} · {change!.to} {labels[change!.index]}
          </span>
        ) : (
          <span className="rounded-lg bg-veil px-2 py-1 text-ink-dim">
            {t("fw.noChange")} · {hours[0].category}
          </span>
        )}
        {/* Die schlechteste Stunde nur, wenn sie NICHT schon der naechste Wechsel ist — sonst
            stuenden zwei Chips mit derselben Auskunft nebeneinander. */}
        {metric !== "xw" && worst && worst.index !== change?.index && (
          <span className="rounded-lg px-2 py-1" style={{ background: tint(categoryColor(worst.category), 12), color: categoryColor(worst.category) }}>
            {worst.category} {labels[worst.index]}
          </span>
        )}
      </div>
      <div className="mt-3">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={metric}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {metric === "cat" ? (
              <HeatStrip
                values={hours.map((h) => ({ VFR: 0, MVFR: 1, IFR: 2, LIFR: 3 })[h.category])}
                colorFor={(v) => categoryColor(catAt(v))}
                times={labels}
                isDay={hours.map((h) => h.isDay)}
                height={36}
                tickEvery={tickEvery}
                tickLabel={(i) => labels[i]}
                formatValue={(v) => catAt(v)}
                tip={(i) => {
                  const h = hours[i];
                  const ceilLim = h.ceilingFt < 3000;
                  const visLim = h.visibilitySm < 5;
                  // Always decode the 4-letter code into a human phrase (VFR →
                  // fw.byNone "Clear — VFR"), reusing the banner's 30-locale keys.
                  const lim = ceilLim && visLim ? t("fw.byBoth") : ceilLim ? t("fw.byCeiling") : visLim ? t("fw.byVis") : t("fw.byNone");
                  return {
                    label: labels[i],
                    value: h.category,
                    sub: lim,
                    delta: `${n0(h.ceilingFt, tag)} ft · ${fmtNum(Math.round(h.visibilitySm * 10) / 10, tag, { maximumFractionDigits: 1 })} SM`,
                    deltaColor: categoryColor(h.category),
                    accent: categoryColor(h.category),
                  };
                }}
                ariaLabel={`${t("fw.timeline")} · ${t("fw.category")}`}
              />
            ) : metric === "ceil" ? (
              <Sparkline
                values={hours.map((h) => Math.min(h.ceilingFt, 12000))}
                times={labels}
                color={ACCENTS.info}
                height={120}
                interactive
                zeroBaseline
                // Alle drei Grenzen, nicht nur die unterste: eine Decke bei 2500 ft ist kein
                // IFR, aber eben auch kein VFR mehr. Mit nur dem IFR-Band sah so eine Stunde
                // aus wie freier Himmel. Von unten nach oben LIFR / IFR / MVFR — darueber VFR.
                bands={[
                  { from: 0, to: 500, color: categoryColor("LIFR"), opacity: 0.16 },
                  { from: 500, to: 1000, color: categoryColor("IFR"), opacity: 0.13 },
                  { from: 1000, to: 3000, color: categoryColor("MVFR"), opacity: 0.1 },
                ]}
                formatValue={(v) => `${n0(v, tag)} ft`}
                tip={(i) => {
                  const dft = hours[i].ceilingFt - hours[0].ceilingFt;
                  return {
                    label: labels[i],
                    value: `${n0(Math.min(hours[i].ceilingFt, 12000), tag)} ft`,
                    sub: `${hours[i].category}${hours[i].ceilingFt < 1000 ? ` · ${t("fw.byCeiling")}` : ""}`,
                    delta: i > 0 ? `${dft >= 0 ? "+" : ""}${n0(dft, tag)} ft` : undefined,
                    deltaColor: categoryColor(hours[i].category),
                    accent: categoryColor(hours[i].category),
                  };
                }}
                ariaLabel={`${t("fw.timeline")} · ${t("fw.ceiling")}`}
              />
            ) : metric === "vis" ? (
              <Sparkline
                values={hours.map((h) => Math.min(h.visibilitySm, 10))}
                times={labels}
                color={ACCENTS.teal}
                height={120}
                interactive
                zeroBaseline
                bands={[
                  { from: 0, to: 1, color: categoryColor("LIFR"), opacity: 0.16 },
                  { from: 1, to: 3, color: categoryColor("IFR"), opacity: 0.13 },
                  { from: 3, to: 5, color: categoryColor("MVFR"), opacity: 0.1 },
                ]}
                formatValue={(v) => `${Math.round(v * 10) / 10} SM`}
                tip={(i) => {
                  const dsm = hours[i].visibilitySm - hours[0].visibilitySm;
                  return {
                    label: labels[i],
                    value: `${fmtNum(Math.round(hours[i].visibilitySm * 10) / 10, tag, { maximumFractionDigits: 1 })} SM`,
                    sub: `${hours[i].category}${hours[i].visibilitySm < 3 ? ` · ${t("fw.byVis")}` : ""}`,
                    delta: i > 0 ? `${dsm >= 0 ? "+" : ""}${fmtNum(Math.round(dsm * 10) / 10, tag, { maximumFractionDigits: 1 })} SM` : undefined,
                    deltaColor: categoryColor(hours[i].category),
                    accent: categoryColor(hours[i].category),
                  };
                }}
                ariaLabel={`${t("fw.timeline")} · ${t("m.visibility")}`}
              />
            ) : (
              <Sparkline
                values={xwSeries}
                times={labels}
                color={ACCENTS.mod}
                height={120}
                interactive
                zeroBaseline
                // Dieselben Schwellen, die die Pistenkarte faerbt: ab 8 kt wird es Arbeit,
                // ab 15 kt ist es fuer viele Muster und Lizenzen die Grenze.
                bands={[
                  { from: XW_WORK_KT, to: XW_LIMIT_KT, color: ACCENTS.warn, opacity: 0.1 },
                  { from: XW_LIMIT_KT, to: 60, color: ACCENTS.bad, opacity: 0.13 },
                ]}
                formatValue={(v) => `${n0(v, tag)} kt`}
                tip={(i) => {
                  const xw = xwSeries[i];
                  const c = xwColor(xw);
                  return {
                    label: labels[i],
                    value: `${n0(xw, tag)} kt`,
                    sub: `${t("m.wind")} ${n0(hours[i].windKt, tag)} kt ${compass(hours[i].windDir, tag)}`,
                    delta: hours[i].gustKt > hours[i].windKt + 0.5 ? `G ${n0(crosswindKt(hours[i].gustKt, hours[i].windDir, heading), tag)} kt` : undefined,
                    deltaColor: c,
                    accent: c,
                  };
                }}
                ariaLabel={`${t("fw.crosswind")} · ${t("fw.runway")} ${designator(heading)}`}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      {/* Beide Spuren werden vorgelesen - die Kategorie als Abschnitte, der Seitenwind als
          Spitze und Grenzfenster. Eine Kurve mit 24 Punkten vorzulesen hilft niemandem. */}
      <p className="sr-only">
        {`${t("fw.timeline")}${labelSep(tag)}${spoken}`}
        {xwPeak != null
          ? ` ${t("fw.crosswind")} ${t("fw.runway")} ${designator(heading)}${labelSep(tag)}${t("chart.peak")} ${n0(xwSeries[xwPeak], tag)} kt ${labels[xwPeak]}.${xwLimitRun ? ` ${XW_LIMIT_KT} kt+ ${xwLimitRun.from === xwLimitRun.to ? labels[xwLimitRun.from] : wideRange(labels[xwLimitRun.from], labels[xwLimitRun.to], tag)}.` : ""}`
          : ""}
      </p>
    </GlassCard>
  );
}

/* ------------------------------- cloud decks ------------------------------ */

function CloudDecks({ fw, t, tag }: { fw: Flugwetter; t: T; tag: string }) {
  const reduce = useReducedMotion();
  const decks: Array<{ key: string; label: string; cover: number }> = [
    { key: "high", label: t("fw.deckHigh"), cover: fw.surface.cloudHigh },
    { key: "mid", label: t("fw.deckMid"), cover: fw.surface.cloudMid },
    { key: "low", label: t("fw.deckLow"), cover: fw.surface.cloudLow },
  ];
  // Die tiefe Schicht ab BKN ist die, aus der die Untergrenze entsteht (estimateCeilingFt
  // rechnet erst ab 50 %). Bisher sahen alle drei Balken gleich aus - die eine Zeile, die
  // die Flugkategorie macht, war von zwei belanglosen nicht zu unterscheiden.
  const ceilingDeck = fw.surface.cloudLow >= 50 ? "low" : null;
  return (
    <GlassCard edge="breathe">
      <CardLabel>{t("m.cloud")}</CardLabel>
      <div className="mt-3 flex flex-col gap-2.5">
        {decks.map((d, i) => (
          <HoverTip
            key={d.key}
            className="flex items-center gap-3 rounded-lg"
            ariaLabel={`${d.label}${labelSep(tag)}${n0(d.cover, tag)}% · ${oktaLabel(d.cover)}${d.key === ceilingDeck ? ` · ${t("fw.ceiling")}` : ""}`}
            tip={{
              label: d.label,
              value: `${n0(d.cover, tag)} %`,
              sub: oktaLabel(d.cover),
              delta: d.key === ceilingDeck ? t("fw.ceiling") : undefined,
              deltaColor: oktaColor(d.cover),
              accent: oktaColor(d.cover),
            }}
          >
            <span className="w-14 shrink-0 text-xs font-medium text-ink-dim">{d.label}</span>
            <div className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-veil">
              <motion.div
                className="absolute inset-y-0 start-0 rounded-full rtl:-scale-x-100"
                style={{ background: `linear-gradient(90deg, ${tint(oktaColor(d.cover), 60)}, ${oktaColor(d.cover)})` }}
                initial={reduce ? false : { width: 0 }}
                animate={{ width: `${Math.max(0, Math.min(100, d.cover))}%` }}
                transition={{ duration: 0.6, delay: i * 0.08, ease: [0.2, 0.8, 0.2, 1] }}
              />
            </div>
            <span className="tnum w-9 shrink-0 text-end text-xs font-semibold text-ink">{n0(d.cover, tag)}%</span>
            <span className="w-9 shrink-0 text-end text-[10px] font-semibold" style={{ color: oktaColor(d.cover) }}>{oktaLabel(d.cover)}</span>
          </HoverTip>
        ))}
      </div>
      <div className="mt-3 border-t border-white/[0.06] pt-2.5 text-[11px] text-ink-dim">
        {/* fmtNum statt roher Division: im Deutschen stand hier „11.4 °C" mit englischem Punkt. */}
        {t("fw.spread")} {fmtNum(Math.round(fw.surface.spreadC * 10) / 10, tag, { maximumFractionDigits: 1 })} °C
        {fw.levels.length >= 2 && (() => {
          // Turbulence cue = the WORST bulk shear across ADJACENT level pairs, each
          // over its own thickness (a thin-layer measure). Averaging surface→300 hPa
          // over ~28 kft washed out real shear; this is order-independent and keeps
          // the cue meaningful next to a jet aloft.
          const sorted = [...fw.levels].sort((a, b) => a.altitudeFt - b.altitudeFt);
          const rank: Record<string, number> = { light: 0, moderate: 1, strong: 2 };
          let band: "light" | "moderate" | "strong" = "light";
          for (let i = 1; i < sorted.length; i++) {
            const a = sorted[i - 1];
            const b = sorted[i];
            const s = windShearKtPer1000(a.windKt, a.windDir, b.windKt, b.windDir, b.altitudeFt - a.altitudeFt);
            if (rank[s.band] > rank[band]) band = s.band;
          }
          return <> · {t("fw.turbulence")}{labelSep(tag)}{band === "light" ? t("fw.shearLight") : band === "moderate" ? t("fw.shearMod") : t("fw.shearStrong")}</>;
        })()}
      </div>
    </GlassCard>
  );
}
