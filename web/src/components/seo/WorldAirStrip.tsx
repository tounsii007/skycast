"use client";

// The "worldwide" AQI / pollen city strip — like AirCityList, but it RESHUFFLES a fresh
// dozen destinations (famous cities + touristic islands + beach towns) on every page load,
// so the reader discovers somewhere new each refresh. Progressive enhancement:
//   • SSR renders the DETERMINISTIC `initial` set (server-fetched badges) → crawlable links
//     with scores in the HTML (SEO); the first client render matches it (no hydration jump).
//   • After mount it picks a random dozen from the pool and fetches their scores via
//     /api/air-briefs, then swaps them in.
// Locale comes from the `lang` PROP (the SEO page's route language) — never useLocale, which
// lags the URL until hydration and would render the wrong language in the SSR HTML.
import { useEffect, useState } from "react";
import Link from "next/link";
import { Flag } from "@/components/ui/Flag";
import { localizedCity } from "@/lib/place-i18n";
import { cityWeatherPath } from "@/lib/slug";
import { aqiBand, fmtNum } from "@/lib/units";
import { localeTag } from "@/lib/i18n";
import { pollenRank, RANK_COLOR } from "@/lib/seo/pollen-rank";
import { AIR_LINK_POOL, POLLEN_CC, pickRandomPool } from "@/lib/air-city-pool";
import type { AirBrief } from "@/lib/forecast-server";
import type { PageLang } from "@/lib/seo/i18n-seo";
import { ExploreGroup } from "./ExploreMore";

const SHOW = 12;

export interface WorldAirItem {
  name: string;
  countryCode: string;
  lat: number;
  lon: number;
  brief: AirBrief | null;
}

export function WorldAirStrip({
  kind,
  heading,
  lang,
  prefix,
  initial,
  europeOnly = false,
  asGroup = false,
}: {
  kind: "air-quality" | "pollen";
  heading: string;
  lang: PageLang;
  prefix: string;
  /** Deterministic SSR set (with server-fetched briefs) — the crawlable, no-flash base. */
  initial: WorldAirItem[];
  /** Pollen has Europe-only coverage → reshuffle from the pollen-covered pool so every
   *  chip keeps a real badge. */
  europeOnly?: boolean;
  /** Rendert den Streifen als Zeile INNERHALB der ExploreMore-Karte statt als eigene Karte. */
  asGroup?: boolean;
}) {
  const tag = localeTag(lang);
  const [items, setItems] = useState<WorldAirItem[]>(initial);

  useEffect(() => {
    const pool = europeOnly ? AIR_LINK_POOL.filter((d) => POLLEN_CC.has(d.countryCode)) : AIR_LINK_POOL;
    const picks = pickRandomPool(pool, SHOW);
    const ctrl = new AbortController();
    (async () => {
      try {
        const res = await fetch("/api/air-briefs", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ lats: picks.map((p) => p.lat), lons: picks.map((p) => p.lon) }),
          signal: ctrl.signal,
        });
        const briefs = res.ok ? ((await res.json()) as (AirBrief | null)[]) : [];
        setItems(picks.map((p, i) => ({ name: p.name, countryCode: p.countryCode, lat: p.lat, lon: p.lon, brief: briefs[i] ?? null })));
      } catch {
        /* keep the SSR set on any failure */
      }
    })();
    return () => ctrl.abort();
  }, [europeOnly]);

  const rows = items
    .map((c) => {
      const base = cityWeatherPath(c.name, c.countryCode);
      return base ? { ...c, href: `${prefix}${base.replace("/weather/", `/${kind}/`)}`, label: localizedCity(c.name, lang, c.countryCode) } : null;
    })
    .filter((r): r is NonNullable<typeof r> => r !== null);
  if (!rows.length) return null;

  const body = (
      <div className="flex flex-wrap gap-2 suggest-row">
        {rows.map((c) => {
          let badge = null;
          if (kind === "air-quality" && c.brief?.usAqi != null) {
            badge = <span className="tnum font-semibold" style={{ color: aqiBand(c.brief.usAqi, lang).color }}>{fmtNum(Math.round(c.brief.usAqi), tag)}</span>;
          } else if (kind === "pollen" && c.brief?.pollen != null) {
            const color = RANK_COLOR[pollenRank(c.brief.pollen)];
            badge = (
              <span className="inline-flex items-center gap-1">
                <span className="size-1.5 rounded-full" style={{ background: color }} aria-hidden="true" />
                <span className="tnum font-semibold" style={{ color }}>{fmtNum(Math.round(c.brief.pollen), tag)}</span>
              </span>
            );
          }
          return (
            <Link
              key={`${c.name}-${c.lat}-${c.lon}`}
              href={c.href}
              className="chip-icon"
            >
              <Flag code={c.countryCode} className="-ms-0.5" />
              {c.label}
              {badge}
            </Link>
          );
        })}
      </div>
  );
  if (asGroup) return <ExploreGroup label={heading} raw>{body}</ExploreGroup>;
  return (
    <section className="rounded-3xl glass p-5">
      {/* Ohne Symbol vor der Ueberschrift, wie jede Karte auf Uebersicht und Wetterseite (22.09.2026). */}
      <h2 className="mb-3 text-sm font-semibold text-ink">{heading}</h2>
      {body}
    </section>
  );
}
