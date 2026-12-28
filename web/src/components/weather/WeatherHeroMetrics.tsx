"use client";

import { useId, useState } from "react";
import type { HeroMetric } from "./WeatherHero";

interface Surface {
  glassBorder: string;
  glassBackground: string;
  secondaryText: string;
  accent: string;
}

/** Keep primary readings visible on phones; retain every secondary value in the SSR markup. */
export function WeatherHeroMetrics({ metrics, surface, detailsLabel, openDetailsLabel }: {
  metrics: HeroMetric[]; surface: Surface; detailsLabel?: string; openDetailsLabel?: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  const collapsible = !!detailsLabel && metrics.length > 2;
  return <>
    <dl id={id}
      className={`grid min-w-0 grid-cols-1 @min-[14rem]:grid-cols-2 gap-px overflow-hidden rounded-2xl border ${rasterAb(metrics.length)}`}
      style={{ backgroundColor: surface.glassBorder, borderColor: surface.glassBorder,
        backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)" }}>
      {metrics.map((metric, index) => <div key={metric.key}
        className={`px-3 py-2 sm:px-3.5 sm:py-3${metrics.length % 2 === 1 && index === metrics.length - 1 ? " @min-[14rem]:@max-lg:col-span-2" : ""} ${spanAb(metrics.length, index)}${collapsible && !expanded && index >= 2 ? " max-sm:hidden" : ""}`}
        style={{ background: surface.glassBackground }}>
        <dt className="text-sm font-medium leading-tight hyphens-auto break-words" style={{ color: surface.secondaryText }}>{metric.label}</dt>
        <dd className="mt-1 flex items-center gap-1.5">
          <span className="shrink-0" style={{ color: surface.accent }} aria-hidden>{metric.icon}</span>
          <span className="tnum min-w-0 text-lg font-semibold leading-tight sm:text-xl [overflow-wrap:anywhere]"><bdi dir="ltr">{metric.value}</bdi></span>
        </dd>
        {metric.note && <dd className={`mt-0.5 text-xs leading-tight${metric.key === "wind" ? "" : " hidden sm:block"}`}
          style={{ color: surface.secondaryText }}>{metric.note}</dd>}
      </div>)}
    </dl>
    {collapsible && <button type="button" aria-expanded={expanded} aria-controls={id}
      onClick={() => setExpanded(value => !value)}
      className="flex min-h-11 w-full items-center justify-between gap-2 rounded-lg text-start text-sm font-medium sm:hidden">
      <span>{expanded ? (openDetailsLabel ?? detailsLabel) : detailsLabel}</span><span className="shrink-0" aria-hidden>{expanded ? "−" : "+"}</span>
    </button>}
  </>;
}

function rasterAb(count: number): string {
  if (count >= 5) return "@lg:grid-cols-6";
  if (count === 4) return "@lg:grid-cols-4";
  if (count === 3) return "@lg:grid-cols-3";
  if (count === 2) return "@lg:grid-cols-2";
  return "@lg:grid-cols-1";
}

function spanAb(count: number, index: number): string {
  if (count < 5) return "";
  return index < 3 ? "@lg:col-span-2" : "@lg:col-span-3";
}
