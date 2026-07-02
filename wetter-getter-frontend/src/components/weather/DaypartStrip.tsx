import { Droplets } from "lucide-react";
import type { HourForecast } from "@/lib/types";
import type { Locale } from "@/i18n/config";
import { WeatherIcon } from "@/components/ui/WeatherIcon";
import { Temp } from "@/components/ui/Temp";

// Morning/afternoon/evening/night aggregation of the next 24 hours — the
// "Tagesabschnitte" view every big German weather portal ships.
interface Part { key: string; label: string; hours: HourForecast[] }

const RANGES: { key: string; from: number; to: number; de: string; en: string; fr: string }[] = [
  { key: "morning", from: 6, to: 12, de: "Morgens", en: "Morning", fr: "Matin" },
  { key: "afternoon", from: 12, to: 18, de: "Mittags", en: "Afternoon", fr: "Après-midi" },
  { key: "evening", from: 18, to: 24, de: "Abends", en: "Evening", fr: "Soir" },
  { key: "night", from: 0, to: 6, de: "Nachts", en: "Night", fr: "Nuit" },
];

function dominantCode(hours: HourForecast[]): number {
  // The "worst" (highest) WMO code wins — rain beats clouds beats clear.
  return hours.reduce((a, h) => Math.max(a, h.weatherCode), 0);
}

export function DaypartStrip({ hours, locale }: { hours: HourForecast[]; locale: Locale }) {
  const parts: Part[] = RANGES.map((r) => ({
    key: r.key,
    label: locale === "de" ? r.de : locale === "fr" ? r.fr : r.en,
    hours: hours.filter((h) => {
      const hh = new Date(h.time).getHours();
      return hh >= r.from && hh < r.to;
    }),
  })).filter((p) => p.hours.length > 0);

  if (parts.length < 2) return null;

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
      {parts.map((p) => {
        const tMax = Math.max(...p.hours.map((h) => h.temperature));
        const rain = Math.max(...p.hours.map((h) => h.precipitationProbability));
        const mm = p.hours.reduce((s, h) => s + (h.precipitation ?? 0), 0);
        const code = dominantCode(p.hours);
        const isDay = p.key !== "night";
        return (
          <div key={p.key} className="glass glass-hover flex flex-col items-center gap-1.5 rounded-xl p-3">
            <span className="text-[11px] font-medium uppercase tracking-wide text-ink-muted">{p.label}</span>
            <WeatherIcon code={code} isDay={isDay} className="h-7 w-7" animate={false} />
            <span className="text-base font-semibold text-ink"><Temp c={tMax} /></span>
            <span className="flex items-center gap-1 text-[11px] text-cyan">
              <Droplets className="h-3 w-3" /> {rain}%{mm >= 0.1 ? ` · ${mm.toFixed(1)} mm` : ""}
            </span>
          </div>
        );
      })}
    </div>
  );
}
