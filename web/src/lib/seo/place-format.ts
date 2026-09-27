// PURE, DATASET-FREE SEO place formatting — the home for the locations.ts helpers that never
// touched the ~2.3 GB world-places set (country/city naming + slugging + the canonical URL +
// the index gate). Importing THIS never pulls the giant dataset into a server module, so a page
// that only needs formatting (not resolution/ranking) stays lean. lib/seo/locations.ts re-exports
// these so existing imports keep working while callers are migrated off it. Client-safe deps only.
import { slugify, countrySlugFromCode } from "@/lib/slug";
import { pinnedEnglishRegionName } from "@/lib/region-names";
import { DUPLICATE_PLACE_REDIRECTS } from "@/lib/seo/duplicate-place-redirects";
import type { City } from "@/lib/world-cities";

const enRegion: Intl.DisplayNames | null = (() => {
  try {
    return new Intl.DisplayNames(["en"], { type: "region" });
  } catch {
    return null;
  }
})();

/** Stable ENGLISH country name from an ISO-3166 alpha-2 code (for slugs/SEO). */
export function countryName(cc: string): string {
  // Pinned for the four codes Node and the browser spell differently (lib/region-names.ts).
  return pinnedEnglishRegionName(cc) ?? enRegion?.of(cc.toUpperCase()) ?? cc;
}

/** Canonical country slug for an ISO-2 code (slugify of the English name). */
export function countrySlug(cc: string): string {
  return countrySlugFromCode(cc);
}

/** URL slug for a city from its (English) name. NOTE: for a place resolved from the DB, prefer
 *  its canonical `slug` field (a curated exonym for major cities, e.g. München → "munich") over
 *  this — cityPath below does exactly that. */
export function citySlug(c: City): string {
  return slugify(c.name);
}

// A place carrying the DB's canonical slug + shadow flag (present on Java/DB-resolved City objects).
type PlaceLike = City & { slug?: string; shadowed?: boolean };

/**
 * Canonical /weather path for a place. The most-populous city of a name in its country gets the
 * clean 2-level URL; a SHADOWED same-name twin (with a region) gets a region-qualified 3-level
 * URL so it has a distinct canonical. Uses the DB canonical `slug` when present (so major-city
 * URLs match the resolver, e.g. munich not munchen), else slugify(name). PURE — the shadow status
 * rides on the object (DB `is_shadowed`), so no dataset lookup is needed.
 */
export function cityPath(c: PlaceLike): string {
  const cs = countrySlug(c.countryCode);
  const slug = c.slug && c.slug.length ? c.slug : citySlug(c);
  if (c.shadowed && c.region) return `/weather/${cs}/${c.region}/${slug}`;
  // A hand-checked duplicate record (duplicate-place-redirects.ts) links straight to the page that
  // stays — every "nearby" or region list would otherwise send crawlers through a 301.
  return `/weather/${cs}/${DUPLICATE_PLACE_REDIRECTS.get(`${cs}/${slug}`) ?? slug}`;
}

/**
 * Is this city hit the slug the URL actually asked for?
 *
 * `resolveCityLoose` matches LOOSELY, which is what makes aliases work — /weather/germany/muenchen
 * finds Munich and the page then canonicalises to /weather/germany/munich. The same looseness lets
 * a city swallow a REGION-HUB path that merely resembles it, and there the alias reading is wrong:
 * the hub is a page of its own, and the city that captured its URL is not it.
 *
 * Measured on 2026-08-28 against the deployed sitemap:
 *   /weather/malaysia/selangor                          → rendered Kuala Selangor
 *   /weather/hong-kong-sar-china/wong-tai-sin-district  → rendered Wong Tai Sin
 *   /weather/turkiye/diyarbakir-province                → rendered "Diyarbakir Northwest", noindex
 * Each was advertised in region-hubs-0.xml, each canonicalised somewhere else, and each meant one
 * region hub with no working page at all — the loss is the page, not the crawl budget.
 *
 * This predicate is only the CHEAP half of the test: a false answer says "ask the region resolver",
 * not "this is wrong". A mismatching slug for which no region exists stays the alias it always was.
 * Compared against the DB's canonical slug when there is one, exactly as cityPath() builds the URL,
 * so for every URL the sitemap itself emits the answer is true by construction — the region
 * resolver therefore never runs for them.
 */
export function cityHitMatchesSlug(c: PlaceLike, segments: string[]): boolean {
  const asked = segments[segments.length - 1] ?? "";
  const own = c.slug && c.slug.length ? c.slug : citySlug(c);
  return own === asked;
}

