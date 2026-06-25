"use client";

// Client cities grid for the /country/<x> hub. The server passes each city's precomputed
// canonical path + coords (so this component never imports locations.ts / the 50MB dataset)
// AND a precomputed live min/max temp keyed by "lat,lon". It localizes the city name to the
// app language and animates the cards in. A search box filters to cities IN THIS COUNTRY
// ONLY (keyless geocoder + countryCode filter) so any town in the country is reachable.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Loader2, Search } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { useLocation } from "@/lib/location-context";
import { fmtTemp } from "@/lib/units";
import { hotCls, hotStyle } from "@/lib/hot";
import { localizedCity } from "@/lib/place-i18n";
import { geocode } from "@/lib/open-meteo";
import { slugify, countrySlugFromCode } from "@/lib/slug";
import type { GeoPlace } from "@/lib/types";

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
  countryCode,
}: {
  cities: CityData[];
  temps?: Record<string, { min: number; max: number }>;
  prefix: string;
  countryCode: string;
}) {
  const { t, code, tag } = useLocale();
  const { units } = useLocation();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<GeoPlace[]>([]);
  const [loading, setLoading] = useState(false);
  const searching = q.trim().length >= 2;
  const cc = (countryCode || "").toUpperCase();
  const inputRef = useRef<HTMLInputElement>(null);

  // Debounced keyless geocode, filtered to THIS country only.
  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }
    const ctrl = new AbortController();
    setLoading(true);
    const id = setTimeout(() => {
      geocode(term, ctrl.signal, code)
        .then((r) => setResults(r.filter((p) => (p.countryCode || "").toUpperCase() === cc).slice(0, 16)))
        .catch(() => {})
        .finally(() => setLoading(false));
    }, 220);
    return () => {
      ctrl.abort();
      clearTimeout(id);
    };
  }, [q, code, cc]);

  const gridCls = "grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4";
  const cardCls =
    "group inset-surface flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:shadow-[0_8px_24px_-14px_rgba(0,0,0,0.6)] hover:ring-1 hover:ring-brand/30";

  return (
    <div className="space-y-3">
      {/* Search — this country only. */}
      <div className="flex items-center gap-2 rounded-xl bg-white/[0.05] px-3 py-2 ring-1 ring-white/10 transition focus-within:ring-brand/50">
        <Search className="size-4 shrink-0 text-ink-dim" aria-hidden="true" />
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t("search.placeholder")}
          aria-label={t("act.search")}
          className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-dim"
        />
        {loading && <Loader2 className="size-4 shrink-0 animate-spin text-brand" aria-hidden="true" />}
      </div>

      {searching ? (
        results.length > 0 ? (
          <div className={gridCls}>
            {results.map((p, i) => (
              <motion.div key={`${p.name}-${p.latitude}-${i}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.02, 0.2), duration: 0.22 }}>
                <Link href={`${prefix}/weather/${countrySlugFromCode(p.countryCode)}/${slugify(p.name)}`} className={cardCls}>
                  <span className="min-w-0">
                    <span className="block truncate text-sm text-ink-soft transition group-hover:text-ink">{localizedCity(p.name, code)}</span>
                    {p.admin1 && <span className="block truncate text-[11px] text-ink-dim">{p.admin1}</span>}
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        ) : !loading ? (
          <p className="px-1 py-6 text-center text-xs text-ink-dim">{t("search.emptyHint")}</p>
        ) : null
      ) : (
        <div className={gridCls}>
          {cities.map((c, i) => {
            const temp = temps?.[`${c.lat},${c.lon}`];
            return (
              <motion.div key={c.path} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i < 20 ? i * 0.012 : 0, duration: 0.25 }}>
                <Link href={`${prefix}${c.path}`} className={cardCls}>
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
      )}
    </div>
  );
}
