"use client";

import { motion } from "framer-motion";
import { AlertTriangle, Building2, Clock, Compass, Droplets, Factory, Flame, Globe, Landmark, MapPin, Mountain, Palmtree, PartyPopper, Snowflake, Sun, Trophy, Umbrella, Wind } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useDestinationBriefs } from "@/lib/hooks";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { AFRICA, ASIA, BEACHES, CITIES, COLDEST, HISTORIC, HOTTEST, INDUSTRIAL, ISLANDS, LAKE, MIDDLE_EAST, MOUNTAINS, PARTY, SKI, WORLDCUP, type Destination } from "@/lib/travel-data";
import {
  beachScoreWith,
  briefWarning,
  comfortScoreWith,
  destinationId,
  nearestDestinations,
  scoreLabel,
  skiScoreWith,
  skiSeasonActive,
  worldCupEditions,
  worldCupYears,
  type ScoreResult,
} from "@/lib/travel";
import { ACCENTS } from "@/lib/colors";
import { fmtNum, fmtSpeed, fmtTemp } from "@/lib/units";
import { localizedCondition } from "@/lib/weather-codes";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { Flag } from "@/components/ui/Flag";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { Skeleton } from "@/components/ui/Skeleton";
import { Segmented } from "@/components/ui/Segmented";

type Cat = "nearby" | "cities" | "middleEast" | "africa" | "asia" | "hottest" | "coldest" | "party" | "beaches" | "islands" | "ski" | "mountains" | "historic" | "lake" | "worldcup" | "industrial";

// Pool for the "Nearby" tab — all city-like destinations (deduped by name in
// nearestDestinations). Activity-specific lists (beaches/ski/worldcup/industrial)
// are excluded so "nearby" stays "cities near you".
const NEARBY_POOL: Destination[] = [...CITIES, ...MOUNTAINS, ...HISTORIC, ...LAKE];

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
    <span className="tnum text-ink-soft" suppressHydrationWarning>
      {text}
    </span>
  );
}

interface CatDef {
  key: Cat;
  /** i18n key for the tab label. */
  labelKey: string;
  icon: typeof Building2;
  list: Destination[];
  score: (b: import("@/lib/open-meteo").CurrentBrief) => ScoreResult;
  /** Optional override of the SORT order (default: by `score` desc). Used by the
   *  hottest/coldest tabs to rank by live temperature instead of comfort. */
  sortKey?: (b: import("@/lib/open-meteo").CurrentBrief) => number;
}

const CATS: CatDef[] = [
  { key: "cities", labelKey: "travel.cities", icon: Building2, list: CITIES, score: comfortScoreWith },
  { key: "middleEast", labelKey: "travel.middleEast", icon: Sun, list: MIDDLE_EAST, score: comfortScoreWith },
  { key: "africa", labelKey: "travel.africa", icon: Compass, list: AFRICA, score: comfortScoreWith },
  { key: "asia", labelKey: "travel.asia", icon: Globe, list: ASIA, score: comfortScoreWith },
  { key: "hottest", labelKey: "travel.hottest", icon: Flame, list: HOTTEST, score: comfortScoreWith, sortKey: (b) => b.temperature },
  { key: "coldest", labelKey: "travel.coldest", icon: Snowflake, list: COLDEST, score: comfortScoreWith, sortKey: (b) => -b.temperature },
  { key: "party", labelKey: "travel.party", icon: PartyPopper, list: PARTY, score: comfortScoreWith },
  { key: "beaches", labelKey: "travel.beaches", icon: Umbrella, list: BEACHES, score: beachScoreWith },
  { key: "islands", labelKey: "travel.islands", icon: Palmtree, list: ISLANDS, score: comfortScoreWith },
  { key: "ski", labelKey: "travel.ski", icon: Snowflake, list: SKI, score: skiScoreWith },
  { key: "mountains", labelKey: "travel.mountains", icon: Mountain, list: MOUNTAINS, score: comfortScoreWith },
  { key: "historic", labelKey: "travel.historic", icon: Landmark, list: HISTORIC, score: comfortScoreWith },
  { key: "lake", labelKey: "travel.lake", icon: Droplets, list: LAKE, score: comfortScoreWith },
  { key: "worldcup", labelKey: "travel.worldcup", icon: Trophy, list: WORLDCUP, score: comfortScoreWith },
  { key: "industrial", labelKey: "travel.industrial", icon: Factory, list: INDUSTRIAL, score: comfortScoreWith },
];