/**
 * Should this city hit step aside for a REGION HUB of the same slug?
 *
 * cityHitMatchesSlug catches the loose match — a city that merely resembled the region slug. It
 * cannot catch the EXACT one, and that is the case that hides a whole prefecture:
 *
 *   /weather/japan/shimane  →  resolved "Shimane", a place in TOKYO, population 0, feature PPL
 *                              (an ordinary populated place, i.e. a neighbourhood)
 *   region japan/shimane    →  resolves fine: regionSlug "shimane", regionName "Shimane"
 *
 * Both slugs are literally "shimane", so the guard said "this is the city you asked for" and the
 * region hub was never consulted. Measured live 01.09.2026, the page served as a city page and its
 * nearby-city strip listed Adachi, Arakawa, Asakusa, Katsushika, Sumida and Tokyo — the Tokyo
 * neighbourhood's neighbours, under the heading of a prefecture 700 km away — while the hub that
 * should list Izumo (172.775 inhabitants, the prefecture's second seat) did not exist at any URL.
 * That is the internal link path a mid-size city needs: the country hub lists only the biggest
 * cities, so without its region hub Izumo is reachable from the sitemap and nothing else.
 *
 * The rule is deliberately narrow — it yields only when the city is a NOTHING-PLACE: no recorded
 * population and not an administrative seat. Such a place is below every index floor anyway
 * (PRIMARY_CITY_MIN_POP is 20.000), so it has no index slot to lose, while the region hub has one
 * to gain. A real town of the same name keeps precedence, whatever its size.
 */
export function cityHitYieldsToRegion(c: PlaceLike): boolean {
  const pop = Number(c.pop);
  return (!Number.isFinite(pop) || pop <= 0) && !isAdminSeat(c.featureCode);
}

/** Floor for primary city pages and city sitemap entries. Small settlements and gazetteer
 * placeholders stay crawlable for users, but are kept out of search until they have enough
 * demand and content depth to justify a standalone landing page.
 *
 * RAISED FROM 2.000 AUF 20.000 AM 07.09.2026, gemessen statt geschaetzt.
 *
 * WIRKUNG AUF DIE SITEMAP, live gezaehlt statt aus der Datenbank abgeleitet: die `cities`-Kategorie
 * traegt heute 128.530 Eintraege in 33 Chunks (ausgeliefertes sitemap.xml, 07.09.2026), die
 * gesamte Sitemap 407.350 URLs in 127 Chunks. Mit dem neuen Boden bleiben 67.273 cities-Eintraege
 * in 17 Chunks — 61.257 URLs weniger, 15 % der gesamten Sitemap. Keine andere Kategorie bewegt
 * sich mit: die Sekundaer-Vertikalen, die lokalisierten Zwillinge und die Prognose-Varianten
 * haengen an SECONDARY_CITY_MIN_POP, LOCALIZED_SECONDARY_MIN_POP bzw. VARIANT_MIN_POP.
 *
 * Fuer 99,5 % der entfallenden Seiten ist nie ein Ortsportraet geschrieben worden; sie sind reine
 * Vorlage. Genau das nennt AdSense "minderwertige Inhalte".
 *
 * WAS DAS AN SUCHVERKEHR KOSTET — vollstaendige Zaehlung aus der Search Console, keine
 * Stichprobe. ACHTUNG BEIM ZEITRAUM: das GSC-Fenster stand auf "3 Monate", geliefert hat es
 * 06.08. bis 05.09.2026 — 31 Tage, weil die Property nicht aelter ist. Alles unten ist also ein
 * MONATSWERT, kein Quartalswert:
 *
 *   Gesamte Property                       417 Klicks · 27.600 Impressionen · CTR 1,5 % · Pos. 17,5
 *   alle /weather/<land>/<ort> (englisch)   19 Klicks ·  3.540 Impressionen · CTR 0,5 % · Pos. 34,1
 *
 * Die 19 Klicks verteilen sich auf 17 Seiten; jede einzelne wurde gegen die Produktionsdaten
 * aufgeloest. Unter 20.000 Einwohnern UND kein Verwaltungssitz sind genau drei davon:
 *
 *   /weather/gabon/mounana      8.780   1 Klick
 *   /weather/paraguay/mbuyapey  2.201   1 Klick
 *   /weather/france/soudan      2.199   1 Klick
 *
 * Drei Klicks IM MONAT, 0,7 % des Verkehrs. Die uebrigen Kleinstaedte in der Liste — Ask (6.890),
 * Brezice (6.843), Arta (6.287) — sind PPLA2/PPLA/PPLA3 und haengen an der Sitz-Ausnahme, nicht
 * an dieser Schwelle; sie verlieren nichts.
 *
 * DIESE ZAHL STEHT AUCH IN JAVA. SeoService.sitemapMinPop() hat denselben Wert doppelt, und die
 * Sitemap folgt IHM, nicht diesem Modul. Laeuft eine Seite auseinander, bewirbt die Sitemap
 * Seiten, die noindex tragen — der Befund, den v1.25.51-58 aufgeraeumt hat. Die Ratsche in
 * src/sitemap-floor-agreement.test.ts haelt beide Seiten zusammen. */
export const PRIMARY_CITY_MIN_POP = 20_000;

