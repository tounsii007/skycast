import { Droplets, Wind, Sun, Snowflake } from "lucide-react";
import type { DayForecast } from "@/lib/types";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { WeatherIcon } from "@/components/ui/WeatherIcon";
import { Temp } from "@/components/ui/Temp";

function dayName(dateStr: string, locale: Locale, idx: number, dict: Dict): { d: string; sub: string } {
  const d = new Date(dateStr + "T12:00:00");
  if (idx === 0) return { d: dict.common.today, sub: d.toLocaleDateString(locale, { day: "2-digit", month: "short" }) };
  if (idx === 1) return { d: dict.common.tomorrow, sub: d.toLocaleDateString(locale, { day: "2-digit", month: "short" }) };
  return {
    d: d.toLocaleDateString(locale, { weekday: "short" }),
    sub: d.toLocaleDateString(locale, { day: "2-digit", month: "short" }),
  };
}

// Temperature bar showing this day's min→max against the 14-day span.
function TempBar({ min, max, gMin, gMax }: { min: number; max: number; gMin: number; gMax: number }) {
  const span = gMax - gMin || 1;
  const left = ((min - gMin) / span) * 100;
  const width = ((max - min) / span) * 100;
  return (
    <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/10">
      <div
        className="absolute h-full rounded-full"
        style={{ left: `${left}%`, width: `${Math.max(width, 6)}%`, background: "linear-gradient(90deg,#38bdf8,#facc15,#f97316)" }}
      />
    </div>
  );
}

export function DailyList({
  days,
  dict,
  locale,
  detailed = false,
}: {
  days: DayForecast[];
  dict: Dict;
  locale: Locale;
  detailed?: boolean;
}) {
  const gMin = Math.min(...days.map((d) => d.tempMin));
  const gMax = Math.max(...days.map((d) => d.tempMax));

  return (
    <div className="flex flex-col divide-y divide-white/[0.06]">
      {days.map((day, i) => {
        const { d, sub } = dayName(day.date, locale, i, dict);
        return (
          <div key={day.date} className="grid grid-cols-[1fr_auto] items-center gap-3 py-2.5 sm:grid-cols-[100px_36px_60px_1fr_70px] sm:gap-4">
            <div>
              <div className="text-sm font-medium text-ink">{d}</div>
              <div className="text-[11px] text-ink-muted">{sub}</div>
            </div>
            <WeatherIcon code={day.weatherCode} isDay className="h-7 w-7 justify-self-start" animate={false} />
            <div className="hidden items-center gap-1 text-xs text-cyan sm:flex">
              <Droplets className="h-3 w-3" /> {day.precipitationProbability}%
            </div>
            <div className="hidden items-center gap-3 sm:flex">
              <span className="text-xs text-ink-muted"><Temp c={day.tempMin} /></span>
              <TempBar min={day.tempMin} max={day.tempMax} gMin={gMin} gMax={gMax} />
              <span className="text-xs font-semibold text-ink"><Temp c={day.tempMax} /></span>
            </div>
            <div className="flex items-center justify-end gap-2 text-sm sm:hidden">
              <span className="text-ink-muted"><Temp c={day.tempMin} /></span>
              <span className="font-semibold text-ink"><Temp c={day.tempMax} /></span>
            </div>
            {detailed && (
              <div className="col-span-full flex items-center gap-4 text-[11px] text-ink-muted sm:col-span-1 sm:justify-end">
                <span className="flex items-center gap-1"><Sun className="h-3 w-3 text-sun/70" /> {Math.round(day.sunshineHours ?? 0)}h</span>
                {(day.snowfallSum ?? 0) >= 0.5 && (
                  <span className="flex items-center gap-1 text-cyan"><Snowflake className="h-3 w-3" /> {day.snowfallSum.toFixed(0)} cm</span>
                )}
                <span className="flex items-center gap-1"><Wind className="h-3 w-3" /> {Math.round(day.windSpeedMax)} km/h</span>
                <span>UV {Math.round(day.uvIndexMax)}</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
