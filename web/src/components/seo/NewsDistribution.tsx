// Server-rendered (in-HTML, crawlable, theme-aware) distribution diagram for a live weather-news
// ranking. Renders the spread of the ranked metric across the tracked cities as a coloured severity
// track with one dot per city and a highlighted leader marker — the "diagram" companion to the
// ranking table. Banded metrics (AQI / UV) also get a localized legend, reusing the SAME aqiBand /
// uvBand helpers their dedicated views use, so the scale never drifts. Pure + server-safe (no
// client JS): the colour ramp is a CSS gradient of var()-backed tokens that theme in both modes.
import type { CSSProperties } from "react";
import { METRIC_CFG, BAND_SAMPLES, type NewsMetric } from "@/lib/seo/news-metrics";
import { aqiBand, uvBand } from "@/lib/units";

function Legend({ chips }: { chips: Array<{ label: string; color: string }> }) {
  return (
    <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1.5">
      {chips.map((c) => (
        <span key={c.label} className="inline-flex items-center gap-1.5 text-[11px] text-ink-dim">
          <span className="size-2 rounded-full" style={{ background: c.color }} aria-hidden="true" />
          {c.label}
        </span>
      ))}
    </div>
  );
}

export function NewsDistribution({
  values,
  metric,
  lang,
  minLabel,
  maxLabel,
  title,
  caption,
}: {
  values: number[];
  metric: NewsMetric;
  lang: string;
  minLabel: string;
  maxLabel: string;
  title: string;
  caption: string;
}) {
  // Needs a real spread to be worth drawing; a flat 2-city list is just the table.
  if (values.length < 3) return null;
  const cfg = METRIC_CFG[metric];
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(1e-6, max - min);
  const pos = (v: number) => ((v - min) / span) * 100;
  // Gradient sampled along the observed range → the track itself is the severity scale.
  const stops = Array.from({ length: 7 }, (_, i) => {
    const v = min + (span * i) / 6;
    return `${cfg.color(v)} ${Math.round((i / 6) * 100)}%`;
  }).join(", ");
  const leaderV = cfg.dir === "asc" ? min : max;

  return (
    <section className="rounded-3xl glass p-5" aria-labelledby="news-distribution-title">
      <h2 id="news-distribution-title" className="text-sm font-semibold text-ink">{title}</h2>
      <p className="mt-1 text-xs text-ink-dim">{caption}</p>
      <div className="relative mt-4 h-2.5 rounded-full" style={{ background: `linear-gradient(90deg, ${stops})` }}>
        {/* Specular sheen sweeping across the scale (inset-0 → never exceeds the track). */}
        <span className="news-sheen pointer-events-none absolute inset-0 rounded-full" aria-hidden="true" />
        {values.map((v, i) => (
          <span
            key={i}
            className="news-dot absolute top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/75 ring-1 ring-black/20"
            style={{ left: `${pos(v)}%`, animationDelay: `${Math.min(i * 35, 900)}ms` }}
            aria-hidden="true"
          />
        ))}
        <span
          className="news-leader absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white shadow"
          style={{ left: `${pos(leaderV)}%`, background: cfg.color(leaderV), "--news-leader": cfg.color(leaderV) } as CSSProperties}
          aria-hidden="true"
        />
      </div>
      <div className="mt-1.5 flex justify-between text-[10px] tnum text-ink-dim">
        <span>{minLabel}</span>
        <span>{maxLabel}</span>
      </div>
      {cfg.banded === "aqi" && <Legend chips={BAND_SAMPLES.aqi.map((v) => aqiBand(v, lang))} />}
      {cfg.banded === "uv" && <Legend chips={BAND_SAMPLES.uv.map((v) => uvBand(v, lang))} />}
    </section>
  );
}
