"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Plane } from "lucide-react";
import Link from "next/link";
import { useDestinationBriefs } from "@/lib/hooks";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import {
  AFRICA,
  ASIA,
  BEACHES,
  CITIES,
  HISTORIC,
  INDUSTRIAL,
  LAKE,
  MIDDLE_EAST,
  MOUNTAINS,
  TOWNS,
  type Destination,
} from "@/lib/travel-data";
import { comfortScore, destinationId, nearestDestinations, scoreLabel } from "@/lib/travel";
import { fmtTemp } from "@/lib/units";
import { localizedCity } from "@/lib/place-i18n";
import type { GeoPlace } from "@/lib/types";
import { Flag } from "@/components/ui/Flag";
import { WeatherIcon } from "@/components/ui/WeatherIcon";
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

// Worldwide pool — a genuine global spread (CITIES is European-heavy at the
// front, so mix in the regional lists). Europe pool — the European subset. The
// nearby pool is the full city catalogue (distance filtering is free; only the
// ≤24 within range actually fetch briefs).
const WORLDWIDE: Destination[] = [...CITIES.slice(0, 16), ...MIDDLE_EAST.slice(0, 4), ...AFRICA.slice(0, 6), ...ASIA.slice(0, 8)];
const EUROPE: Destination[] = CITIES.filter((d) => EUROPEAN_CC.has(d.countryCode)).slice(0, 32);
const NEARBY_ALL: Destination[] = [...CITIES, ...TOWNS, ...MOUNTAINS, ...HISTORIC, ...LAKE, ...INDUSTRIAL, ...BEACHES, ...MIDDLE_EAST, ...AFRICA, ...ASIA];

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

  // Memoize the pool so the nearby distance scan (and the briefs request) only
  // recompute when the tab or the user's location actually changes.
  const pool = useMemo<Destination[]>(() => {
    if (tab === "europe") return EUROPE;
    if (tab === "nearby") {
      return nearestDestinations(NEARBY_ALL, place.latitude, place.longitude, { radiusKm: 150, min: 0, max: 24, excludeSelf: true });
    }
    return WORLDWIDE;
  }, [tab, place.latitude, place.longitude]);

  const { data, loading } = useDestinationBriefs(pool);

  const ranked = [...data]
    .map((d) => ({ ...d, score: comfortScore(d.brief) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, SHOW);

  const tabs: Array<{ key: Tab; label: string }> = [
    { key: "worldwide", label: t("travel.worldwide") },
    { key: "europe", label: t("travel.europe") },
    { key: "nearby", label: t("travel.nearby") },
  ];

  return (
    <GlassCard className="flex h-full flex-col">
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

      <div className="mt-3 flex flex-1 flex-col gap-1.5">
        {loading && ranked.length === 0 ? (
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
                  <WeatherIcon code={r.brief.weatherCode} isDay={r.brief.isDay} className="size-5 shrink-0 text-ink-soft" />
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
