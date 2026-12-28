"use client";

import Link from "next/link";
import { useId } from "react";
import { numRange } from "@/lib/i18n-punctuation";
import { CloudRain, Sun } from "lucide-react";
import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { localViewPath } from "@/lib/local-view-path";
import { localePath } from "@/lib/seo-url";
import { formatPrecipitationProbability } from "@/lib/precipitation-probability";
import { fmtZoned } from "@/lib/units";
import { nextHoursBrief } from "@/lib/next-hours-brief";

/** A small forecast summary; official warning status remains directly above it. */
export function NextHoursBrief({ compact = false }: { compact?: boolean } = {}) {
  const estimateId = useId();
  const { forecast, error, loading, stale } = useForecastData();
  const { place } = useLocation();
  const { t, tag, code } = useLocale();
  if (!forecast || forecast.example || error || loading || stale) return null;
  const brief = nextHoursBrief(forecast);
  if (!brief) return null;
  const clock = (time: string) => fmtZoned(time, tag, { hour: "2-digit", minute: "2-digit" }, forecast.timezone);
  const href = localePath(localViewPath("/hourly-weather", place), code);
  const itemClass = "flex min-h-11 min-w-0 flex-wrap items-center gap-x-2 gap-y-1 rounded-xl px-3 py-2 text-sm hover:bg-veil focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";
  const Tag = compact ? "div" : "section";
  return (
    <Tag data-next-hours-brief className={compact ? "mt-3 border-t border-border pt-2" : "rounded-2xl border border-border bg-veil p-2"} aria-label={t("sec.hourly")}>
      {!compact && <p className="px-3 pt-1 text-xs text-ink-dim">{t("sec.hourly")} · <bdi dir="ltr">{numRange(clock(brief.start), clock(brief.end), tag)}</bdi> · {t("lbl.local")}</p>}
      <div className="grid gap-1 sm:grid-cols-2">
        <Link href={href} prefetch={false} className={itemClass} aria-describedby={brief.rainEstimated ? estimateId : undefined}>
          <CloudRain className="size-4 shrink-0 text-brand" aria-hidden="true" />
          <span className="text-ink-soft">{t("chart.precip")}</span>
          <strong className="tnum text-ink"><bdi dir="ltr">{brief.rainEstimated ? "≈" : ""}{formatPrecipitationProbability(brief.rainProbability, tag)}</bdi></strong>
          {brief.rainAt && <time dateTime={brief.rainAt} className="tnum text-ink-soft">· {brief.rainNow ? t("lbl.now") : clock(brief.rainAt)}</time>}
        </Link>
        {brief.window && <Link href={href} prefetch={false} className={itemClass}>
          <Sun className="size-4 shrink-0 text-brand" aria-hidden="true" />
          <span className="text-ink-soft">{t("nav.bestWeather")}</span>
          <strong className="tnum text-ink"><bdi dir="ltr">{numRange(clock(brief.window.start), clock(brief.window.end), tag)}</bdi></strong>
        </Link>}
      </div>
      {brief.rainEstimated && <p id={estimateId} className="px-3 pb-2 text-xs leading-relaxed text-ink-soft">{t("home.rainEstimate")}</p>}
    </Tag>
  );
}
