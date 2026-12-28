import type { Metadata } from "next";
import { indexDecision } from "./index-value-score";
import { langIsAdministrative, langMatchesCountry } from "./lang-country";
import { PRIMARY_CITY_MIN_POP, isAdminSeat } from "./place-format";
import { isElectoralDistrict } from "./electoral-districts";
import { RETIRED_ROBOTS, isRetiredView } from "./retired-views";

/**
 * Population-aware index gate (noindex,follow below the threshold — kept out of the
 * index but still crawled so its links are followed). Callers choose the threshold for
 * their intent: primary forecasts use 2,000; secondary city pages use 50,000.
 */
export function seoRobots(pop: number, threshold = PRIMARY_CITY_MIN_POP): Metadata["robots"] {
  return pop >= threshold ? undefined : { index: false, follow: true };
}

/** Secondary city pages need substantially more search demand and content depth than the
 * primary forecast page because every place can fan out into several closely related intents. */
export const SECONDARY_CITY_MIN_POP = 50_000;

/**
 * EIN NACKTER STADTPFAD IST NIE KANONISCH — also nie indexierbar.
 *
 * `/weather/<ort>` ohne Land loest ueber `resolveCityLoose` den bevoelkerungsreichsten Ort dieses
 * Namens auf, und sein Canonical zeigt immer auf die ZWEISTUFIGE Adresse. Gemessen am 12.10.2026
 * ueber sechzehn Laender-Slugs an der Produktion:
 *
 *     /weather/germany   → „Weather in Germany, United States"   canonical /weather/united-states/germany
 *     /weather/france    → „Weather in France, Mozambique"       canonical /weather/mozambique/france
 *     /weather/brazil    → „Weather in Brazil, United States"    canonical /weather/united-states/brazil   INDEX
 *     /weather/mexico    → „Weather in Mexico, Philippines"       canonical /weather/philippines/mexico     INDEX
 *     /weather/peru      · /weather/chile · /weather/egypt                                                 INDEX
 *
 * Elf der sechzehn antworteten `noindex, follow`, **fuenf aber `index`** — weil die Entscheidung
 * allein an der Einwohnerzahl hing und diese fuenf Orte den Boden ueberschreiten. Eine
 * indexierbare Seite, deren Canonical woanders zeigt, ist ein gemischtes Signal und ein
 * verschwendeter Crawl-Platz.
 *
 * WARUM KEIN 301, und das ist die Korrektur einer eigenen Fehlannahme: `country-canonical` hat
 * diesen Pfad bewusst ausgenommen — „`/weather/turkey` mit nichts dahinter ist echt ambig, denn
 * `resolveCityPath` nimmt den bevoelkerungsreichsten Ort dieses Namens, und das kann Turkey, North
 * Carolina sein". Die Begruendung steht und sie ist richtig: ein 301 auf `/country/<slug>` naehme
 * eine LEGITIME Ortsseite weg. Was falsch war, ist nicht die Route, sondern ihr Indexsignal.
 *
 * WARUM DIE EIN-SEGMENT-REGEL BEWEISBAR SICHER IST: kein kanonischer Stadtpfad hat ein Segment.
 * Gemessen am 11.10.2026 ueber die Live-Sitemap — **24.861 von 24.861** Stadt-Adressen sind
 * zweistufig ([[kollisionsgruppen-erreichen-den-index-nicht]]). Diese Regel kann also keine
 * Adresse treffen, die beworben wird; sie trifft genau die Aliasse, die niemand bewirbt.
 *
 * `follow` bleibt: die Seite rendert echte Links, und die soll der Crawler weiterverfolgen.
 */
export function bareCityPathRobots(citySegs: readonly string[]): Metadata["robots"] | undefined {
  return citySegs.length === 1 ? { index: false, follow: true } : undefined;
}

/**
 * Value-aware index gate for the SECONDARY per-city routes (air-quality / pollen /
 * outdoor / faq / history / climate). Layers the Index Value Score (index-value-score.ts)
 * ON TOP of the plain population gate so that a SHADOWED place — a non-primary same-name
 * town (DB `is_shadowed`), whose /weather page already canonicalizes to a region-qualified
 * URL — does not ALSO multiply into 6 indexed secondary near-duplicate pages. The value
 * score maps `isShadowed` to tier D ("never indexable"), which we honor here with
 * noindex,follow (still crawlable so its links are followed).
 *
 * IMPORTANT — this only ever TIGHTENS, it never de-indexes a normal city: for a
 * non-shadowed place the score reaches tier D only below ~22 population (already far under
 * every route threshold), so any non-shadowed city at/above `threshold` returns
 * exactly what `seoRobots` returns (undefined → indexable). We deliberately do NOT flip the
 * primary index decision onto the raw value-score tiers: with only population + shadow
 * signals available at request time (no GSC demand/history yet), the default weights would
 * de-index everything under ~33k population — a large ranking regression. The lifecycle
 * half of the model (retire zero-impression pages after the grace window) needs the GSC
 * store + cron and is wired separately; this gate uses only the hard, safe shadow signal.
 */
