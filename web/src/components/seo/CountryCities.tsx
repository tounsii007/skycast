"use client";

// Client cities grid for the /country/<x> hub. The server passes each city's
// precomputed canonical path + coords (so this component never imports locations.ts /
// the 50MB dataset). It localizes the city name to the app language (München, Mayence,
// …), shows a live today min/max temperature, and animates the cards in.
import { useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useLocale } from "@/lib/i18n";
import { useLocation } from "@/lib/location-context";
import { useDestinationBriefs } from "@/lib/hooks";
import { fmtTemp } from "@/lib/units";
import { localizedCity } from "@/lib/place-i18n";

export interface CityData {
  name: string;
  path: string;
  lat: number;
  lon: number;
  cc: string;
}

export function CountryCities({ cities, prefix }: { cities: CityData[]; prefix: string }) {
  const { code, tag } = useLocale();
  const { units } = useLocation();

  const pool = useMemo(
    () => cities.map((c) => ({ name: c.name, lat: c.lat, lon: c.lon, country: "", countryCode: c.cc })),
    [cities],
  );
  const { data } = useDestinationBriefs(pool);
  const tempByKey = useMemo(() => {
    const m = new Map<string, { min: number; max: number }>();
    for (const d of data) m.set(`${d.dest.lat},${d.dest.lon}`, { min: d.brief.tempMin, max: d.brief.tempMax });
    return m;
  }, [data]);

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
      {cities.map((c, i) => {
        const temp = tempByKey.get(`${c.lat},${c.lon}`);
        return (
          <motion.div key={c.path} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.015, 0.4) }}>
            <Link
              href={`${prefix}${c.path}`}
              className="group inset-surface flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:shadow-[0_8px_24px_-14px_rgba(0,0,0,0.6)] hover:ring-1 hover:ring-brand/30"
            >
              <span className="truncate text-sm text-ink-soft transition group-hover:text-ink">{localizedCity(c.name, code)}</span>
              {temp && (
                <span className="tnum shrink-0 text-xs" aria-label={`${fmtTemp(temp.max, units, true, tag)} / ${fmtTemp(temp.min, units, true, tag)}`}>
                  <span className="text-hot">{fmtTemp(temp.max, units, false, tag)}°</span>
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
