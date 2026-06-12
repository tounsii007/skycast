"use client";

import { motion } from "framer-motion";
import { Building2, Clock, Snowflake, Umbrella, Wind } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDestinationBriefs } from "@/lib/hooks";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { BEACHES, CITIES, SKI, type Destination } from "@/lib/travel-data";
import { beachScore, comfortScore, scoreLabel, skiScore } from "@/lib/travel";
import { fmtTemp } from "@/lib/units";
import { localizedCondition, weatherInfo } from "@/lib/weather-codes";
import { Flag } from "@/components/ui/Flag";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { GlassCard } from "@/components/ui/GlassCard";

type Cat = "cities" | "beaches" | "ski";

/** Live local wall clock (with seconds) for a destination's timezone. */
function LocalClock({ timezone, tag }: { timezone: string; tag: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  let text = "--:--:--";
  if (now != null) {
    try {
      text = new Intl.DateTimeFormat(tag, {
        timeZone: timezone,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).format(now);
    } catch {
      /* invalid timezone — keep the placeholder */
    }
  }
  return (
    <span className="tabular-nums text-ink-soft" suppressHydrationWarning>
      {text}
    </span>
  );
}

const CATS: { key: Cat; label: string; icon: typeof Building2; list: Destination[]; score: (b: import("@/lib/open-meteo").CurrentBrief) => number }[] = [
  { key: "cities", label: "Best cities today", icon: Building2, list: CITIES, score: comfortScore },
  { key: "beaches", label: "Beach finder", icon: Umbrella, list: BEACHES, score: beachScore },
  { key: "ski", label: "Ski resorts", icon: Snowflake, list: SKI, score: skiScore },
];

export function TravelExplorer() {
  const { units, setPlace } = useLocation();
  const { tag, code } = useLocale();
  const router = useRouter();
  const [cat, setCat] = useState<Cat>("cities");
  const active = CATS.find((c) => c.key === cat)!;
  const { data, loading } = useDestinationBriefs(active.list);

  const ranked = [...data]
    .map((d) => ({ ...d, score: active.score(d.brief) }))
    .sort((a, b) => b.score - a.score);

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        {CATS.map((c) => (
          <button
            key={c.key}
            onClick={() => setCat(c.key)}
            className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium transition ${
              cat === c.key ? "glass-strong text-ink" : "glass text-ink-soft hover:text-ink"
            }`}
          >
            <c.icon className={`size-4 ${cat === c.key ? "text-brand" : ""}`} />
            {c.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {loading && ranked.length === 0
          ? Array.from({ length: 9 }).map((_, i) => <GlassCard key={i} className="h-44 skeleton" sheen={false}><span /></GlassCard>)
          : ranked.map((r, i) => {
              const sl = scoreLabel(r.score);
              const info = weatherInfo(r.brief.weatherCode);
              return (
                <motion.button
                  key={r.dest.name}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.03, 0.3) }}
                  onClick={() => {
                    setPlace({
                      id: Math.round(r.dest.lat * 1000 + r.dest.lon),
                      name: r.dest.name,
                      latitude: r.dest.lat,
                      longitude: r.dest.lon,
                      country: r.dest.country,
                      countryCode: r.dest.countryCode,
                      timezone: r.brief.timezone || "auto",
                    });
                    router.push("/");
                  }}
                  className="group relative cursor-pointer overflow-hidden rounded-3xl glass p-5 text-start transition hover:glass-strong hover:ring-1 hover:ring-brand/30"
                >
                  {i === 0 && (
                    <span className="absolute end-4 top-4 rounded-full bg-good/15 px-2 py-0.5 text-[10px] font-semibold text-good">
                      TOP PICK
                    </span>
                  )}
                  <div className="flex items-center gap-3">
                    <Flag code={r.dest.countryCode} className="text-2xl" />
                    <div className="min-w-0">
                      <div className="font-semibold text-ink">{r.dest.name}</div>
                      <div className="flex items-center gap-1.5 text-xs text-ink-dim">
                        <span className="truncate">{r.dest.country}</span>
                        <span className="opacity-40">·</span>
                        <Clock className="size-3 shrink-0" aria-hidden="true" />
                        <LocalClock timezone={r.brief.timezone} tag={tag} />
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-end justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <AnimatedWeatherIcon code={r.brief.weatherCode} isDay={r.brief.isDay} temp={r.brief.temperature} windSpeed={r.brief.windSpeed} label={localizedCondition(r.brief.weatherCode, code)} className="size-10" />
                        <span className="text-4xl font-light text-ink">{fmtTemp(r.brief.temperature, units)}</span>
                      </div>
                      <div className="mt-1 text-xs text-ink-soft">
                        {info.short} · {fmtTemp(r.brief.tempMin, units)}/{fmtTemp(r.brief.tempMax, units)}
                      </div>
                    </div>
                    <div className="text-end">
                      <div className="text-2xl font-semibold" style={{ color: sl.color }}>{r.score}</div>
                      <div className="text-xs" style={{ color: sl.color }}>{sl.label}</div>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-3 border-t border-white/[0.05] pt-3 text-xs text-ink-dim">
                    <span className="flex items-center gap-1"><Umbrella className="size-3" />{r.brief.precipProbMax}%</span>
                    <span className="flex items-center gap-1"><Wind className="size-3" />{Math.round(r.brief.windSpeed)} km/h</span>
                    {r.dest.blurb && <span className="ms-auto truncate italic">{r.dest.blurb}</span>}
                  </div>
                </motion.button>
              );
            })}
      </div>
    </div>
  );
}