/**
 * Positional district labels that are not place names: "Innenstadt", "Altstadt", "Stadtmitte",
 * "downtown". The store carries them as ordinary places, so /weather/germany/innenstadt is served
 * as if a town were called Innenstadt — with 127,813 inhabitants, because that is Frankfurt's
 * centre. Measured: 1,173 such rows, 47 above the index floor, 43 of them owning a bare URL.
 *
 * A page titled "Weather in Innenstadt" answers no query anyone types and competes with the real
 * city page for the same area, so it is kept out of the index.
 *
 * The name alone is NOT enough to judge: "Centro" is a real town in several countries. The gate
 * therefore requires the GeoNames feature code PPLX — "section of a populated place" — as well, so
 * an actual settlement carrying one of these names keeps its page. (Manhattan is PPLX too, which
 * is exactly why the name list stays this short and explicit rather than blanket-gating PPLX.)
 */
const GENERIC_DISTRICT_SLUGS = new Set([
  "innenstadt", "altstadt", "stadtmitte", "zentrum",
  "nordstadt", "sudstadt", "weststadt", "oststadt",
  "neustadt-nord", "neustadt-sud",
  "downtown", "city-centre", "old-town",
  "centre-ville", "vieille-ville", "centro-storico", "ciudad-vieja",
  // Nachgetragen 27.09.2026: "Mitte" fehlte, obwohl "Stadtmitte" und "Zentrum" seit jeher
  // hier stehen — dasselbe Wort, nur kuerzer. /de/weather/germany/mitte war indexierbar und
  // trug die Ueberschrift "Wetter in Mitte, Deutschland". Gemessen: der Name existiert in
  // Deutschland ZWEIMAL und beide Male als PPLX (Berlin 102.338, Niedersachsen 10.687) —
  // kein einziger echter Ort heisst so. Die englischen und franzoesischen Entsprechungen
  // stehen der Vollstaendigkeit halber daneben.
  "mitte", "centre", "center", "centro", "centrum", "midtown",
]);

/**
 * The NUMBERED half of the same problem: "Sector 3" (Bucharest, 385,439), "15e Arrondissement"
 * (Paris, 227,746), "Stadtbezirk 3". A bare ordinal names no place — and it is not even unique,
 * since Paris and Marseille both have a 13e Arrondissement, filed here as two rows with the
 * identical name. Measured: 62 such rows above the index floor, 40 of them above 50k.
 *
 * The store also carries the QUALIFIED form of the very same districts — "Paris 13e
 * Arrondissement" — which is a real query people type and stays indexable. That is exactly why
 * the pattern is anchored at both ends: a city qualifier anywhere in the slug fails the match,
 * so gating the bare form drops a meaningless near-duplicate rather than the page people want.
 */
const BARE_DISTRICT_RE =
  /^(?:\d+(?:e|er|a|o)?-)?(?:arrondissement|stadtbezirk|bezirk|ortsbezirk|municipio|distrito|distrikt|sector|district|circoscrizione|quartier)(?:-\d+)?$/;

/**
 * DER DRITTE FALL: <Stadtname>-<Himmelsrichtung>. "Hamburg-Nord" (315.514), "Hamburg-Mitte"
 * (301.231), "Koeln-Sued".
 *
 * Diese Namen sind weder positional genug fuer GENERIC_DISTRICT_SLUGS (sie tragen ja einen
 * echten Stadtnamen) noch nummeriert. Sie sind trotzdem eindeutig Verwaltungsbezirke: eine
 * Stadt, ein Bindestrich, eine Himmelsrichtung. Niemand tippt "Wetter Hamburg-Nord" und meint
 * etwas anderes als Hamburg.
 *
 * WARUM NICHT EINFACH ALLE PPLX. Das waere der naheliegende Griff und er ist falsch — gemessen
 * am 27.09.2026 in der eigenen Ortsdatenbank sind Hollywood (167.664), Kreuzberg (153.135),
 * Harlem (116.345), Soho (19.634), Chelsea (60.000), Altona (250.192) und Neukoelln (164.636)
 * allesamt PPLX. Das sind Namen, die Menschen suchen; ein pauschales Tor nimmt sie aus dem
 * Index und richtet mehr Schaden an als die Bezirke, die es treffen soll.
 *
 * (Der Kommentar an GENERIC_DISTRICT_SLUGS nennt als Grund "Manhattan is PPLX too". Das trifft
 * fuer diese Datenbank nicht zu — Manhattan und Brooklyn stehen als PPLA2 darin. Die
 * SCHLUSSFOLGERUNG stimmt trotzdem, nur mit anderen Beispielen.)
 *
 * Deshalb verlangt auch dieses Muster PPLX: ein echter Ort, der zufaellig so heisst, behaelt
 * seine Seite.
 */
const STADT_HIMMELSRICHTUNG_RE =
  /^[a-z]{3,}(?:-[a-z]+)*-(?:nord|sued|sud|suid|ost|west|mitte|nordost|nordwest|suedost|suedwest|sudost|sudwest|north|south|east|west|central|nord-est|nord-ouest|sud-est|sud-ouest)$/;