/** A /weather/<country>/<region> hub is a pure-template aggregation page ("<Region> Weather —
 * Forecasts for Every City"). It only earns an index slot when it actually aggregates a
 * meaningful list of cities; a hub with a handful of places is thin and near-duplicates the
 * country page. Below this it goes noindex,follow — still crawled, so the city links it exposes
 * are followed, but kept out of the index. Was an inline `>= 5`. */
export const REGION_HUB_MIN_CITIES = 10;

/**
 * GeoNames feature codes for places that are the SEAT of an administrative division: a national
 * capital, or the capital of a first-, second- or third-order division (district, county, commune).
 *
 * PPLG NACHGETRAGEN AM 27.09.2026 — "seat of government of a political entity", der Ort, an dem
 * regiert wird, wenn das nicht die Hauptstadt ist. Er fehlte, und das ist genau die Luecke, die
 * diese Liste schliessen soll: PPLC steht schon dafuer, dass Rang und nicht Groesse zaehlt, und
 * ein Regierungssitz hat denselben Rang.
 *
 * DIE MENGE IST VOLLSTAENDIG AUSGEZAEHLT, nicht geschaetzt: im GANZEN Gazetteer (allCountries.txt,
 * 1,79 GB, 27.09.2026) tragen EXAKT NEUN Zeilen weltweit PPLG — dieselben neun wie in cities500,
 * es gibt also keinen Schwanz unter 500 Einwohnern. Vier liegen ueber der 20.000er-Schwelle und
 * waren ohnehin indexierbar (Cotonou 679.012 · La Paz 2.004.652 · The Hague 474.292 ·
 * Putrajaya 50.000). Fuenf liegen darunter und sind das, was diese Zeile bewegt:
 *
 *   Brades            MS   1.000   de-facto-Regierungssitz von Montserrat
 *   Lobamba           SZ   4.557   Parlaments- und Koenigssitz von Eswatini
 *   Harewood          CA   8.769   kein Regierungssitz, Rauschzeile
 *   Liberpolis        HR      63   dito
 *   Thomas Magena home KE     0    dito
 *
 * Der Preis sind also drei duenne Seiten; daneben stehen die 12.048 einwohnerlosen Kreisstaedte,
 * die diese Liste schon zulaesst. Der Gewinn ist Montserrat: die Insel hatte genau EINE
 * indexierbare Ortsseite, und das war Plymouth — seit 1997 unter Vulkanasche begraben,
 * Einwohnerzahl 0, indexierbar allein weil GeoNames es noch als PPLC fuehrt. Der Ort, in dem
 * die 1.000 Menschen leben und die Regierung sitzt, war noindex (live geprueft 27.09.2026).
 *
 * VIER ABSCHRIFTEN, EINE REGEL. Diese Liste steht auch in api PlaceRepository (ADMIN_SEATS und
 * SEAT_TIEBREAK) und ZWEIMAL in web/db/schema.sql als Teilindex-Praedikat. Ein Teilindex, dessen
 * WHERE die Codeliste der Abfrage NICHT mehr umfasst, wird vom Planer verworfen — der
 * Sitemap-Zaehler faellt dann von 0,16 s auf 3,6 s zurueck und lief damit schon einmal in
 * nginx' Timeout. `CREATE INDEX IF NOT EXISTS` aendert ein bestehendes Praedikat NICHT, eine
 * laufende Datenbank braucht also DROP + CREATE fuer places_admin_seat und places_sitemap_dedup.
 * place-resolver-tiebreak.test.ts haelt alle vier Abschriften zusammen.
 */
const ADMIN_SEAT_CODES = new Set(["PPLC", "PPLA", "PPLA2", "PPLA3", "PPLG"]);

/**
 * Is this place an administrative seat — a capital, county town or district centre?
 *
 * Such a place is notable regardless of what the gazetteer knows about its size. That matters
 * because GeoNames records NO population for 12,048 of them: gating indexability on population
 * alone silently hid every one of those district capitals from search, even though their pages
 * carry the same full forecast as any other city.
 */
export function isAdminSeat(featureCode?: string | null): boolean {
  return !!featureCode && ADMIN_SEAT_CODES.has(featureCode);
}

/** A primary city page may be indexed only when it clears the population floor and is the
 * canonical, non-shadowed place for its country/slug. Region-qualified same-name twins remain
 * accessible but noindex, which prevents thousands of near-identical pages competing in search.
 *
 * An administrative seat clears the floor by status rather than by size — see isAdminSeat. The
 * shadow rule still applies to it: a same-name twin must never compete with the canonical page,
 * whatever its rank. */
export function cityIsIndexable(
  _countryCode: string,
  pop: number,
  shadowed = false,
  featureCode?: string | null,
): boolean {
  if (shadowed) return false;
  if (isAdminSeat(featureCode)) return true;
  return Number.isFinite(pop) && pop >= PRIMARY_CITY_MIN_POP;
}
