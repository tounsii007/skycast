import { Droplets } from "lucide-react";
import type { HourForecast } from "@/lib/types";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { fmtHour } from "@/lib/weather";
import { cn } from "@/lib/utils";
import { WeatherIcon } from "@/components/ui/WeatherIcon";
import { Temp } from "@/components/ui/Temp";

export function HourlyStrip({
  hours,
  dict,
  locale,
  count = 12,
}: {
  hours: HourForecast[];
  dict: Dict;
  locale: Locale;
  count?: number;
}) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
      {hours.slice(0, count).map((h, i) => (
        <div
          key={h.time}
          className={cn(
            "flex min-w-[62px] flex-col items-center gap-1.5 rounded-xl border px-2 py-3 transition hover:border-cyan/25",
            h.isDay
              ? "border-white/[0.06] bg-white/[0.03] hover:bg-white/[0.06]"
              : "border-indigo-400/10 bg-indigo-500/[0.06] hover:bg-indigo-500/[0.1]"
          )}
        >
          <span className="text-[11px] font-medium text-ink-muted">{i === 0 ? dict.common.now : fmtHour(h.time, locale)}</span>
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