/** <Stadtname>-<Himmelsrichtung> — siehe STADT_HIMMELSRICHTUNG_RE. Verlangt PPLX. */
export function isCompassDistrictSlug(city: { slug?: string; featureCode?: string }): boolean {
  if (city.featureCode !== "PPLX" || !city.slug) return false;
  return STADT_HIMMELSRICHTUNG_RE.test(city.slug);
}

/**
 * The half of the rule that is safe to judge from the SLUG ALONE, without the feature code.
 *
 * `isGenericDistrictName` needs PPLX because the NAMED labels are ambiguous: "Ciudad Vieja" is a
 * real Guatemalan town, "Old Town" a town in Maine, "Nordstadt" a place in Germany. A NUMBERED
 * one is not: nobody's home town is called "13e Arrondissement".
 *
 * Measured 06.09.2026 over the whole sitemap (all 504 URLs whose slug matches either half were
 * fetched): of the 443 numbered ones, 434 answered `noindex` and the nine that did not were the
 * three micro-niche routes plus /best-time-to-visit, which is precisely the gap this predicate
 * exists to close — plus /weather/india/sector, a genuine place literally called Sector. Hence
 * the digit requirement: it is what separates "Sector 3, Bucharest" from a place named Sector.
 *
 * Use this ONLY where the feature code is not on the object (routes that resolve a bare slug via
 * `/resolve-place`, whose DTO carries no feature_code). Everywhere the code IS available,
 * `isGenericDistrictName` is the stronger test and stays the one to call.
 */
export function isNumberedDistrictSlug(slug?: string): boolean {
  return !!slug && /\d/.test(slug) && BARE_DISTRICT_RE.test(slug);
}

/** A positional district label rather than a place name — see GENERIC_DISTRICT_SLUGS. */
export function isGenericDistrictName(city: { slug?: string; featureCode?: string }): boolean {
  if (city.featureCode !== "PPLX" || !city.slug) return false;
  return GENERIC_DISTRICT_SLUGS.has(city.slug) || BARE_DISTRICT_RE.test(city.slug);
}

