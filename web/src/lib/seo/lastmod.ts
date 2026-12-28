// Truthful <lastmod> + <changefreq> per sitemap category. The old sitemap stamped every URL
// with "today" on each ISR rebuild, which tells Google that millions of structural pages are
// rewritten daily — a false freshness signal that erodes trust. This separates categories
// that legitimately change every day (they carry a live forecast) from structural pages that
// change only when we deploy new content. Pure module (no server-only import) — unit-tested.

export type ChangeFreq = "daily" | "weekly" | "monthly";

export interface CategorySitemapMeta {
  lastmod: string; // ISO date
  changefreq: ChangeFreq;
}

// Bump when the STRUCTURAL content of these page types materially changes (new copy, new
// JSON-LD, layout). This is the honest "last editorial change" date — NOT the request time.
// The epoch stays put until such a change lands — that is what makes it a signal — but it has to
// actually MOVE when one does: a date that lags the corpus is the same broken signal as one that
// runs ahead of it, only in the other direction.
//
// 2026-08-19: the previous value (2026-07-14) predated the site's own launch (06.08.2026), so
// every structural page claimed a last change from three weeks before it could be fetched.
//
// 2026-08-26: 296 commits had landed since that bump and the constant never moved with them, so
// 147 of the index's 314 chunks still swore nothing had changed in a week — measured live on the
// deployed sitemap that morning, index and chunks agreeing on a date both had outgrown. What in
// fact changed in that week: 11 UV/pollen news topics plus a dozen country fog/mugginess/dryness
// topics, each in 34 languages (v1.22.82–v1.23.0); the batch drift corrected across the whole
// wc-locales surface; place exonyms that had been left English ("Rome" in Czech, Lithuanian and
// eight more, v1.23.3); the typography house rules enforced app-wide and then pinned by a guard
// (v1.23.7–v1.23.15); an index above the 8.606 airport pages (v1.22.86); and a parent hub for the
// last three orphaned verticals (v1.22.91).
// 2026-09-05: dasselbe Versaeumnis wie oben, nur zehn Tage spaeter — 238 Commits seit dem letzten
// Sprung, davon 54 an Ansichten, Text, Layout und strukturierten Daten, und die Konstante ist
// wieder nicht mitgegangen. Live gemessen an diesem Morgen: 16 der 21 Kategorien im Index trugen
// noch den 26.08., darunter flood-risk, climate, uv-index, solar, rain-nowcast, fire-weather,
// farming-weather, heat-stress, mountain-weather, wind-energy, travel, compare, events, countries,
// climate-risk und best-weather.
//
// Was sich in diesen zehn Tagen an genau diesen Seiten geaendert hat, nicht abstrakt sondern
// namentlich: die FAQ steht jetzt zugeklappt und ihr Umschalter ist einer (v1.25.29/31), die
// <details>-Familie hat eine einzige Bauart bekommen (v1.25.31/33), die Stadtseite sagt nichts
// mehr zweimal und endet nicht mehr mit ihrem Anfang (v1.25.28/34), die Fusszeile zeigt die
// wichtigsten Orte statt eines Zufallsausschnitts (v1.25.15), die 33 uebersetzten Startseiten
// stellen ihre Stadtlinks wieder ins Dokument (v1.25.23), die LD-Bauer loesen keine Ortsnamen
// mehr selbst auf (v1.25.9), der Ortsknoten und der Navigationspfad daneben sagen dasselbe
// (v1.25.7), 29 Sprachen haben den langen Titel bekommen (v1.24.96) und jede Vertikale zeigt
// sechzehn Chips statt drei (v1.24.93).
//
// WARUM DAS ZAEHLT, gemessen am selben Tag: seit dem Deploy um 13:21 hatte Google 182 Seiten
// geholt, aber nur EINE davon war eine, die es unter dem vorigen Build schon gesehen hatte. Es
// kommt nicht zurueck, wo es die Aenderung sehen koennte, und dieses Datum ist der einzige Grund,
// den wir ihm dafuer geben koennen.
//
// Die Kehrseite ist bekannt und bleibt richtig: ein Sprung erklaert ~700k URLs fuer frisch. Das
// ist der Preis dafuer, dass das Datum ueberhaupt ein Signal ist — es darf nur nicht bei JEDEM
// ISR-Neubau passieren, und genau das tut es nicht.
//
// 2026-09-27: das DRITTE Mal dasselbe Versaeumnis (26.08., 05.09., heute) — und diesmal mit einem
// Preis, den die beiden Male davor nicht hatten. Bing Webmaster meldete 83 „Important pages missing
// in sitemaps"; von den 50 einsehbaren stehen 14 laengst als <loc> in der Datei. Der Grund steht im
// Bing-Sitemap-Bericht: climate-0, mountains-0, countries-0 & Co. wurden zuletzt am 07.09. geholt.
// Bing kommt nicht wieder, weil das <lastmod> sich nicht bewegt — waehrend der INHALT der Chunks
// laufend wandert (sie werden aus der Ortsdatenbank gebaut, nicht aus einer Datei). Genau das ist
// die Luege, die das Datum erzaehlt: nicht „zu alt", sondern „behauptet Stillstand ueber eine Liste,
// die sich geaendert hat". Bings eigener Rat dazu, woertlich: „Verify that your sitemaps are
// refreshed at least once a day and include all relevant URLs published on your website."
//
// Seit dem 05.09. gelandet: v1.26.x–v1.35.x. Das Hero-Redesign, die vereinheitlichten
// Nebenansichten, zwei UX-Runden ueber Haupt- und Nebenansichten, die Sprach-Volldurchsicht ueber
// 30 Sprachen, der Faktenmotor der Sammel-Hubs, 132 zusammengelegte Doppel-Ortsseiten.
//
// WARUM ES DREIMAL PASSIEREN KONNTE: lastmod.test.ts prueft, dass die Kategorien diese Konstante
// TRAGEN — nie, ob sie noch stimmt. Ein Wert, den nur ein Mensch pflegen kann und den kein Test
// anmahnt, verfaellt lautlos. Der Waechter dagegen steht jetzt in lastmod.guard.test.ts
// (CONTENT_EPOCH_MAX_AGE_DAYS).
// 22.11.2026: compact shared weather hero, explicit warning-source recovery states,
// localized search and hourly activity windows change the shared page structure.
export const CONTENT_EPOCH = "2026-11-22";

