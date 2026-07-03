"use client";

import { CloudDrizzle } from "lucide-react";
import { useForecastData } from "@/lib/forecast-context";
import { useLocale } from "@/lib/i18n";
import { fmtNum, fmtZoned } from "@/lib/units";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { BarSeries } from "@/components/ui/BarSeries";
import { Skeleton } from "@/components/ui/Skeleton";

// Blue intensity ramp for a 15-min precip bucket (mm) — brand cyan, deepening with
// intensity so a downpour reads darker than a drizzle.
function rainColor(mm: number, peak: number): string {
  const f = peak <= 0 ? 0 : Math.min(1, mm / peak);
  return `rgba(76, 201, 255, ${(0.22 + 0.6 * f).toFixed(2)})`;
}

/**
 * Minute nowcast — the next 2 hours of precipitation at 15-minute (radar-derived)
 * resolution. This is the MinuteCast-style "when exactly will it rain" view that the
 * hourly cards can't show. Renders nothing where Open-Meteo has no minutely coverage
 * (forecast.nowcast is then undefined), so it never shows an empty card.
 */
export function NowcastCard() {
  const { forecast, loading } = useForecastData();
  const { t, tag } = useLocale();
  if (loading || !forecast) return <Skeleton className="h-[132px] rounded-3xl glass" />;
  const pts = forecast.nowcast;
  if (!pts || pts.length === 0) return null;

  const mm = pts.map((p) => p.precipitation);
  const peak = Math.max(0, ...mm);
  const labels = pts.map((p) => fmtZoned(p.time, tag, { hour: "2-digit", minute: "2-digit" }, forecast.timezone));

  return (
    <GlassCard edge="breathe" edgeColor="#4cc9ff" className="group flex flex-col">
      <div className="flex items-center justify-between">
        <CardLabel>{t("chart.precip")} · 2 h</CardLabel>
        <span className="grid size-7 place-items-center rounded-xl bg-brand/10 text-brand transition-transform duration-300 group-hover:scale-110"><CloudDrizzle className="size-4" /></span>
      </div>
      <div className="mt-2 flex items-end gap-2">
        <span className="tnum text-3xl font-semibold text-ink">{fmtNum(Math.round(peak * 10) / 10, tag)}</span>
        <span className="mb-1 text-sm text-ink-soft">mm</span>
      </div>
      <BarSeries
        values={mm}
        max={Math.max(0.4, peak)}
        color={(v) => rainColor(v, Math.max(0.4, peak))}
        times={labels}
        height={40}
        className="mt-2"
        formatValue={(v) => `${fmtNum(Math.round(v * 10) / 10, tag)} mm`}
        tip={(i) => ({
          label: labels[i],
          value: `${fmtNum(Math.round(mm[i] * 10) / 10, tag)} mm`,
          sub: `${fmtNum(pts[i].precipitationProbability, tag)} %`,
          accent: "#4cc9ff",
        })}
        tickEvery={2}
        tickLabel={(i) => labels[i] ?? ""}
        ariaLabel={`${t("chart.precip")} · 2 h`}
      />
    </GlassCard>
  );
}
