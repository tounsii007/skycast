"use client";

// "Worldwide" discovery strip for the SEO city pages (base + every forecast variant:
// hourly / weekend / tomorrow / 14-days) — mirrors the dashboard's WorldMetros, but its
// chips are REAL navigation <Link>s to each city's weather page (not the dashboard's
// setPlace SPA switch), so the section is a crawlable internal-link block on every city,
// place and district page. Famous global metropolises + holiday destinations come from the
// curated CITIES pool (travel-data).
//
// LOCALE: the SEO pages are server-rendered in the ROUTE language (the `lang` prop), but
// the client LocaleProvider initializes to "en" and only syncs to the URL after mount —
// so this component MUST NOT read useLocale() for its text (that would render English in
// the SSR HTML of a /de page and flip after hydration). Instead the page passes the
// already-localized heading + tooltip template as props and we localize city names with
// the `lang` prop directly. Only the °C/°F unit + digit tag (cosmetic, post-hydration)
// come from client context.
//
// SSR crawl surface: the initial render is a DETERMINISTIC, globally-spread dozen, so its
// links sit in the server HTML; after mount it rerolls to a random dozen (fresh set on
// every page refresh) and fills in live temperatures for the chip badge + tooltip.
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Flag } from "@/components/ui/Flag";
import { useLocation } from "@/lib/location-context";
import { useDestinationBriefs } from "@/lib/hooks";
import { localeTag } from "@/lib/i18n";
import { localizedCity } from "@/lib/place-i18n";
import { fmtTemp } from "@/lib/units";
import { cityWeatherPath } from "@/lib/slug";
import { LINKABLE_CITIES, type Destination } from "@/lib/travel-cities";
import { SUGGEST_CC } from "@/lib/seo/suggest-scope";
import type { PageLang } from "@/lib/seo/i18n-seo";
import { Tip } from "@/components/ui/chart-tooltip";
import { ExploreGroup } from "@/components/seo/ExploreMore";

// Fuenf ab `sm`, drei darunter (die drei ersten stehen im Raster, der Rest haengt an einer
// Medienabfrage — siehe unten). Vorher waren es zwoelf, also auf dem Telefon vier Zeilen.
const SHOW = 5;

/**
 * Woher die Vorschlaege kommen duerfen — dieselbe Kante wie im Weltweit-Streifen der
 * Uebersicht (components/dashboard/WorldMetros.tsx).
 *
 * Der Streifen zog vorher aus allen kuratierten Zielen und bot einem deutschen Leser damit
 * Kiew, Sankt Petersburg, Taschkent und Reykjavik an. Als Entdeckung ist das beliebig; die
 * Orte, zu denen jemand von hier aus tatsaechlich eine Beziehung hat, sind naeher dran.
 *
 * Bewusst OHNE Nordeuropa und ohne Mittel-/Osteuropa — "Westeuropa" ist hier eng gelesen,
 * Grossbritannien, Nordamerika und (seit 26.09.2026) Japan kommen ausdruecklich dazu. Die
 * Liste selbst steht seit dann in lib/seo/suggest-scope.ts: dieselbe Kante gilt fuer die
 * Weltreihen der Luftqualitaets-, Pollen- und Solarseiten und fuer das Staedte-Raster der
 * Ansichten — sie an drei Stellen zu pflegen hiess, sie an drei Stellen zu verfehlen.
 *
 * PREIS, offen gesagt: der Streifen ist auf diesen Seiten ein crawlbarer Verweisblock, und er
 * fuehrt jetzt fuenf Ziele statt zwoelf. Dieselben Staedte stehen weiterhin in der Fusszeile
 * und unter /weather-cities; verloren geht die Breite des Angebots, nicht die Erreichbarkeit.
 */
const WEST_CITIES = LINKABLE_CITIES.filter((c) => SUGGEST_CC.has(c.countryCode));
const coordKey = (lat: number, lon: number) => `${lat.toFixed(3)},${lon.toFixed(3)}`;

// Fisher–Yates pick — plain Math.random, client-only (in the mount effect) so it never
// runs on the server where randomness would break hydration.
function pickRandom<T>(arr: readonly T[], n: number): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
}