/**
 * Ab wann der Waechter die Epoche anmahnt.
 *
 * 30 Tage ist kein Qualitaetsmass, sondern eine Reissleine: in einem Monat landen auf diesem Repo
 * mehrere hundert Commits, und die drei belegten Vorfaelle lagen bei 10, 22 und 21 Tagen. Die
 * Schwelle ist bewusst LOCKER — sie soll im normalen Rhythmus nie zufaellig greifen, damit niemand
 * in Versuchung kommt, den Waechter abzuschalten statt die Konstante zu pflegen. Wer sie greifen
 * sieht, hat einen Monat lang deployt, ohne der Suchmaschine einen Grund zum Wiederkommen zu geben.
 *
 * Ein kalenderabhaengiger Test wird irgendwann ohne Codeaenderung rot — das ist hier die ABSICHT
 * und nicht der Nebeneffekt: der Ablauf IST das Signal. Er nennt in der Meldung die eine Zeile, die
 * zu aendern ist, damit die Reaktion „Datum setzen" naeherliegt als „Test loeschen".
 */
export const CONTENT_EPOCH_MAX_AGE_DAYS = 30;

/** Alter der Epoche in ganzen Tagen, gemessen gegen `now` (UTC-Mitternacht gegen UTC-Mitternacht). */
export function contentEpochAgeDays(now: Date = new Date()): number {
  const epoch = Date.parse(`${CONTENT_EPOCH}T00:00:00.000Z`);
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.floor((today - epoch) / 86_400_000);
}

