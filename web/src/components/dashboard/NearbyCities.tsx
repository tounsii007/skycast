"use client";

// "Cities nearby" strip at the very bottom of the dashboard — mirrors the SEO city
// page's nearby section, but switches the LIVE location on click (setPlace) instead of
// linking out. The world-cities index is heavy (~50MB), so lib/nearby is DYNAMIC-
// imported (lazily, after the page opens) only here + in TravelCard — never statically
// into the main bundle. Names localize to the app language; districts are included
// (same as the SEO list: Shinjuku, Nakano, … around Tokyo).
import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { localizedCity } from "@/lib/place-i18n";
import { destinationId } from "@/lib/travel";
import type { Destination } from "@/lib/travel-data";
import type { GeoPlace } from "@/lib/types";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";

const RADIUS_KM = 70;
const MAX = 12;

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
  const { place, setPlace } = useLocation();
  const { t, code } = useLocale();
  const key = `${place.latitude.toFixed(3)},${place.longitude.toFixed(3)}`;
  const [data, setData] = useState<{ key: string; pool: Destination[] } | null>(null);

  useEffect(() => {
    if (data?.key === key) return;
    let cancelled = false;
    import("@/lib/nearby")
      .then(({ nearbyPlaces }) => {
        if (cancelled) return;
        setData({ key, pool: nearbyPlaces(place.latitude, place.longitude, { radiusKm: RADIUS_KM, max: MAX }) });
      })
      .catch(() => {
        if (!cancelled) setData({ key, pool: [] });
      });
    return () => {
      cancelled = true;
    };
  }, [key, place.latitude, place.longitude, data?.key]);

  const pool = data?.key === key ? data.pool : [];
  if (pool.length === 0) return null;

  return (
    <GlassCard>
      <CardLabel as="h2">{t("sec.nearbyCities")}</CardLabel>
      <div className="mt-3 flex flex-wrap gap-2">
        {pool.map((d) => (
          <button
            key={`${d.name}-${d.lat}-${d.lon}`}
            type="button"
            onClick={() => {
              setPlace(geoFrom(d, place.timezone));
              if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="inset-surface inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:scale-[1.04] hover:text-ink active:scale-95"
          >
            <MapPin className="size-3 opacity-60" />
            {localizedCity(d.name, code)}
          </button>
        ))}
      </div>
    </GlassCard>
  );
}
