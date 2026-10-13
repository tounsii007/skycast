// SERVER-ONLY: dataset-first city resolution with a LIVE-GEOCODE fallback, so no real
// location 404s. The curated SEO dataset (~1.15M places) covers the vast majority, but a
// reverse-geocoded admin name ("délégation de Djerba - Midoun"), an alias, or a hamlet
// below the dataset floor can miss it. When the dataset misses we geocode the slug —
// Open-Meteo can't match a messy multi-word admin name, but the distinctive town is the
// tail, so we try progressively shorter queries (full → last two words → last word →
// "midoun" → Midoun, TN), filtered to the token's country. Shared by the compare page +
// both city-weather routes (EN and /<lang>/) so resolution behaves identically everywhere.
import { resolveCityDb, topCitiesOf, storeCountrySlug, type ResolvedCity } from "@/lib/db/seo";

import { geocodeDirect } from "@/lib/forecast-server";
import { countrySlugFromCode, cityWeatherPath, slugify } from "@/lib/slug";
import { countryCcsFromSlug } from "@/lib/seo/country-slug";
import { AIR_WORLD_POOL } from "@/lib/air-world-pool";
import { withDeadlineOr } from "@/lib/server/deadline";
import type { City } from "@/lib/world-cities";

/** Resolve a city DETERMINISTICALLY from the DB when the country slug is an Intl-derived one
 *  the Java tier doesn't index (netherlands↔the-netherlands, turkiye, congo-kinshasa, cote-divoire,
 *  hong-kong-sar-china…). No live geocode, so it can't 404 on a transient upstream blip. Null if
 *  the slug isn't a known country or the city genuinely isn't there.
 *
 *  Two nets, in order of reliability:
 *
 *  1. RE-ASK THE STORE under its own name for that country. The site links, canonicalises and
 *     sitemaps the Intl slug, the store only answers to its own, so the translation is the whole
 *     fix — and it covers every place in the country, not a prefix of them.
 *  2. The top-300-by-population scan, kept as a backstop for a country whose store slug is missing
 *     from the bundled roster.
 *
 *  Net 2 alone was the bug: /outdoor-weather/turkiye/aricak 404'd while
 *  /outdoor-weather/turkey/aricak served 200 AND declared the 404 as its canonical — Arıcak has
 *  5,168 inhabitants and is nowhere near Türkiye's top 300, so the scan missed it and the request
 *  fell through to the geocode lottery ("aricak" ≠ "Arıcak"). Every place below a country's top 300
 *  was in that hole, across all verticals and all 34 languages; a live URL whose canonical is dead
 *  drops out of the index entirely. */
async function resolveViaCountrySlug(segments: string[]): Promise<City | null> {
  if (segments.length < 2) return null;
  const ccs = countryCcsFromSlug(segments[0]);
  if (!ccs.length) return null;

  // 1 — the store under its own country slug. Deliberately OUTSIDE the try/catch below: an
  // unavailable store must propagate (see resolveCityServer), not be mistaken for "not there".
  const storeSlug = storeCountrySlug(segments[0]);
  if (storeSlug && storeSlug !== segments[0]) {
    const viaStore = await resolveCityDb([storeSlug, ...segments.slice(1)]);
    if (viaStore) return viaStore;
  }

  // 2 — population-capped backstop.
  const citySlug = segments[segments.length - 1];
  for (const cc of ccs) {
    try {
      const top = await topCitiesOf(cc, 300);
      const hit = top.find((c) => (c.slug && c.slug === citySlug) || slugify(c.name) === citySlug);
      if (hit) return hit;
    } catch {
      /* backend down / unknown CC → try the next code, else fall through to geocode */
    }
  }
  return null;
}

