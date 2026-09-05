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
import { Globe2 } from "lucide-react";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { cityWeatherHref } from "@/lib/seo-url";
import { useDestinationBriefs } from "@/lib/hooks";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { fmtTemp } from "@/lib/units";
import { destinationId } from "@/lib/travel";
import { cityWeatherPath } from "@/lib/slug";
import { CITIES, type Destination } from "@/lib/travel-data";
import { useShownCities, withinKm } from "@/lib/shown-cities";
import type { GeoPlace } from "@/lib/types";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { Tip } from "@/components/ui/chart-tooltip";
import { Flag } from "@/components/ui/Flag";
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
 * eng gelesen, Grossbritannien und Nordamerika kommen ausdruecklich dazu. Wer die Auswahl
 * verschieben will, aendert diese eine Zeile.
 */
const WEST: ReadonlySet<string> = new Set([
  "AT", "BE", "CH", "DE", "ES", "FR", "IE", "IT", "LU", "MC", "NL", "PT", // Westeuropa
  "GB",                                                                   // Grossbritannien
  "US", "CA",                                                             // Nordamerika
]);
const WEST_CITIES = CITIES.filter((c) => WEST.has(c.countryCode));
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

export function WorldMetros() {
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
  const tempByKey = useMemo(() => {
    const m = new Map<string, number>();
    for (const d of briefData) m.set(coordKey(d.dest.lat, d.dest.lon), d.brief.temperature);
    return m;
  }, [briefData]);

  // Eine Zeile, mehr nicht — gemessen statt geraten. Neu gemessen wird zweimal: wenn der
  // Vorrat nach der Hydration von SHOW auf MAX springt, und wenn die Temperaturen eintreffen
  // und jeden Chip breiter machen.
  const { ref: zeile, limit } = useSingleRow<HTMLDivElement>(MAX, SHOW, `${picks.length}:${tempByKey.size}`);

  return (
    <GlassCard>
      <div className="flex items-center gap-2">
        <Globe2 className="size-3.5 text-ink-dim" aria-hidden="true" />
        <CardLabel as="h2">{t("travel.worldwide")}</CardLabel>
      </div>
      <div ref={zeile} className="mt-3 flex flex-wrap gap-2 suggest-row">
        {picks.slice(0, limit).map((d) => {
          const temp = tempByKey.get(coordKey(d.lat, d.lon));
          const cityName = localizedCity(d.name, code, d.countryCode);
          const tip =
            temp != null
              ? t("tip.currentTemp").replace("{city}", cityName).replace("{temp}", fmtTemp(temp, units, true, tag))
              : cityName;
          // Real crawlable link (SEO + a11y); plain left-click keeps the in-app switch.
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
