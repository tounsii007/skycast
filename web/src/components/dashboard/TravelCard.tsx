"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUp, Droplet, Plane, Sparkles, Sun, Thermometer, Wind } from "lucide-react";
import Link from "next/link";
import { useDestinationBriefs } from "@/lib/hooks";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { localePath } from "@/lib/seo-url";
import { hotCls, hotStyle } from "@/lib/hot";
import {
  AFRICA,
  ASIA,
  BEACHES,
  CITIES,
  ISLANDS,
  MIDDLE_EAST,
  type Destination,
} from "@/lib/travel-data";
import { comfortScore, destinationId, scoreLabel } from "@/lib/travel";
import { interleaveByContinent, pickAcrossContinents } from "@/lib/continents";
import { sliceNearby, fetchNearbyCandidates } from "@/lib/nearby-slice";
import { fmtSpeed, fmtTemp } from "@/lib/units";
import { localizedCity } from "@/lib/place-i18n";
import { localizedCondition } from "@/lib/weather-codes";
import type { CurrentBrief } from "@/lib/open-meteo";
import type { GeoPlace } from "@/lib/types";
import { Flag } from "@/components/ui/Flag";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { FavoriteStar } from "@/components/ui/FavoriteStar";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { useLocationGate } from "@/lib/location-gate";

const SHOW = 18; // size of the ranked/diversified pool (round-robin across continents/countries)
const SHOW_ROWS = 7; // rows actually rendered in the sidebar card (always show up to 7)

// Europe by ISO alpha-2 — used to build the "Europe" pool from the global lists.
const EUROPEAN_CC = new Set([
  "PT", "ES", "IT", "GR", "FR", "GB", "IE", "NL", "BE", "DE", "AT", "CH", "CZ", "HU", "PL",
  "DK", "SE", "NO", "FI", "IS", "RO", "BG", "HR", "RS", "SI", "SK", "LT", "LV", "EE", "UA",
  "LU", "MT", "CY", "AL", "MK", "BA", "ME",
]);

/** Drop duplicate destinations by name, keeping first occurrence. */
function dedupeByName(list: Destination[]): Destination[] {
  const seen = new Set<string>();
  return list.filter((d) => (seen.has(d.name) ? false : (seen.add(d.name), true)));
}


// Worldwide pool — TRULY global, EVERY continent INCLUDING Europe, drawn generously
// from all the lists so the continent round-robin (see `ranked`) has a deep field to
// spread across. One batched briefs call covers it. Deduped by name.
const WORLDWIDE: Destination[] = interleaveByContinent(
  dedupeByName([
    ...CITIES,
    ...MIDDLE_EAST.slice(0, 24),
    ...AFRICA,
    ...ASIA,
    ...ISLANDS.slice(0, 24),
  ]),
  (d) => d.countryCode,
).slice(0, 180);

// Europe pool — the European subset across the city + beach lists.
const EUROPE: Destination[] = dedupeByName([
  ...CITIES.filter((d) => EUROPEAN_CC.has(d.countryCode)),
  ...BEACHES.filter((d) => EUROPEAN_CC.has(d.countryCode)).slice(0, 30),
]).slice(0, 90);

const NEARBY_RADIUS_KM = 250;

type Tab = "worldwide" | "europe" | "nearby";
type Crit = "comfort" | "warm" | "clear" | "dry" | "calm" | "dayHigh" | "dayLow";