// Curated travel destinations (beaches, islands, resort towns) are LINKED from the AQI/pollen
// "worldwide" lists (air-city-pool) via cityWeatherPath — but many aren't in the place DB and
// don't geocode by their slug ("Tayrona", "Nevis (Pinney's)"), so their weather/air-quality/pollen
// pages 404'd. They carry real coordinates, so a slug that matches a pool entry resolves to it.
// Keyed by the SAME cityWeatherPath the links use, so a linked destination always has a live page.
const POOL_BY_PATH: Map<string, (typeof AIR_WORLD_POOL)[number]> = (() => {
  const m = new Map<string, (typeof AIR_WORLD_POOL)[number]>();
  for (const d of AIR_WORLD_POOL) {
    const path = cityWeatherPath(d.name, d.countryCode);
    if (path && !m.has(path)) m.set(path, d);
  }
  return m;
})();

function poolFallback(segments: string[]): City | null {
  const d = POOL_BY_PATH.get(`/weather/${segments.join("/")}`);
  return d ? { name: d.name, countryCode: d.countryCode, lat: d.lat, lon: d.lon, pop: 0 } : null;
}

/** Resolve a city slug the SAME way the weather page does: the Java place store
 *  (lib/db/seo → /api/v1/places), then the live-geocode fallback — so every place that
 *  renders a weather page also renders its air-quality / pollen page (no 404 mismatch for
 *  reverse-geocoded admin names or sub-dataset hamlets). */
export async function resolveCityAny(segments: string[]): Promise<City | null> {
  return resolveCityServer(segments);
}

/** `resolveCityLoose` with the SAME recovery chain as the weather page — the ResolvedCity
 *  wrapper on top of resolveCityServer instead of the bare place-store lookup.
 *
 *  The bare lookup 404s on every country whose Intl.DisplayNames slug differs from the name
 *  the Java tier indexes (netherlands↔the-netherlands, turkiye↔turkey, cote-d-ivoire↔ivory-coast,
 *  congo-kinshasa, bosnia-herzegovina, hong-kong-sar-china, …) — and since the link layer and the
 *  canonical tag both build the INTL slug, `/faq/turkey/bigadic` (200, in the sitemap) declared
 *  `/faq/turkiye/bigadic` as its canonical and that URL 404'd. A sitemap URL pointing its canonical
 *  at a dead page drops out of the index, so these two routes must resolve exactly what every other
 *  vertical resolves. */
export async function resolveCityLooseAny(segments: string[]): Promise<ResolvedCity | null> {
  const city = await resolveCityServer(segments);
  if (!city) return null;
  return {
    city,
    countrySlug: countrySlugFromCode(city.countryCode),
    citySlug: segments[segments.length - 1] ?? city.slug ?? "",
    region: segments.length === 3 ? segments[1] : undefined,
  };
}

/** The retry policy moved DOWN to lib/db/seo.resolveCityDb, so every caller shares it — /weather
 *  went through resolveCityLoose one layer below this file and had none. Kept as a thin alias so
 *  the call sites below read unchanged; a second retry loop here would only multiply the waits. */
const resolveCityDbRetrying = (segments: string[]) => resolveCityDb(segments);


/** The countries that ARE a single city, where the lone country slug is the city's canonical URL.
 *
 *  Curated rather than derived, because no data threshold draws this line honestly. Measured over
 *  the place store (city population as a share of its country's, 2026-08-18): Singapore 100.0 %,
 *  Hong Kong 100.0 %, Monaco 85.2 %, Gibraltar 78.7 % — then Djibouti 65.3 %, San Marino 13.3 %,
 *  Luxembourg 12.6 %, Mozambique 0.2 %, Colombia 0.0 %. Djibouti sits close enough to Gibraltar
 *  that any cutoff between them is arbitrary, yet Djibouti is a 23,200 km² country whose capital
 *  merely shares its name — `/pollen/djibouti` means the country. Area separates them cleanly
 *  (Gibraltar 6.8 km², Djibouti 23,200) but the store carries no area per place, so the honest
 *  form is this list.
 *
 *  EVERY spelling has to be listed, because three registries disagree on these names. What gates
 *  this branch is the INTL slug (`countryCcsFromSlug`), which is where the SAR forms come from:
 *  Intl.DisplayNames gives VA "Vatican City", HK "Hong Kong SAR China" and MO "Macao SAR China",
 *  while `countries.slug` in the store holds `vatican` and `macao`, and the place itself is
 *  `vatican-city`. A spelling that is not an Intl country slug never reaches this branch at all
 *  (that is why /pollen/hong-kong resolved even before this fix), and one the store cannot resolve
 *  simply stays a 404, exactly as before. */
