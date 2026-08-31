"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { tint } from "@/lib/colors";
import { slugify } from "@/lib/slug";
import { SEO_LANGS } from "@/lib/seo/i18n-seo";
import { Building2, Umbrella, Snowflake, ArrowUp, ArrowDown, Droplets } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { useRouteDict } from "@/components/i18n/RouteDictProvider";
import { useLocation } from "@/lib/location-context";
import { localizedCondition } from "@/lib/weather-codes";
import { localizedBlurb } from "@/lib/travel-blurbs";
import { Flag } from "@/components/ui/Flag";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import type { ExploreCategory, RankedDestination } from "@/lib/explore";
import { cn } from "@/lib/cn";

const CATS: { key: ExploreCategory; icon: typeof Building2 }[] = [
  { key: "cities", icon: Building2 },
  { key: "beaches", icon: Umbrella },
  { key: "ski", icon: Snowflake },
];

// Title/sub live in the main i18n table (explore.title / explore.sub) so all 35
// locales are native — no English fallback. The score words reuse the shared
// score.* keys (already localized everywhere); this maps the API's label to its key.
const SCORE_KEY: Record<string, string> = {
  Excellent: "score.excellent",
  Great: "score.great",
  Good: "score.good",
  Fair: "score.fair",
  Poor: "score.poor",
};

function scoreColor(s: number): string {
  // Token statt Hex: als Literale (#22c55e …) blieben diese fünf Bänder im hellen Modus auf
  // den Dunkelmodus-Tönen stehen — am 31.08.2026 auf /travel-weather zwischen 1,49:1 und
  // 3,65:1 gemessen. "Great" ist ein Gelbgrün zwischen `good` und `mod`; als color-mix
  // bleibt dieser Zwischenton in BEIDEN Farbmodi erhalten, statt zu einer der Nachbarstufen
  // zusammenzufallen.
  if (s >= 80) return "var(--color-good)";
  if (s >= 65) return "color-mix(in srgb, var(--color-good) 55%, var(--color-mod))";
  if (s >= 50) return "var(--color-mod)";
  if (s >= 35) return "var(--color-warn)";
  return "var(--color-bad)";
}

// `lang` (optional): passed by the localized /<lang>/travel-weather route. When set, labels render
// in the route language at SSR via the RouteDictProvider's seeded dict (useRouteDict) — the same
// per-locale seed the layout ships as hydration data, so there is NO all-languages table in the
// client bundle and no SEO regression. Without `lang` (the un-prefixed route) labels follow the
// app locale via loc.t. `code` drives the localized destination-link prefixes below.
export function ExploreSection({ lang }: { lang?: string } = {}) {
  const loc = useLocale();
  const tRoute = useRouteDict();
  const code = lang ?? loc.code;
  const tr = lang ? tRoute : loc.t;
  // Locale prefix for the destination links: /best-time-to-visit has localized twins only for the
  // SEO languages, so prefix only for those (never leak a language cluster to the English twin).
  const linkLang = (SEO_LANGS as readonly string[]).includes(code) ? code : "en";
  const prefix = linkLang === "en" ? "" : `/${linkLang}`;
  const { units } = useLocation();
  const toDisp = (c: number) => (units === "imperial" ? Math.round((c * 9) / 5 + 32) : Math.round(c));
  const [category, setCategory] = useState<ExploreCategory>("cities");
  const [rows, setRows] = useState<RankedDestination[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    const frame = requestAnimationFrame(() => {
      if (alive) setLoading(true);
    });
    fetch(`/api/explore?category=${category}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => { if (alive) setRows(d.destinations ?? []); })
      .catch(() => { if (alive) setRows([]); })
      .finally(() => { if (alive) setLoading(false); });
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
    };
  }, [category]);

  return (
    <section aria-labelledby="explore-h" className="mb-6">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="explore-h" className="text-lg font-semibold text-ink">{tr("explore.title")}</h2>
          <p className="text-sm text-ink-dim">{tr("explore.sub")}</p>
        </div>
        <div className="glass flex rounded-2xl p-0.5" role="tablist" aria-label={tr("explore.title")}>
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
        // Skeleton grid mirrors the LOADED layout — same columns, gap and card height,
        // and the same count as the default "cities" list (12) — so the section reserves
        // its final height up-front. The old short spinner box collapsed to ~120px and then
        // expanded to the full grid on data arrival, shoving everything below it down (~1400px
        // on the single-column mobile layout) → the view's dominant CLS. A tab switch later is
        // user-initiated (hadRecentInput) so its resize never counts toward CLS.
        <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
          {Array.from({ length: 12 }).map((_, i) => (
            <li key={i} className="glass h-[132px] animate-pulse rounded-2xl" />
          ))}
        </ol>
      ) : rows.length === 0 ? (
        <div className="glass rounded-2xl py-12 text-center text-sm text-ink-dim">—</div>
      ) : (
        <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rows.filter((d) => d.countryCode !== "IL").map((d, i) => {
            const col = scoreColor(d.score);
            return (
              <li key={`${d.name}-${d.countryCode}`} className="glass relative overflow-hidden rounded-2xl">
                {/* The ranking card was a dead display-only <li> (0 crawlable links). It now links
                    to the destination's best-time-to-visit leaf — same target CityDistributor uses
                    for travel — so the flagship explore grid feeds internal links and is navigable. */}
                <Link href={`${prefix}/best-time-to-visit/${slugify(d.name)}`} className="block p-4 transition hover:bg-veil">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    {/* Rangabzeichen. Zwei Kontrastfallen steckten hier, beide am 31.08.2026
                        gemessen: (1) weiße Ziffer auf `rgba(255,255,255,0.1)` — im hellen Modus
                        Weiß auf Weiß, 1,03:1; (2) weiße Ziffer auf der Punktzahl-Farbe — die ist
                        im DUNKLEN Modus ein helles Grün, dort 1,75:1. Der erste Platz nimmt jetzt
                        `on-brand` (kippt mit der Fläche), der Rest die versenkte Fläche + `ink`. */}
                    <span
                      className={cn(
                        "grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold",
                        i === 0 ? "text-on-brand" : "text-ink",
                      )}
                      style={{ background: i === 0 ? col : "var(--color-veil-strong)" }}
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
                    style={{ background: `${tint(col, 13)}`, color: col, border: `1px solid ${tint(col, 33)}` }}
                  >
                    {SCORE_KEY[d.scoreLabel] ? tr(SCORE_KEY[d.scoreLabel]) : d.scoreLabel} · {d.score}
                  </span>
                </div>

                <div className="mt-2 flex items-center gap-3 text-xs text-ink-dim">
                  <span className="truncate">{localizedCondition(d.weatherCode, code)}</span>
                  <span className="ms-auto inline-flex items-center gap-0.5"><ArrowUp className="size-3" />{toDisp(d.tempMax)}°</span>
                  <span className="inline-flex items-center gap-0.5"><ArrowDown className="size-3" />{toDisp(d.tempMin)}°</span>
                  <span className="inline-flex items-center gap-0.5"><Droplets className="size-3" />{Math.round(d.precipProbMax)}%</span>
                </div>

                {d.blurb && <div className="mt-2 text-xs italic text-ink-soft">{localizedBlurb(d.blurb, code)}</div>}
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
