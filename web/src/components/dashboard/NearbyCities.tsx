"use client";

// "Cities nearby" strip — the SECOND nearby list, below CitySurroundings. It shows
// nearby cities BEYOND the immediate surroundings (it excludes the nearest
// SURROUNDINGS_SHOW places that the surroundings list already covers, so the two
// never overlap), and — as before — keeps only the ones whose rounded temperature
// DIFFERS from the overview city, so this strip surfaces genuinely different weather
// a bit further out. Clicking a chip switches the LIVE location (setPlace).
//
// The worldwide proximity scan runs SERVER-SIDE (/api/travel/nearby) so the multi-MB
// world-cities dataset never enters the client bundle; each chip carries its LIVE
// temperature via one batched /api/briefs round-trip (useDestinationBriefs).
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { CityChip } from "@/components/dashboard/CityChip";
import { countryName } from "@/lib/seo/place-format";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { cityWeatherHref } from "@/lib/seo-url";
import { useDestinationBriefs } from "@/lib/hooks";
import { useForecastData } from "@/lib/forecast-context";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { fmtTemp } from "@/lib/units";
import { destinationId } from "@/lib/travel";
import { cityWeatherPath } from "@/lib/slug";
import { fetchNearbyCandidates, type NearbyCandidate } from "@/lib/nearby-slice";
import type { Destination } from "@/lib/travel-data";
import type { GeoPlace } from "@/lib/types";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { Tip } from "@/components/ui/chart-tooltip";
import { nearestDeduped, coordKey, SURROUNDINGS_MAX } from "./CitySurroundings";
import { useLocationGate } from "@/lib/location-gate";
import { useRegisterShownCities } from "@/lib/shown-cities";
import { useSingleRow } from "@/lib/single-row";

const POOL = 30; // rank a generous nearby set, then temp-filter down to what is shown
// Drei auf kleinen Ansichten, bis zu MAX auf grossen — aber dort nur so viele, wie in EINE
// Zeile passen (useSingleRow misst es). Siehe SURROUNDINGS_SHOW fuer die Begruendung. Der
// Vorrat (POOL) bleibt gross, damit der Temperaturfilter noch etwas zum Auswaehlen hat.
const SHOW = 3;
const MAX = 10;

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

/**
 * `asLane`: die Karte NICHT selbst setzen, nur die Spur (Beschriftung + Reihe).
 *
 * Diese Reihe ist eine von dreien, die auf der Uebersicht untereinander stehen — Umgebung,
 * Staedte in der Naehe, Weltweit. Als drei eigene Karten kosteten sie auf dem Telefon
 * 414 px fuer neun Chips (gemessen 27.09.2026 bei 390 px Breite: 3 x 138 px, je drei Chips
 * pro Reihe): drei Kartenrahmen, drei Innenabstaende, drei Abstaende dazwischen — fuer eine
 * einzige Aufgabe, naemlich "andere Orte".
 *
 * Zusammengefasst in EINER Karte mit drei Spuren bleibt jede Reihe mit ihrer eigenen
 * Ueberschrift stehen (h2 wie bisher, also dieselbe Gliederung fuer Vorleseprogramme und
 * Suchmaschinen), und alle Links bleiben im HTML — hinter Reitern waeren zwei Drittel davon
 * verschwunden, und die Links sind der Grund, warum diese Reihen ueberhaupt da sind.
 */
function Spur({ children }: { children: ReactNode }) {
  return <div>{children}</div>;
}