const CITY_STATE_SLUGS = new Set([
  "singapore",
  "hong-kong",
  "hong-kong-sar-china",
  "macau",
  "macao",
  "macao-sar-china",
  "monaco",
  "gibraltar",
  "vatican",
  "vatican-city",
]);

// ---------------------------------------------------------------------------------------------
// PLAUSIBILITY GUARD for the live geocode (SOFT-404 FIX)
//
// The candidate chain below deliberately feeds SUB-PHRASES of the slug to the geocoder (the tail of
// "délégation de Djerba - Midoun", the head of "Djerba-Zarzis International Airport"). Open-Meteo
// matches names by PREFIX, so a fragment of a slug that is not a place at all still hits something:
// "dieser-ort-existiert-nicht" → tail token "nicht" → "Nichtern, Germany", and
// /outdoor-weather/germany/dieser-ort-existiert-nicht rendered a 200 titled "Nichtern Outdoor Score".
// Every invented URL therefore produced an indexable thin page — a soft 404 that burns crawl budget
// and counts as duplicate content.
//
// The chain itself has to stay (it is what keeps real admin names, airports and hamlets off 404).
// What was missing is validating the ANSWER: a geocode hit is only the place that was asked for if
// its name is actually RECOGNISABLE in the requested slug. "Midoun" is a word of
// "delegation-de-djerba-midoun"; "Nichtern" is not a word of "dieser-ort-existiert-nicht" — it only
// shares a prefix with one. Requiring a whole-word match kills the fragment matches and leaves the
// legitimate shapes untouched.
//
// Residual, on purpose: a slug that EMBEDS a real place name plus junk ("berlin-does-not-exist")
// still resolves. That is a far narrower and far less generative class than "any string whose last
// token prefixes some place name", and tightening it further (coverage ratios, head-anchoring) would
// break the long reverse-geocoded admin names this fallback exists for.

/** Word that carries no identity on its own — a hit whose ONLY overlap with the request is
 *  "san" / "de" / "new" is not the requested place. Filtered out before the word match, unless the
 *  name consists of nothing else. */
const GENERIC_NAME_WORDS = new Set([
  "de", "del", "della", "des", "der", "den", "di", "da", "do", "dos", "das", "du", "la", "le",
  "les", "el", "al", "the", "of", "and", "und", "y", "e", "a", "san", "santa", "santo", "sao",
  "saint", "sainte", "sankt", "st", "new", "nueva", "nuevo", "novo", "nova", "bad", "city",
  "town", "stadt", "ville", "north", "south", "east", "west", "nord", "sud", "sur", "est",
  "ouest", "upper", "lower", "old",
]);

/** Below this length a one-character difference is not a spelling variant, it is a different word
 *  ("nicht" / "nichts"), so the near-match tolerance only applies from here up. */
const FUZZY_MIN_LEN = 5;

/** Levenshtein distance ≤ max, bailing out as soon as the whole row exceeds it. Tokens are single
 *  place words, so the DP is a handful of cells. */
function withinEdits(a: string, b: string, max: number): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > max) return false;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      const v = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + cost);
      row.push(v);
      if (v < best) best = v;
    }
    if (best > max) return false;
    prev = row;
  }
  return prev[b.length] <= max;
}

/** Is `token` one of the requested slug's words — exactly, or off by a single character
 *  (transliteration drift: "muenchen" vs the slugified "München" the geocoder answers)? A PREFIX is
 *  explicitly not enough: that is precisely how "nicht" reached "Nichtern". */
function tokenInSlug(token: string, requested: string[]): boolean {
  if (requested.includes(token)) return true;
  return (
    token.length >= FUZZY_MIN_LEN &&
    requested.some((w) => w.length >= FUZZY_MIN_LEN && withinEdits(w, token, 1))
  );
}