export function cityIndexRobots(
  city: { pop: number; shadowed?: boolean; slug?: string; featureCode?: string; countryCode?: string },
  threshold = SECONDARY_CITY_MIN_POP,
  seatExemption = false,
): Metadata["robots"] {
  // Ein WAHLKREIS ist kein Ort, und sein Name sieht aus wie einer. Zuerst geprueft, aus
  // demselben Grund wie die positionalen Label gleich darunter: einige dieser Zeilen tragen
  // sechsstellige Einwohnerzahlen — das ist die Bevoelkerung des Wahlkreises — und wuerden
  // jede Wertpruefung passieren. Die Liste ist handgeprueft und landesgebunden, siehe
  // lib/seo/electoral-districts.ts; ohne Laendercode greift sie NICHT.
  if (isElectoralDistrict(city)) return { index: false, follow: true };
  // A positional district label ("Innenstadt", "Stadtmitte") is judged FIRST, ahead of the
  // admin-seat exemption below: some of them carry six-figure populations — that is the city
  // centre's population — and would otherwise sail through every value check.
  //
  // The second test is not redundant. Routes that resolve a BARE slug go through
  // `/resolve-place`, whose DTO carries no feature_code, so `isGenericDistrictName` cannot fire
  // there and /best-time-to-visit/sector-3 stayed indexable (measured 06.09.2026) while the same
  // slug was noindexed on every route that resolves country+city. A numbered label needs no
  // feature code to be recognised — see isNumberedDistrictSlug.
  if (isGenericDistrictName(city) || isCompassDistrictSlug(city) || isNumberedDistrictSlug(city.slug)) return { index: false, follow: true };
  // An administrative seat clears the floor by STATUS, and must be judged BEFORE the value score:
  // that score is driven by population, and GeoNames records none at all for 12,048 district
  // capitals, so every one of them lands in tier D and would be dropped here — despite carrying
  // the same full forecast as any other city. The shadow rule still applies: a same-name twin must
  // never compete with the canonical page, whatever its administrative rank.
  //
  // SEIT 07.09.2026 NUR NOCH FUER DIE ERSTE SEITE EINES ORTES (`seatExemption`), und der
  // Vorgabewert ist AUS — jeder Aufrufer dieser Funktion ausser primaryCityRobots ist eine
  // Sekundaer-Vertikale. Der Grund ist gemessen, nicht prinzipiell:
  //
  //   /weather/yemen/ar-ramadi         1.155 Woerter   indexierbar   <- richtig, ein Kreissitz
  //   /rain-nowcast/yemen/ar-ramadi      410 Woerter   indexierbar   <- 58 % davon Vorlagentext
  //   /uv-index/yemen/ar-ramadi          653 Woerter   indexierbar
  //   /solar-weather/yemen/ar-ramadi     752 Woerter   indexierbar
  //
  // Gemessen am 06.09.2026 ueber drei Orte je Ansicht (Ortsnamen und Zahlen neutralisiert):
  // /rain-nowcast ist zu 58 % wortgleich fuer JEDEN Ort, /solar-weather zu 50 %,
  // /outdoor-weather zu 49 %. Von den 457 Woertern der rain-nowcast-Seite Berlins bleiben damit
  // rund 190 eigene — und Berlin ist die bestausgestattete Stadt der Seite. Ein Ortsportraet gibt
  // es auf diesen Ansichten gar nicht, nur auf /weather.
  //
  // Die Ausnahme ist fuer die HAUPTSEITE richtig: eine Kreisstadt verdient ihre Wetterseite,
  // ob GeoNames ihre Einwohnerzahl kennt oder nicht. Sie ist fuer neun zusaetzliche, zu
  // Hoelfte wortgleiche Ansichten desselben Ortes nicht richtig — das multipliziert genau das,
  // was Google „minderwertige Inhalte" nennt, und dieselbe Ablehnung steht seit dem 06.09. im
  // AdSense-Konto der Property.
  //
  // Die SITEMAP folgte dieser Regel bereits (v1.25.54-57 nahmen die Sitze aus den
  // Vertikal-Chunks). Nur das Seiten-Tor ging nicht mit: die Seiten blieben indexierbar, nur
  // unbeworben — auffindbar ueber die interne Verlinkung. Hier schliesst sich die Luecke.
  //
  // WAS DIESE AUSNAHME TRAEGT, an der neuesten Ortsschicht ausgezaehlt (09.10.2026, alle 260
  // geschriebenen Alpenorte live gegen die Produktion abgerufen, Status + Canonical + Robots
  // zusammen gelesen): 260 von 260 Hauptseiten antworten HTTP 200, selbstkanonisch, OHNE
  // Robots-Meta. Ueber der 20.000er-Schranke liegen davon 61 — die Ausnahme hier ist also der
  // einzige Grund, warum die anderen 199 eine Indexseite haben. Liechtenstein ist der Grenzfall,
  // der es zeigt: alle elf Gemeinden sind indexierbar, die groesste (Schaan) hat 5.998
  // Einwohner, die kleinste (Planken) 478 — ein Land, in dem KEIN Ort die Einwohnerschranke
  // erreicht und trotzdem jede Gemeinde ihre Seite hat.
  //
  // WAS DER RANG NICHT KANN, am scheinbar gleichen Paar gemessen (09.10.2026, live):
  //
  //   /weather/switzerland/interlaken    5.067 Einwohner   Bezirkshauptort   indexierbar
  //   /weather/switzerland/davos        10.898 Einwohner   kein Sitz         noindex, follow
  //   /weather/switzerland/zermatt       6.629 Einwohner   kein Sitz         noindex, follow
  //
  // Drei Ferienorte derselben Groessenordnung; der kleinste ist drin, der doppelt so grosse
  // draussen, und der Unterschied ist der Verwaltungsrang. Dass das NICHT die Nachfrage
  // abbildet, ist in der Keyword-Messung des Alpenraums belegt: Davos hat so viel Nachfrage wie
  // Chur, und Chur (35.373) ist indexierbar. Der Rang ist ein Stellvertreter, und an dieser
  // Kante ist er willkuerlich. Die geschriebene Alpenschicht hat daraus die richtige
  // Konsequenz gezogen und Davos, Zermatt, St. Moritz und Arosa gar nicht erst beschrieben.
  //
  // Dieselbe Messung nennt die Gegenseite, und sie ist klein: von 769 geschriebenen Orten in
  // fuenf Marktschichten (Alpenraum, Maghreb, Nordafrika-EN) sind GENAU DREI Hauptseiten
  // `noindex` — Marsa Alam (10.000), Dahab (8.000) und Nuweiba (0) am Roten Meer. Ferienorte
  // ohne Verwaltungsrang: die Einwohnerschranke greift, der Rang rettet sie nicht, und nach
  // allem, was an Nachfrage gemessen ist (6 von 6 bzw. 5 von 6 Signalen in
  // nafrica-en-city-facts), waeren sie die Seiten, die ranken koennten. Ein ableitbares Merkmal,
  // das diese drei von einer gleich grossen Delta-Gemeinde trennt, gibt es in den Daten zur
  // Anfragezeit NICHT — GeoNames kennt keinen Tourismus-Schluessel, und die Kuestennaehe wuerde
  // jeden Weiler der Welt mitnehmen. Es bleibt die GEMESSENE Nachfrage, und die liegt im
  // GSC-Speicher, den index-value-score.ts als die fehlende Haelfte des Modells bereits nennt.
  // Bis dahin ist der Verwaltungsrang der beste verfuegbare Stellvertreter — nicht der richtige.
  if (seatExemption && !city.shadowed && isAdminSeat(city.featureCode)) return undefined;
  const decision = indexDecision({ population: city.pop, isShadowed: city.shadowed, curated: !!city.slug });
  if (decision.tier === "D") return { index: false, follow: true };
  return seoRobots(city.pop, threshold);
}

