"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUp, Droplet, Plane, Sparkles, Sun, Thermometer, Wind } from "lucide-react";
import Link from "next/link";
import { useDestinationBriefs } from "@/lib/hooks";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { localePath } from "@/lib/seo-url";
import { hotCls, hotStyle } from "@/lib/hot";
// TYPE-ONLY import (erased at build): the curated `travel-data` ARRAYS are no longer
// imported here — they are built into the Worldwide/Europe pools server-side
// (lib/home-travel-pools.ts) and handed in as props, so the ~536 KB dataset (BEACHES
// alone ~3k rows) never enters this client chunk. The `nearby` pool still comes from
// the runtime /api fetch below.
import type { Destination } from "@/lib/travel-data";
import { comfortScore, destinationId, scoreLabel } from "@/lib/travel";
import { pickAcrossContinents } from "@/lib/continents";
import { sliceNearby, fetchNearbyCandidates } from "@/lib/nearby-slice";
import { fmtSpeed, fmtTemp, speedUnit } from "@/lib/units";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { countryName } from "@/lib/seo/place-format";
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

// The Worldwide + Europe pools are now built SERVER-SIDE (lib/home-travel-pools.ts)
// and passed in as props (see TravelCardProps), so this client component no longer
// imports the heavy travel-data arrays. The `nearby` pool is still fetched at runtime.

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

/** Server-computed destination pools (lib/home-travel-pools.ts). Minimal plain-data
 *  rows — structurally `Destination` (no `blurb`) — so they satisfy the existing
 *  Destination-typed consumers (`useDestinationBriefs`, `geoFrom`) unchanged. */
export interface TravelCardProps {
  worldwide: Destination[];
  europe: Destination[];
}

export function TravelCard({ worldwide, europe }: TravelCardProps) {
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
    // `deferred` belongs in here: when the location gate opens without the
    // coordinates themselves changing, the effect has to re-run or the nearby
    // pool stays empty until some other dependency happens to change.
  }, [deferred, tab, nearbyKey, nearby?.key, place.latitude, place.longitude]);

  const nearbyPending = tab === "nearby" && nearby?.key !== nearbyKey;

  const pool = useMemo<Destination[]>(() => {
    if (tab === "europe") return europe;
    if (tab === "nearby") return nearby?.key === nearbyKey ? nearby.pool : [];
    return worldwide;
  }, [tab, nearby, nearbyKey, worldwide, europe]);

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

  const spd = speedUnit(units, code);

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
            className={`flex min-h-9 flex-1 items-center justify-center rounded-xl px-2 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 pointer-coarse:min-h-11 ${
              tab === tb.key ? "bg-brand/20 text-brand" : "bg-veil text-ink-soft hover:bg-veil hover:text-ink"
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
              className={`flex min-h-8 shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 ${
                on ? "bg-brand/15 text-brand ring-1 ring-brand/30" : "bg-veil text-ink-dim hover:bg-veil hover:text-ink-soft"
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
                  {/* label: the card shows city + condition, never the country — the flag is the only
                      thing carrying it. See the Flag docblock for when it stays decorative. */}
                  <Flag code={r.dest.countryCode} label={localizedCountry(r.dest.countryCode, code, countryName(r.dest.countryCode))} className="text-base" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-medium text-ink">{localizedCity(r.dest.name, code, r.dest.countryCode)}</span>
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
        // /travel-weather is a heavy route (~2.9 MB: all-locale i18n + travel-data).
        // Don't prefetch it from this always-rendered sidebar card; load on click.
        prefetch={false}
        className="mt-3 flex items-center justify-center gap-2 rounded-2xl bg-veil px-3 py-2.5 text-sm font-medium text-ink-soft transition hover:bg-white/[0.1] hover:text-ink"
      >
        {t("sec.exploreTravel")} <ArrowRight className="size-4 rtl:-scale-x-100" />
      </Link>
    </GlassCard>
  );
}
