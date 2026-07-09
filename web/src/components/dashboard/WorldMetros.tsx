"use client";

// "Worldwide" strip beneath the dashboard's nearby-cities section: a rotating set of
// famous global metropolises (curated CITIES pool from travel-data — the same list
// that powers "best weather today"). Unlike NearbyCities (proximity-based), this
// surfaces DISCOVERY — a different dozen world cities on every page load. Clicking a
// chip switches the live location (setPlace), exactly like the nearby strip; each
// chip carries its live temperature via one batched /api/briefs round-trip.
import { useEffect, useMemo, useState } from "react";
import { Globe2 } from "lucide-react";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { useDestinationBriefs } from "@/lib/hooks";
import { localizedCity } from "@/lib/place-i18n";
import { fmtTemp } from "@/lib/units";
import { destinationId } from "@/lib/travel";
import { cityWeatherPath } from "@/lib/slug";
import { CITIES, type Destination } from "@/lib/travel-data";
import type { GeoPlace } from "@/lib/types";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { Tip } from "@/components/ui/chart-tooltip";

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

// Fisher–Yates pick of n items. Plain Math.random (client-only, see below) — no
// Date/crypto, so it never runs on the server where randomness would break hydration.
function pickRandom<T>(arr: readonly T[], n: number): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
}

export function WorldMetros() {
  const { place, setPlace, units } = useLocation();
  const { t, code, tag } = useLocale();

  // Reroll on every mount (i.e. every page load) — but only AFTER hydration, so the
  // server render and the first client render agree (a Math.random pick during SSR
  // would desync them). Until the effect runs the card renders nothing; a beat later
  // it pops in with a fresh worldwide dozen.
  const [picks, setPicks] = useState<Destination[] | null>(null);
  useEffect(() => {
    setPicks(pickRandom(CITIES, SHOW));
  }, []);

  const pool = picks ?? [];
  const { data: briefData } = useDestinationBriefs(pool);
  const tempByKey = useMemo(() => {
    const m = new Map<string, number>();
    for (const d of briefData) m.set(coordKey(d.dest.lat, d.dest.lon), d.brief.temperature);
    return m;
  }, [briefData]);

  if (!picks) return null;

  return (
    <GlassCard>
      <div className="flex items-center gap-2">
        <Globe2 className="size-3.5 text-ink-dim" aria-hidden="true" />
        <CardLabel as="h2">{t("travel.worldwide")}</CardLabel>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {picks.map((d) => {
          const temp = tempByKey.get(coordKey(d.lat, d.lon));
          const cityName = localizedCity(d.name, code);
          const tip =
            temp != null
              ? t("tip.currentTemp").replace("{city}", cityName).replace("{temp}", fmtTemp(temp, units, true, tag))
              : cityName;
          // Real crawlable link (SEO + a11y); plain left-click keeps the in-app switch.
          const href = cityWeatherPath(d.name, d.countryCode);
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
                className="inset-surface inline-flex items-center gap-1.5 rounded-full py-1.5 pe-2.5 ps-3 text-xs text-ink-soft transition hover:scale-[1.04] hover:text-ink active:scale-95"
              >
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
