"use client";

// "Worldwide" strip beneath the dashboard's nearby-cities section: famous global
// metropolises (curated CITIES pool from travel-data — the same list that powers "best
// weather today"). Unlike NearbyCities (proximity-based), this surfaces DISCOVERY.
// Clicking a chip switches the live location (setPlace); each chip carries its live
// temperature via one batched /api/briefs round-trip.
//
// SSR crawl surface: the INITIAL render (server + first hydration) is a DETERMINISTIC,
// globally-spread set, so its real <a href="/weather/…"> links sit in the server HTML
// and are crawlable without JS — the homepage body's own contextual internal links, not
// just the footer's. After mount the set rerolls to a fresh random set (human variety);
// because it swaps equal-height pills for others within the SAME single row (not empty→SHOW)
// there is no card pop-in / layout jump.
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { cityWeatherHref } from "@/lib/seo-url";
import { useDestinationBriefs } from "@/lib/hooks";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { fmtTemp } from "@/lib/units";
import { destinationId } from "@/lib/travel";
import { cityWeatherPath } from "@/lib/slug";
import { LINKABLE_CITIES, type Destination } from "@/lib/travel-data";
import { SUGGEST_CC } from "@/lib/seo/suggest-scope";
import { useShownCities, withinKm } from "@/lib/shown-cities";
import type { GeoPlace } from "@/lib/types";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { Tip } from "@/components/ui/chart-tooltip";
import { CityChip } from "@/components/dashboard/CityChip";
import { countryName } from "@/lib/seo/place-format";
import { useSingleRow } from "@/lib/single-row";

// Der Streifen ist Entdeckung, nicht Antwort — er stand auf der Uebersicht
// zwischen zwei anderen Staedtelisten (Umgebung, Staedte in der Naehe), und drei Listen
// hintereinander lesen sich wie ein Verzeichnis, nicht wie ein Wetterdienst. Die Links
// bleiben server-gerendert und crawlbar wie zuvor, nur deutlich weniger davon — die Tiefe
// des /weather-Baums haengt an HomeExplore und dem Footer, nicht an diesem Streifen.
//
// SHOW gilt auf kleinen Ansichten und im Server-Render. Auf grossen wird bis MAX aufgefuellt,
// aber nur so weit, wie EINE Zeile reicht (useSingleRow misst es). Dass der Server die
// kleine Zahl rendert, ist Absicht: die Erweiterung passiert innerhalb derselben Zeile und
// aendert daher keine Hoehe — anders herum blitzte auf dem Telefon eine dreizeilige Liste
// auf, die gleich danach wieder zusammenfaellt.
const SHOW = 3;
const MAX = 10;

/**
 * Woher die Vorschlaege kommen duerfen.
 *
 * Der Streifen zog vorher aus allen 4.133 kuratierten Zielen — und warf einem deutschen Leser
 * dann Dakar, Schanghai und Krakau hin. Als Entdeckung ist das beliebig; die Orte, zu denen
 * jemand von hier aus tatsaechlich eine Beziehung hat, sind naeher dran.
 *
 * Bewusst OHNE Nordeuropa (DK/FI/IS/NO/SE) und ohne Mittel-/Osteuropa — "Westeuropa" ist hier
 * eng gelesen, Grossbritannien, Nordamerika und (seit 26.09.2026) Japan kommen ausdruecklich
 * dazu. Die Liste stand hier als eigene Kopie und lief dadurch gegen die Kante der SEO-Seiten
 * auseinander; sie steht jetzt EINMAL in lib/seo/suggest-scope.ts. Wer die Auswahl verschieben
 * will, aendert sie dort — und verschiebt damit alle Vorschlagsbloecke zugleich.
 */
// LINKABLE_CITIES, nicht CITIES: die Vollliste traegt zwei ALIASZEILEN ("Lisbon (Sintra)",
// "Bali (Denpasar)"), die denselben Ort ein zweites Mal unter einem anderen Namen fuehren.
// Ihr Slug zeigt auf eine noindex-Seite, und auf einer deutschen Uebersicht stand die Zeile
// dazu unuebersetzt da: am 27.09.2026 lagen "Lisbon (Sintra)" und "Lissabon" nebeneinander
// im selben Band. Die alias-freie Liste gibt es seit dem 16.09.2026 aus genau diesem Grund
// (siehe travel-data) — dieser Streifen hatte sie nur nie bekommen.
const WEST_CITIES = LINKABLE_CITIES.filter((c) => SUGGEST_CC.has(c.countryCode));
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

// Fisher–Yates pick of n items. Plain Math.random (client-only, in the mount effect) — no
// Date/crypto, so it never runs on the server where randomness would break hydration.
function pickRandom<T>(arr: readonly T[], n: number): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
}

// Deterministic, evenly-spread pick across the (region-clustered) CITIES list — used for
// the SSR/first-render set so it is identical on server & client (no hydration mismatch)
// AND geographically diverse (indices span the whole array, not the Europe-heavy head).
function spread<T>(arr: readonly T[], n: number): T[] {
  const out: T[] = [];
  for (let i = 0; i < n && i < arr.length; i++) out.push(arr[Math.floor((i * arr.length) / n)]);
  return out;
}

