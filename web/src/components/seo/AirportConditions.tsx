"use client";

import type { ComponentType } from "react";
import { m as motion, useReducedMotion } from "framer-motion";
import { Cloud, CloudFog, Droplet, Eye, Gauge, Thermometer, Wind } from "lucide-react";
import { METRIC, tint } from "@/lib/colors";
import { CompassDial, RingGauge, ScaleBar } from "@/components/dashboard/MetricViz";

// Iteration 6 — a modern, animated re-skin of the flight-category + conditions panel for the
// airport view. Client component (staggered entrance + the dashboard's animated ring/scale/compass
// viz) but PURELY presentational: the category strings, every metric label and the formatted values
// arrive pre-localised from the server, so there is no English SSR leak. Mirrors the main
// dashboard's CurrentHero chips so the airport page reads as one visual family with the app.

const GRID_V = { hidden: {}, show: { transition: { staggerChildren: 0.05, delayChildren: 0.08 } } };
const TILE_V = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0, transition: { duration: 0.34, ease: [0.2, 0.8, 0.2, 1] as const } } };

type IconT = ComponentType<{ className?: string; strokeWidth?: number; style?: React.CSSProperties; "aria-hidden"?: boolean | "true" | "false" }>;
type MetricKey = "visibility" | "ceiling" | "wind" | "gusts" | "cloud" | "temp" | "dew" | "pressure";

const META: Record<MetricKey, { Icon: IconT; accent: string; viz?: "compass" | "ring" | "scale" }> = {
  visibility: { Icon: Eye, accent: METRIC.visibility, viz: "scale" },
  ceiling: { Icon: CloudFog, accent: METRIC.cloud },
  wind: { Icon: Wind, accent: METRIC.wind, viz: "compass" },
  gusts: { Icon: Wind, accent: METRIC.wind },
  cloud: { Icon: Cloud, accent: METRIC.cloud, viz: "ring" },
  temp: { Icon: Thermometer, accent: METRIC.dew },
  dew: { Icon: Droplet, accent: METRIC.dew },
  pressure: { Icon: Gauge, accent: METRIC.pressure },
};

export interface AirportMetric {
  key: MetricKey;
  label: string;
  value: string;
  /** Raw number driving the viz: wind → direction°, cloud → %, visibility → 0..1 fraction. */
  raw?: number;
  /** Erklaert einen Wert, der FEHLT — als title-Attribut an der Zelle. */
  note?: string;
}

export function AirportConditions({
  category, categoryColor, categoryDesc, categoryLabel, conditionsLabel, note, metrics,
}: {
  category: string;
  categoryColor: string;
  categoryDesc: string;
  categoryLabel: string;
  conditionsLabel: string;
  note: string;
  metrics: AirportMetric[];
}) {
  const reduce = useReducedMotion() ?? false;
  return (
    <section
      className="relative overflow-hidden rounded-3xl glass-strong p-5 sm:p-6"
      aria-label={categoryLabel}
      style={{ boxShadow: `inset 0 1px 0 var(--color-veil-strong)` }}
    >
      {/* category-tinted aurora wash */}
      <div aria-hidden className="pointer-events-none absolute inset-0"
        style={{ background: `radial-gradient(120% 140% at 100% 0%, ${tint(categoryColor, 16)}, transparent 55%)` }} />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[3px]"
        style={{ background: `linear-gradient(90deg, ${categoryColor}, transparent)` }} />

      {/* headline: pulsing category badge + label */}
      <div className="relative flex items-center gap-4">
        {/* MVFR / LIFR do not fit the 64 px badge at text-2xl — one step smaller for four letters. */}
        <div className={`relative grid size-16 shrink-0 place-items-center rounded-2xl font-extrabold tracking-tight ${String(category).length > 3 ? "text-xl" : "text-2xl"}`}
          style={{ background: tint(categoryColor, 14), color: categoryColor }}>
          {!reduce && (
            <motion.span className="absolute inset-0 rounded-2xl" style={{ boxShadow: `0 0 0 2px ${categoryColor}` }}
              initial={{ opacity: 0.5, scale: 1 }} animate={{ opacity: 0, scale: 1.35 }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }} aria-hidden />
          )}
          {category}
        </div>
        <div className="min-w-0">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{categoryLabel}</div>
          <div className="text-xl font-bold text-ink">{category}</div>
          <div className="text-sm text-ink-soft">{categoryDesc}</div>
        </div>
      </div>

      {/* metric chips — staggered in, each with icon + accent + optional mini-viz */}
      <motion.dl
        className="relative mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4"
        variants={GRID_V} initial={reduce ? false : "hidden"} animate="show"
      >
        {metrics.map((m) => {
          const { Icon, accent, viz } = META[m.key];
          return (
            <motion.div
              key={m.key}
              variants={reduce ? undefined : TILE_V}
              whileHover={reduce ? undefined : { y: -3, boxShadow: `0 16px 38px -18px ${tint(accent, 40)}` }}
              className="relative overflow-hidden rounded-2xl px-3.5 py-3"
              // Nur gesetzt, wo ein Wert FEHLT: die Erklaerung, warum die Zelle keine Zahl
              // traegt und was das fuer die Flugkategorie bedeutet.
              title={m.note}
              style={{
                background: "linear-gradient(180deg, var(--color-veil-strong), var(--color-veil) 46%)",
                border: "1px solid var(--color-veil-strong)",
              }}
            >
              <span aria-hidden className="pointer-events-none absolute -right-6 -top-6 size-16 rounded-full opacity-40 blur-2xl" style={{ background: accent }} />
              <dt className="relative text-[10px] font-semibold uppercase leading-tight tracking-[0.04em] text-ink-dim [overflow-wrap:anywhere]">{m.label}</dt>
              <dd className="relative mt-2 flex items-center gap-2.5">
                {viz === "compass" && m.raw != null ? (
                  <CompassDial dir={m.raw} color={accent} />
                ) : viz === "ring" && m.raw != null ? (
                  <RingGauge value={m.raw} max={100} color={accent} />
                ) : (
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl" style={{ background: tint(accent, 12), boxShadow: `inset 0 0 0 1px ${tint(accent, 20)}` }}>
                    <Icon className="size-5" strokeWidth={1.9} style={{ color: accent }} aria-hidden="true" />
                  </span>
                )}
                <span dir="ltr" className="tnum min-w-0 text-base font-semibold [overflow-wrap:anywhere] sm:truncate" style={{ color: accent }}>{m.value}</span>
              </dd>
              {viz === "scale" && m.raw != null && <ScaleBar frac={m.raw} color={accent} />}
            </motion.div>
          );
        })}
      </motion.dl>

      <p className="relative mt-3 text-[11px] text-ink-dim">{note}</p>
    </section>
  );
}
