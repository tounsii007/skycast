"use client";

// Client cities grid for the /country/<x> hub. The server passes each city's precomputed
// canonical path + coords (so this component never imports locations.ts / the 50MB dataset)
// AND a precomputed live min/max temp keyed by "lat,lon". It localizes the city name to the
// app language and animates the cards in. A search box filters to cities IN THIS COUNTRY
// ONLY (keyless geocoder + countryCode filter) so any town in the country is reachable.
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { m as motion } from "framer-motion";
import { ArrowDownAZ, Loader2, Search, Thermometer } from "lucide-react";
import { sortCities, type CitySortMode } from "@/lib/sort-cities";
import { useLocale } from "@/lib/i18n";
import { useLocation } from "@/lib/location-context";
import { fmtTemp } from "@/lib/units";
import { hotCls, hotStyle } from "@/lib/hot";
import { localizedCity, localizedRegion, placeContext } from "@/lib/place-i18n";
import { InViewWeatherIcon } from "@/components/ui/InViewWeatherIcon";
import { Flag } from "@/components/ui/Flag";
import { localizedCondition } from "@/lib/weather-codes";
import { geocode } from "@/lib/open-meteo";
import { slugify, countrySlugFromCode } from "@/lib/slug";
import type { GeoPlace } from "@/lib/types";
import { PLACE_GRID } from "@/lib/place-grid";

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
  temps?: Record<string, { min: number; max: number; code?: number; isDay?: boolean }>;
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
  // null = the server's population order (most relevant first); A–Z or warmest are
  // opt-in. Pure client re-sort over the already-loaded list — instant, no fetch.
  const [sortMode, setSortMode] = useState<CitySortMode | null>(null);
  const sorted = useMemo(
    () => (sortMode ? sortCities(cities, temps, sortMode, (c) => localizedCity(c.name, code, c.cc)) : cities),
    [cities, temps, sortMode, code],
  );

  // Debounced keyless geocode, filtered to THIS country only.
  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      const frame = requestAnimationFrame(() => {
        setResults([]);
        setLoading(false);
      });
      return () => cancelAnimationFrame(frame);
    }
    const ctrl = new AbortController();
    const id = setTimeout(() => {
      setLoading(true);
      // Ask for many results (100) because we then keep only this ONE country — with the
      // default 10, a mid-sized town is starved out by same-name places in other countries.
      geocode(term, ctrl.signal, code, 100)
        .then((r) => setResults(r.filter((p) => (p.countryCode || "").toUpperCase() === cc).slice(0, 24)))
        .catch(() => {})
        .finally(() => setLoading(false));
    }, 220);
    return () => {
      ctrl.abort();
      clearTimeout(id);
    };
  }, [q, code, cc]);

  const gridCls = PLACE_GRID;
  const cardCls =
    "group inset-surface flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 transition duration-200 hover:-translate-y-0.5 hover:bg-veil hover:shadow-[0_8px_24px_-14px_rgba(0,0,0,0.6)] hover:ring-1 hover:ring-brand/30";

  return (
    <div className="space-y-3">
      {/* Search — this country only. */}
      {/* The vertical padding sits on the input, not the wrapper: the field itself was 20 px tall
          and a tap on the wrapper's padding did not focus it (live probe 17.09.2026). */}
      <div className="flex items-center gap-2 rounded-xl bg-veil px-3 ring-1 ring-white/10 transition focus-within:ring-brand/50">
        <Search className="size-4 shrink-0 text-ink-dim" aria-hidden="true" />
        <input suppressHydrationWarning
          ref={inputRef}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t("search.placeholder")}
          aria-label={t("act.search")}
          // 16 px, damit ein iPhone beim Fokus nicht die Seite heranzoomt — siehe CountriesExplorer.
          // Suchfeld mit Suchtastatur, ohne Autokorrektur — siehe BeachHubView.
          type="search"
          enterKeyHint="search"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          className="w-full bg-transparent py-2 text-base text-ink outline-none placeholder:text-ink-dim"
        />
        {loading && <Loader2 className="size-4 shrink-0 animate-spin text-brand" aria-hidden="true" />}
      </div>

      {searching ? (
        results.length > 0 ? (
          <div className={gridCls}>
            {results.map((p, i) => (
              <motion.div key={`${p.name}-${p.latitude}-${i}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.02, 0.2), duration: 0.22 }}>
                <Link href={`${prefix}/weather/${countrySlugFromCode(p.countryCode)}/${slugify(p.name)}`} className={cardCls}>
                  <span className="flex min-w-0 items-center gap-2">
                    <Flag code={p.countryCode} className="-ms-0.5 shrink-0" />
                    <span className="min-w-0">
                    <span className="block truncate text-sm text-ink-soft transition group-hover:text-ink">{localizedCity(p.name, code, p.countryCode)}</span>
                    {(() => {
                      const sub = [placeContext(p), localizedRegion(p.admin1, code, p.countryCode)].filter(Boolean).join(", ");
                      return sub ? <span className="block truncate text-[11px] text-ink-dim">{sub}</span> : null;
                    })()}
                    </span>
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        ) : !loading ? (
          <p className="px-1 py-6 text-center text-xs text-ink-dim">{t("search.emptyHint")}</p>
        ) : null
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-end gap-1.5 text-xs">
            <span className="text-ink-dim">{t("sort.by")}</span>
            <button
              type="button"
              onClick={() => setSortMode((m) => (m === "name" ? null : "name"))}
              aria-pressed={sortMode === "name"}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium transition ${sortMode === "name" ? "bg-brand/15 text-brand ring-1 ring-brand/30" : "text-ink-dim hover:bg-veil hover:text-ink"}`}
            >
              <ArrowDownAZ className="size-3.5" aria-hidden="true" />
              A–Z
            </button>
            <button
              type="button"
              onClick={() => setSortMode((m) => (m === "temp" ? null : "temp"))}
              aria-pressed={sortMode === "temp"}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium transition ${sortMode === "temp" ? "bg-brand/15 text-brand ring-1 ring-brand/30" : "text-ink-dim hover:bg-veil hover:text-ink"}`}
            >
              <Thermometer className="size-3.5" aria-hidden="true" />
              {t("sort.warm")}
            </button>
          </div>
          <div className={gridCls}>
            {sorted.map((c, i) => {
            const temp = temps?.[`${c.lat},${c.lon}`];
            return (
              <motion.div key={c.path} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i < 20 ? i * 0.012 : 0, duration: 0.25 }}>
                <Link href={`${prefix}${c.path}`} className={cardCls}>
                  <span className="flex min-w-0 items-center gap-2">
                    <Flag code={c.cc} className="-ms-0.5 shrink-0" />
                    <span className="truncate text-sm text-ink-soft transition group-hover:text-ink">{localizedCity(c.name, code, c.cc)}</span>
                  </span>
                  {temp && (
                    <span className="flex shrink-0 items-center gap-1.5">
                      {temp.code != null && (
                        <InViewWeatherIcon code={temp.code} isDay={temp.isDay} temp={temp.max} label={localizedCondition(temp.code, code)} className="size-5" />
                      )}
                      <span className="tnum text-xs" aria-label={`${fmtTemp(temp.max, units, true, tag)} / ${fmtTemp(temp.min, units, true, tag)}`}>
                        <span className={hotCls("text-hot", temp.max)} style={hotStyle(temp.max)}>{fmtTemp(temp.max, units, false, tag)}°</span>
                        <span className="text-ink-dim">/</span>
                        <span className="text-cold">{fmtTemp(temp.min, units, false, tag)}°</span>
                      </span>
                    </span>
                  )}
                </Link>
              </motion.div>
            );
          })}
          </div>
        </>
      )}
    </div>
  );
}
