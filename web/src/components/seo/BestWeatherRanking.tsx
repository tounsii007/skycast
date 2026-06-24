// Compact "best weather today" ranking for the city page — three instances
// (worldwide / Europe / nearby). PRESENTATIONAL: the caller (CityWeather) fetches ONE
// combined briefs batch for all three pools and passes the relevant slice here, so a city
// page costs a single extra upstream call (not three) — keeps it light + 429-safe. Scores
// with the same weatherScore() as /best-weather/<country>, sorts, shows the top few.
import Link from "next/link";
import { ArrowDown, ArrowUp, Droplet, Wind } from "lucide-react";
import { cityPath } from "@/lib/seo/locations";
import { weatherScore } from "@/lib/seo/weather-score";
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import { localizedCity } from "@/lib/place-i18n";
import { ACCENTS } from "@/lib/colors";
import { hotCls, hotStyle } from "@/lib/hot";
import type { PageLang } from "@/lib/seo/i18n-seo";
import type { City } from "@/lib/world-cities";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";

export type BestPool = "world" | "europe" | "nearby";

/** Minimal brief shape this card needs — structurally satisfied by getBriefsDirect's rows. */
export interface RankBrief {
  temperature: number;
  tempMin: number;
  tempMax: number;
  weatherCode: number;
  isDay: boolean;
  windSpeed: number;
  precipProbMax: number;
}

const round = (n: number) => Math.round(n);
const scoreColor = (s: number) => (s >= 80 ? ACCENTS.good : s >= 65 ? ACCENTS.mod : s >= 50 ? ACCENTS.warn : ACCENTS.bad);

// Section titles. Curated for the major SEO languages; any other locale falls back
// to English at the call site (kept local so no app-i18n coverage gate applies).
const TITLES: Partial<Record<PageLang, Record<BestPool, string>>> = {
  en: { world: "Best weather worldwide today", europe: "Best weather in Europe today", nearby: "Best weather nearby today" },
  de: { world: "Bestes Wetter weltweit heute", europe: "Bestes Wetter in Europa heute", nearby: "Bestes Wetter in der Nähe heute" },
  es: { world: "Mejor tiempo del mundo hoy", europe: "Mejor tiempo de Europa hoy", nearby: "Mejor tiempo cerca de ti hoy" },
  fr: { world: "Meilleure météo dans le monde aujourd'hui", europe: "Meilleure météo en Europe aujourd'hui", nearby: "Meilleure météo à proximité aujourd'hui" },
  it: { world: "Miglior meteo nel mondo oggi", europe: "Miglior meteo in Europa oggi", nearby: "Miglior meteo nelle vicinanze oggi" },
  pt: { world: "Melhor tempo do mundo hoje", europe: "Melhor tempo na Europa hoje", nearby: "Melhor tempo perto de si hoje" },
  nl: { world: "Beste weer wereldwijd vandaag", europe: "Beste weer in Europa vandaag", nearby: "Beste weer in de buurt vandaag" },
};

export function BestWeatherRanking({
  cities,
  briefs,
  lang,
  pool,
  limit = 5,
}: {
  cities: City[];
  briefs: (RankBrief | null)[];
  lang: PageLang;
  pool: BestPool;
  limit?: number;
}) {
  if (!cities.length || !briefs.length) return null;
  const prefix = lang === "en" ? "" : `/${lang}`;
  const title = (TITLES[lang] ?? TITLES.en!)[pool];

  const ranked = cities
    .map((city, i) => {
      const b = briefs[i];
      return b
        ? { city, temp: b.temperature, tempMin: b.tempMin, tempMax: b.tempMax, code: b.weatherCode, isDay: b.isDay, windSpeed: b.windSpeed, precip: b.precipProbMax, score: weatherScore(b) }
        : null;
    })
    .filter((r): r is NonNullable<typeof r> => r !== null)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
  if (!ranked.length) return null;

  return (
    <section className="rounded-3xl glass p-5" aria-label={title}>
      <h2 className="mb-3 text-sm font-semibold text-ink">{title}</h2>
      <ol className="space-y-2">
        {ranked.map((r, i) => {
          const cond = conditionLabel(weatherInfo(r.code).kind, lang);
          const col = scoreColor(r.score);
          const medal = i === 0 ? "#f5c451" : i === 1 ? "#cdd5e0" : i === 2 ? "#cd8e57" : null;
          return (
            <li key={`${r.city.name}-${r.city.lat}`} className="animate-rise" style={{ animationDelay: `${Math.min(i * 0.04, 0.3)}s` }}>
              <Link
                href={`${prefix}${cityPath(r.city)}`}
                className="group flex items-center gap-3 rounded-2xl bg-white/[0.02] px-3 py-2.5 transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.05] hover:ring-1 hover:ring-white/10"
              >
                <span className={`w-5 shrink-0 text-center text-sm tnum ${medal ? "font-bold" : "font-semibold text-ink-dim"}`} style={medal ? { color: medal, textShadow: `0 0 10px ${medal}55` } : undefined}>{i + 1}</span>
                <AnimatedWeatherIcon code={r.code} isDay={r.isDay} temp={r.temp} windSpeed={r.windSpeed} label={cond} className="size-8 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-ink">{localizedCity(r.city.name, lang)}</div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-ink-dim tnum">
                    <span className="text-ink-soft">{cond}</span>
                    <span className="inline-flex items-center gap-0.5">
                      <ArrowUp className="size-2.5 text-hot" aria-hidden="true" /><span className={hotCls("", r.tempMax)} style={hotStyle(r.tempMax)}>{round(r.tempMax)}°</span>
                      <ArrowDown className="ms-0.5 size-2.5 text-cold" aria-hidden="true" />{round(r.tempMin)}°
                    </span>
                    <span className="inline-flex items-center gap-0.5"><Wind className="size-2.5" aria-hidden="true" />{round(r.windSpeed)} km/h</span>
                    <span className="inline-flex items-center gap-0.5"><Droplet className="size-2.5" aria-hidden="true" />{round(r.precip)}%</span>
                  </div>
                </div>
                <span className="w-12 shrink-0 text-right text-sm font-semibold tnum" style={{ color: col }}>
                  {r.score}
                  <span className="ml-0.5 text-[10px] font-normal text-ink-dim">/100</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