/**
 * Population floor at which a SHADOWED same-name twin gets its own index slot on the PRIMARY
 * forecast page — and only there.
 *
 * A shadowed twin is the non-most-populous holder of a name inside a country: Hesse's Friedberg
 * (27,484) behind Bavaria's (29,953). Its bare URL belongs to the other town, so its only page is
 * the region-qualified /weather/<country>/<region>/<slug> — and that page was noindex. The result
 * was a town of 27,484 people with no indexable page anywhere on the site. Measured: 7,201
 * shadowed places at or above the index floor, all but one of which own such a URL.
 *
 * The shadow rule was right when it was written: two pages titled "Weather in Friedberg, Germany"
 * ARE duplicates, and suppressing one was the correct call. Disambiguation removed that premise —
 * the pages now read "Friedberg (Bavaria)" and "Friedberg (Hesse)", answer different queries and
 * link to each other. What is left is not a duplicate but a second town.
 *
 * The floor is 10,000 rather than the ordinary 2,000 because a twin competes for a name it does
 * not own: the bare query goes to the bigger place, so the twin lives on qualified searches
 * ("Friedberg Hessen Wetter"), which people only type for a town they know exists. 10,000 admits
 * 1,674 of the 7,201 — a deliberate first stage into a site that already has a crawl-budget
 * backlog, not the whole set at once. Lower it once GSC shows how the first tranche indexes.
 *
 * DELIBERATELY NOT extended to the secondary verticals. There the shadow rule still earns its
 * keep: one twin fans out into ~16 near-duplicate pages per language, which is the multiplication
 * cityIndexRobots was written to prevent.
 */
export const SHADOWED_TWIN_MIN_POP = 10_000;

/**
 * Robots for the PRIMARY /weather page. Identical to cityDataRobots except that a large enough
 * shadowed twin keeps its index slot — see SHADOWED_TWIN_MIN_POP.
 */
export function primaryCityRobots(
  city: { pop: number; shadowed?: boolean; slug?: string; featureCode?: string; region?: string; countryCode?: string },
  hasData: boolean,
  threshold = PRIMARY_CITY_MIN_POP,
): Metadata["robots"] {
  // Only a twin that HAS a region-qualified URL can be indexed under one; without a region its
  // canonical falls back to the bare URL, which belongs to the other town.
  const ownUrl = !!city.region;
  if (city.shadowed && ownUrl && city.pop >= SHADOWED_TWIN_MIN_POP) {
    return hasData ? seoRobots(city.pop, threshold) : { index: false, follow: true };
  }
  // `true`: DIES ist die erste Seite eines Ortes — hier, und nur hier, gilt die
  // Verwaltungssitz-Ausnahme. Siehe die Begruendung an cityIndexRobots.
  return cityDataRobots(city, hasData, threshold, true);
}

/**
 * Crawl-budget floor for the MICRO-NICHE routes (soaring-weather / forecast-confidence /
 * air-quality-history). These carry thin, highly specialised demand, so fanning them out across
 * every 50k city spends crawl equity that belongs on the strong pages. Only genuine top cities stay
 * indexable — a much higher population floor than the secondary routes — and, deliberately, WITHOUT
 * the admin-seat exemption cityIndexRobots grants: a tiny district capital has real forecast demand
 * but no soaring / ensemble-spread / AQI-trend demand. Below the floor (or shadowed, or no data):
 * noindex,follow — still crawled so its outgoing links are followed, just kept out of the index.
 */
export const MICRO_NICHE_MIN_POP = 300_000;

/** The views microNicheRobots gates. */
const MICRO_NICHE_VIEWS = ["soaring", "confidence", "air-history"];