// Categories whose pages embed a live forecast → genuinely fresh every day.
//
// This set is DELIBERATELY not "every page that renders a forecast". uv-index, rain-nowcast,
// solar, heat-stress, fire-weather, farming-weather, wind-energy, mountain-weather, flood-risk,
// forecast-confidence, surf-weather and soaring-weather re-render live numbers too, and every one
// of them stays on the structural epoch above — ~180 chunks, ~700k URLs. Claiming a daily change
// there would ask Google to recrawl the entire long tail every day, against a host whose crawl
// rate it had already cut from 103k to 28k requests/day (that measurement lives in sitemap-http.ts).
// What ranks on those pages is the structural copy, not a forecast row that moved by a degree, so
// the epoch is the truthful date for them. The six below are the exception because they ARE the
// freshness product — the per-city forecast and its time variants — the pages we WANT recrawled.
const FORECAST_DRIVEN = new Set([
  "cities", // /weather/<country>/<city> — but only its top chunks; see CITY_DAILY_CHUNKS below
  "core", // app views (hourly/map/severe/…) render live data
  "air-quality",
  "pollen",
  "variants", // tomorrow/weekend/14-days/hourly
  "airports",
  // /weather-news/<topic> — added 2026-08-28. It had sat in MONTHLY, which told Google that a page
  // titled "Heatwave in Europe — live temperatures" changes once a month, with a <lastmod> frozen
  // on CONTENT_EPOCH. For every other category on the epoch that is the truthful answer, because
  // what ranks there is the structural copy. Here it is the opposite: the ranking IS the page, its
  // membership is recomputed hourly (indexableNewsSlugs), and a topic only exists while its event
  // does. Advertising it as monthly asks Google not to come back for the one thing worth coming
  // back for.
  //
  // The crawl-budget argument that keeps ~180 chunks and ~700k URLs on the epoch does not reach
  // this category: news is ONE chunk and 381 URLs, so a daily promise costs ~0.05% of the corpus.
  // Measured on 2026-08-28: Google had fetched a news page 23 times in twelve days, across five
  // distinct topics out of 381.
  "news",
]);

// Mostly-static structural pages → change on deploy, not daily.
//
// Reviewed family by family on 2026-08-28, against what each view actually renders. The audit that
// prompted it found the set had been assembled by accident rather than by rule: `compare` sat here
// with `monthly` although every compare page is two LIVE forecasts side by side, while
// `climate-change` — CMIP6 projections that run to 2050 and move only when we redeploy — sat on
// the weekly default one tier below it. The rule now, and the reason each of the three tiers is a
// tier:
//
//   daily   = the freshness product; we WANT it recrawled (FORECAST_DRIVEN above).
//   weekly  = renders live data, but what RANKS on it is the structural copy. The ~180 vertical
//             chunks and their ~700k URLs live here on purpose — see the note on FORECAST_DRIVEN.
//   monthly = reference material with no live component at all. It changes on deploy, and saying
//             "weekly" about it is a small untruth that costs the same trust as a large one.
//
// Moved DOWN into monthly (were on the weekly default, have no live component):
//   climate, climate-change, climate-risk  — climate normals and CMIP6 projections to 2050
//   mountains                              — summit geography and route descriptions
//   air-quality-history                    — closed historical series
//   maps                                   — the app's own map views, structural chrome
// Moved UP out of monthly:
//   compare                                — two live forecasts on one page. `monthly` also
//     contradicted the category's own membership gate, which since v1.23.63 drops a pair the hour
//     one of its cities loses live data; a file whose contents can change hourly must not claim a
//     month. It joins the weekly default rather than FORECAST_DRIVEN because what a comparison
//     ranks for is the pair's geography and climate, not today's two readings.
const MONTHLY = new Set([
  "countries",
  "regions",
  "compare-picks",
  "events",
  "weather-records",
  "climate",
  "climate-change",
  "climate-risk",
  "mountains",
  "air-quality-history",
  "maps",
]);

