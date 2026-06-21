"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Plane } from "lucide-react";
import Link from "next/link";
import { useDestinationBriefs } from "@/lib/hooks";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import {
  AFRICA,
  ASIA,
  CITIES,
  MIDDLE_EAST,
  type Destination,
} from "@/lib/travel-data";
import { comfortScore, destinationId, scoreLabel } from "@/lib/travel";
import { fmtTemp } from "@/lib/units";
import { localizedCity } from "@/lib/place-i18n";
import { localizedCondition } from "@/lib/weather-codes";
import type { GeoPlace } from "@/lib/types";
import { Flag } from "@/components/ui/Flag";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { FavoriteStar } from "@/components/ui/FavoriteStar";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { Skeleton } from "@/components/ui/Skeleton";

const SHOW = 12;

// Europe by ISO alpha-2 — used to build the "Europe" pool from the global list.
const EUROPEAN_CC = new Set([
  "PT", "ES", "IT", "GR", "FR", "GB", "IE", "NL", "BE", "DE", "AT", "CH", "CZ", "HU", "PL",
  "DK", "SE", "NO", "FI", "IS", "RO", "BG", "HR", "RS", "SI", "SK", "LT", "LV", "EE", "UA",
  "LU", "MT", "CY", "AL", "MK", "BA", "ME",
]);

/** Drop duplicate destinations by name (a few hubs like Dubai / Cairo appear in
 *  both CITIES and a regional list), keeping first occurrence. */
function dedupeByName(list: Destination[]): Destination[] {
  const seen = new Set<string>();
  return list.filter((d) => (seen.has(d.name) ? false : (seen.add(d.name), true)));
}

// Countries kept OUT of the worldwide list: the European set PLUS the
// transcontinental RU / TR, whose curated cities here are European-side
// (Istanbul, Moscow, Saint Petersburg) — the user wants the world tab to carry NO
// European-perceived cities. So Turkey / Russia simply don't appear in "world".
const NON_WORLD_CC = new Set([...EUROPEAN_CC, "RU", "TR"]);

// Worldwide pool — every continent EXCEPT Europe. CITIES is European-heavy at the
// FRONT, so the old `.slice(0, 16)` made the "world" list all-European (Madrid,
// Rome, London…); filtering out the European set instead keeps those out and
// surfaces the Americas / Asia / Oceania / Africa. The slice is wide enough to
// reach past the Middle-East/Africa block into Asia, Oceania and the Americas,
// and the regional lists round out coverage. Deduped by name so an overlapping
// hub isn't ranked twice. Europe pool — the European subset. The "nearby" pool is
// computed on demand from the worldwide source in lib/nearby — dynamically
// imported when (and only when) the Nearby tab is opened, so the ~710KB
// world-cities dataset never weighs down the dashboard's main bundle.
const WORLDWIDE: Destination[] = dedupeByName([
  ...CITIES.filter((d) => !NON_WORLD_CC.has(d.countryCode)).slice(0, 30),
  ...MIDDLE_EAST.slice(0, 4),
  ...AFRICA.slice(0, 6),
  ...ASIA.slice(0, 8),
]);
const EUROPE: Destination[] = CITIES.filter((d) => EUROPEAN_CC.has(d.countryCode)).slice(0, 32);
const NEARBY_RADIUS_KM = 150;

type Tab = "worldwide" | "europe" | "nearby";

function geoFrom(dest: Destination, timezone: string): GeoPlace {
  return {
    id: destinationId(dest.name, dest.lat, dest.lon),
    name: dest.name,
    latitude: dest.lat,
    longitude: dest.lon,
    country: dest.country,
    countryCode: dest.countryCode,
    timezone: timezone || "auto",
  };
}

