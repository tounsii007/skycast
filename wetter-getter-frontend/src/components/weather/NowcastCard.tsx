import { CloudRain, CloudSun } from "lucide-react";
import type { NowcastPoint } from "@/lib/types";
import type { Dict } from "@/i18n/dictionaries";
import { nowcastSummary } from "@/lib/nowcast";
import { fmtTimeShort } from "@/lib/weather";
import { Card, CardTitle } from "@/components/ui/Card";

// MinuteCast-style radar nowcast: the next ~2 hours of precipitation at 15-minute
// resolution. Renders nothing when the place/region has no minutely coverage (the
// data layer leaves `minutely` undefined there), so it never shows an empty card.
export function NowcastCard({ minutely, dict }: { minutely?: NowcastPoint[]; dict: Dict }) {
  const summary = nowcastSummary(minutely);
  if (!minutely || minutely.length === 0 || !summary) return null;

  const t = dict.nowcast;
  const headline =
    summary.kind === "dry" ? t.dry
      : summary.kind === "ongoing" ? t.ongoing
      : summary.kind === "starts" ? t.startsAt.replace("{time}", fmtTimeShort(summary.at!))
      : t.stopsAt.replace("{time}", fmtTimeShort(summary.at!));
  const dry = summary.kind === "dry";

  // Bar height is proportional to precip, capped so a downpour doesn't blow the card.
  // Empty buckets still get a 2px stub so the timeline reads as continuous.
  const max = Math.max(0.4, summary.peak);
  const pct = (mm: number) => (mm <= 0 ? 0 : Math.max(6, Math.round((mm / max) * 100)));

  return (
    <Card className="card-pad">
      <CardTitle right={<span className="text-[11px] text-ink-muted">{t.sub}</span>}>{t.title}</CardTitle>
      <div className="mt-3 flex items-center gap-2">
        {dry ? <CloudSun className="h-5 w-5 text-sun" /> : <CloudRain className="h-5 w-5 text-cyan" />}
        <span className="text-sm font-semibold text-ink">{headline}</span>
      </div>
      {/* 15-min precip timeline — only when there's actual rain in the window; a dry
          forecast shows just the headline, no empty chart. */}
      {!dry && (
        <div className="mt-4 flex h-20 items-end gap-1.5">
          {minutely.map((p, i) => (
            <div key={p.time} className="flex flex-1 flex-col items-center justify-end gap-1" data-tooltip={`${fmtTimeShort(p.time)} · ${p.precipitation.toFixed(1)} mm · ${p.precipitationProbability}%`}>
              <div
                className="w-full rounded-t bg-gradient-to-t from-cyan/25 to-cyan/70"
                style={{ height: `${pct(p.precipitation)}%`, minHeight: p.precipitation > 0 ? undefined : 2, opacity: p.precipitation > 0 ? 1 : 0.25 }}
              />
              <span className="text-[9px] leading-none text-ink-muted" suppressHydrationWarning>
                {i === 0 ? dict.common.now : i % 2 === 0 ? fmtTimeShort(p.time) : ""}
              </span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