// Each criterion maps a brief to a sort key (sorted DESCENDING). Favourable
// metrics are negated so the nicest value ranks first; dayLow surfaces the lowest
// daily lows (coolest nights) as its own distinct view.
const CRITERIA: Array<{ key: Crit; labelKey: string; icon: typeof Sun; val: (b: CurrentBrief) => number }> = [
  { key: "comfort", labelKey: "sort.comfort", icon: Sparkles, val: (b) => comfortScore(b) },
  { key: "warm", labelKey: "sort.warm", icon: Thermometer, val: (b) => b.temperature },
  { key: "clear", labelKey: "sort.clear", icon: Sun, val: (b) => -b.cloudCover },
  { key: "dry", labelKey: "sort.dry", icon: Droplet, val: (b) => -b.precipProbMax },
  { key: "calm", labelKey: "sort.calm", icon: Wind, val: (b) => -b.windSpeed },
  { key: "dayHigh", labelKey: "sort.dayHigh", icon: ArrowUp, val: (b) => b.tempMax },
  { key: "dayLow", labelKey: "sort.dayLow", icon: ArrowDown, val: (b) => -b.tempMin },
];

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
  const [crit, setCrit] = useState<Crit>("comfort");

  const nearbyKey = `${place.latitude},${place.longitude}`;
  const [nearby, setNearby] = useState<{ key: string; pool: Destination[] } | null>(null);
  // Never fetch for the San-Francisco placeholder — wait for the real place.
  const deferred = useLocationGate(place.latitude, place.longitude);

  useEffect(() => {
    if (deferred) return;
    if (tab !== "nearby" || nearby?.key === nearbyKey) return;
    const ctrl = new AbortController();
    fetchNearbyCandidates(place.latitude, place.longitude, ctrl.signal)
      .then((cands) => setNearby({ key: nearbyKey, pool: sliceNearby(cands, NEARBY_RADIUS_KM, { max: 40 }) }))
      .catch((e) => {
        if ((e as { name?: string })?.name !== "AbortError") setNearby({ key: nearbyKey, pool: [] });
      });
    return () => ctrl.abort();
  }, [tab, nearbyKey, nearby?.key, place.latitude, place.longitude]);

  const nearbyPending = tab === "nearby" && nearby?.key !== nearbyKey;

  const pool = useMemo<Destination[]>(() => {
    if (tab === "europe") return EUROPE;
    if (tab === "nearby") return nearby?.key === nearbyKey ? nearby.pool : [];
    return WORLDWIDE;
  }, [tab, nearby, nearbyKey]);

  const { data, loading } = useDestinationBriefs(pool);

  const active = CRITERIA.find((c) => c.key === crit) ?? CRITERIA[0];

  // Sort by the active criterion, then shape the list per tab so it never clusters:
  //  • worldwide → round-robin across CONTINENTS (best of each continent first, then the
  //    next best, …) so the list tours the globe — Europe, Africa, the Americas, Asia and
  //    Oceania are all represented instead of the season's single best region (e.g. the
  //    Mediterranean/Middle East in July filling every slot).
  //  • europe/nearby → cap per country so many nations show without one dominating.
  const ranked = useMemo(() => {
    const scored = [...data]
      .map((d) => ({ ...d, score: comfortScore(d.brief), sortVal: active.val(d.brief) }))
      .sort((a, b) => b.sortVal - a.sortVal);
    if (tab === "nearby") return scored.slice(0, SHOW);

    if (tab === "worldwide") {
      // Round-robin across continents (best of each first, ≤2 per country) so the list
      // tours the globe instead of clustering in the season's best region.
      return pickAcrossContinents(scored, (d) => d.dest.countryCode, SHOW, 2);
    }

    // Europe tab — single continent, so spread by country instead.
    const PER_COUNTRY = 3;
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
  }, [data, tab, active]);

  const tabs: Array<{ key: Tab; label: string }> = [
    { key: "worldwide", label: t("travel.worldwide") },
    { key: "europe", label: t("travel.europe") },
    { key: "nearby", label: t("travel.nearby") },
  ];

  const spd = units === "imperial" ? "mph" : "km/h";

  return (
    <GlassCard edge="breathe" className="group flex flex-col">
      <div className="flex items-center justify-between gap-2">
        <CardLabel>{t("sec.bestToday")}</CardLabel>
        <Plane className="size-4 shrink-0 text-brand" />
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

      {/* Criteria chips — sort the list by temperature, clouds, rain, wind or the
          day's high / low. WRAP to multiple rows so every chip stays fully visible
          at any card width (horizontal scroll clipped the last chips on narrow cards). */}
      <div className="mt-2 flex flex-wrap gap-1 pb-0.5" role="group" aria-label={t("sort.by")}>
        {CRITERIA.map((c) => {
          const on = c.key === crit;
          const Icon = c.icon;
          return (
            <button
              key={c.key}
              type="button"
              aria-pressed={on}
              onClick={() => setCrit(c.key)}
              className={`flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 ${
                on ? "bg-brand/15 text-brand ring-1 ring-brand/30" : "bg-white/[0.03] text-ink-dim hover:bg-white/[0.07] hover:text-ink-soft"
              }`}
            >
              <Icon className="size-3" aria-hidden="true" />
              {t(c.labelKey)}
            </button>
          );
        })}
      </div>

      <div className="mt-2.5 flex flex-col gap-1.5">
        {(loading || nearbyPending) && ranked.length === 0 ? (
          Array.from({ length: 7 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-2xl" />)
        ) : ranked.length === 0 ? (
          <div className="grid flex-1 place-items-center py-6 text-center text-xs text-ink-dim">{t("travel.noNearby")}</div>
        ) : (
          ranked.slice(0, SHOW_ROWS).map((r) => {
            const sl = scoreLabel(r.score);
            const gp = geoFrom(r.dest, r.brief.timezone);
            const fav = isFavorite(gp.id);
            return (
              <div key={r.dest.name} className="inset-surface flex items-center gap-1 rounded-2xl pe-1 ps-3">
                <button
                  type="button"
                  onClick={() => {
                    setPlace(gp);
                    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="flex min-w-0 flex-1 items-center gap-3 py-2 text-start"
                >
                  <Flag code={r.dest.countryCode} className="text-base" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-medium text-ink">{localizedCity(r.dest.name, code)}</span>
                      <span className="shrink-0 text-[11px]" style={{ color: sl.color }}>· {t(sl.label)}</span>
                    </div>
                    {/* More detail: day high / low, wind, rain chance. */}
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-ink-dim tnum">
                      <span className="inline-flex items-center gap-0.5">
                        <ArrowUp className="size-2.5 text-hot" /><span className={hotCls("", r.brief.tempMax)} style={hotStyle(r.brief.tempMax)}>{fmtTemp(r.brief.tempMax, units, true, tag)}</span>
                        <ArrowDown className="ms-0.5 size-2.5 text-cold" />{fmtTemp(r.brief.tempMin, units, true, tag)}
                      </span>
                      <span className="inline-flex items-center gap-0.5"><Wind className="size-2.5" />{fmtSpeed(r.brief.windSpeed, units, tag)} {spd}</span>
                      <span className="inline-flex items-center gap-0.5"><Droplet className="size-2.5" />{Math.round(r.brief.precipProbMax)}%</span>
                      <span className="inline-flex items-center gap-0.5"><Sun className="size-2.5" />{Math.round(100 - r.brief.cloudCover)}%</span>
                    </div>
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
        href={localePath("/travel-weather", code)}
        className="mt-3 flex items-center justify-center gap-2 rounded-2xl bg-white/[0.05] px-3 py-2.5 text-sm font-medium text-ink-soft transition hover:bg-white/[0.1] hover:text-ink"
      >
        {t("sec.exploreTravel")} <ArrowRight className="size-4 rtl:-scale-x-100" />
      </Link>
    </GlassCard>
  );
}
