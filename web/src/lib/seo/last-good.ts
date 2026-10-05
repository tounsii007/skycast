import "server-only";
import { cacheGet, cacheGetMany, cacheSet } from "@/lib/server/kv-cache";

/**
 * ── Last-known-good caching for data a PAGE'S INDEXABILITY depends on ─────────────────────
 *
 * `cachedJson`'s `shouldCache` guard already refuses to STORE an empty result. That protects the
 * cache; it does not protect the page, because the empty result is still what the caller renders.
 * For a ranking page that is the difference between a live top-30 list and a "once readings
 * arrive" placeholder — and the placeholder is what the index gate sees, so the page goes
 * `noindex` and ISR pins that answer for the whole revalidate window.
 *
 * WHAT THIS FIXES, measured. On 25.08.2026, 376 of the 384 /weather-news URLs in the sitemap
 * served `noindex`. Fetching one of them ALONE returned the full ranking (939 words); fetching six
 * of them CONCURRENTLY dropped two to the empty state (481 words) — the upstream point-fetches
 * shed load under parallelism, and Googlebot crawls in parallel. So the crawler systematically saw
 * a page no visitor sees, and every such render was cached.
 *
 * The rule here is: a value that is good is kept twice — once under the fresh key (short TTL, the
 * normal cache) and once under a LAST-GOOD key with a long TTL. When a producer comes back empty,
 * the last-good value is served instead. That trades absolute freshness for a page that keeps
 * existing, which is the right trade when the alternative is deindexing: the numbers are an hour
 * or a day old, and `at` says so, versus no numbers at all.
 *
 * It is deliberately NOT a general-purpose cache. Use it only where an empty result would change
 * whether the page may be indexed.
 */

/** A cached value together with when it was actually produced. */
export interface Stamped<T> {
  /** ISO timestamp of the producer run that made this value. */
  at: string;
  value: T;
}

/** How long a last-known-good value stays usable. A week: long enough to ride out any upstream
 *  outage worth riding out, short enough that a topic whose data source is permanently gone
 *  eventually stops claiming to have data. */
export const LAST_GOOD_TTL_S = 7 * 24 * 3600;

/**
 * Produce `key`'s value, falling back to the last good one when the fresh run is unusable.
 *
 * @param freshTtlS how long a good value counts as fresh (the normal cache TTL)
 * @param isGood    what "usable" means for this value — for a ranking, "enough rows to index"
 * @param now       injectable clock (tests; production passes nothing)
 */
export async function lastGoodJson<T>(
  key: string,
  freshTtlS: number,
  produce: () => Promise<T>,
  isGood: (v: T) => boolean,
  now: () => Date = () => new Date(),
): Promise<Stamped<T>> {
  const goodKey = `lg:${key}`;
  const hit = await cacheGet<Stamped<T>>(key);
  if (hit && isGood(hit.value)) {
    // Den last-good-Zeiger MITZIEHEN, nicht nur den Treffer zurückgeben.
    //
    // Sonst schreibt ihn niemand: `goodKey` wird weiter unten allein im produce-Zweig gesetzt, und
    // dorthin führt nur ein kalter oder unbrauchbarer Frischeintrag. Wird der Frischeintrag aber
    // rechtzeitig erneuert — der Warmer läuft alle 15–20 Minuten gegen eine TTL von einer Stunde —,
    // greift immer dieser Zweig hier, und `lg:` altert unbemerkt aus, bis es nach sieben Tagen
    // verschwindet. Es kommt dann NIE zurück, denn es entsteht ja nur, wenn der Frischeintrag fehlt.
    //
    // Gemessen am 27.08.2026: 444 News-Themen antworteten mit 200 und einem vollständigen Ranking
    // (46–60 Ortslinks), aber nur EINES der zwölf nationalen Topics hatte noch einen `lg:`-Eintrag.
    // `sitemaps/news-0.xml` prüft ausschließlich `lg:` — und war deshalb leer, obwohl jede einzelne
    // Seite fertig und indexierbar war.
    //
    // Ein Schreibvorgang pro Treffer ist der Preis; bei ~440 Aufrufen je Warmzyklus ist das nichts
    // gegen eine Kategorie, die still aus dem Index fällt.
    await cacheSet(goodKey, hit, LAST_GOOD_TTL_S);
    return hit;
  }

  let produced: T;
  try {
    produced = await produce();
  } catch {
    // A throwing producer is the same situation as an empty one, and the caller of THIS function
    // must not have to know the difference: both mean "no fresh data".
    const fallback = await cacheGet<Stamped<T>>(goodKey);
    if (fallback) return fallback;
    throw new Error(`lastGoodJson: producer failed for ${key} and no last-good value exists`);
  }

  if (isGood(produced)) {
    const stamped: Stamped<T> = { at: now().toISOString(), value: produced };
    await cacheSet(key, stamped, freshTtlS);
    await cacheSet(goodKey, stamped, LAST_GOOD_TTL_S);
    return stamped;
  }

  const fallback = await cacheGet<Stamped<T>>(goodKey);
  // No fallback either: hand back the unusable value and let the caller degrade. This is the only
  // path that can still produce an empty page, and it needs a cold cache AND a failing upstream.
  return fallback ?? { at: now().toISOString(), value: produced };
}

