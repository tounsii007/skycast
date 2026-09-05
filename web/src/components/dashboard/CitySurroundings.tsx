"use client";

// "Surroundings" strip — the FIRST nearby list on the dashboard, above "Nearby
// cities". It shows the selected city's immediate surroundings: the CLOSEST places
// (nearest-first), each with its LIVE temperature, and — unlike NearbyCities — it
// does NOT drop places whose temperature matches the overview city. The immediate
// surroundings usually share the city's weather, and the point here is to see the
// local area itself ("all nearby surroundings with their temps"), not only where
// the weather diverges.
//
// The two lists are complementary by proximity: Surroundings takes the nearest
// SHOW places; NearbyCities takes the ones beyond them (it excludes this set), so a
// place is never in both. Same server-side proximity scan as NearbyCities
// (/api/travel/nearby → the multi-MB world-cities dataset stays out of the client
// bundle); one batched /api/briefs round-trip supplies the temps.
//
// NOTE: the client-safe proximity pool is worldwide settlements with population
// ≥ 30k (lib/nearby-pool). Sub-30k villages/suburbs only appear once the Postgres
// place store is reachable; here the "surroundings" are the nearest real towns.
import { useEffect, useMemo, useState } from "react";
import { Flag } from "@/components/ui/Flag";
import { countryName } from "@/lib/seo/place-format";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { cityWeatherHref } from "@/lib/seo-url";
import { useDestinationBriefs } from "@/lib/hooks";
import { localizedCity, localizedCountry, canonicalCityName } from "@/lib/place-i18n";
import { fmtTemp } from "@/lib/units";
import { destinationId } from "@/lib/travel";
import { cityWeatherPath } from "@/lib/slug";
import { sliceNearby, fetchNearbyCandidates, type NearbyCandidate } from "@/lib/nearby-slice";
import type { Destination } from "@/lib/travel-data";
import type { GeoPlace } from "@/lib/types";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { Tip } from "@/components/ui/chart-tooltip";
import { useLocationGate } from "@/lib/location-gate";
import { useRegisterShownCities } from "@/lib/shown-cities";
import { useSingleRow } from "@/lib/single-row";

// Wie viele der naechsten Orte die Umgebung zeigt.
//
// Drei auf dem Telefon: dort ist die Umgebung ein Angebot, keine Liste zum Durcharbeiten,
// und sie stand auf der Uebersicht als eine von DREI Staedtelisten hintereinander
// (Umgebung, Staedte in der Naehe, Weltweit). Drei hintereinander lesen sich wie ein
// Verzeichnis.
//
// Auf grossen Ansichten steht die Breite ohnehin da und bliebe sonst leer — dort werden bis
// zu SURROUNDINGS_MAX angeboten, aber nur so viele, wie in EINE Zeile passen. Wie viele das
// sind, misst useSingleRow; eine feste Zahl kann es nicht wissen, weil ein Chip so breit ist
// wie sein Ortsname.
export const SURROUNDINGS_SHOW = 3;
// SURROUNDINGS_MAX ist zugleich die Zahl der Orte, die NearbyCities ueberspringt, damit sich
// die beiden Listen nie ueberschneiden — die HOECHSTE, nicht die angezeigte: sonst haette
// dieselbe Stadt beim Verbreitern des Fensters in beiden Listen gestanden.
export const SURROUNDINGS_MAX = 10;
const SCAN_KM = 120; // wide scan; we rank nearest-first and cap by count, not radius

export const coordKey = (lat: number, lon: number) => `${lat.toFixed(3)},${lon.toFixed(3)}`;

/**
 * Nearest-first, name-deduplicated destinations from a raw candidate list.
 * Canonicalizes names ("Frankfurt" → "Frankfurt am Main"), drops same-name twins
 * (nearest wins — the pool is distance-sorted) and the query city itself, optionally
 * skips a set of coordinate keys (used by NearbyCities to exclude the surroundings),
 * and returns at most `limit`. Pure — safe to call from either list's useMemo.
 */
export function nearestDeduped(
  cands: NearbyCandidate[],
  code: string,
  self: { name: string; admin1?: string; countryCode?: string; longitude: number } | null,
  limit: number,
  skip?: Set<string>,
): Destination[] {
  const selfKey = self
    ? localizedCity(
        canonicalCityName(self.name, { admin1: self.admin1, countryCode: self.countryCode, lon: self.longitude }),
        code,
      ).toLowerCase()
    : "";
  const nearest = sliceNearby(cands, SCAN_KM, { max: 80 });
  const seen = new Set<string>(selfKey ? [selfKey] : []);
  const out: Destination[] = [];
  for (const d of nearest) {
    if (skip?.has(coordKey(d.lat, d.lon))) continue;
    const cname = canonicalCityName(d.name, { countryCode: d.countryCode, lon: d.lon });
    const k = localizedCity(cname, code).toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    out.push({ ...d, name: cname });
    if (out.length >= limit) break;
  }
  return out;
}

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

export function CitySurroundings() {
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

  const pool = useMemo(() => {
    const cands = data?.key === key ? data.cands : [];
    return nearestDeduped(cands, code, place, SURROUNDINGS_MAX);
  }, [data, key, code, place]);

  const { data: briefData } = useDestinationBriefs(pool);
  const tempByKey = useMemo(() => {
    const m = new Map<string, number>();
    for (const d of briefData) m.set(coordKey(d.dest.lat, d.dest.lon), d.brief.temperature);
    return m;
  }, [briefData]);

  // Register the shown cities so the "Worldwide" strip can avoid duplicating them.
  useRegisterShownCities("surroundings", useMemo(() => pool.map((d) => ({ lat: d.lat, lon: d.lon })), [pool]));

  // Eine Zeile, mehr nicht — gemessen statt geraten. Die Temperaturen kommen nachtraeglich
  // und machen jeden Chip breiter, deshalb haengt die Neumessung an ihrer Zahl.
  const { ref: zeile, limit } = useSingleRow<HTMLDivElement>(SURROUNDINGS_MAX, SURROUNDINGS_SHOW, tempByKey.size);

  if (pool.length === 0) return null;

  return (
    <GlassCard>
      <CardLabel as="h2">{t("sec.surroundings")}</CardLabel>
      <div ref={zeile} className="mt-3 flex flex-wrap gap-2 suggest-row">
        {pool.slice(0, limit).map((d) => {
          const temp = tempByKey.get(coordKey(d.lat, d.lon));
          const cityName = localizedCity(d.name, code, d.countryCode);
          const tip =
            temp != null
              ? t("tip.currentTemp").replace("{city}", cityName).replace("{temp}", fmtTemp(temp, units, true, tag))
              : cityName;
          // Real crawlable link to the city's weather page (SEO + a11y + open-in-new-tab).
          // A plain left-click keeps the instant in-app switch (setPlace); modified clicks
          // (new tab / window) fall through to the browser and navigate the href. The
          // hover label rides on <Tip> (the app's styled title= replacement), so no native
          // title= here — just aria-label for the accessible name.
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