export function microNicheGate(
  city: { pop: number; shadowed?: boolean; slug?: string; featureCode?: string; countryCode?: string },
  hasData: boolean,
  /**
   * The language the page renders in. English uses MICRO_NICHE_MIN_POP; every localized twin
   * additionally has to clear LOCALIZED_SECONDARY_MIN_POP, exactly as the ordinary secondary
   * verticals do (cityDataRobotsLang).
   *
   * WHY THIS EXISTS. The micro-niche routes were the last per-city family with NO language gate:
   * a 300k city was indexable in all 34 languages, which is a LOWER bar than the 500k the much
   * broader secondary verticals apply to their twins. Measured in GSC, ~88% of the
   * "Crawled - currently not indexed" bucket is localized twins, and a Japanese page about the
   * ensemble spread over a 300k European city is the archetype: the English page can rank, the
   * translation has no in-language demand to rank for. Aligning the two floors is the smaller
   * change — it removes the inconsistency rather than inventing a new policy.
   *
   * The TRAVEL verticals (beach / ski / surf / best-time-to-visit) are deliberately NOT treated
   * this way: "beste Reisezeit Bali" is a real query in German, so their twins earn their crawl.
   */
  lang = "en",
): Metadata["robots"] {
  // A positional district label is judged FIRST, exactly as in cityIndexRobots. This route family
  // used to skip the test entirely, and because it gates on population alone, Bucharest's Sector 3
  // and Sector 6 (385k / 371k) sailed straight through it: measured 06.09.2026, six indexable
  // "Sector N" pages across soaring-weather / forecast-confidence / air-quality-history while the
  // identical slug was correctly noindexed on all thirteen other per-city families. A higher floor
  // is not a substitute for the rule — it is a different rule, and these slugs clear it.
  if (isGenericDistrictName(city) || isCompassDistrictSlug(city) || isNumberedDistrictSlug(city.slug)) return { index: false, follow: true };
  if (city.shadowed || !(city.pop >= MICRO_NICHE_MIN_POP)) return { index: false, follow: true };
  // BEWUSST OHNE die Sprache-vor-Ort-Ausnahme, die cityDataRobotsLang seit dem 02.10.2026 kennt.
  // Alle drei Ansichten dieser Familie sind STILLGELEGT (retired-views.ts: 17 Impressionen ueber
  // 5.913 Sitemap-URLs in der gesamten Lebenszeit), microNicheRobots gibt also RETIRED_ROBOTS
  // zurueck, bevor diese Zeile ueberhaupt erreicht wird. Die Ausnahme hier nachzuziehen waere eine
  // Verhaltensaenderung an totem Code — wer eine der Ansichten reaktiviert, zieht sie mit.
  if (lang !== "en" && !(city.pop >= LOCALIZED_SECONDARY_MIN_POP)) return { index: false, follow: true };
  return hasData ? undefined : { index: false, follow: true };
}

/**
 * Robots for the three micro-niche routes. All three are RETIRED (lib/seo/retired-views.ts,
 * 16.09.2026: 17 impressions across 5,913 sitemap URLs in the site's whole life), so every page of
 * the family answers noindex,follow and the link gates below (cityMicroNicheIndexable*) close with it.
 * Un-retire a view there and microNicheGate — the population/language/data rule — applies again.
 */
export function microNicheRobots(
  city: { pop: number; shadowed?: boolean; slug?: string; featureCode?: string; countryCode?: string },
  hasData: boolean,
  lang = "en",
): Metadata["robots"] {
  if (MICRO_NICHE_VIEWS.every(isRetiredView)) return RETIRED_ROBOTS;
  return microNicheGate(city, hasData, lang);
}

/** Combines the stable city-value gate with a page-specific data-availability gate. A route
 * that can only render an unavailable/empty fallback must not remain indexable. */
export function cityDataRobots(
  city: { pop: number; shadowed?: boolean; slug?: string; featureCode?: string; countryCode?: string },
  hasData: boolean,
  threshold = SECONDARY_CITY_MIN_POP,
  seatExemption = false,
): Metadata["robots"] {
  return cityIndexRobots(city, threshold, seatExemption) ?? (hasData ? undefined : { index: false, follow: true });
}

/**
 * Population floor for the LOCALIZED (non-English) twins of a secondary vertical.
 *
 * The English page indexes from 50k (SECONDARY_CITY_MIN_POP), but the 33 machine-
 * translated twins of a thin small-town vertical have near-zero search demand in
 * that language for a foreign place. Google crawls all 34 and files the localized
 * copies under "Crawled – currently not indexed" (measured: ~88% of that bucket is
 * localized). Requiring a genuinely large place for the localized copy keeps the
 * big-city localized pages (which can rank in-language) and drops the long tail to
 * noindex,follow — concentrating crawl budget + link equity on the pages that rank.
 *
 * Tunable: lower it to index more localized pages, raise it to prune harder.
 */
export const LOCALIZED_SECONDARY_MIN_POP = 500_000;

