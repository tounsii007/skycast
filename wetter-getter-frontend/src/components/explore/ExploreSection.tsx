"use client";

import { useEffect, useState } from "react";
import { Building2, Umbrella, Snowflake, Loader2, ArrowUp, ArrowDown, Droplets } from "lucide-react";
import { WeatherIcon } from "@/components/ui/WeatherIcon";
import { codeToLabel } from "@/lib/weather";
import { flagFromCode } from "@/lib/flag";
import type { Locale } from "@/i18n/config";
import type { ExploreCategory, RankedDestination } from "@/lib/explore";

const CATS: { key: ExploreCategory; icon: typeof Building2 }[] = [
  { key: "cities", icon: Building2 },
  { key: "beaches", icon: Umbrella },
  { key: "ski", icon: Snowflake },
];

// Compact self-contained localization (de/en/fr + English fallback) so the section
// ships without touching all 15 typed dictionaries — matches the app's other inline
// Record<locale,…> tables (COMPASS, PHASE_NAMES).
const L: Record<string, {
  title: string; sub: string;
  cats: Record<ExploreCategory, string>;
  scores: Record<string, string>;
}> = {
  de: {
    title: "Beste-Wetter-Reiseziele heute", sub: "Live nach dem heutigen Wetter sortiert.",
    cats: { cities: "Städte", beaches: "Strände", ski: "Ski" },
    scores: { Excellent: "Ausgezeichnet", Great: "Top", Good: "Gut", Fair: "Mäßig", Poor: "Schlecht" },
  },
  en: {
    title: "Best-weather destinations today", sub: "Ranked live by today's weather.",
    cats: { cities: "Cities", beaches: "Beaches", ski: "Ski" },
    scores: { Excellent: "Excellent", Great: "Great", Good: "Good", Fair: "Fair", Poor: "Poor" },
  },
  fr: {
    title: "Meilleures destinations météo", sub: "Classées en direct selon la météo du jour.",
    cats: { cities: "Villes", beaches: "Plages", ski: "Ski" },
    scores: { Excellent: "Excellent", Great: "Super", Good: "Bien", Fair: "Moyen", Poor: "Faible" },
  },
};
const labels = (locale: string) => L[locale] ?? L[locale.split("-")[0]] ?? L.en;

// Score → accent colour (matches the app's semantic palette).
function scoreColor(s: number): string {
  if (s >= 80) return "#22c55e";
  if (s >= 65) return "#38bdf8";
  if (s >= 50) return "#facc15";
  if (s >= 35) return "#f97316";
  return "#ef4444";
}

export function ExploreSection({ locale }: { locale: Locale }) {
  const t = labels(locale);
  const [category, setCategory] = useState<ExploreCategory>("cities");
  const [rows, setRows] = useState<RankedDestination[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    fetch(`/api/explore?category=${category}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => { if (alive) setRows(d.destinations ?? []); })
      .catch(() => { if (alive) setRows([]); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [category]);

  return (
    <section aria-labelledby="explore-h" className="mt-8">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="explore-h" className="text-lg font-semibold text-ink">{t.title}</h2>
          <p className="text-sm text-ink-muted">{t.sub}</p>
        </div>
        <div className="flex rounded-xl border border-white/10 bg-white/3 p-0.5" role="tablist" aria-label={t.title}>
          {CATS.map(({ key, icon: Icon }) => (
            <button
              key={key}
              role="tab"
              aria-selected={category === key}
              onClick={() => setCategory(key)}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition ${
                category === key ? "bg-primary text-white" : "text-ink-muted hover:text-ink"
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {t.cats[key]}
            </button>
          ))}
        </div>
      </div>

      {loading || !rows ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-white/6 bg-base-800/40 py-12 text-sm text-ink-muted">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> …
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-2xl border border-white/6 bg-base-800/40 py-12 text-center text-sm text-ink-muted">—</div>
      ) : (
        <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((d, i) => {
            const col = scoreColor(d.score);
            return (
              <li
                key={`${d.name}-${d.countryCode}`}
                className="relative overflow-hidden rounded-2xl border border-white/8 bg-base-800/50 p-4 shadow-glass transition hover:border-white/15"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold text-white"
                      style={{ background: i === 0 ? col : "rgba(255,255,255,0.08)" }}
                      aria-label={`#${i + 1}`}
                    >
                      {i + 1}
                    </span>
                    <div>
                      <div className="font-semibold leading-tight text-ink">{d.name}</div>
                      <div className="text-xs text-ink-muted">{flagFromCode(d.countryCode)} {d.country}</div>
                    </div>
                  </div>
                  <WeatherIcon code={d.weatherCode} isDay={d.isDay} className="h-9 w-9" animate={false} />
                </div>

                <div className="mt-3 flex items-end justify-between">
                  <div className="text-3xl font-bold text-ink">{Math.round(d.temperature)}°</div>
                  <span
                    className="rounded-full px-2.5 py-1 text-xs font-semibold"
                    style={{ background: `${col}22`, color: col, border: `1px solid ${col}55` }}
                  >
                    {t.scores[d.scoreLabel] ?? d.scoreLabel} · {d.score}
                  </span>
                </div>

                <div className="mt-2 flex items-center gap-3 text-xs text-ink-muted">
                  <span className="truncate">{codeToLabel(d.weatherCode, locale, d.isDay)}</span>
                  <span className="ml-auto inline-flex items-center gap-0.5"><ArrowUp className="h-3 w-3" />{Math.round(d.tempMax)}°</span>
                  <span className="inline-flex items-center gap-0.5"><ArrowDown className="h-3 w-3" />{Math.round(d.tempMin)}°</span>
                  <span className="inline-flex items-center gap-0.5"><Droplets className="h-3 w-3" />{Math.round(d.precipProbMax)}%</span>
                </div>

                {d.blurb && <div className="mt-2 text-xs italic text-ink-faint">{d.blurb}</div>}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