/** Minimum similarity a live-geocode hit must have with the slug that was asked for: at least one
 *  DISTINCTIVE word of the resolved place name must appear as a whole word of the requested slug.
 *
 *  Accepts the shapes the fallback exists for — "Midoun" in "delegation-de-djerba-midoun",
 *  "Djerba" in "djerba-zarzis-international-airport", "Singapur" in "flughafen-singapur" — and stays
 *  lenient towards a hit whose OFFICIAL name is longer than the slug ("Marburg an der Lahn" for
 *  "marburg", "Frankfurt am Main" for "frankfurt"), which is why one shared word is enough.
 *  Rejects the fragment matches: "Nichtern" shares no word with "dieser-ort-existiert-nicht".
 *
 *  Exported for the guard test — not a route-level API. */
export function geocodeHitMatchesSlug(requestedWords: string[], name: string): boolean {
  const requested = requestedWords.flatMap((w) => slugify(w).split("-")).filter(Boolean);
  const hit = slugify(name || "").split("-").filter(Boolean);
  if (!requested.length || !hit.length) return false;
  if (hit.join("-") === requested.join("-")) return true;
  const distinctive = hit.filter((t) => !GENERIC_NAME_WORDS.has(t));
  return (distinctive.length ? distinctive : hit).some((t) => tokenInSlug(t, requested));
}