/**
 * Die Schranke der MITTLEREN Stufe: die Sprache ist am Ort Verwaltungs- und Verkehrssprache,
 * aber nicht die erste Sprache (`langIsAdministrative`, lang-country.ts). Heute ist das
 * ausschliesslich Franzoesisch in Marokko, Algerien und Tunesien.
 *
 * WARUM NICHT 50.000 WIE BEI DER SPRACHE VOR ORT. Weil Arabisch dort die erste Sprache bleibt
 * und die Abstufung das abbilden soll — und weil der Zuwachs sonst in einem Schritt kaeme: 226
 * Orte ueber 50.000 mal neunzehn Nebenansichten sind rund 4.300 neue indexierbare URLs, in
 * einer Lage, in der am 02.10.2026 bereits 78.780 entdeckte URLs auf ihren ersten Crawl
 * warteten. Bei 100.000 sind es 93 Orte und rund 1.800 Seiten — dieselbe Regel, nur enger,
 * exakt die Stellschraube, die der Kommentar an `cityDataRobotsLang` dafuer vorsieht.
 *
 * WARUM NICHT 500.000, ALSO GAR NICHTS. Weil die Schranke dort genau zwoelf Orte des gesamten
 * frankophonen Maghreb stehen laesst — in Marokko neun, in Algerien zwei, in Tunesien einen —
 * und alles darunter abschaltet: Constantine (448.028) liegt auf `noindex, follow`, ebenso
 * Sfax, Sousse, Annaba, Blida, Tétouan, Kénitra und jeder Tourismusort des Landes. Gemessen am
 * 08.10.2026 an der Produktion: `/fr/air-quality/morocco/agadir` (698.310) traegt kein
 * Robots-Meta, `/fr/air-quality/algeria/constantine` traegt `noindex, follow`.
 *
 * STELLSCHRAUBE: auf 50.000 senken, sobald das Crawl-Budget es traegt — die Regel bleibt dann
 * dieselbe, sie reicht nur weiter. Nicht dadurch loesen, dass man die Stufe wieder entfernt.
 *
 * NACHGEMESSEN AM 09.10.2026, und die Antwort ist NEIN. Die Zahl 78.780 oben ist eine Woche alt;
 * im Bericht „Seitenindexierung" der Property stehen heute 137.961 URLs unter „Gefunden —
 * zurzeit nicht indexiert", also +75 % in sieben Tagen. Die Crawling-Statistik nennt im
 * 90-Tage-Fenster 856.000 Anfragen, davon 63 % HTML und 51 % zum Zweck „Auffindbarkeit" — rund
 * 3.000 Entdeckungs-Abrufe am Tag gegen eine Schlange, die in derselben Woche um rund 8.450 URLs
 * am Tag gewachsen ist. Die Bedingung dieses Satzes ist damit nicht knapp verfehlt, sondern
 * deutlicher als bei seiner Niederschrift.
 *
 * UND DIESE STUFE IST SELBST NOCH NICHT AUSGELIEFERT. Live (v1.39.60) gilt im Maghreb weiterhin
 * die 500k-Schranke: gemessen am 09.10.2026 ueber alle 223 geschriebenen Maghreb-Orte sind
 * `/fr/uv-index/<land>/<ort>` 12 indexierbar und 211 `noindex, follow` — genau die zwoelf, die
 * der Absatz darueber vorhersagt. Mit dieser Konstante werden es 95, also rund +1.600 URLs bei
 * neunzehn Nebenansichten, die der Deploy ALLEIN in diese Schlange legt; 50.000 waeren noch
 * einmal rund +2.400. Erst deployen, dann die Schlange nachmessen, dann senken.
 * Die Ratsche dazu steht in robots.test.ts und traegt die Zahlen.
 */
export const ADMIN_LANG_SECONDARY_MIN_POP = 100_000;

/**
 * Language-aware secondary-vertical robots. English is unchanged (the 50k gate, incl.
 * the admin-seat exemption). A LOCALIZED twin must clear LOCALIZED_SECONDARY_MIN_POP
 * on a pure population basis — deliberately WITHOUT the admin-seat exemption, because
 * the crawled-not-indexed tail is dominated by tiny administrative seats (district
 * capitals) whose localized copies carry no in-language demand. Shadow + data gates
 * still apply. Feed it the SAME `lang` the page renders in.
 *
 * ── DIE AUSNAHME: SPRACHE VOR ORT (02.10.2026) ────────────────────────────────────────────────
 *
 * Die 500k-Schranke wurde gegen den maschinell uebersetzten Zwilling eines FREMDEN Ortes
 * geschrieben. Sie traf aber auch den Fall, fuer den sie nie gedacht war — die Landessprache fuer
 * den EIGENEN Ort —, und liess gleichzeitig dessen englischen Zwilling stehen:
 *
 *     /rain-nowcast/germany/kassel      indexierbar   niemand sucht das auf Englisch
 *     /de/rain-nowcast/germany/kassel   noindex       „Regenradar Kassel" IST die Anfrage
 *
 * In der Search Console gemessen (3 Monate bis 29.09.2026): 21 der 30 Seiten mit Impressionen
 * oder Klicks standen auf noindex. `/uk/climate/poznan/heat-risk` — 346 Impressionen auf
 * Position 4,8. `/rain-nowcast/south-africa/bergville` — Position 2,3. Alle vier finnischen
 * `sadetutka`-Seiten, obwohl das Wort zu den meistgeklickten Anfragen der Domain zaehlt.
 * Deutschland traegt 198 der 479 Klicks und ist damit der beste Markt der Seite — und genau dort
 * waren die deutschen Sekundaerseiten deutscher Orte unter 500k abgeschaltet.
 *
 * Passt die Sprache zum Land des Ortes (lang-country.ts), gilt deshalb dieselbe Regel wie fuer
 * die englische Seite: `cityDataRobots` mit der 50k-Schranke, ohne Verwaltungssitz-Ausnahme
 * (deren Vorgabewert `false` bleibt hier wie dort). Passt sie nicht, bleibt es bei 500k — der
 * urspruengliche Zweck der Schranke ist damit NICHT aufgeweicht, sondern zum ersten Mal auf
 * genau den Fall beschraenkt, den er beschreibt.
 *
 * OHNE `countryCode` passiert nichts: `langMatchesCountry` antwortet dann `false` und die
 * 500k-Schranke greift wie bisher. Ein Aufrufer, der den Code nicht durchreicht, kann also keine
 * Seite versehentlich oeffnen.
 *
 * STELLSCHRAUBE, falls der Zuwachs das Crawl-Budget ueberfordert (am 02.10.2026 warteten 78.780
 * entdeckte URLs auf ihren ersten Crawl): nicht die Ausnahme zuruecknehmen, sondern ihr eine
 * eigene Schranke zwischen 50k und 500k geben. Die Regel bleibt dann richtig, nur enger.
 */