export function TravelExplorer() {
  const { units, setPlace, place } = useLocation();
  const { t, tag, code } = useLocale();
  const router = useRouter();
  const [cat, setCat] = useState<Cat>("nearby");

  // "Nearby" tab — the closest city-like destinations to the current location,
  // re-ranked below by weather. Recomputed only when the location moves.
  const nearbyList = useMemo(
    () => nearestDestinations(NEARBY_POOL, place.latitude, place.longitude, { radiusKm: 900, min: 8, max: 12 }),
    [place.latitude, place.longitude],
  );
  const nearbyCat: CatDef = { key: "nearby", labelKey: "travel.nearby", icon: MapPin, list: nearbyList, score: comfortScoreWith };

  // Current calendar month (1–12), read INSIDE the component (never at module
  // top-level — that would freeze it at build time and break SSR/hydration).
  // Starts null so the server render and the first client render agree (Ski tab
  // hidden), then the effect fills it on the client and the season gate engages.
  const [month, setMonth] = useState<number | null>(null);
  useEffect(() => {
    setMonth(new Date().getMonth() + 1);
  }, []);

  // SKI SEASON GATING. The viewer is assumed Northern-hemisphere, so in the
  // Northern winter (Nov–Apr) we show Northern resorts; in the Southern winter
  // (Jun–Oct) we show Southern resorts; in the shoulder window (May, and the gap
  // between the two seasons) the Ski tab is hidden entirely — ranking off-season
  // resorts that all score ~0 is just noise. Season windows are documented in
  // skiSeasonActive (travel.ts): N ~Nov–Apr, S ~Jun–Oct.
  const skiHemisphere: "N" | "S" | null =
    month == null
      ? null
      : skiSeasonActive(month, 1) // Northern winter active?
        ? "N"
        : skiSeasonActive(month, -1) // Southern winter active?
          ? "S"
          : null;
  const skiList =
    skiHemisphere === "N"
      ? SKI.filter((d) => d.lat >= 0)
      : skiHemisphere === "S"
        ? SKI.filter((d) => d.lat < 0)
        : [];

  // Visible categories: the Ski tab is only present when it is ski season for the
  // displayed hemisphere, and then carries only that hemisphere's resorts.
  const cats: CatDef[] = [
    nearbyCat,
    ...CATS.flatMap((c) => {
      if (c.key !== "ski") return [c];
      return skiHemisphere ? [{ ...c, list: skiList }] : [];
    }),
  ];

  // If Ski was the selected tab when it becomes unavailable (off-season or before
  // the month is known on the client), fall back to "cities".
  useEffect(() => {
    if (cat === "ski" && !skiHemisphere) setCat("cities");
  }, [cat, skiHemisphere]);

  const active = cats.find((c) => c.key === cat) ?? cats[0];

  // World-Cup year sub-filter: when the WM-Städte tab is open, a year picker
  // (default the most recent edition, 2026) narrows the hosts to that edition.
  const isWorldcup = active.key === "worldcup";
  const wcEditions = useMemo(() => worldCupEditions(WORLDCUP), []);
  const [wcYear, setWcYear] = useState<number>(() => wcEditions[0] ?? 2026);
  const list = isWorldcup
    ? WORLDCUP.filter((d) => worldCupYears(d.blurb ?? "").includes(wcYear))
    : active.list;
  const { data, loading } = useDestinationBriefs(list);

  // Category tabs — the shared Segmented control owns the roving-tabindex +
  // arrow/Home/End keyboard a11y (added by hand in iteration 7) and the tablist
  // wiring to the panel below.
  const tabItems = cats.map((c) => ({ key: c.key, label: t(c.labelKey), icon: c.icon }));

  const ranked = [...data]
    .map((d) => ({ ...d, result: active.score(d.brief) }))
    .sort((a, b) =>
      active.sortKey ? active.sortKey(b.brief) - active.sortKey(a.brief) : b.result.score - a.result.score,
    );

  return (
    <div>
      <Segmented
        items={tabItems}
        value={active.key}
        onChange={setCat}
        ariaLabel={t("travel.categories")}
        variant="pills"
        idBase="travel-tab"
        controls="travel-tabpanel"
        className="mb-4"
      />

      {isWorldcup && (
        <div className="-mt-1 mb-4 flex flex-wrap gap-1.5" role="group" aria-label={t("travel.worldcup")}>
          {wcEditions.map((y) => (
            <button
              key={y}
              type="button"
              onClick={() => setWcYear(y)}
              aria-pressed={y === wcYear}
              className={`tnum rounded-full px-2.5 py-1 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 ${
                y === wcYear
                  ? "bg-brand/20 text-brand ring-1 ring-brand/40"
                  : "bg-white/[0.04] text-ink-soft hover:bg-white/[0.08] hover:text-ink"
              }`}
            >
              {y}
            </button>
          ))}
        </div>
      )}

      <div
        id="travel-tabpanel"
        role="tabpanel"
        aria-labelledby={`travel-tab-${active.key}`}
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        {loading && ranked.length === 0
          ? Array.from({ length: 9 }).map((_, i) => <Skeleton key={i} className="h-44 rounded-3xl glass" />)
          : ranked.map((r, i) => {
              const sl = scoreLabel(r.result.score);
              const rationale = r.result.factors.map((f) => t(f)).join(" · ");
              const warn = briefWarning(r.brief);
              const warnColor = warn && warn.sev >= 2 ? ACCENTS.bad : ACCENTS.mod;
              return (
                <motion.button
                  key={r.dest.name}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.03, 0.3) }}
                  onClick={() => {
                    setPlace({
                      id: destinationId(r.dest.name, r.dest.lat, r.dest.lon),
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
                      {t("travel.topPick")}
                    </span>
                  )}
                  <div className="flex items-center gap-3">
                    <Flag code={r.dest.countryCode} className="text-2xl" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate font-semibold text-ink">{localizedCity(r.dest.name, code)}</span>
                        {/* Weather warning — inline next to the name so it never
                            overlaps the top-pick badge or the header. */}
                        {warn && (
                          <span
                            className="inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold"
                            style={{ background: `${warnColor}22`, color: warnColor }}
                            title={t("travel.warning")}
                          >
                            <AlertTriangle className="size-3" aria-hidden="true" /> {t("travel.warning")}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-ink-dim">
                        <span className="truncate">{localizedCountry(r.dest.countryCode, code, r.dest.country)}</span>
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
                        <span className="text-4xl font-light text-ink">{fmtTemp(r.brief.temperature, units, true, tag)}</span>
                      </div>
                      <div className="mt-1 text-xs text-ink-soft">
                        {localizedCondition(r.brief.weatherCode, code)} · {fmtTemp(r.brief.tempMin, units, true, tag)}/{fmtTemp(r.brief.tempMax, units, true, tag)}
                      </div>
                      {rationale && (
                        <div className="mt-0.5 text-[11px] text-ink-dim">{rationale}</div>
                      )}
                    </div>
                    <div className="text-end">
                      <div className="text-2xl font-semibold" style={{ color: sl.color }}>{fmtNum(r.result.score, tag)}</div>
                      <div className="text-xs" style={{ color: sl.color }}>{t(sl.label)}</div>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-3 border-t border-white/[0.05] pt-3 text-xs text-ink-dim">
                    <span className="flex items-center gap-1"><Umbrella className="size-3" />{fmtNum(r.brief.precipProbMax, tag)}%</span>
                    <span className="flex items-center gap-1"><Wind className="size-3" />{fmtSpeed(r.brief.windSpeed, units, tag)} {units === "imperial" ? "mph" : "km/h"}</span>
                    {r.dest.blurb && <span className="ms-auto truncate italic">{r.dest.blurb}</span>}
                  </div>
                </motion.button>
              );
            })}
      </div>
    </div>
  );
}