/**
 * `asLane`: die Karte NICHT selbst setzen, nur die Spur (Beschriftung + Reihe).
 *
 * Diese Reihe ist eine von dreien, die auf der Uebersicht untereinander stehen — Umgebung,
 * Staedte in der Naehe, Weltweit. Als drei eigene Karten kosteten sie auf dem Telefon
 * 414 px fuer neun Chips (gemessen 27.09.2026 bei 390 px Breite: 3 x 138 px, je drei Chips
 * pro Reihe): drei Kartenrahmen, drei Innenabstaende, drei Abstaende dazwischen — fuer eine
 * einzige Aufgabe, naemlich "andere Orte".
 *
 * Zusammengefasst in EINER Karte mit drei Spuren bleibt jede Reihe mit ihrer eigenen
 * Ueberschrift stehen (h2 wie bisher, also dieselbe Gliederung fuer Vorleseprogramme und
 * Suchmaschinen), und alle Links bleiben im HTML — hinter Reitern waeren zwei Drittel davon
 * verschwunden, und die Links sind der Grund, warum diese Reihen ueberhaupt da sind.
 */
function Spur({ children }: { children: ReactNode }) {
  return <div>{children}</div>;
}

export function WorldMetros({ asLane = false }: { asLane?: boolean } = {}) {
  const { place, setPlace, units } = useLocation();
  const { t, code, tag } = useLocale();

  // Exclude metros already offered by the nearby lists so no city appears twice on the overview
  // (e.g. Frankfurt as both a nearby city and a worldwide metro). Coordinate-matched (~25 km) so
  // it works across the two datasets despite differing names. Empty on SSR/first paint (no
  // geolocation yet) → the deterministic spread + its crawlable links are unaffected.
  const shownNearby = useShownCities();
  const eligible = useMemo(
    () => (shownNearby.length === 0 ? WEST_CITIES : WEST_CITIES.filter((c) => !shownNearby.some((s) => withinKm(c.lat, c.lon, s.lat, s.lon, 25)))),
    [shownNearby],
  );

  // Start from the DETERMINISTIC spread so the server render and first client render agree
  // (a Math.random pick during SSR would desync them) and the links are in the SSR HTML;
  // then reroll to a random dozen AFTER hydration for per-load variety — re-rolling again from
  // `eligible` whenever the nearby lists report what they show, dropping any duplicate.
  const [picks, setPicks] = useState<Destination[]>(() => spread(WEST_CITIES, SHOW));
  useEffect(() => {
    const frame = requestAnimationFrame(() => setPicks(pickRandom(eligible, MAX)));
    return () => cancelAnimationFrame(frame);
  }, [eligible]);

  const pool = picks;
  const { data: briefData } = useDestinationBriefs(pool);
  // Den GANZEN Brief merken, nicht nur die Temperatur: `weatherCode` und `isDay` stehen in
  // derselben Antwort und tragen das Zustandssymbol des Chips (siehe CityChip).
  const briefByKey = useMemo(() => {
    const m = new Map<string, (typeof briefData)[number]["brief"]>();
    for (const d of briefData) m.set(coordKey(d.dest.lat, d.dest.lon), d.brief);
    return m;
  }, [briefData]);

  // Eine Zeile, mehr nicht — gemessen statt geraten. Neu gemessen wird zweimal: wenn der
  // Vorrat nach der Hydration von SHOW auf MAX springt, und wenn die Temperaturen eintreffen
  // und jeden Chip breiter machen.
  const { ref: zeile, limit } = useSingleRow<HTMLDivElement>(MAX, SHOW, `${picks.length}:${briefByKey.size}`);

  const Huelle = asLane ? Spur : GlassCard;
  return (
    <Huelle>
      {/* Ohne Globus: keine andere Kartenueberschrift traegt ein Symbol. */}
      <CardLabel as="h2">{t("travel.worldwide")}</CardLabel>
      <div ref={zeile} className="mt-3 flex flex-wrap gap-2 suggest-row">
        {picks.slice(0, limit).map((d) => {
          const brief = briefByKey.get(coordKey(d.lat, d.lon));
          const temp = brief?.temperature;
          const cityName = localizedCity(d.name, code, d.countryCode);
          const tip =
            temp != null
              ? t("tip.currentTemp").replace("{city}", cityName).replace("{temp}", fmtTemp(temp, units, true, tag))
              : cityName;
          // Real crawlable link (SEO + a11y); plain left-click keeps the in-app switch.
          const href = cityWeatherHref(cityWeatherPath(d.name, d.countryCode), code);
          return (
            <CityChip
              key={`${d.name}-${d.lat}-${d.lon}`}
              href={href || undefined}
              cityName={cityName}
              countryCode={d.countryCode}
              countryLabel={localizedCountry(d.countryCode, code, countryName(d.countryCode))}
              temp={temp}
              weatherCode={brief?.weatherCode}
              isDay={brief?.isDay}
              units={units}
              tag={tag}
              tip={tip}
              onPick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                setPlace(geoFrom(d, place.timezone));
                if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          );
        })}
      </div>
    </Huelle>
  );
}
