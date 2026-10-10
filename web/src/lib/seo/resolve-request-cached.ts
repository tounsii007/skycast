import { cache } from "react";
import { resolveCityDb, resolveCityLoose, resolveRegion } from "@/lib/db/seo";
import { PlaceStoreUnavailableError } from "@/lib/api/places";
import { resolveCityServer, resolveCityGeocodeCapped } from "@/lib/seo/resolve-city-server";

/**
 * Per-REQUEST memos for the place resolvers the /weather route needs TWICE.
 *
 * Next calls generateMetadata and the page component for the same URL within one request, and this
 * route resolves the place in both halves — the metadata needs the canonical path, the title and
 * the robots decision, the body needs the City itself. Until 06.10.2026 each half resolved on its
 * own, so every render made two HTTP calls into the Java place store, each with its own retry
 * budget and each able to trip the breaker. On the long tail — which is what Googlebot actually
 * crawls, and where nothing is warm — that resolve IS the page's dominant cost (measured
 * 02.10.2026: /bg/weather/ethiopia/sodo cold 2,18 s), and across 830.000 crawl requests it is
 * double the load on the one service that spent 2¾ hours wedged on 06.10.2026.
 *
 * React's cache() is the right scope, and deliberately NOT the memo ladder in lib/db/seo: this has
 * to collapse the two halves of ONE request and nothing beyond it. A process-wide TTL down there
 * would additionally freeze a renamed or newly added place for its length, and the retry/breaker
 * suite around resolveCityDb pins how many upstream calls one resolve may make — neither is a
 * trade this buys anything with.
 *
 * KEYED ON THE JOINED SEGMENTS, never on the array: cache() compares its arguments by identity,
 * and both halves build their segment array fresh out of the route params. Two arrays are two
 * misses and nothing is saved — which is why the key is a string and the split happens in here.
 * A newline cannot occur in a URL segment, so it cannot collide with a slug's own characters.
 */
const SEP = "\n";
const toKey = (segments: string[]): string => segments.join(SEP);
const fromKey = (key: string): string[] => key.split(SEP);

/**
 * ── DER AUSFALLSPEICHER DIESER ANFRAGE ───────────────────────────────────────────────────────
 *
 * `cache()` ohne Argument gibt pro Anfrage GENAU EIN Objekt zurueck — der Kasten ist damit
 * anfrage-lokal. Zwei gleichzeitige Anfragen teilen ihn nicht, und nach der Antwort ist er weg.
 * Das ist der Unterschied zu einem Modulfeld, das einen Ausfall aus einer FREMDEN Anfrage in
 * diese hineintragen wuerde.
 */
const outageBox = cache((): { err: PlaceStoreUnavailableError | null } => ({ err: null }));

/** War der Ortsspeicher WAEHREND DIESER ANFRAGE unerreichbar? Gibt den Originalfehler mit seinem
 *  `cause` zurueck, damit der Aufrufer ihn weiterwerfen kann, statt einen neuen zu bauen. */
export function placeStoreOutage(): PlaceStoreUnavailableError | null {
  return outageBox().err;
}

/**
 * ── WARUM STUFE 1 DEN AUSFALL NICHT MEHR WIRFT (10.10.2026) ──────────────────────────────────
 *
 * Bisher warf `resolveCityLoose` den `PlaceStoreUnavailableError` durch, und damit warf die
 * SEITE. Gemessen in der Nacht zum 08.10.2026, zehn Minuten: 1.181 geworfene Fehler, davon
 * **775 als HTTP 500 auf Ortsseiten**; am 06.10. dasselbe 2¾ Stunden lang auf JEDER Ortsseite.
 * Im Fenster 04.-07.10. verlor Googlebot 19,1 % seiner Seitenversuche an 5xx.
 *
 * Jetzt wird der Ausfall VERMERKT statt geworfen, und der Aufrufer entscheidet am Kettenende:
 * greift der gedeckelte Geocode (`resolveCityGeocodeCappedOnce`), kommt eine Seite; greift er
 * nicht, wird `placeStoreOutage()` weitergeworfen und es bleibt beim 5xx.
 *
 * WAS HIER AUSDRUECKLICH NICHT PASSIERT, und das ist die Lehre aus der ersten, zurueckgenommenen
 * Fassung desselben Tages: der Aufrufer darf nach einem vermerkten Ausfall NICHT einfach die
 * naechsten Stufen weiterlaufen lassen. `resolveCityDbSafeOnce` und `resolveCityServerOnce`
 * fragen BEIDE denselben Speicher, beide mit Wiederholungen — aus einem Versuchssatz wuerden
 * drei, gegen genau den Dienst, der gerade zusammenbricht, und der 500er kaeme nur spaeter.
 * Die Weiche gehoert deshalb VOR sie, nicht hinter sie.
 */
const looseByKey = cache(async (key: string) => {
  try {
    return await resolveCityLoose(fromKey(key));
  } catch (e) {
    // NUR der Speicherausfall wird geschluckt. Jeder andere Fehler ist ein Programmfehler und
    // gehoert nach oben — ein pauschales `catch {}` haette hier die Wirkung eines stillgelegten
    // Rauchmelders.
    if (e instanceof PlaceStoreUnavailableError) {
      outageBox().err = e;
      return null;
    }
    throw e;
  }
});
/** resolveCityLoose, once per request per segment list. Ein Speicherausfall ergibt `null` und
 *  wird in `placeStoreOutage()` vermerkt — er wird NICHT mehr geworfen. */
export const resolveCityLooseOnce = (segments: string[]) => looseByKey(toKey(segments));

const regionByKey = cache((key: string) => resolveRegion(fromKey(key)));
/** resolveRegion, once per request per segment list. */
export const resolveRegionOnce = (segments: string[]) => regionByKey(toKey(segments));

const serverByKey = cache((key: string) => resolveCityServer(fromKey(key)));
/** resolveCityServer (geocode fallback), once per request per segment list. */
export const resolveCityServerOnce = (segments: string[]) => serverByKey(toKey(segments));

const dbSafeByKey = cache(async (key: string) => {
  // Swallowing the store outage here is the route's own long-standing behaviour, not a new
  // decision: the geocode fallback underneath is what keeps the page reachable with the place
  // store down, so this resolve must return null rather than 5xx. resolveCityDb still RETHROWS
  // for every caller that wants the 5xx.
  try {
    return await resolveCityDb(fromKey(key));
  } catch (e) {
    // Weiter geschluckt wie bisher — aber der Ausfall wird VERMERKT. Sonst verschwiege diese
    // Stufe eine Stoerung, und das Kettenende antwortete 404 statt 5xx.
    if (e instanceof PlaceStoreUnavailableError) outageBox().err = e;
    return null;
  }
});
/** The exact place-store resolve for sitemap-listed long-tail cities, outage-tolerant, once per
 *  request per segment list. */
export const resolveCityDbSafeOnce = (segments: string[]) => dbSafeByKey(toKey(segments));

const geoCappedByKey = cache((key: string) => resolveCityGeocodeCapped(fromKey(key)));
/** Der gedeckelte Geocode-Weg — genau eine Abfrage, harte Frist, KEIN Ortsspeicher. Nur
 *  aufrufen, wenn `placeStoreOutage()` bereits einen Ausfall meldet; sonst ist der volle
 *  `resolveCityServerOnce` die richtige Tuer. Siehe resolve-city-server. */
export const resolveCityGeocodeCappedOnce = (segments: string[]) => geoCappedByKey(toKey(segments));
