"use client";

import { useEffect, useState } from "react";
import { Building2, Umbrella, Snowflake, Loader2, ArrowUp, ArrowDown, Droplets } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { useLocation } from "@/lib/location-context";
import { localizedCondition } from "@/lib/weather-codes";
import { Flag } from "@/components/ui/Flag";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import type { ExploreCategory, RankedDestination } from "@/lib/explore";

const CATS: { key: ExploreCategory; icon: typeof Building2 }[] = [
  { key: "cities", icon: Building2 },
  { key: "beaches", icon: Umbrella },
  { key: "ski", icon: Snowflake },
];

// Compact self-contained localization (de/en/fr + English fallback) — mirrors the
// TravelExplorer's inline RANK_WORD table so a single discovery band doesn't need a
// new app-i18n key across all 35 locales.
const L: Record<string, {
  title: string; sub: string;
  cats: Record<ExploreCategory, string>;
  scores: Record<string, string>;
}> = {
  en: {
    title: "Best-weather destinations today", sub: "Ranked live by today's weather.",
    cats: { cities: "Cities", beaches: "Beaches", ski: "Ski" },
    scores: { Excellent: "Excellent", Great: "Great", Good: "Good", Fair: "Fair", Poor: "Poor" },
  },
  de: {
    title: "Beste-Wetter-Reiseziele heute", sub: "Live nach dem heutigen Wetter sortiert.",
    cats: { cities: "Städte", beaches: "Strände", ski: "Ski" },
    scores: { Excellent: "Ausgezeichnet", Great: "Top", Good: "Gut", Fair: "Mäßig", Poor: "Schlecht" },
  },
  fr: {
    title: "Meilleures destinations météo", sub: "Classées en direct selon la météo du jour.",
    cats: { cities: "Villes", beaches: "Plages", ski: "Ski" },
    scores: { Excellent: "Excellent", Great: "Super", Good: "Bien", Fair: "Moyen", Poor: "Faible" },
  },
};
const labels = (loc: string) => L[loc] ?? L[loc.split("-")[0]] ?? L.en;

function scoreColor(s: number): string {
  if (s >= 80) return "#22c55e";
  if (s >= 65) return "#38bdf8";
  if (s >= 50) return "#facc15";
  if (s >= 35) return "#f97316";
  return "#ef4444";
}

export function ExploreSection() {
  const { code, t: tr } = useLocale();
  const { units } = useLocation();
  const t = labels(code);
  const toDisp = (c: number) => (units === "imperial" ? Math.round((c * 9) / 5 + 32) : Math.round(c));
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
    <section aria-labelledby="explore-h" className="mb-6">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="explore-h" className="text-lg font-semibold text-ink">{t.title}</h2>
          <p className="text-sm text-ink-dim">{t.sub}</p>
        </div>
        <div className="glass flex rounded-2xl p-0.5" role="tablist" aria-label={t.title}>
          {CATS.map(({ key, icon: Icon }) => (
            <button
              key={key}
              role="tab"
              aria-selected={category === key}
              onClick={() => setCategory(key)}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                category === key ? "bg-veil-strong text-ink" : "text-ink-dim hover:text-ink"
              }`}
            >
              <Icon className="size-3.5" aria-hidden="true" />
              {/* Category labels reuse the main-i18n travel.* keys (localized in
                  all 35 locales) so the tabs never fall back to English, unlike
                  the local en/de/fr title/sub table above. */}
              {tr(`travel.${key}`)}
            </button>
          ))}
        </div>
      </div>

      {loading || !rows ? (
        <div className="glass flex items-center justify-center gap-2 rounded-2xl py-12 text-sm text-ink-dim">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" /> …
        </div>
      ) : rows.length === 0 ? (
        <div className="glass rounded-2xl py-12 text-center text-sm text-ink-dim">—</div>
      ) : (
        <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((d, i) => {
            const col = scoreColor(d.score);
            return (
              <li key={`${d.name}-${d.countryCode}`} className="glass relative overflow-hidden rounded-2xl p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold text-white"
                      style={{ background: i === 0 ? col : "rgba(255,255,255,0.1)" }}
                      aria-label={`#${i + 1}`}
                    >
                      {i + 1}
                    </span>
                    <div>
                      <div className="font-semibold leading-tight text-ink">{d.name}</div>
                      <div className="flex items-center gap-1 text-xs text-ink-dim"><Flag code={d.countryCode} /> {d.country}</div>
                    </div>
                  </div>
                  <AnimatedWeatherIcon code={d.weatherCode} isDay={d.isDay} className="size-9" />
                </div>

                <div className="mt-3 flex items-end justify-between">
                  <div className="text-3xl font-bold text-ink">{toDisp(d.temperature)}°</div>
                  <span
                    className="rounded-full px-2.5 py-1 text-xs font-semibold"
                    style={{ background: `${col}22`, color: col, border: `1px solid ${col}55` }}
                  >
                    {t.scores[d.scoreLabel] ?? d.scoreLabel} · {d.score}
                  </span>
                </div>

                <div className="mt-2 flex items-center gap-3 text-xs text-ink-dim">
                  <span className="truncate">{localizedCondition(d.weatherCode, code)}</span>
                  <span className="ms-auto inline-flex items-center gap-0.5"><ArrowUp className="size-3" />{toDisp(d.tempMax)}°</span>
                  <span className="inline-flex items-center gap-0.5"><ArrowDown className="size-3" />{toDisp(d.tempMin)}°</span>
                  <span className="inline-flex items-center gap-0.5"><Droplets className="size-3" />{Math.round(d.precipProbMax)}%</span>
                </div>

                {d.blurb && <div className="mt-2 text-xs italic text-ink-soft">{d.blurb}</div>}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