export async function resolveCityServer(segments: string[]): Promise<City | null> {
  // A LONE COUNTRY SLUG is not a city URL. /heat-stress/germany looks like "heat stress in
  // Germany", but every consumer of this resolver is a /<vertical>/<country>/<city> route, so the
  // segment is matched as a CITY name — and the place store obliges with a same-named hamlet
  // somewhere else entirely. /heat-stress/germany served a 200 reading "Heat stress in Germany,
  // Belarus", with Minsk, Homyel and Hrodna as its "cities in this country" list; the same held
  // for /fire-weather/france, /uv-index/mexico and every other vertical, in all 34 languages.
  // Refuse it here (→ notFound) rather than let a wrong-country page render: a city genuinely
  // named after a country is still reachable at its canonical two-segment URL
  // (/heat-stress/belarus/germany).
  //
  // UNLESS THE COUNTRY IS THE CITY. For a city-state the lone slug is not an ambiguous country
  // name, it is the city's own canonical URL — and refusing it 404'd /pollen/singapore,
  // /air-quality/monaco, /uv-index/gibraltar and /faq/vatican-city across ELEVEN verticals in all
  // 34 languages, while /weather/singapore (a different resolver) answered 200 the whole time.
  // Singapore was the single largest source of real visitors on the day this was measured, and the
  // warmer walked into the same 404s ~126×/day.
  //
  // Resolve the CANONICAL two-segment form rather than the bare name, then confirm the hit's
  // country: fixing the country is what keeps the original bug dead. `/pollen/monaco` must be the
  // 32,965-person principality, not the same-named town in New Zealand (2,460) — and the store
  // holds a "Mexico" in the Philippines (43,694) and "France" hamlets in France (population 0)
  // that a name match alone would happily serve.
  // The two-segment form is resolved through THIS function, not just the bare store lookup: the
  // store answers /pollen/singapore/singapore directly, but Vatican City only resolves further down
  // the recovery chain, so a store-only call left /pollen/vatican-city 404 while
  // /pollen/vatican-city/vatican-city served 200 (measured live after the v1.20.57 deploy). The
  // country check below — not a narrow lookup — is what keeps the geocode leg from reintroducing
  // the original bug. Recursion terminates: the inner call has two segments and cannot re-enter.
  if (segments.length === 1) {
    const ccs = countryCcsFromSlug(segments[0]);
    if (ccs.length > 0) {
      if (!CITY_STATE_SLUGS.has(segments[0])) return null;
      const self = await resolveCityServer([segments[0], segments[0]]);
      return self && ccs.includes(self.countryCode) ? self : null;
    }
  }

  // Resolution runs through lib/db/seo (the Java /api/v1/places tier) — most-populous wins,
  // exonym + region disambiguation, no giant file in RAM.
  //
  // An UNAVAILABLE store is not a missing place, and the two must not share an exit. They used to:
  // resolveCity returned null for both, so a backend blip fell through the recovery chain below —
  // ~20 s of sequential geocoding that fails for the same reason — and ended at notFound(). On
  // 2026-08-18 that served Googlebot a hard 404 on 98 pages that exist (median 20.0 s, p90 26.0 s,
  // all inside two crawler-load windows; every one of them 200 again on retest minutes later).
  // 404 evicts a URL from the index, so the store now signals unavailability explicitly and we
  // RETHROW it: a 5xx costs one re-crawl, a wrong 404 costs the ranking.
  const dataset = await resolveCityDbRetrying(segments);
  if (dataset) return dataset;

  // DETERMINISTIC country-slug recovery for the Intl-vs-Java name mismatch (Kinshasa /
  // congo-kinshasa …): resolve the city from the DB by ISO code so a lone transient geocode
  // blip can't 404 it. Runs BEFORE the live geocode so the popular-cities links always work.
  //
  // AND BEFORE THE POOL, which is where it belongs: the pool answers with a coordinate STUB
  // (name + lat/lon + pop 0, no slug, no region, no timezone), and pop 0 lands in tier D, i.e.
  // noindex. For the ~24 countries whose Intl slug is not the store's, the store 404s on the
  // canonical URL, so the stub was answering for places the store knows perfectly well — and it
  // did so on the CANONICAL URL. Measured live on 2026-08-27:
  // /weather/the-netherlands/amsterdam served lat 52.37403, the North Holland breadcrumb, a full
  // hreflang cluster and `index`, and named /weather/netherlands/amsterdam as its canonical —
  // while that URL served the stub's lat 52.3676, no region, no alternates and `noindex, follow`.
  // Istanbul, Ankara and Hong Kong were in the same state, across every vertical (13 of them for
  // Hong Kong), and a canonical URL that is noindex takes the whole place out of the index.
  //
  // The pool exists for destinations the store does NOT have ("Tayrona", "Nevis (Pinney's)"), so
  // asking the store first is also what its own docstring describes; nothing that the pool
  // legitimately owns can be taken away by a lookup that answers null for it.
  const viaSlug = await resolveViaCountrySlug(segments);
  if (viaSlug) return viaSlug;

  // Curated travel destination linked from the AQI/pollen lists (exact coords) — before the fuzzy
  // geocode, so "Tayrona"/"Nevis (Pinney's)" resolve to their real spot, not a same-named mismatch.
  const pooled = poolFallback(segments);
  if (pooled) return pooled;

  // RETIRED DEDUP SUFFIX. An earlier loader generation disambiguated two same-named places by
  // numbering them — "brondbyvester-2", "avedore-5", "frederiksberg-4" — and the current one does
  // not: duplicates share one slug and the resolver ranks them by population. The numbered URLs
  // were served long enough for Google to index them, and they are now hard 404s: 143 pages in
  // GSC's "Nicht gefunden (404)" on 2026-08-27, five of the ten freshest examples this exact
  // shape, none of them in `slug_redirect` (the glyph migration recorded renames, not the numbers
  // that fell away). A 404 evicts a URL from the index; recovering the base slug hands its signals
  // to the page that inherited the place, whose canonical this request then declares.
  //
  // Only ever reached AFTER the direct lookup failed, which is what makes it safe: 7,866 places
  // legitimately END in a number (Sector 3 / RO, Lyon 03 / FR, Marseille 13 / FR, Stadtbezirk 9 /
  // DE) and every one of them resolves on its own slug, so none of them can be stripped here. The
  // base must still contain a letter, so a purely numeric store slug (the non-Latin places are
  // slugged by id) is never cut apart, and the retry goes straight to the store rather than back
  // through this function — deterministic, no recursion, no second geocode.
  const lastSeg = segments[segments.length - 1] ?? "";
  const dedup = /^(.*[a-z].*)-[1-9][0-9]?$/.exec(lastSeg);
  if (dedup) {
    const base = await resolveCityDbRetrying([...segments.slice(0, -1), dedup[1]]);
    if (base) return base;
  }

  const countrySeg = segments.length > 1 ? segments[0] : null;
  // When the country slug maps to known ISO code(s) (even ones the Java tier indexes under a
  // different name), match the geocode hit by that CODE — more reliable than re-deriving the
  // slug from each candidate's country (which reintroduces the very mismatch we're handling).
  const countryCcs = countrySeg ? countryCcsFromSlug(countrySeg) : [];
  const words = (segments[segments.length - 1] ?? "").split("-").filter(Boolean);
  if (!words.length) return null;
  // Facility/transport words carry no place location — drop them so the distinctive
  // place token survives (e.g. "Djerba-Zarzis International Airport" → "Djerba").
  const STOP = new Set([
    "international", "intl", "airport", "aeroport", "flughafen", "aeropuerto", "aeroporto",
    "bahnhof", "hauptbahnhof", "station", "gare", "airbase", "aerodrome", "heliport", "terminal", "regional", "municipal",
  ]);
  const core = words.filter((w) => !STOP.has(w));
  // Try the FULL name, the facility-stripped core, the LEADING tokens (airports &
  // "X Airport"/"Aéroport de Y" are head-distinctive) AND the TRAILING tokens
  // (reverse-geocoded admin names like "délégation de Djerba - Midoun" are
  // tail-distinctive) — so either shape resolves instead of 404ing.
  const candidates = Array.from(
    new Set(
      [
        words.join(" "),
        core.join(" "),
        core.slice(0, 2).join(" "),
        core[0] ?? "",
        words.slice(-2).join(" "),
        words.slice(-1).join(" "),
      ]
        .map((s) => s.trim())
        .filter((s) => s.length >= 2),
    ),
  );
  // A token built from a LOCALIZED name ("Flughafen Singapur") only matches when
  // geocoded in that language — Open-Meteo's `language` affects matching, so
  // "singapur" in en wrongly returns Singāpur (IN), but in de returns Singapur (SG).
  // Try the canonical English first, then German (the primary non-English UI lang),
  // breaking on the first hit that matches the token's country.
  const LANGS = ["en", "de"];
  for (const q of candidates) {
    for (const lang of LANGS) {
      const results = await geocodeDirect(q, lang);
      if (!results.length) continue;
      // WITHOUT a country segment there is nothing to constrain the geocode with, and accepting an
      // unconstrained global hit is exactly how a bare "/weather/marburg" lands in Australia — so a
      // country-less path never takes a geocode result. That was already the behaviour, but only by
      // accident: the test used to be `countryCcs ? … : countrySeg ? … : results[0]`, and countryCcs
      // is an ARRAY — truthy even when empty — so the first branch always won with an always-false
      // predicate and results[0] was dead code. Spelling it out keeps someone from "fixing" the
      // truthiness and silently switching the global fallback on.
      // The hit must satisfy BOTH constraints: the path's country AND the plausibility guard above
      // (its name has to be recognisable in the requested slug). Combined in ONE pass so a fragment
      // match at results[0] cannot hide a genuine match further down the same list.
      const inCountry = (r: { countryCode: string }) =>
        countryCcs.length
          ? countryCcs.includes(r.countryCode)
          : countrySlugFromCode(r.countryCode) === countrySeg;
      const hit = countrySeg
        ? results.find((r) => inCountry(r) && geocodeHitMatchesSlug(words, r.name))
        : undefined;
      if (hit) return { name: hit.name, countryCode: hit.countryCode, lat: hit.latitude, lon: hit.longitude, pop: hit.population ?? 0 };
    }
  }
  return null;
}

