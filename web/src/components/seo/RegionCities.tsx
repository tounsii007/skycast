"use client";

// Staedteraster des Region-Hubs — /weather/<country>/<region> und seine /<lang>/-Variante.
//
// Anders als das Laender-Grid fragt hier NICHTS nach: eine Region ist eine abgeschlossene Menge,
// der Server liefert sie vollstaendig, und Suche wie Sortierung laufen rein im Browser ueber die
// bereits geladene Liste. Kein Geocoder, kein Debounce, keine Ladeanzeige.
//
// SEO: Bei leerem Suchfeld wird JEDE Stadt gerendert — der Crawler bekommt also die vollstaendige
// Linkliste im SSR-HTML. Gefiltert wird erst, wenn jemand tippt, und das tut kein Crawler.
import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { sortCities, type CitySortMode } from "@/lib/sort-cities";
import { useLocale } from "@/lib/i18n";
import { useLocation } from "@/lib/location-context";
import { fmtTemp } from "@/lib/units";
import { hotCls, hotStyle } from "@/lib/hot";
import { localizedCity } from "@/lib/place-i18n";
import { PLACE_GRID, PLACE_NAME, PLACE_VALUE } from "@/lib/place-grid";

export interface RegionCityData {
  name: string;
  path: string;
  lat: number;
  lon: number;
  pop?: number;
}

/** Diakritikafreier Kleinbuchstaben-Schluessel: "Wuerzburg" findet "Würzburg", "munchen" findet
 *  "München". Ohne diese Faltung waere die Suche in genau den Sprachen unbrauchbar, deren Namen
 *  Diakritika tragen — und das sind die meisten. */
export function foldSearch(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

/** Trifft `term` den Ortsnamen? Leerer Term trifft alles (der SSR-Zustand). Exportiert, damit die
 *  Regel testbar ist, ohne die Komponente zu rendern. */
export function matchesCity(displayName: string, rawName: string, term: string): boolean {
  const q = foldSearch(term);
  if (!q) return true;
  return foldSearch(displayName).includes(q) || foldSearch(rawName).includes(q);
}

const MODES: Array<{ mode: CitySortMode | null; key: string }> = [
  { mode: null, key: "sort.by" },        // Serverreihenfolge: nach Einwohnerzahl, wie geliefert
  { mode: "name", key: "sort.az" },
  { mode: "pop-desc", key: "sort.biggest" },
  { mode: "pop-asc", key: "sort.smallest" },
  { mode: "temp-desc", key: "sort.warm" },
  { mode: "temp-asc", key: "sort.cold" },
];

export function RegionCities({
  cities,
  temps,
  prefix,
  cc,
}: {
  cities: RegionCityData[];
  temps?: Record<string, { min: number; max: number }>;
  prefix: string;
  /** ISO country of the region. Every city in the list is in it, and localizedCity NEEDS it:
   *  without a country an exonym bound to another country still applies, so a Japanese Kōchi
   *  would print Cochin's exonym (zh 科钦, ru Кочин). See EXONYM_CC in place-i18n. */
  cc: string;
}) {
  const { t, code } = useLocale();
  const { units } = useLocation();
  const [q, setQ] = useState("");
  const [sortMode, setSortMode] = useState<CitySortMode | null>(null);

  const shown = useMemo(() => {
    const named = cities.map((c) => ({ ...c, display: localizedCity(c.name, code, cc) }));
    const filtered = named.filter((c) => matchesCity(c.display, c.name, q));
    return sortMode ? sortCities(filtered, temps, sortMode, (c) => c.display) : filtered;
  }, [cities, temps, sortMode, code, cc, q]);

  // Temperaturen liegen nur vor, wenn der Server sie mitgeliefert hat. Ohne sie waeren die beiden
  // Temperatur-Knoepfe eine Sortierung nach Nichts — dann lieber gar nicht anbieten.
  const hasTemps = !!temps && Object.keys(temps).length > 0;
  const modes = MODES.filter((m) => hasTemps || !String(m.mode ?? "").startsWith("temp"));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl bg-veil px-3 py-2 ring-1 ring-white/10 transition focus-within:ring-brand/40">
          <Search className="size-4 shrink-0 text-ink-dim" aria-hidden="true" />
          <input
            suppressHydrationWarning
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("region.filter")}
            aria-label={t("region.filter")}
            // 16 px, damit ein iPhone beim Fokus nicht die Seite heranzoomt — siehe CountriesExplorer.
            // Suchfeld mit Suchtastatur, ohne Autokorrektur — siehe BeachHubView.
            type="search"
            enterKeyHint="search"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            className="w-full min-w-0 bg-transparent text-base text-ink outline-none placeholder:text-ink-dim"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("sort.by")}>
        {modes.map(({ mode, key }) => {
          const active = sortMode === mode;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setSortMode(mode)}
              aria-pressed={active}
              className={`rounded-full px-3 py-1.5 text-xs transition duration-200 ${
                active
                  ? "bg-brand/20 text-ink ring-1 ring-brand/40"
                  : "inset-surface text-ink-soft hover:bg-veil hover:text-ink"
              }`}
            >
              {t(key)}
            </button>
          );
        })}
      </div>

      {shown.length === 0 ? (
        <p className="px-1 py-6 text-center text-sm text-ink-dim">{t("region.noMatch")}</p>
      ) : (
        <div className={PLACE_GRID}>
          {shown.map((c) => {
            const tm = temps?.[`${c.lat},${c.lon}`];
            return (
              <Link
                key={`${c.name}-${c.lat}-${c.lon}`}
                href={`${prefix}${c.path}`}
                className="group inset-surface flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm transition duration-200 hover:-translate-y-0.5 hover:bg-veil hover:ring-1 hover:ring-brand/30"
              >
                {/* Namensbreite und Kuerzung kommen aus PLACE_GRID/PLACE_NAME — dort steht auch,
                    warum min-w-0 nicht weggelassen werden darf. */}
                <span className={`${PLACE_NAME} text-ink-soft transition group-hover:text-ink`}>
                  {c.display}
                </span>
                {tm && (
                  <span className={hotCls(`${PLACE_VALUE} text-xs font-semibold`, tm.max)} style={hotStyle(tm.max)}>
                    {fmtTemp(tm.max, units)}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