// How many `cities` chunks keep the daily promise. The city stream is ordered population DESC
// (indexableCityPathsAfter: "population DESC, id ASC"), so a chunk index IS a population rank band:
// at CHUNK=4000, chunks 0–2 are the ~12 000 largest cities and chunk 32 is the tail. 3 chunks is
// the ceiling of the localizable cap — topCityPaths(10000) in sitemap-source, the same "top city"
// boundary that decides which entries carry an hreflang cluster — so the two concepts cannot drift
// apart into two different definitions of a top city. lastmod.guard.test.ts pins the arithmetic.
//
// WHY the tail loses the daily stamp, measured live 2026-08-29 over 13 days of nginx logs:
// Googlebot fetched 2 134 of the 130 270 `/weather` URLs (1.6%), and of the 4 000 largest cities in
// cities-0 only 455 (11.4%). What it DID re-fetch were villages — Sorochinsk 20×, Ovakışla 17×,
// Yuntdağ 16× — while Shanghai, Berlin and Tokyo went untouched. That is what a corpus-wide "every
// URL changed yesterday" buys: every one of the 128 642 city URLs made the same claim every night,
// so the claim ranked nothing above anything and Google fell back to its own ordering. The daily
// stamp is the one lever we have for saying "Shanghai before Sorochinsk", and it only says that if
// it is not also said about Sorochinsk.
//
// It is the same argument, and the same truthfulness, as the ~180 vertical chunks on the epoch
// above: a village's /weather page re-renders a live forecast too, but what RANKS on it is the
// structural copy, not a forecast row that moved by a degree. The tail stays IN the sitemap, at
// weekly — this narrows a freshness claim, it does not withdraw a URL.
export const CITY_DAILY_CHUNKS = 3;

const startOfUtcDay = (d: Date) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())).toISOString();

/** Resolve the lastmod + changefreq for a sitemap category.
 *
 *  @param buildDate the current render time (used only for forecast-driven categories).
 *  @param chunk the chunk index within the category, where the caller knows it. Only `cities`
 *    reads it (see CITY_DAILY_CHUNKS). OMITTED means "chunk unknown", and an unknown chunk keeps
 *    the category-wide answer: the failure mode of guessing wrong here is a URL that silently
 *    stops advertising a freshness it really has, which is invisible in the XML and would only
 *    show up as crawl decay weeks later. Never infer the band, only honour a given one.
 */
export function categorySitemapMeta(category: string, buildDate: Date, chunk?: number): CategorySitemapMeta {
  // `localized-<lang>-<basis>` erbt die Antwort seiner Basis: es ist dieselbe Seite in einer
  // anderen Sprache, also aendert sie sich genau dann, wenn das Original sich aendert. Ohne das
  // Abstreifen fiele die ganze Familie in den weekly-Standard unten — also auch die Staedte und
  // die Zeitfenster-Varianten, deren taegliche Frische der Grund ihrer Aufnahme ist.
  //
  // Die Chunk-Nummer wird dabei NICHT durchgereicht: sie bezieht sich auf die Chunk-Teilung der
  // localized-Familie, nicht auf das Populationsband von `cities` (CITY_DAILY_CHUNKS). Sie
  // mitzugeben hiesse, eine Zahl in einer Bedeutung zu lesen, die sie hier nicht hat — die
  // localized-cities-Liste ist ohnehin auf die obersten 4.000 begrenzt und damit ganz im
  // taeglichen Band.
  const loc = /^localized-[a-z]{2}-(.+)$/.exec(category);
  if (loc) return categorySitemapMeta(loc[1], buildDate);
  if (category === "cities" && chunk !== undefined && chunk >= CITY_DAILY_CHUNKS) {
    return { lastmod: `${CONTENT_EPOCH}T00:00:00.000Z`, changefreq: "weekly" };
  }
  if (FORECAST_DRIVEN.has(category)) {
    return { lastmod: startOfUtcDay(buildDate), changefreq: "daily" };
  }
  if (MONTHLY.has(category)) {
    return { lastmod: `${CONTENT_EPOCH}T00:00:00.000Z`, changefreq: "monthly" };
  }
  // Everything else (climate, travel, ski, beach, best-time, maps, outdoor, faq, history,
  // best-weather, …): structural but updated a little more often → weekly.
  return { lastmod: `${CONTENT_EPOCH}T00:00:00.000Z`, changefreq: "weekly" };
}

/** Whether a category's pages carry live forecast data (freshness is real). */
export function isForecastDrivenCategory(category: string): boolean {
  return FORECAST_DRIVEN.has(category);
}
