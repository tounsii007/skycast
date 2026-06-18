"use client";

import { ArrowRight, Plane } from "lucide-react";
import Link from "next/link";
import { useDestinationBriefs } from "@/lib/hooks";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { CITIES } from "@/lib/travel-data";
import { comfortScore, scoreLabel } from "@/lib/travel";
import { fmtTemp } from "@/lib/units";
import { Flag } from "@/components/ui/Flag";
import { WeatherIcon } from "@/components/ui/WeatherIcon";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { Skeleton } from "@/components/ui/Skeleton";

// Rank a wider pool of destinations and show the best dozen. One batched briefs
// request (TTL-cached ~60s by useDestinationBriefs), so the larger pool doesn't
// multiply the per-visit open-meteo load.
const POOL = CITIES.slice(0, 24);
const SHOW = 12;

export function TravelCard() {
  const { units } = useLocation();
  const { t, tag } = useLocale();
  const { data, loading } = useDestinationBriefs(POOL);

  const ranked = [...data]
    .map((d) => ({ ...d, score: comfortScore(d.brief) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, SHOW);

  return (
    <GlassCard className="flex h-full flex-col">
      <div className="flex items-center justify-between">
        <CardLabel>{t("sec.bestToday")}</CardLabel>
        <Plane className="size-4 text-brand" />
      </div>

      <div className="mt-3 flex flex-1 flex-col gap-1.5">
        {loading && ranked.length === 0
          ? Array.from({ length: SHOW }).map((_, i) => (
              <Skeleton key={i} className="h-12 rounded-2xl" />
            ))
          : ranked.map((r, i) => {
              const sl = scoreLabel(r.score);
              return (
                <div key={r.dest.name} className="inset-surface flex items-center gap-3 rounded-2xl px-3 py-2">
                  <Flag code={r.dest.countryCode} className="text-base" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-ink">{r.dest.name}</div>
                    <div className="text-xs" style={{ color: sl.color }}>{t(sl.label)}</div>
                  </div>
                  <WeatherIcon code={r.brief.weatherCode} isDay={r.brief.isDay} className="size-5 text-ink-soft" />
                  <span className="tnum w-10 text-end text-sm font-semibold text-ink">
                    {fmtTemp(r.brief.temperature, units, true, tag)}
                  </span>
                </div>
              );
            })}
      </div>

      <Link
        href="/travel"
        className="mt-3 flex items-center justify-center gap-2 rounded-2xl bg-white/[0.05] px-3 py-2.5 text-sm font-medium text-ink-soft transition hover:bg-white/[0.1] hover:text-ink"
      >
        {t("sec.exploreTravel")} <ArrowRight className="size-4 rtl:-scale-x-100" />
      </Link>
    </GlassCard>
  );
}