// Deterministic, evenly-spread pick across the region-clustered CITIES list — the SSR /
// first-render set (identical server & client → no hydration mismatch) AND geographically
// diverse (indices span the whole array, not the Europe-heavy head).
function spread<T>(arr: readonly T[], n: number): T[] {
  const out: T[] = [];
  for (let i = 0; i < n && i < arr.length; i++) out.push(arr[Math.floor((i * arr.length) / n)]);
  return out;
}

export function SeoWorldStrip({
  lang,
  heading,
  tipTemplate,
  weatherPrefix,
  asGroup = false,
}: {
  lang: PageLang;
  /** Already-localized section heading (e.g. "Weltweit"). */
  heading: string;
  /** Already-localized "temp in {city} is {temp}" template. */
  tipTemplate: string;
  /** "" on the EN route, "/de" etc. on a localized route — prefixes the link hrefs. */
  weatherPrefix: string;
  /** Rendert den Streifen als Zeile INNERHALB der ExploreMore-Karte statt als eigene Karte. */
  asGroup?: boolean;
}) {
  const { units } = useLocation();
  const tag = localeTag(lang);

  const [picks, setPicks] = useState<Destination[]>(() => spread(WEST_CITIES, SHOW));
  useEffect(() => {
    const frame = requestAnimationFrame(() => setPicks(pickRandom(WEST_CITIES, SHOW)));
    return () => cancelAnimationFrame(frame);
  }, []);

  const { data: briefData } = useDestinationBriefs(picks);
  const tempByKey = useMemo(() => {
    const m = new Map<string, number>();
    for (const d of briefData) m.set(coordKey(d.dest.lat, d.dest.lon), d.brief.temperature);
    return m;
  }, [briefData]);

  const body = (
    <>
      {/* DREI AUF DEM TELEFON, zwoelf ab `sm` — und alle zwoelf bleiben im HTML.
          Der Streifen ist auf diesen Seiten kein Schmuck, sondern der Verweisblock, mit dem
          jede Stadtseite in den /weather-Baum zeigt; ihn zu kuerzen darf ihn nicht
          zerschneiden. Versteckt wird deshalb per CSS, nicht durch Weglassen: ein Crawler
          sieht weiter zwoelf Ziele, ein Leser auf 375 px drei statt einer 565 px hohen Wand.
          (Dieselbe Regel wie in der Fusszeile, und der Grund, warum hier NICHT der
          Messhaken der Uebersicht steht — der haengt die Ueberzaehligen aus.) */}
      <div className="mt-3 flex flex-wrap gap-2">
        {picks.map((d, i) => {
          const temp = tempByKey.get(coordKey(d.lat, d.lon));
          const cityName = localizedCity(d.name, lang, d.countryCode);
          const tip =
            temp != null
              ? tipTemplate.replace("{city}", cityName).replace("{temp}", fmtTemp(temp, units, true, tag))
              : cityName;
          const href = `${weatherPrefix}${cityWeatherPath(d.name, d.countryCode)}`;
          return (
            // Der Umschlag traegt das Verstecken, nicht der Tip selbst: dessen eigenes
            // `inline-flex` steht in derselben Tailwind-Ebene wie `hidden` und gewinnt nach
            // Reihenfolge — der Chip blieb sichtbar. `contents` loest den Umschlag im Layout
            // wieder auf, die Reihe bleibt also unveraendert.
            <span key={`${d.name}-${d.lat}-${d.lon}`} className={i < 3 ? "contents" : "hidden sm:contents"}>
            <Tip wide label={tip}>
              <Link
                href={href}
                aria-label={tip}
                className="chip-icon"
              >
                <Flag code={d.countryCode} className="-ms-0.5" />
                {cityName}
                {temp != null && (
                  <span className="tnum font-semibold text-ink">{fmtTemp(temp, units, true, tag)}</span>
                )}
              </Link>
            </Tip>
            </span>
          );
        })}
      </div>
    </>
  );
  if (asGroup) return <ExploreGroup label={heading} raw>{body}</ExploreGroup>;
  return (
    <section className="rounded-3xl glass p-5" aria-labelledby="seo-world-strip-heading">
      {/* Ohne Globus: keine andere Kartenueberschrift traegt ein Symbol (wie WorldMetros). */}
      <h2 id="seo-world-strip-heading" className="text-sm font-semibold text-ink">{heading}</h2>
      {body}
    </section>
  );
}
