"use client";

// "Cities nearby" strip at the very bottom of the dashboard — mirrors the SEO city
// page's nearby section, but switches the LIVE location on click (setPlace) instead of
// linking out. The worldwide proximity scan runs SERVER-SIDE (/api/travel/nearby) so
// the multi-MB world-cities dataset never enters the client bundle; we fetch the
// candidate list (fetchNearbyCandidates) and slice it client-side (sliceNearby). Names
// localize to the app language; districts are included (Shinjuku, Nakano, … near Tokyo).
//
// Each chip carries its LIVE temperature (one batched /api/briefs round-trip via
// useDestinationBriefs, cached by coordinate). Two cleanups requested by users:
//   • de-duplicate by display name — same-name twins (e.g. two "Frankfurt") collapse
//     to the nearest one (the pool is distance-sorted).
//   • show ONLY places whose rounded temperature DIFFERS from the overview city, so
//     the strip surfaces genuinely different weather nearby — not 12 identical degrees.
import { useEffect, useMemo, useState } from "react";
import { MapPin } from "lucide-react";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { useDestinationBriefs } from "@/lib/hooks";
import { useForecastData } from "@/lib/forecast-context";
import { localizedCity, canonicalCityName } from "@/lib/place-i18n";
import { fmtTemp } from "@/lib/units";
import { destinationId } from "@/lib/travel";
import { sliceNearby, fetchNearbyCandidates } from "@/lib/nearby-slice";
import type { Destination } from "@/lib/travel-data";
import type { GeoPlace } from "@/lib/types";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";

const RADIUS_KM = 70;
const MAX = 18; // over-fetch; we dedupe by name + drop same-temp twins, then cap to SHOW
const SHOW = 12;

const coordKey = (lat: number, lon: number) => `${lat.toFixed(3)},${lon.toFixed(3)}`;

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
  const [data, setData] = useState<{ key: string; pool: Destination[] } | null>(null);

  useEffect(() => {
    if (data?.key === key) return;
    const ctrl = new AbortController();
    fetchNearbyCandidates(place.latitude, place.longitude, ctrl.signal)
      .then((cands) => setData({ key, pool: sliceNearby(cands, RADIUS_KM, { max: MAX }) }))
      .catch((e) => {
        if ((e as { name?: string })?.name !== "AbortError") setData({ key, pool: [] });
      });
    return () => ctrl.abort();
  }, [key, place.latitude, place.longitude, data?.key]);

  const rawPool = data?.key === key ? data.pool : [];

  // Canonicalize the name (bare "Frankfurt" → "Frankfurt am Main") THEN de-duplicate
  // by localized display name — the pool mixes sources (a short "Frankfurt" from
  // travel-data + "Frankfurt am Main" from world-cities) and is distance-sorted, so
  // the nearest wins and the two collapse to one canonical chip.
  const pool = useMemo(() => {
    const seen = new Set<string>();
    const out: Destination[] = [];
    for (const d of rawPool) {
      const cname = canonicalCityName(d.name, { countryCode: d.countryCode, lon: d.lon });
      const k = localizedCity(cname, code).toLowerCase();
      if (seen.has(k)) continue;
      seen.add(k);
      out.push({ ...d, name: cname });
    }
    return out;
  }, [rawPool, code]);

  const { data: briefData } = useDestinationBriefs(pool);
  const { forecast } = useForecastData();

  const tempByKey = useMemo(() => {
    const m = new Map<string, number>();
    for (const d of briefData) m.set(coordKey(d.dest.lat, d.dest.lon), d.brief.temperature);
    return m;
  }, [briefData]);

  const currentTemp = forecast ? Math.round(forecast.current.temperature) : null;
  const briefsReady = briefData.length > 0 && currentTemp != null;

  // Until briefs + hero temp are in, show the deduped names (no temp) so the strip
  // doesn't flash empty; once ready, keep only the temperature-divergent cities.
  const shown = useMemo(() => {
    const withTemp = pool.map((d) => ({ d, temp: tempByKey.get(coordKey(d.lat, d.lon)) }));
    if (!briefsReady) return withTemp.slice(0, SHOW);
    return withTemp.filter((x) => x.temp != null && Math.round(x.temp) !== currentTemp).slice(0, SHOW);
  }, [pool, tempByKey, briefsReady, currentTemp]);

  if (rawPool.length === 0) return null;
  if (briefsReady && shown.length === 0) return null; // every nearby place reads the same degree → nothing to add

  return (
    <GlassCard>
      <CardLabel as="h2">{t("sec.nearbyCities")}</CardLabel>
      <div className="mt-3 flex flex-wrap gap-2">
        {shown.map(({ d, temp }) => (
          <button
            key={`${d.name}-${d.lat}-${d.lon}`}
            type="button"
            onClick={() => {
              setPlace(geoFrom(d, place.timezone));
              if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="inset-surface inline-flex items-center gap-1.5 rounded-full py-1.5 pe-2.5 ps-3 text-xs text-ink-soft transition hover:scale-[1.04] hover:text-ink active:scale-95"
          >
            <MapPin className="size-3 opacity-60" />
            {localizedCity(d.name, code)}
            {temp != null && (
              <span className="ms-0.5 rounded-full bg-veil-strong px-1.5 py-0.5 font-medium tabular-nums text-ink">
                {fmtTemp(temp, units, true, tag)}
              </span>
            )}
          </button>
        ))}
      </div>
    </GlassCard>
  );
}
