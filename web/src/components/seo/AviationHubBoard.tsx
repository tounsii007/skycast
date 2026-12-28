// SERVER-ONLY — die beiden fehlenden Haelften von /aviation-weather: Messwerte und Ausgaenge.
//
// Befund vom 02.10.2026, gegen die Produktion gemessen (v1.35.76, curl, Skriptbloecke nicht-gierig
// entfernt): /aviation-weather und /de/aviation-weather trugen NULL Messwerte und NULL Verweise auf
// eine Flughafenseite. Der Hub bestand aus Kopf, Erklaertext, FAQ und dem Staedte-Raster von
// ViewExplore — und dieses verlinkt fuer diese Ansicht /weather/<land>/<ort>, weil
// /aviation-weather KEINE Unterseiten hat. Die Blaetter dieser Vertikale sind die 8.600
// Flughafenseiten unter /airport-weather, und der Hub, der in der Hauptnavigation „Flugwetter"
// heisst, zeigte auf keine einzige davon.
//
// WICHTIG ZUM AUFTRAG: das Abnahmekriterium „>= 20 Links der Form /<hub>/<land>/<ort>" ist fuer
// diesen Hub nicht erfuellbar, ohne neue Unterseiten anzulegen — und genau das verbietet derselbe
// Auftrag. /aviation-weather hat kein [...slug]-Kind (app/(en)/aviation-weather enthaelt nur
// layout.tsx und page.tsx). Dieser Block liefert deshalb, was die Vertikale wirklich hat: die
// Flugkategorie mit Sicht, Wolkenuntergrenze und Wind je Platz — und die Verweise auf die
// Flughafenseiten, auf die der Hub zeigen muss.
//
// NICHTS NEU GEBAUT: die Kacheln kommen aus derselben Funktion, mit der /airport-weather seine
// Reihe baut (lib/seo/airport-tiles), gezeichnet von derselben Komponente (AirportTileGrid). Eine
// zweite Ableitung der Flugkategorie waere genau die Drift, die zwei Seiten derselben Website
// denselben Platz verschieden bewerten laesst.
import Link from "next/link";
import { airportTiles } from "@/lib/seo/airport-tiles";
import { featuredAirports } from "@/lib/seo/airport-hub-featured";
import { airportByIata, isIndexableAirport, topAirportParams, type Airport } from "@/lib/seo/airports";
import { airportLabel } from "@/lib/seo/airport-label";
import { apStr } from "@/lib/seo/airport-locales";
import { airportHubCopy } from "@/lib/seo/airport-hub-copy";
import { AirportTileGrid } from "@/components/seo/AirportTileGrid";
import { SuggestRow } from "@/components/ui/SuggestRow";
import { hubStrings } from "@/lib/seo/hub-i18n";
import { localizedCountry } from "@/lib/place-i18n";
import { countryName } from "@/lib/seo/place-format";
import { Flag } from "@/components/ui/Flag";
import { SEO_LANGS, type PageLang } from "@/lib/seo/i18n-seo";

/** Wie viele Plaetze LIVE gemessen werden. Jede Kachel ist EIN Vorhersageabruf (je Koordinate
 *  zwischengespeichert und mit /airport-weather geteilt, das die ersten sieben derselben Sprachliste
 *  ohnehin holt) — zwoelf traegt der Hub, dreissig waeren dreissig Fremdaufrufe fuer eine
 *  Uebersicht. Das Verzeichnis darunter kostet keinen.
 *
 *  Warum zwoelf und nicht acht: eine Kachel traegt zwei bis vier zaehlbare Messwerte, je nachdem
 *  ob der Platz eine Sichtmeldung hat — und ein Platz ohne Vorhersage faellt ganz heraus
 *  (airportTiles). Mit acht Kacheln kam /es/aviation-weather am 02.10.2026 auf 17 Messwerte und
 *  blieb damit unter der Schwelle, waehrend /de auf 24 kam. Die Zahl muss die schwaechste
 *  Sprachliste tragen, nicht die staerkste. */
const LIVE = 12;

/** Wie viele Flughafenseiten das Verzeichnis verlinkt. topAirportParams zieht aus der kuratierten
 *  Drehkreuz-Liste (lib/seo/airports, HUBS) — gebuendelt, also auch beim Bauen da. */
const INDEX = 30;

export async function AviationHubBoard({ lang: langProp }: { lang?: string }) {
  const lang: PageLang = langProp && (SEO_LANGS as readonly string[]).includes(langProp) ? (langProp as PageLang) : "en";
  const prefix = lang === "en" ? "" : `/${lang}`;
  const hub = hubStrings(lang);

  const live = featuredAirports(lang, LIVE);
  const tiles = live.length ? await airportTiles(live, lang, prefix) : [];

  // Das Verzeichnis: die kuratierten Drehkreuze, OHNE die, die oben schon live stehen — derselbe
  // Platz zweimal auf einem Schirm ist keine zusaetzliche Auskunft. Nur indexierbare Plaetze: der
  // Hub darf nicht auf Seiten zeigen, die selbst noindex antworten (seit 16.09.2026).
  const liveCodes = new Set(live.map((a) => a.iata.toLowerCase()));
  const index: Airport[] = topAirportParams(INDEX * 2)
    .map((p) => airportByIata(p.iata))
    .filter((a): a is Airport => !!a && isIndexableAirport(a) && !liveCodes.has(a.iata.toLowerCase()))
    .slice(0, INDEX);

  if (!tiles.length && !index.length) return null;

  return (
    <>
      {tiles.length > 0 && (
        <section className="mb-4 rounded-3xl glass p-5" aria-labelledby="aviation-hub-board-popular-title">
          <h2 id="aviation-hub-board-popular-title" className="text-sm font-semibold text-ink">{airportHubCopy(lang, "popularTitle")}</h2>
          <AirportTileGrid tiles={tiles} />
          <p className="mt-3 text-xs text-ink-dim">{apStr(lang, "estimateNote")}</p>
        </section>
      )}
      {index.length > 0 && (
        <section className="mb-4 rounded-3xl glass p-5" aria-labelledby="aviation-hub-board-directory-title">
          <h2 id="aviation-hub-board-directory-title" className="text-sm font-semibold text-ink">{airportHubCopy(lang, "directoryTitle")}</h2>
          <SuggestRow className="mt-3 flex flex-wrap gap-1.5">
            {index.map((a) => (
              <Link key={a.iata} href={`${prefix}/airport-weather/${a.iata.toLowerCase()}`} className="chip-icon">
                <Flag code={a.countryCode} className="-ms-0.5" />
                {airportLabel(a, lang)} <span className="font-mono text-ink-dim">{a.iata}</span>
                {/* Die Flagge traegt das Land visuell; ein Screenreader braucht es ausgeschrieben. */}
                <span className="sr-only">{localizedCountry(a.countryCode, lang, countryName(a.countryCode))}</span>
              </Link>
            ))}
          </SuggestRow>
          {/* Zurueck in das vollstaendige Verzeichnis — 8.600 Plaetze, nach Land. */}
          <p className="mt-3 text-xs">
            <Link href={`${prefix}/airport-weather`} className="text-accent hover:underline">
              {hub("dir.byCountry")}
            </Link>
          </p>
        </section>
      )}
    </>
  );
}
