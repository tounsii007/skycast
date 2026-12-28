import { widgetCopy } from "@/lib/seo/widget-locales";
// SSR "Explore" section for the homepage. The dashboard above it is client-
// geolocation-gated (no stable SSR body), so this server-rendered block gives the
// site's most authoritative URL real, crawlable content: a keyword-relevant intro,
// a popular-cities link grid (deep internal links into the /weather tree) and a map
// of every hub/tool. Pure links + static prose — NO data fetch — so it adds crawl
// depth and content without costing the homepage any LCP/TTFB. Link inventory lives
// in lib/seo/internal-links (unit-tested); this file only attaches icons + markup.
import Link from "next/link";
import { countryName } from "@/lib/seo/place-format";
import { homeExploreCities } from "@/lib/seo/internal-links";
import { tstr } from "@/lib/i18n-server";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { PLACE_GRID_COLS } from "@/lib/place-grid";
import { SEO_LANGS, type PageLang } from "@/lib/seo/i18n-seo";
import { PROSE_CAP } from "@/components/seo/ViewProse";

export { homeExploreItems } from "@/lib/seo/internal-links";



// `lang` (optional): `/` self-canonicalises to English, so English is its default. On the 33
// /<lang> home twins this block was shipping an English heading, intro, city country-names and
// every hub label/description under an hreflang claiming otherwise. Headings + descriptions resolve
// through keys in all 34 languages; labels reuse the same LINK_LABEL_KEY chain as ViewExplore.
export async function HomeExplore({ lang }: { lang?: string } = {}) {
  const cities = homeExploreCities();
  const l = (lang && (SEO_LANGS as readonly string[]).includes(lang) ? lang : "en") as PageLang;
  const prefix = l === "en" ? "" : `/${l}`;
  // NICHT `foot.popularCities`. Genau dieser Text steht eine Bildschirmhoehe tiefer noch
  // einmal als Spaltenkopf der Fusszeile — auf /de las die Startseite damit zweimal
  // "BELIEBTE STAEDTE" untereinander, mit verschiedenen Staedten darunter. `nav.citiesShort`
  // ist in allen 34 Sprachen belegt und sagt hier dasselbe kuerzer ("Staedte"); die Fusszeile
  // behaelt ihren eigenen Kopf.
  const citiesLabel = tstr(l, "nav.citiesShort");
  return (
    <section aria-labelledby="explore-heading" className="mt-2 grid gap-5">
      <div className="grid gap-2">
        <h2 id="explore-heading" className="text-lg font-semibold text-ink">
          {tstr(l, "home.exploreTitle")}
        </h2>
        {/* `max-w-[75ch]`: ungedeckelt lief dieser Absatz ueber die ganze Kartenbreite —
            gemessen am 27.09.2026 auf /de bei 1.440 px Fensterbreite 144 Zeichen je Zeile.
            Derselbe Deckel wie bei den Absaetzen der Ortsseite und derselbe Grund: jenseits
            von rund 75 Zeichen verliert das Auge beim Ruecksprung die naechste Zeile. */}
        <p className={`${PROSE_CAP} text-sm leading-relaxed text-muted`}>{ps(l, "home.intro")}</p>
      </div>

      {/* Popular cities — deep links into the /weather tree (kuratiert, siehe HOME_EXPLORE_CITIES).
          NUR MIT INHALT. `homeExploreCities()` kann leer zurueckkommen — der Ortsspeicher
          antwortet nicht, oder die Liste wurde zur Bauzeit leer eingebacken (ein Fall, den
          dieses Haus schon einmal hatte). Dann stand hier eine Ueberschrift ueber einer
          leeren Flaeche: das Schlimmste von beidem, denn sie verspricht etwas und liefert
          nichts. */}
      {cities.length > 0 && (
      // NUR AUF DESKTOP (Vorgabe 16.09.2026): Handy und Tablet sehen das Raster nicht.
      // `hidden` statt Nicht-Rendern — die Links bleiben im SSR-HTML und damit fuer Crawler
      // (Google indexiert mobil) sichtbar; ausgeblendet wird nur die Darstellung. Desktop =
      // ab lg (1024px) UND feiner Zeiger: ein iPad quer ist 1024-1366px breit, hat aber einen
      // groben Zeiger und bleibt deshalb aussen vor.
      <nav aria-label={citiesLabel} className="hidden gap-2 lg:pointer-fine:grid">
        <h3 className="text-xs font-semibold text-ink-soft">{citiesLabel}</h3>
        {/* Dasselbe geteilte Raster wie im Erkunden-Block der Ansichten: vier feste Spalten
            machten den Eintrag bei 1.024 px 188 px schmal — dort, wo die Seitenleiste aufklappt —
            und kuerzten Stadt UND Land. */}
        <ul className={`grid gap-x-4 gap-y-1.5 ${PLACE_GRID_COLS}`}>
          {cities.map((c) => (
            <li key={c.path}>
              <Link
                href={`${prefix}${c.path}`}
                // Stadt oben, Land darunter — siehe ClimateRiskHub: nebeneinander kuerzte es
                // beide, sobald der Eintrag unter ~250 px faellt.
                className="group flex flex-col rounded-lg px-1 py-1.5 transition hover:bg-veil"
              >
                <span className="line-clamp-2 hyphens-auto text-sm font-medium leading-tight text-ink group-hover:underline">{localizedCity(c.name, l, c.countryCode)}</span>
                <span className="line-clamp-2 text-xs leading-tight text-muted">{localizedCountry(c.countryCode, l, countryName(c.countryCode))}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      )}

      {/* KEINE Hub-Kachelkarte mehr ("Alles, was Weathervio abdeckt").
          Sie listete jedes Hub — Laender, Staedte, Vergleich, Straende, Skigebiete, Bergwetter,
          beste Reisezeit, Klima, Luftfahrt, Unwetter — mit Symbol und Beschreibung, auf dem
          Telefon als lange Einzelspalte.
          Als "internal-link backbone" ist sie ueberfluessig geworden: GENAU DIESE Ziele stehen
          in der Seitennavigation, die auf JEDER Seite mitlaeuft (31 Eintraege, siehe
          components/shell/nav-items.ts). Ein Crawler findet sie also weiterhin ueberall, ein
          Leser auch — nur nicht noch einmal untereinander auf der Startseite.
          Was von HomeExplore bleibt, ist der Teil, der NICHT anderswo steht: das Raster der
          beliebten Staedte mit echten Deep-Links in den /weather-Baum. */}
      <Link href={`${prefix}/weather-widget`} className="text-sm text-brand hover:underline">{widgetCopy(l).title}</Link>
    </section>
  );
}
