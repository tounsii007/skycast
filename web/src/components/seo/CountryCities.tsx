"use client";

// Client cities grid for the /country/<x> hub. The server passes each city's precomputed
// canonical path + coords (so this component never imports locations.ts / the 50MB dataset)
// AND a precomputed live min/max temp keyed by "lat,lon" — fetched server-side in one
// chunked, met.no-backed batch so EVERY city has a temperature (the old capped client batch
// dropped the long tail). It localizes the city name to the app language (München, Mayence …)
// and animates the cards in.
import Link from "next/link";
import { motion } from "framer-motion";
import { useLocale } from "@/lib/i18n";
import { useLocation } from "@/lib/location-context";
import { fmtTemp } from "@/lib/units";
import { hotCls, hotStyle } from "@/lib/hot";
import { localizedCity } from "@/lib/place-i18n";

export interface CityData {
  name: string;
  path: string;
  lat: number;
  lon: number;
  cc: string;
}

export function CountryCities({
  cities,
  temps,
  prefix,
}: {
  cities: CityData[];
  temps?: Record<string, { min: number; max: number }>;
  prefix: string;
}) {
  const { code, tag } = useLocale();
  const { units } = useLocation();

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
      {cities.map((c, i) => {
        const temp = temps?.[`${c.lat},${c.lon}`];
        return (
          <motion.div key={c.path} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i < 20 ? i * 0.012 : 0, duration: 0.25 }}>
            <Link
              href={`${prefix}${c.path}`}
              className="group inset-surface flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:shadow-[0_8px_24px_-14px_rgba(0,0,0,0.6)] hover:ring-1 hover:ring-brand/30"
            >
              <span className="truncate text-sm text-ink-soft transition group-hover:text-ink">{localizedCity(c.name, code)}</span>
              {temp && (
                <span className="tnum shrink-0 text-xs" aria-label={`${fmtTemp(temp.max, units, true, tag)} / ${fmtTemp(temp.min, units, true, tag)}`}>
                  <span className={hotCls("text-hot", temp.max)} style={hotStyle(temp.max)}>{fmtTemp(temp.max, units, false, tag)}°</span>
                  <span className="text-ink-dim">/</span>
                  <span className="text-cold">{fmtTemp(temp.min, units, false, tag)}°</span>
                </span>
              )}
            </Link>
          </motion.div>
        );
      })}
    </div>
  );
}
