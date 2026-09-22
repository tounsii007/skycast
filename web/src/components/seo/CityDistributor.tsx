import Link from "next/link";
import { Flag } from "@/components/ui/Flag";
import { countryName, countrySlug } from "@/lib/seo/place-format";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { POPULAR_CITIES_BY_REGION, type PopularCity } from "@/lib/seo/popular-cities";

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
    <section dir={rtl ? "rtl" : "ltr"} className="mt-4 rounded-3xl glass p-5" aria-label={heading}>
      <h2 className="text-sm font-semibold text-ink">{heading}</h2>
      <p className="mt-1 text-xs text-ink-dim">{intro}</p>
      <div className="mt-4 space-y-4">
        {(kind === "travel"
          ? POPULAR_CITIES_BY_REGION.filter((g) => REISE_REGIONEN.has(g.region))
          : POPULAR_CITIES_BY_REGION
        ).map((group) => (
          <div key={group.region}>
            <h3 className="text-[11px] font-medium text-ink-dim">{ps(l, REGION_KEY[group.region])}</h3>
            {/* EINE ZEILE JE KATEGORIE — und kein Verweis geht dabei verloren.
                Acht Staedte mal sechs Kategorien brachen auf dem Telefon in drei Zeilen um
                (gemessen: 148 px je Kategorie, 375 px Breite), auf mittleren Ansichten in
                zwei. Sechs Kategorien hintereinander lasen sich damit als Wand.

                Auf dem Telefon stehen jetzt drei, VERSTECKT PER CSS: die restlichen fuenf
                bleiben im HTML. Das ist hier keine Kleinigkeit, sondern der Zweck des
                Bausteins — er ist der Verteiler, der die /hourly- und
                /best-time-to-visit-Blaetter ueber interne Verweise hebt. Sie wegzulassen
                haette die Seite um 30 Ziele aermer gemacht.

                DARUEBER EINE STAFFEL statt eines Scrollstreifens: 3 ab Telefon, 5 ab `sm`,
                mehr nie — dieselbe Regel wie `suggest-row` in globals.css, nur hier von Hand
                gebaut, weil die Chips schon in einem Spann-Wrapper stecken. Der Streifen war exakt eine Zeile, aber er schnitt den letzten
                Chip mittendurch an — "Wie…", "Mexiko…", "Bog…". Ein angeschnittenes Wort
                liest sich nicht als "hier geht es weiter", sondern als Fehler.

                Die drei Zahlen sind gemessen, nicht geraten (05.09.2026, Kategorie mit den
                laengsten Namen = Nordamerika): bei 820 px ist die Zeile 728 px breit und
                traegt 6 bis 7 Chips, bei 1024 px rund 950 px und traegt alle 8. Fuenf ab `sm`
                haben also Luft, acht ab `lg` passen knapp.

                Bleibt `flex-wrap`: sollte ein besonders langer Ortsname in einer Sprache doch
                einmal umbrechen, entsteht eine zweite Zeile — unschoen, aber lesbar. Ein
                Scrollstreifen haette an derselben Stelle wieder abgeschnitten. */}
            <div className="mt-2 flex flex-wrap gap-2">
              {group.cities.map((c, i) => (
                <span
                  key={`${c.cc}/${c.slug}`}
                  className={i < 3 ? "contents" : i < 5 ? "hidden sm:contents" : "hidden"}
                >
                {/* Derselbe Chip wie "Weltweit" direkt darunter und auf der Wetterseite: rechteckige
                    Flagge vorn, Name — nicht mehr die runde Flaggenmuenze (chip-lead), die neben
                    dem Weltweit-Streifen eine zweite Form fuer dieselbe Sache war (22.09.2026).
                    Die Gruppe nennt nur die Region, also traegt die Flagge das Land: `label`. */}
                <Link href={href(c)} className="chip-icon shrink-0">
                  <Flag code={c.cc} label={localizedCountry(c.cc, lang, countryName(c.cc))} className="-ms-0.5" />
                  {localizedCity(c.name, lang, c.cc)}
                </Link>
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
