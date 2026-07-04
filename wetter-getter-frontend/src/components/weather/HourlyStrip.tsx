"use client";
import { useEffect, useState } from "react";
import { Droplets } from "lucide-react";
import type { HourForecast } from "@/lib/types";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { cn } from "@/lib/utils";
import { WeatherIcon } from "@/components/ui/WeatherIcon";
import { Temp } from "@/components/ui/Temp";

// Open-Meteo hourly timestamps are WALL-CLOCK LOCAL to the place ("2026-07-03T09:00",
// no offset). Convert them to absolute epochs via the place's IANA timezone so the
// strip works for ANY viewer↔place timezone combination worldwide.
function epochFromZoned(wall: string, tz?: string): number {
  if (!tz || tz === "auto") return new Date(wall).getTime(); // best effort: env-local
  const guess = Date.parse(`${wall.length === 16 ? wall + ":00" : wall}Z`); // pretend UTC
  try {
    const seen = Date.parse(
      new Intl.DateTimeFormat("sv-SE", {
        timeZone: tz,
        year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
      }).format(guess).replace(" ", "T") + "Z"
    );
    return guess - (seen - guess); // shift by the zone offset at that moment (DST-aware)
  } catch {
    return new Date(wall).getTime();
  }
}

export function HourlyStrip({
  hours,
  dict,
  locale,
  count = 12,
  timezone,
}: {
  hours: HourForecast[];
  dict: Dict;
  locale: Locale;
  count?: number;
  timezone?: string;
}) {
  // SSR/no-JS fallback: the place's own wall clock. After hydration we know the
  // VIEWER's timezone (browser) and re-label the hours in their local time — a user
  // in the USA looking at a German city sees the hours on their own watch.
  const [viewerTz, setViewerTz] = useState<string | null>(null);
  useEffect(() => {
    try { setViewerTz(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch { /* keep place time */ }
  }, []);

  const withEpochs = hours.map((h) => ({ h, epoch: epochFromZoned(h.time, timezone) }));
  // "Jetzt" = the hour slot containing the current absolute moment (the same instant
  // everywhere on the planet) — never a past midnight, for any timezone offset.
  const now = Date.now();
  let start = withEpochs.findIndex((x) => x.epoch + 3600_000 > now);
  if (start < 0) start = 0;

  const fmt = (epoch: number, tz: string | null) =>
    new Date(epoch).toLocaleTimeString(locale, {
      hour: "2-digit", minute: "2-digit",
      ...(tz ? { timeZone: tz } : timezone && timezone !== "auto" ? { timeZone: timezone } : {}),
    });

  return (
    <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
      {withEpochs.slice(start, start + count).map(({ h, epoch }, i) => (
        <div
          key={h.time}
          data-tooltip={timezone && timezone !== "auto" ? fmt(epoch, timezone) : undefined}
          className={cn(
            "flex min-w-[62px] flex-col items-center gap-1.5 rounded-xl border px-2 py-3 transition hover:border-cyan/25",
            h.isDay
              ? "border-white/[0.06] bg-white/[0.03] hover:bg-white/[0.06]"
              : "border-indigo-400/10 bg-indigo-500/[0.06] hover:bg-indigo-500/[0.1]"
          )}
        >
          <span className="text-[11px] font-medium text-ink-muted" suppressHydrationWarning>
            {i === 0 ? dict.common.now : fmt(epoch, viewerTz)}
          </span>
          <WeatherIcon code={h.weatherCode} isDay={h.isDay} className="h-6 w-6" animate={false} />
          <span className="text-sm font-semibold text-ink"><Temp c={h.temperature} /></span>
          <span className="flex items-center gap-0.5 text-[10px] text-cyan">
            <Droplets className="h-2.5 w-2.5" /> {h.precipitationProbability}%
          </span>
          {/* Amount (mm) next to the probability — market standard on hourly views. */}
          <span className="text-[10px] text-ink-muted">
            {(h.precipitation ?? 0) >= 0.1 ? `${h.precipitation.toFixed(1)} mm` : "–"}
          </span>
        </div>
      ))}
    </div>
  );
}
