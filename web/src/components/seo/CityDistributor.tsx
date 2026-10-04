import Link from "next/link";
import { Flag } from "@/components/ui/Flag";
import { countryName, countrySlug } from "@/lib/seo/place-format";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { POPULAR_CITIES_BY_REGION, type PopularCity } from "@/lib/seo/popular-cities";
import { inSuggestScope } from "@/lib/seo/suggest-scope";

/**
 * Welche Regionen die REISE-Ansicht fuehrt.
 *
 * /hourly-weather bleibt vollstaendig: dort zeigt jede Stadt auf ihre Stuendlich-Seite, und
 * eine stuendliche Vorhersage fuer Tokio ist so gefragt wie eine fuer Paris. Die Reiseansicht
 * dagegen richtet sich an Leser, die von hier aus verreisen; ihr Index fuehrt deshalb Europa
 * und die beiden Amerikas.
 *
 * Die Namen sind die stabilen englischen Schluessel aus popular-cities.ts, nicht die
 * angezeigten Beschriftungen — die kommen aus REGION_KEY darunter.
 */
const REISE_REGIONEN: ReadonlySet<string> = new Set(["Europe", "North America", "South America"]);

// Maps the (stable, English) region keys in popular-cities.ts to their localized dist.region.* key.
const REGION_KEY: Record<string, string> = {
  Europe: "dist.region.europe",
  "North America": "dist.region.northAmerica",
  "South America": "dist.region.southAmerica",
  Asia: "dist.region.asia",
  "Middle East & Africa": "dist.region.mea",
  Oceania: "dist.region.oceania",
};

/**
 * A crawlable, localized city index that turns the /hourly-weather and /travel-weather app-views
 * into DISTRIBUTORS: every city links to an existing indexable leaf, lifting those leaves through
 * internal linking. Pure SSR (no client JS, no upstream fetch) so it is always in the initial HTML
 * for crawlers and adds no cost to these hot pages.
 *   - kind="hourly" → /weather/<country>/<city>/hourly   (the hour-by-hour forecast variant leaf)
 *   - kind="travel" → /best-time-to-visit/<city>          (the best-time-to-visit leaf)
 */
export function CityDistributor({ lang, kind }: { lang: string; kind: "hourly" | "travel" }) {
  const l = lang as PageLang;
  const prefix = lang === "en" ? "" : `/${lang}`;
  const rtl = isRtlLang(lang);
  const heading = ps(l, kind === "hourly" ? "dist.hourly.heading" : "dist.travel.heading");
  const intro = ps(l, kind === "hourly" ? "dist.hourly.intro" : "dist.travel.intro");
  const href = (c: PopularCity) =>
    kind === "hourly"
      ? `${prefix}/weather/${countrySlug(c.cc)}/${c.slug}/hourly`
      : `${prefix}/best-time-to-visit/${c.slug}`;

  return (
    <section dir={rtl ? "rtl" : "ltr"} className="mt-4 rounded-3xl glass p-5" aria-labelledby="city-distributor-heading">
      <h2 id="city-distributor-heading" className="text-sm font-semibold text-ink">{heading}</h2>
      <p className="mt-1 text-xs text-ink-dim">{intro}</p>
      <div className="mt-4 space-y-4">
        {(kind === "travel"
          ? POPULAR_CITIES_BY_REGION.filter((g) => REISE_REGIONEN.has(g.region))
          : POPULAR_CITIES_BY_REGION
        )
          // Betreiberzuschnitt (26.09.2026, lib/seo/suggest-scope.ts): Westeuropa, GB, USA,
          // Kanada, Japan — keine chinesischen Vorschlaege. Von 48 Staedten bleiben auf
          // /hourly-weather 15 (Europa 8, Nordamerika 5, Asien 2 = Tokio und Osaka), auf
          // /travel-weather 13; leere Regionen fallen weg statt als Ueberschrift ohne Inhalt
          // stehen zu bleiben. Die Kosten sind hier ausdruecklich abgewogen und vom Betreiber
          // bestaetigt: dieser Block IST der Verteiler, der die /hourly- und
          // /best-time-to-visit-Blaetter ueber interne Verweise hebt, und er fuehrt jetzt ein
          // Drittel der Ziele. Erreichbar bleiben sie ueber Sitemap, Fusszeile und
          // /weather-cities.
          .map((g) => ({ ...g, cities: g.cities.filter((c) => inSuggestScope(c.cc)) }))
          .filter((g) => g.cities.length > 0)
          .map((group) => (
          <div key={group.region}>
            <h3 className="text-[11px] font-medium text-ink-dim">{ps(l, REGION_KEY[group.region])}</h3>
            {/* EINE ZEILE JE KATEGORIE — und kein Verweis geht dabei verloren.
                Acht Staedte mal sechs Kategorien brachen auf dem Telefon in drei Zeilen um
                (gemessen: 148 px je Kategorie, 375 px Breite), auf mittleren Ansichten in
                zwei. Sechs Kategorien hintereinander lasen sich damit als Wand. Versteckt wird
                per CSS, nicht durch Weglassen: was nicht auf die Zeile passt, bleibt im HTML.

                Seit 26.09.2026 die GETEILTE Staffel `suggest-row` (3 / 4 / 5 / 7 / 9 an `sm`,
                `lg`, `xl`, `2xl`) statt der hier von Hand gebauten 3/5-Staffel. Die war zwei
                Dinge zugleich: sie zeigte auf dem Schreibtisch-Bildschirm nur fuenf von acht
                Staedten, obwohl dort alle acht passen (gemessen 05.09.2026: bei 1024 px ist die
                Zeile ~950 px breit und traegt acht), und sie brauchte einen Spann-Wrapper um
                jeden Chip. Den Wrapper gab es nur, weil die Staffel von Hand gebaut war — die
                gemeinsame Regel greift auf den Chip selbst, also faellt er weg.

                Bleibt `flex-wrap`: sollte ein besonders langer Ortsname in einer Sprache doch
                einmal umbrechen, entsteht eine zweite Zeile — unschoen, aber lesbar. Ein
                Scrollstreifen haette an derselben Stelle einen Chip angeschnitten, und ein
                angeschnittenes Wort liest sich nicht als "hier geht es weiter". */}
            {/* Derselbe Chip wie "Weltweit" auf der Wetterseite: rechteckige Flagge vorn, Name —
                nicht die runde Flaggenmuenze (chip-lead), die daneben eine zweite Form fuer
                dieselbe Sache war (22.09.2026). Die Gruppe nennt nur die Region, also traegt die
                Flagge das Land: `label`. */}
            <div className="mt-2 flex flex-wrap gap-2 suggest-row">
              {group.cities.map((c) => (
                <Link key={`${c.cc}/${c.slug}`} href={href(c)} className="chip-icon shrink-0">
                  <Flag code={c.cc} label={localizedCountry(c.cc, lang, countryName(c.cc))} className="-ms-0.5" />
                  {localizedCity(c.name, lang, c.cc)}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