export function NearbyCities({ asLane = false }: { asLane?: boolean } = {}) {
  const { place, setPlace, units } = useLocation();
  const { t, code, tag } = useLocale();
  const key = `${place.latitude.toFixed(3)},${place.longitude.toFixed(3)}`;
  const [data, setData] = useState<{ key: string; cands: NearbyCandidate[] } | null>(null);

  // Never fetch for the San-Francisco placeholder — wait for the real place.

  const deferred = useLocationGate(place.latitude, place.longitude);


  useEffect(() => {

    if (deferred) return;
    if (data?.key === key) return;
    const ctrl = new AbortController();
    fetchNearbyCandidates(place.latitude, place.longitude, ctrl.signal)
      .then((cands) => setData({ key, cands }))
      .catch((e) => {
        if ((e as { name?: string })?.name !== "AbortError") setData({ key, cands: [] });
      });
    return () => ctrl.abort();
  }, [key, place.latitude, place.longitude, data?.key]);

  // Exclude the nearest SURROUNDINGS_SHOW places (the surroundings list owns those),
  // then take the next nearby cities. Deterministic from the same candidate set, so
  // the two lists partition cleanly.
  const pool = useMemo(() => {
    const cands = data?.key === key ? data.cands : [];
    const surr = nearestDeduped(cands, code, place, SURROUNDINGS_MAX);
    const skip = new Set(surr.map((d) => coordKey(d.lat, d.lon)));
    return nearestDeduped(cands, code, place, POOL, skip);
  }, [data, key, code, place]);

  const { data: briefData } = useDestinationBriefs(pool);
  const { forecast } = useForecastData();

  // Register the nearby candidate set so the "Worldwide" strip never re-offers a nearby city.
  useRegisterShownCities("nearby", useMemo(() => pool.map((d) => ({ lat: d.lat, lon: d.lon })), [pool]));

  // Den GANZEN Brief merken, nicht nur die Temperatur: `weatherCode` und `isDay` stehen in
  // derselben Antwort und tragen das Zustandssymbol des Chips (siehe CityChip).
  const briefByKey = useMemo(() => {
    const m = new Map<string, (typeof briefData)[number]["brief"]>();
    for (const d of briefData) m.set(coordKey(d.dest.lat, d.dest.lon), d.brief);
    return m;
  }, [briefData]);

  const currentTemp = forecast ? Math.round(forecast.current.temperature) : null;
  const briefsReady = briefData.length > 0 && currentTemp != null;

  // Until briefs + hero temp are in, show the deduped names (no temp) so the strip
  // doesn't flash empty. Once ready: lead with the temperature-DIVERGENT cities (genuinely
  // different weather nearby), then FILL the remaining slots with the nearest same-degree
  // cities — so on a uniform-weather day the strip is never near-empty (it used to show just
  // the one outlier), while "different weather" still comes first.
  const shown = useMemo(() => {
    const mitBrief = pool.map((d) => ({ d, brief: briefByKey.get(coordKey(d.lat, d.lon)) }));
    if (!briefsReady) return mitBrief.slice(0, MAX);
    const divergent = mitBrief.filter((x) => x.brief != null && Math.round(x.brief.temperature) !== currentTemp);
    if (divergent.length >= MAX) return divergent.slice(0, MAX);
    const chosen = new Set(divergent.map((x) => coordKey(x.d.lat, x.d.lon)));
    const filler = mitBrief.filter((x) => x.brief != null && !chosen.has(coordKey(x.d.lat, x.d.lon)));
    return [...divergent, ...filler].slice(0, MAX);
  }, [pool, briefByKey, briefsReady, currentTemp]);

  // Eine Zeile, mehr nicht — gemessen statt geraten (siehe useSingleRow). Die Reihenfolge in
  // `shown` bleibt: abweichende Temperaturen zuerst, also wird von hinten gekuerzt.
  const { ref: zeile, limit } = useSingleRow<HTMLDivElement>(MAX, SHOW, briefByKey.size);

  if (pool.length === 0) return null;
  if (briefsReady && shown.length === 0) return null; // no nearby place has a temperature yet → nothing to add

  const Huelle = asLane ? Spur : GlassCard;
  return (
    <Huelle>
      <CardLabel as="h2">{t("sec.nearbyCities")}</CardLabel>
      <div ref={zeile} className="mt-3 flex flex-wrap gap-2 suggest-row">
        {shown.slice(0, limit).map(({ d, brief }) => {
          const temp = brief?.temperature;
          const cityName = localizedCity(d.name, code, d.countryCode);
          const tip =
            temp != null
              ? t("tip.currentTemp").replace("{city}", cityName).replace("{temp}", fmtTemp(temp, units, true, tag))
              : cityName;
          // Real crawlable link (SEO + a11y); plain left-click keeps the in-app switch.
          const href = cityWeatherHref(cityWeatherPath(d.name, d.countryCode), code);
          return (
            <CityChip
              key={`${d.name}-${d.lat}-${d.lon}`}
              href={href || undefined}
              cityName={cityName}
              countryCode={d.countryCode}
              countryLabel={localizedCountry(d.countryCode, code, countryName(d.countryCode))}
              temp={temp}
              weatherCode={brief?.weatherCode}
              isDay={brief?.isDay}
              units={units}
              tag={tag}
              tip={tip}
              onPick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                setPlace(geoFrom(d, place.timezone));
                if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          );
        })}
      </div>
    </Huelle>
  );
}