/**
 * ── DER GEDECKELTE GEOCODE-WEG FUER DEN SPEICHERAUSFALL (10.10.2026) ─────────────────────────
 *
 * Eine EIGENE Funktion neben `resolveCityServer`, nicht in ihr. Der Unterschied ist der ganze
 * Punkt, und er ist gemessen:
 *
 *   resolveCityServer   Ortsspeicher zuerst, mit Wiederholungen; bei Ausfall wirft es
 *                       PlaceStoreUnavailableError und ruehrt den Geocode NICHT an. Dafuer gibt
 *                       es fuenf Zusagen in resolve-city-unavailable.test.ts und einen Grund:
 *                       die Erholungskette macht bis zu zwoelf Abfragen hintereinander
 *                       (Median 20,0 s, Maximum 29,1 s im Vorfall vom 18.08.2026). Zwanzig
 *                       Sekunden Wartezeit vor demselben falschen 404 sind keine Rettung.
 *                       DIESE FUNKTION AENDERT DARAN NICHTS. Die fuenf Zusagen gelten weiter.
 *
 *   diese Funktion      GENAU EINE Abfrage, eine Sprache, ein hartes Zeitbudget, und sie fasst
 *                       den Ortsspeicher ueberhaupt nicht an. Sie laeuft NUR, wenn der Speicher
 *                       bereits als unerreichbar feststeht — also an einer Stelle, an der heute
 *                       ein HTTP 500 steht und sonst nichts.
 *
 * WARUM UEBERHAUPT. Gemessen in der Nacht zum 08.10.2026, zehn Minuten: 1.181 x
 * PlaceStoreUnavailableError, davon 775 als HTTP 500 auf Ortsseiten. Am 06.10. dasselbe
 * 2¾ Stunden lang auf JEDER Ortsseite. Im Fenster 04.-07.10. verlor Googlebot 19,1 % seiner
 * Seitenversuche an 5xx. Eine echte Seite aus schwaecherer Quelle ist mehr wert als ein
 * Serverfehler — Betreiberentscheidung vom 10.10.2026.
 *
 * WAS SIE NICHT TUT, und jede dieser Grenzen hat einen Vorfall hinter sich:
 *   • Kein Ortsspeicher. Der ist gerade der Grund, warum wir hier sind; ihn noch einmal zu
 *     fragen, waere die dritte Anfrage an einen Dienst, der schon zweimal nicht konnte.
 *   • Kein Kandidatenfaecher. `resolveCityServer` probiert bis zu sechs Schreibweisen in zwei
 *     Sprachen; hier ist es der volle Name auf Englisch, sonst nichts.
 *   • KEIN landloser Treffer. Ohne Landsegment gibt es nichts, womit man den Geocode
 *     einschraenken koennte, und ein unbeschraenkter Welttreffer ist genau der Weg, auf dem
 *     "/weather/marburg" in Australien landete. Dieselbe Pruefung wie oben, bewusst doppelt:
 *     Land UND Namensplausibilitaet (`geocodeHitMatchesSlug`).
 *
 * `budgetMs` ist eine WANDUHR ueber dem ganzen Aufruf, nicht eine Netzfrist: `geocodeDirect`
 * wiederholt intern (GEOCODE_TRIES, Vorgabe 3, mit Backoff), und nur eine Uhr darueber begrenzt
 * die Summe. Das ist die Lehre aus "AbortSignal ist keine Wanduhr".
 */