/** Whether a last-known-good value exists for `key` — used by the sitemap to advertise only the
 *  topics whose page can actually be indexed, without re-running any producer. */
export async function hasLastGood<T>(key: string): Promise<boolean> {
  return (await cacheGet<Stamped<T>>(`lg:${key}`)) !== null;
}

/**
 * Dieselbe Frage fuer VIELE Schluessel, in EINEM Rundgang zum Cache.
 *
 * `hasLastGood` je Thema aufzurufen ergab 382 einzelne GETs in einem Schwung — und damit 382
 * Gelegenheiten, am Kommando-Deckel des Clients zu scheitern. Jedes gescheiterte Kommando
 * antwortet fail-open `null`, und `null` heisst an diesem Tor "nicht indexierbar": die Sonde
 * loescht dann Themen aus der Sitemap, deren Seiten in Ordnung sind. Begruendung an `cacheGetMany`.
 */
export async function lastGoodFlags(keys: readonly string[]): Promise<boolean[]> {
  const hits = await cacheGetMany<Stamped<unknown>>(keys.map((k) => `lg:${k}`));
  return hits.map((h) => h !== null);
}

/**
 * ── Dasselbe Prinzip fuer die PUNKT-Abrufe einer Stadtseite ───────────────────────────────
 *
 * `lastGoodJson` oben sichert die Ranglisten-Seiten. Die per-Stadt-Vertikalen brauchen dieselbe
 * Zusage, kommen aber ohne Frisch-Cache aus (ISR haelt die gerenderte Seite bereits): sie holen
 * eine Messung und entscheiden damit ihren Index-Platz, `cityDataRobots(city, hasXData(data))`.
 * Wirft der Abruf, steht `noindex` im ISR-Eintrag und wird das ganze Fenster ausgeliefert.
 *
 * Live gemessen, im Minutenabstand:
 *   17.09.  /air-quality/*   79 von 80 Stichproben noindex, wenig spaeter 4 von 12
 *   17.09.  /weather/*       31 von 340 Stichproben (Aix-en-Provence, Tyler, Deerfield Beach)
 *   18.09.  /solar-weather/* 11 von 80 Stichproben (Calgary, Guadalajara, Dewas)
 *
 * `isComplete` MUSS dieselbe Pruefung sein, die das robots-Tor der Seite benutzt (hasSolarData,
 * hasUvData, …) — sonst landet eine Messung im Cache, die das Tor ohnehin ablehnt.
 */
export const POINT_LAST_GOOD_TTL_S = 6 * 3600;

export function pointLastGoodKey(prefix: string, lat: number, lon: number): string {
  return `${prefix}:v1:${lat.toFixed(3)},${lon.toFixed(3)}`;
}

export async function withLastGood<T>(
  prefix: string,
  lat: number,
  lon: number,
  fetchFresh: () => Promise<T>,
  isComplete: (v: T) => boolean,
  ttlSeconds = POINT_LAST_GOOD_TTL_S,
): Promise<T | null> {
  const key = pointLastGoodKey(prefix, lat, lon);
  try {
    const fresh = await fetchFresh();
    if (isComplete(fresh)) await cacheSet(key, fresh, ttlSeconds);
    return fresh;
  } catch {
    return await cacheGet<T>(key);
  }
}
