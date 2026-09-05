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
import { Flag } from "@/components/ui/Flag";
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

export function NearbyCities() {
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

  const tempByKey = useMemo(() => {
    const m = new Map<string, number>();
    for (const d of briefData) m.set(coordKey(d.dest.lat, d.dest.lon), d.brief.temperature);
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
    const withTemp = pool.map((d) => ({ d, temp: tempByKey.get(coordKey(d.lat, d.lon)) }));
    if (!briefsReady) return withTemp.slice(0, MAX);
    const divergent = withTemp.filter((x) => x.temp != null && Math.round(x.temp) !== currentTemp);
    if (divergent.length >= MAX) return divergent.slice(0, MAX);
    const chosen = new Set(divergent.map((x) => coordKey(x.d.lat, x.d.lon)));
    const filler = withTemp.filter((x) => x.temp != null && !chosen.has(coordKey(x.d.lat, x.d.lon)));
    return [...divergent, ...filler].slice(0, MAX);
  }, [pool, tempByKey, briefsReady, currentTemp]);

  // Eine Zeile, mehr nicht — gemessen statt geraten (siehe useSingleRow). Die Reihenfolge in
  // `shown` bleibt: abweichende Temperaturen zuerst, also wird von hinten gekuerzt.
  const { ref: zeile, limit } = useSingleRow<HTMLDivElement>(MAX, SHOW, tempByKey.size);

  if (pool.length === 0) return null;
  if (briefsReady && shown.length === 0) return null; // no nearby place has a temperature yet → nothing to add

  return (
    <GlassCard>
      <CardLabel as="h2">{t("sec.nearbyCities")}</CardLabel>
      <div ref={zeile} className="mt-3 flex flex-wrap gap-2 suggest-row">
        {shown.slice(0, limit).map(({ d, temp }) => {
          const cityName = localizedCity(d.name, code, d.countryCode);
          const tip =
            temp != null
              ? t("tip.currentTemp").replace("{city}", cityName).replace("{temp}", fmtTemp(temp, units, true, tag))
              : cityName;
          // Real crawlable link (SEO + a11y); plain left-click keeps the in-app switch.
          const href = cityWeatherHref(cityWeatherPath(d.name, d.countryCode), code);
          return (
            <Tip key={`${d.name}-${d.lat}-${d.lon}`} wide label={tip}>
              <a
                href={href || undefined}
                aria-label={tip}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  e.preventDefault();
                  setPlace(geoFrom(d, place.timezone));
                  if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="inset-surface inline-flex items-center gap-1.5 rounded-full pointer-coarse:min-h-11 py-1.5 pe-2.5 ps-3 text-xs text-ink-soft transition hover:scale-[1.04] hover:text-ink active:scale-95"
              >
                {/* label: on a chip that shows only a city name, the flag is the ONLY thing carrying the
                    country — a sighted reader gets it, a screen reader got nothing. (Where a country
                    name sits next to the flag it stays decorative; see the Flag docblock.) */}
                <Flag code={d.countryCode} label={localizedCountry(d.countryCode, code, countryName(d.countryCode))} className="-ms-0.5" />
                {cityName}
                {temp != null && (
                  <span className="ms-0.5 rounded-full bg-veil-strong px-1.5 py-0.5 font-medium tabular-nums text-ink">
                    {fmtTemp(temp, units, true, tag)}
                  </span>
                )}
              </a>
            </Tip>
          );
        })}
      </div>
    </GlassCard>
  );
}