export async function resolveCityGeocodeCapped(segments: string[], budgetMs = 2_000): Promise<City | null> {
  const countrySeg = segments.length > 1 ? segments[0] : null;
  // Ohne Land kein Treffer — siehe oben. Frueher Ausstieg, bevor irgendetwas das Netz beruehrt.
  if (!countrySeg) return null;
  const words = (segments[segments.length - 1] ?? "").split("-").filter(Boolean);
  if (!words.length) return null;
  const countryCcs = countryCcsFromSlug(countrySeg);

  const one = async (): Promise<City | null> => {
    const results = await geocodeDirect(words.join(" "), "en");
    const inCountry = (r: { countryCode: string }) =>
      countryCcs.length ? countryCcs.includes(r.countryCode) : countrySlugFromCode(r.countryCode) === countrySeg;
    const hit = results.find((r) => inCountry(r) && geocodeHitMatchesSlug(words, r.name));
    return hit ? { name: hit.name, countryCode: hit.countryCode, lat: hit.latitude, lon: hit.longitude, pop: hit.population ?? 0 } : null;
  };
  // Scheitert der Geocode oder reisst er die Frist, ist das Ergebnis `null` — und der Aufrufer
  // wirft dann den Speicherausfall weiter, es bleibt also beim 5xx. Ein Fehler hier darf unter
  // keinen Umstaenden zu einem 404 werden.
  return withDeadlineOr(one(), budgetMs, null, "geocode-capped");
}