export function TravelCard() {
  const { units, place, setPlace, toggleFavorite, isFavorite } = useLocation();
  const { t, tag, code } = useLocale();
  const [tab, setTab] = useState<Tab>("worldwide");

  // The "Nearby" pool comes from the worldwide source (lib/nearby), but that
  // module carries the ~710KB world-cities dataset — so it is loaded LAZILY via
  // dynamic import the first time the Nearby tab is opened, keeping it out of the
  // dashboard's main bundle. We stamp the loaded result with the location it was
  // computed for; `nearbyPending` (the stamp not matching the current location)
  // distinguishes "still importing/recomputing" from "genuinely empty" so the
  // card shows skeletons, not the empty state, while the chunk loads.
  const nearbyKey = `${place.latitude},${place.longitude}`;
  const [nearby, setNearby] = useState<{ key: string; pool: Destination[] } | null>(null);
  useEffect(() => {
    if (tab !== "nearby" || nearby?.key === nearbyKey) return;
    let cancelled = false;
    import("@/lib/nearby")
      .then(({ nearbyPlaces }) => {
        if (cancelled) return;
        setNearby({ key: nearbyKey, pool: nearbyPlaces(place.latitude, place.longitude, { radiusKm: NEARBY_RADIUS_KM, max: 24 }) });
      })
      .catch(() => {
        if (!cancelled) setNearby({ key: nearbyKey, pool: [] }); // fail open → empty state
      });
    return () => {
      cancelled = true;
    };
  }, [tab, nearbyKey, nearby?.key, place.latitude, place.longitude]);

  const nearbyPending = tab === "nearby" && nearby?.key !== nearbyKey;

  // Memoize the pool so the briefs request only recomputes when the tab, the
  // user's location, or the lazily-loaded nearby list actually changes.
  const pool = useMemo<Destination[]>(() => {
    if (tab === "europe") return EUROPE;
    if (tab === "nearby") return nearby?.key === nearbyKey ? nearby.pool : [];
    return WORLDWIDE;
  }, [tab, nearby, nearbyKey]);

  const { data, loading } = useDestinationBriefs(pool);

  // Rank by comfort, then — for the broad tabs — cap each COUNTRY so the list
  // spans many places instead of, say, four Egyptian cities in a row: "best
  // weather today" should read like a tour of the world, not one hot country. The
  // Nearby tab is exempt (showing same-region places is its whole purpose).
  const ranked = useMemo(() => {
    const scored = [...data].map((d) => ({ ...d, score: comfortScore(d.brief) })).sort((a, b) => b.score - a.score);
    if (tab === "nearby") return scored.slice(0, SHOW);
    const PER_COUNTRY = 2;
    const seen = new Map<string, number>();
    const out: typeof scored = [];
    for (const d of scored) {
      const n = seen.get(d.dest.countryCode) ?? 0;
      if (n >= PER_COUNTRY) continue;
      seen.set(d.dest.countryCode, n + 1);
      out.push(d);
      if (out.length >= SHOW) break;
    }
    return out;
  }, [data, tab]);

  const tabs: Array<{ key: Tab; label: string }> = [
    { key: "worldwide", label: t("travel.worldwide") },
    { key: "europe", label: t("travel.europe") },
    { key: "nearby", label: t("travel.nearby") },
  ];

  return (
    <GlassCard edge="breathe" className="group flex h-full flex-col">
      <div className="flex items-center justify-between">
        <CardLabel>{t("sec.bestToday")}</CardLabel>
        <Plane className="size-4 text-brand" />
      </div>

      <div className="mt-3 flex gap-1" role="tablist" aria-label={t("sec.bestToday")}>
        {tabs.map((tb) => (
          <button
            key={tb.key}
            type="button"
            role="tab"
            aria-selected={tab === tb.key}
            onClick={() => setTab(tb.key)}
            className={`flex-1 rounded-xl px-2 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 ${
              tab === tb.key ? "bg-brand/20 text-brand" : "bg-white/[0.04] text-ink-soft hover:bg-white/[0.08] hover:text-ink"
            }`}
          >
            {tb.label}
          </button>
        ))}
      </div>

      <div className="mt-3 flex flex-col gap-1.5 overflow-y-auto no-scrollbar xl:max-h-96">
        {(loading || nearbyPending) && ranked.length === 0 ? (
          Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-12 rounded-2xl" />)
        ) : ranked.length === 0 ? (
          <div className="grid flex-1 place-items-center py-6 text-center text-xs text-ink-dim">{t("travel.noNearby")}</div>
        ) : (
          ranked.map((r) => {
            const sl = scoreLabel(r.score);
            const gp = geoFrom(r.dest, r.brief.timezone);
            const fav = isFavorite(gp.id);
            return (
              <div key={r.dest.name} className="inset-surface flex items-center gap-1 rounded-2xl pe-1 ps-3">
                <button
                  type="button"
                  onClick={() => {
                    // Set as the active location (this also pushes it onto the
                    // search history / "Verlauf"), then jump to the top to read
                    // the city's overview.
                    setPlace(gp);
                    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="flex min-w-0 flex-1 items-center gap-3 py-2 text-start"
                >
                  <Flag code={r.dest.countryCode} className="text-base" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-ink">{localizedCity(r.dest.name, code)}</div>
                    <div className="text-xs" style={{ color: sl.color }}>{t(sl.label)}</div>
                  </div>
                  <AnimatedWeatherIcon
                    code={r.brief.weatherCode}
                    isDay={r.brief.isDay}
                    temp={r.brief.temperature}
                    windSpeed={r.brief.windSpeed}
                    label={localizedCondition(r.brief.weatherCode, code)}
                    className="size-7 shrink-0"
                  />
                  <span className="tnum w-9 text-end text-sm font-semibold text-ink">{fmtTemp(r.brief.temperature, units, true, tag)}</span>
                </button>
                <FavoriteStar
                  active={fav}
                  label={fav ? t("act.removeFavorite") : t("act.addFavorite")}
                  onToggle={(e) => {
                    e.stopPropagation();
                    toggleFavorite(gp);
                  }}
                  className="size-7"
                />
              </div>
            );
          })
        )}
      </div>

      <Link
        href="/travel"
        className="mt-3 flex items-center justify-center gap-2 rounded-2xl bg-white/[0.05] px-3 py-2.5 text-sm font-medium text-ink-soft transition hover:bg-white/[0.1] hover:text-ink"
      >
        {t("sec.exploreTravel")} <ArrowRight className="size-4 rtl:-scale-x-100" />
      </Link>
    </GlassCard>
  );
}