export function cityDataRobotsLang(
  city: { pop: number; shadowed?: boolean; slug?: string; featureCode?: string; countryCode?: string },
  hasData: boolean,
  lang: string,
): Metadata["robots"] {
  if (lang === "en") return cityDataRobots(city, hasData);
  if (langMatchesCountry(lang, city.countryCode)) return cityDataRobots(city, hasData);
  // Die mittlere Stufe: Verwaltungs- und Verkehrssprache am Ort, aber nicht die erste Sprache.
  // Eigene Schranke, aus demselben Grund ohne Verwaltungssitz-Ausnahme wie die 500k-Schranke:
  // der Rueckstand „Crawled – currently not indexed" wird von winzigen Kreisstaedten getragen,
  // und eine Stufe, die sie wieder hereinliesse, haette ihren Zweck verfehlt.
  if (langIsAdministrative(lang, city.countryCode)) {
    return cityDataRobots(city, hasData, ADMIN_LANG_SECONDARY_MIN_POP);
  }
  const ok =
    !city.shadowed && Number.isFinite(city.pop) && city.pop >= LOCALIZED_SECONDARY_MIN_POP && hasData;
  return ok ? undefined : { index: false, follow: true };
}

/** Boolean mirror of cityDataRobotsLang (data assumed available) — for a page/shell that
 *  needs to know "is this exact language's page indexable?" to gate internal links + ads,
 *  staying in lockstep with the robots meta so link-emission never drifts from indexability. */
export function citySecondaryIndexableLang(
  city: { pop: number; shadowed?: boolean; slug?: string; featureCode?: string; countryCode?: string },
  lang: string,
): boolean {
  return cityDataRobotsLang(city, true, lang) === undefined;
}

/**
 * ── Internal-LINK gate (the mirror image of the robots gate above) ──────────────────────────
 * Whether a per-city SECONDARY vertical page — air-quality · pollen · weather-history · climate
 * (+ heat-risk / future / rainfall-change / temperature-change) · faq · outdoor-weather ·
 * rain-nowcast · flood-risk · river-weather · solar-weather · farming-weather · wind-energy ·
 * uv-index · fire-weather · heat-stress · best-time-to-visit — is INDEXABLE for this city.
 *
 * Every one of those pages gates its own metadata with cityDataRobots (population 50k +
 * admin-seat exemption + shadow rule, then a per-page data check), so this predicate reuses the
 * SAME cityIndexRobots core. It deliberately omits the data-availability half (that needs a
 * per-vertical upstream fetch we must not do just to render a link) — the population proxy is
 * exactly what the XML sitemap uses to decide inclusion, so link emission and sitemap stay aligned.
 *
 * Use it to decide whether to emit a CRAWLABLE internal link to such a page: below the gate the
 * target renders `noindex,follow`, so linking it does not help it rank — it only invites Googlebot
 * to crawl the sub-threshold small-town tail in all 34 languages, diluting the crawl budget that
 * should reach the indexable pages (the GSC "Crawled – currently not indexed" backlog). Above the
 * gate the predicate is true and nothing changes, so no indexable page ever loses an internal link.
 */
export function citySecondaryIndexable(
  city: { pop: number; shadowed?: boolean; slug?: string; featureCode?: string; countryCode?: string },
): boolean {
  return cityIndexRobots(city) === undefined;
}

/** Link gate for the MICRO-NICHE verticals (soaring-weather / forecast-confidence /
 * air-quality-history), which gate at 300k WITHOUT the admin-seat exemption (microNicheRobots).
 * Same purpose as citySecondaryIndexable: only link where the target can actually index. */
export function cityMicroNicheIndexable(city: { pop: number; shadowed?: boolean }): boolean {
  return microNicheRobots(city, true) === undefined;
}

/**
 * Language-aware mirror of cityMicroNicheIndexable — "is the micro-niche page indexable in THIS
 * language?". Every link that carries a language prefix has to ask this, not the English gate.
 *
 * Measured 16.09.2026: GSC listed 60,721 URLs as "Excluded by noindex", and 169 of 180 samples were
 * localized twins last crawled 14.–15.09. The sibling strips on every vertical filtered their
 * neighbours with the ENGLISH gates (50k / 300k) and then linked the LOCALIZED page, which answers
 * noindex below 500k — /de/outdoor-weather/germany/munich linked eight such pages (Augsburg,
 * Regensburg, Ingolstadt, …), each of which linked the next eight.
 */
export function cityMicroNicheIndexableLang(city: { pop: number; shadowed?: boolean; slug?: string; featureCode?: string; countryCode?: string }, lang: string): boolean {
  return microNicheRobots(city, true, lang) === undefined;
}
