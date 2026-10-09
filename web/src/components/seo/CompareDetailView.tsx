import type { Metadata } from "next";
import { clampTitle } from "@/lib/seo/title-clamp";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import Link from "next/link";
import { notFound } from "next/navigation";
import { countryName, cityPath, citySlug } from "@/lib/seo/place-format";
import { topCitiesOf } from "@/lib/db/seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { comparePairSlug } from "@/lib/slug";
import { AdsAllowedProvider } from "@/lib/ads/AdsAllowedContext";
import { resolveCityServer } from "@/lib/seo/resolve-city-server";
import { curatedDestSegments } from "@/lib/seo/curated-dest-place";
import { getBriefsDirect, reverseGeocodeDirect } from "@/lib/forecast-server";
import { canonicalCityName, localizedCity } from "@/lib/place-i18n";
import { localizedCondition } from "@/lib/weather-codes";
import { weatherScore } from "@/lib/seo/weather-score";
import type { City } from "@/lib/world-cities";
import { SITE_URL } from "@/lib/site";
import { isSeoLang, localizedHreflang, OG_LOCALE, TRANSLATION_LANGS, type PageLang } from "@/lib/seo/i18n-seo";
import { hubStrings } from "@/lib/seo/hub-i18n";
import { tstr } from "@/lib/i18n-server";
import { trailLd, faqLd, webPageLd, jsonLdScript } from "@/lib/seo/jsonld";
import { compareBetterAnswer, compareFaq, compareHowAnswer, compareTempAnswer } from "@/lib/seo/compare-faq-i18n";
import { clockGap, formatHours, utcOffsetHours } from "@/lib/seo/tz-offset";
import { compareQaItems } from "@/lib/seo/compare-qa-i18n";
import { SHOWCASE_PAIRS, SHOWCASE_CANONICAL, isIndexableComparePair, holidayTopPool, sampleHolidayCompare, holidayLabel, isrRotationSeed, localizeHolidayPairs } from "@/lib/seo/compare-pairs";
import { getClimateDirectCached } from "@/lib/seo/climate-cached";
import { hasClimateData } from "@/lib/seo/climate-quality";
import { countryCcsFromSlug } from "@/lib/seo/country-slug";
import { compareContext } from "@/lib/seo/compare-context";
import { compareClimateParagraph } from "@/lib/seo/compare-climate-facts";
import { fmtPercent } from "@/lib/units";
import { stableHash } from "@/lib/seo/stable-hash";
import { compareSuggestTargets } from "@/lib/seo/compare-suggest-targets";
import { withDeadline, withDeadlineOr, VIEW_DATA_BUDGET_MS } from "@/lib/server/deadline";
import { compareSuggestLabels } from "@/lib/seo/compare-suggest-i18n";
import { allPopularCities } from "@/lib/seo/compare-popular-suggest";
import { composeMetaDesc } from "@/lib/seo/meta-description";
import { CompareView, type CompareSide } from "@/components/seo/CompareView";
import { Breadcrumb } from "@/components/seo/Breadcrumb";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { ViewProse } from "@/components/seo/ViewProse";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { frInterpolate } from "@/lib/seo/fr-liaison";
import { ps } from "@/lib/seo/i18n-seo-pages";

// Every comparison detail is localizable in all SEO languages — the `cmp.*` copy
// (metaTitle/metaDesc/verdict/tie/faq…) already ships in every language (i18n-extra),
// so the `/<lang>/weather-compare/<pair>` twin reuses those translations via `tstr`
// (no per-view translator batch). Only English is served bare; every other SEO
// language gets a `/<lang>/` variant, hence the predicate excludes "en".
export const hasCompareLocale = (l: string): boolean => l !== "en" && isSeoLang(l);

const round = (n: number) => Math.round(n);
const interp = (s: string, p: Record<string, string>, lang?: string) =>
  lang === "fr" ? frInterpolate(s, p, false) : s.replace(/\{(\w+)\}/g, (_, k) => p[k] ?? "");

// A compare token is either a legacy single city slug ("london") or a country-scoped
// "<countrySlug>_<citySlug>" ("germany_marburg") — the latter disambiguates same-name
// cities (Marburg DE vs Marburg AU) by resolving WITHIN the country.
async function tokenToCity(token: string): Promise<City | null> {
  if (token.includes("_")) {
    const segments = token.split("_").filter(Boolean);
    // "_" alone (or "__") filters down to NOTHING, and an empty segment list is not a lookup the
    // store can answer — see the empty-token guard in parseComparePair for what that costs.
    if (!segments.length) return null;
    return resolveCityServer(segments);
  }
  // A CURATED DESTINATION names its own country, so ask for that place instead of guessing.
  // Without this, /weather-compare/bridgetown-vs-calgary was titled "Portland vs Calgary" —
  // see lib/seo/curated-dest-place for the four slugs and why the store answers them that way.
  // Falls back to the bare lookup if the country-scoped one finds nothing, so a gap in the
  // curated table can never take a page that works today.
  const dest = curatedDestSegments(token);
  if (dest) {
    const hit = await resolveCityServer(dest);
    if (hit) return hit;
  }
  // A LONE COUNTRY SLUG is refused by resolveCityServer on purpose: /heat-stress/germany once
  // matched a same-named hamlet and rendered "Heat stress in Germany, Belarus". But a compare
  // token is a bare city slug by design, and a handful of cities ARE their country — Singapore,
  // Djibouti, Monaco. Those tokens hit that refusal and the whole pair 404'd, while both cities
  // answered 200 on their own pages: 265 of the 10,171 compare URLs in the live sitemap.
  // The refusal's own comment names the remedy — such a city stays reachable at its canonical
  // two-segment URL — so ask for that form rather than give up.
  if (countryCcsFromSlug(token).length > 0) return resolveCityServer([token, token]);
  return resolveCityServer([token]);
}

export async function parseComparePair(slug: string): Promise<[City, City] | null> {
  const parts = slug.split("-vs-");
  if (parts.length !== 2) return null;
  // An EMPTY side is not a place. "-vs-cyprus_limassol" splits into ["", "cyprus_limassol"], and
  // the empty token used to travel all the way to the place store, which answers a segment-less
  // /resolve with 400 — three retries, then PlaceStoreUnavailableError, then a 500. GSC measured
  // 363 such server errors on 2026-08-27, the freshest of them this shape, each one costing
  // Googlebot ~4 s for an error. The URL is bogus either way; 404 is what it should have said all
  // along, and only an unreachable store may 5xx (see resolveCityDbRetrying). The link side of the
  // same bug lives in CompareView.tok().
  if (!parts[0] || !parts[1]) return null;
  // A city compared with itself ("berlin-vs-berlin") rendered a full 200 page whose every row
  // held the same number twice. Reject it here — before the resolve — so the route 404s
  // instead, and no such URL can be linked, crawled or indexed. Both spellings are checked:
  // the raw tokens catch the obvious form, the resolved ids catch two tokens that name the
  // same place ("nyc-vs-new-york-city").
  if (parts[0] === parts[1]) return null;
  const [a, b] = await Promise.all([tokenToCity(parts[0]), tokenToCity(parts[1])]);
  if (!a || !b) return null;
  // City.slug is optional, so comparing slugs would treat two DIFFERENT live-geocoded places
  // (both slug-less) as identical. Compare the coordinate instead.
  if (a.countryCode === b.countryCode && Math.abs(a.lat - b.lat) < 0.01 && Math.abs(a.lon - b.lon) < 0.01) return null;
  return [a, b];
}

/** Are live briefs available for BOTH cities? Used by the metadata thin-content gate so a
 *  comparison that would render only the "data unavailable" placeholder is not indexed. */
async function compareDataAvailable(a: City, b: City): Promise<boolean> {
  try {
    // Unter der Frist: `generateMetadata` laeuft im selben Render, also haengt mit ihr die ganze
    // Seite. Der Ausgang bei Fristablauf ist derselbe wie bei einem fehlgeschlagenen Abruf
    // (`false` → nicht indexieren), und das ist hier auch inhaltlich richtig: ein Vergleich, der
    // nur den Platzhalter rendern kann, soll nicht in den Index. Praktisch aendert es nichts, denn
    // die Einzelfrist von `ssrFetch` liegt weit unter diesem Budget — es verhindert nur, dass der
    // Aufruf ueberhaupt nicht endet.
    const briefs = await withDeadline(
      getBriefsDirect([{ lat: a.lat, lon: a.lon }, { lat: b.lat, lon: b.lon }]),
      VIEW_DATA_BUDGET_MS,
      "cmp:meta-briefs",
    );
    return !!briefs[0] && !!briefs[1];
  } catch {
    return false;
  }
}

export async function compareDetailMetadata(slug: string, lang: PageLang): Promise<Metadata> {
  const pair = await parseComparePair(slug);
  if (!pair) return { title: "Compare weather — not found" };
  const [a, b] = pair;
  const translated = lang !== "en" && hasCompareLocale(lang);
  // Relabel with the natural holiday-destination name ("Mallorca" for palma, "Crete" for irakleion)
  // so the indexable page's title/H1/JSON-LD match real search intent ("Mallorca vs Crete"); falls
  // back to the localized city name for non-holiday places.
  const aLoc = holidayLabel(citySlug(a), lang) ?? localizedCity(a.name, lang, a.countryCode);
  const bLoc = holidayLabel(citySlug(b), lang) ?? localizedCity(b.name, lang, b.countryCode);
  // clampTitle on the FINISHED title, not on the template. The clamp already runs over the
    // locale TABLES (maybeClampTitle), which covers the secondary verticals — but these titles are
    // built by interpolating a place name into a template, and a long place name is exactly what
    // pushes them over. Measured live 01.09.2026 on a 330-URL sample: 13 titles over 70 characters,
    // 6 of them region-qualified city pages. See lib/seo/title-clamp.
    const title = clampTitle(interp(tstr(lang, "cmp.metaTitle"), { a: aLoc, b: bLoc }, lang));
  // Lead with the pair's own geometry — the same paragraph the body renders, and the one thing a
  // comparison can say that no live reading can change (compare-context.ts). Without it every
  // comparison shipped the identical template with two names swapped.
  const description = composeMetaDesc(
    compareContext(lang, { name: aLoc, lat: a.lat, lon: a.lon }, { name: bLoc, lat: b.lat, lon: b.lon }),
    interp(tstr(lang, "cmp.metaDesc"), { a: aLoc, b: bLoc }, lang),
  );
  const cmpImages = ogCityImage(`${aLoc} vs ${bLoc}`, "", translated ? lang : "en", title, { kind: "compare" });
  // Canonicalize EVERY form of an indexable comparison (either order, bare or country-
  // scoped tokens) onto the ONE indexed bare-sorted URL so internal links + the sitemap
  // consolidate to a single page. Showcase pairs stay self-canonical.
  const bareSlug = comparePairSlug(citySlug(a), citySlug(b));
  const indexedSlug = SHOWCASE_PAIRS.includes(slug)
    ? slug
    : SHOWCASE_CANONICAL[bareSlug] ?? ((await isIndexableComparePair(bareSlug)) ? bareSlug : null);
  const enPath = `/weather-compare/${indexedSlug ?? slug}`;
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${enPath}`;
  // Index ONLY the canonical direction. The reverse and any country-scoped form
  // canonicalize to it but are noindex, so a pair is never indexed in both directions.
  let indexThis = indexedSlug != null && slug === indexedSlug;
  if (indexThis && !SKIP_DETAIL_PRERENDER && !(await compareDataAvailable(a, b))) {
    indexThis = false;
  }
  return {
    title,
    description,
    robots: indexThis ? undefined : { index: false, follow: true },
    alternates: indexThis
      ? { canonical, languages: localizedHreflang(enPath, SITE_URL, hasCompareLocale) }
      : { canonical },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[(translated ? lang : "en") as PageLang], type: "website", images: cmpImages },
    twitter: { card: "summary_large_image", title, description, images: cmpImages },
  };
}

export async function CompareDetailView({ slug, lang }: { slug: string; lang: PageLang }) {
  const pair = await parseComparePair(slug);
  if (!pair) notFound();
  const [a, b] = pair;
  const translated = lang !== "en" && hasCompareLocale(lang);
  const prefix = translated ? `/${lang}` : "";
  const inLanguage = translated ? lang : "en";
  // Relabel with the natural holiday-destination name ("Mallorca" for palma, "Crete" for irakleion)
  // so the indexable page's title/H1/JSON-LD match real search intent ("Mallorca vs Crete"); falls
  // back to the localized city name for non-holiday places.
  const aLoc = holidayLabel(citySlug(a), lang) ?? localizedCity(a.name, lang, a.countryCode);
  const bLoc = holidayLabel(citySlug(b), lang) ?? localizedCity(b.name, lang, b.countryCode);
  const viewLang = translated ? lang : undefined; // undefined → CompareView follows client locale (EN base)

  // FOUR network stages need nothing from each other — each one is reachable from the pair
  // alone: the parent-city reverse-geocodes, the bundled brief, the two climate normals and the
  // country's top cities. Until 06.10.2026 only the first was hoisted and the other three ran one
  // behind the other, so a cold page paid their SUM. Measured cold at the production proxy on
  // 04.10.2026: kyoto-vs-tokyo 24,7 s, copenhagen-vs-stockholm 22,5 s, and milan-vs-rome died as
  // a 504 at 60 s before any of it mattered. Warm the same page is 0,2-0,3 s, so this cost falls
  // once per ISR window and pair — which is exactly the crawl that decides whether the pair gets
  // indexed. Started HERE and awaited where each is first needed, the cold path costs the LONGEST
  // of the four instead of the total.
  // Jede der vier Stufen steht unter dem GESAMTBUDGET der Ansicht (VIEW_DATA_BUDGET_MS), nicht
  // nur unter der Einzelfrist ihres Abrufs: eine Kette einzeln gedeckelter, aber langsamer
  // Schritte addiert sich sonst zu einer Zahl, die keiner der Deckel erlaubt haette — und bis zum
  // 08.10.2026 band keiner dieser Deckel den Aufruf ueberhaupt, solange Nexts Ersatz-`fetch`
  // davor noch Cache-Arbeit verrichtete (lib/server/deadline.ts). Der Ersatzwert jeder Stufe ist
  // derselbe, den sie bei einem fehlgeschlagenen Abruf schon immer geliefert hat, also greift die
  // vorhandene Degradierung unveraendert.
  const revPromise = withDeadlineOr(
    Promise.all([
      reverseGeocodeDirect(a.lat, a.lon),
      reverseGeocodeDirect(b.lat, b.lon),
    ]).catch(() => [null, null] as [null, null]),
    VIEW_DATA_BUDGET_MS,
    [null, null] as [null, null],
    "cmp:reverse",
  );
  // Monthly climate normals for the "When to go?" (Wann & Wo) month-by-month comparison — the SEO
  // long-tail Weathervio is uniquely placed to own ("Wo ist es im November wärmer: Mallorca oder
  // Teneriffa?"). Cached + best-effort; the section only renders when BOTH places have real data.
  const climYear = new Date().getUTCFullYear();
  const climPromise = withDeadlineOr(
    Promise.all([
      getClimateDirectCached(a.lat, a.lon, climYear).catch(() => null),
      getClimateDirectCached(b.lat, b.lon, climYear).catch(() => null),
    ]),
    VIEW_DATA_BUDGET_MS,
    [null, null] as [null, null],
    "cmp:climate",
  );
  // Major cities of the PRIMARY city's country (population-ranked) for the third suggestion list,
  // and the indexed slug each of its pills may link to. These two DO chain onto each other, but
  // onto nothing above — so the pair runs alongside the brief instead of behind it. Computed
  // server-side so the place dataset never reaches the client.
  const suggestPromise = (async () => {
    const skip = new Set([a.name.toLowerCase(), b.name.toLowerCase()]);
    const seen = new Set<string>();
    const countryCities: Array<[string, string]> = [];
    for (const c of await topCitiesOf(a.countryCode, 30)) {
      const k = c.name.toLowerCase();
      if (skip.has(k) || seen.has(k)) continue;
      seen.add(k);
      countryCities.push([c.name, c.countryCode]);
      if (countryCities.length >= 14) break;
    }
    // Where each suggestion pill may link: the pair's INDEXED slug, resolved with the same rule
    // the target page applies to itself. Pairs without one are left out and their pill does not
    // render — the country-scoped links CompareView used to build were noindex on every page.
    // See lib/seo/compare-suggest-targets.ts.
    const suggestTargets = await compareSuggestTargets(a, [...countryCities, ...allPopularCities()]);
    return { countryCities, suggestTargets };
  })();
  // Unter derselben Frist, mit den leeren Vorschlagslisten als Ersatz. Das frueher hier noetige
  // `void suggestPromise.catch(() => {})` ist entfallen: ein eifrig gestartetes Versprechen, das
  // der Kein-Daten-Zweig weiter unten nie abwartet, meldete eine unhandled rejection und nahm den
  // Render mit — `withDeadlineOr` lehnt nie ab, es loest auf den Ersatzwert auf.
  const suggestBounded = withDeadlineOr(
    suggestPromise,
    VIEW_DATA_BUDGET_MS,
    { countryCities: [] as Array<[string, string]>, suggestTargets: {} as Record<string, string> },
    "cmp:suggest",
  );

  let briefs: Awaited<ReturnType<typeof getBriefsDirect>> = [];
  try {
    briefs = await withDeadline(
      getBriefsDirect([{ lat: a.lat, lon: a.lon }, { lat: b.lat, lon: b.lon }]),
      VIEW_DATA_BUDGET_MS,
      "cmp:briefs",
    );
  } catch {
    briefs = [];
  }
  const [ba, bb] = briefs;

  const [climA, climB] = await climPromise;
  const monthly = climA && climB && hasClimateData(climA) && hasClimateData(climB)
    ? { aTemp: climA.monthlyTempNormal, aPrecip: climA.monthlyPrecipNormal, bTemp: climB.monthlyTempNormal, bPrecip: climB.monthlyPrecipNormal }
    : null;

  // The one thing a comparison can say that neither city page can, and that no live reading can
  // change: how the two places sit relative to each other and to the sun. See compare-context.ts.
  const compareGeometry = compareContext(inLanguage as PageLang, { name: aLoc, lat: a.lat, lon: a.lon }, { name: bLoc, lat: b.lat, lon: b.lon });
  // …and what their thirty-year normals say about each other. The month table below already has
  // this data; here it is READ — annual gap, continentality, where the rain sits in the year —
  // and the two most telling facts for THIS pair are the ones that get written. Which facts those
  // are differs from pair to pair, which is the point: see compare-climate-facts.ts.
  const climateStory = monthly
    ? compareClimateParagraph(
        inLanguage as PageLang,
        { name: aLoc, lat: a.lat, temp: monthly.aTemp, precip: monthly.aPrecip },
        { name: bLoc, lat: b.lat, temp: monthly.bTemp, precip: monthly.bPrecip },
      )
    : null;


  if (!ba || !bb) {
    const home = tstr(lang, "nav.home");
    return (
      <div className="space-y-4 pb-6">
        <SetPagePlace name={a.name} countryCode={a.countryCode} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript([
            trailLd([
              { name: home, url: `${prefix}/` },
              { name: hubStrings(lang)("cmp.crumb"), url: `${prefix}/weather-compare` },
              { name: `${aLoc} vs ${bLoc}`, url: `${prefix}/weather-compare/${slug}` },
            ]),
            webPageLd({ path: `${prefix}/weather-compare/${slug}`, name: `${aLoc} vs ${bLoc}`, description: interp(tstr(lang, "cmp.metaDesc"), { a: aLoc, b: bLoc }, lang), dateModified: new Date().toISOString(), inLanguage }),
          ]) }}
        />
        {/* Derselbe Pfad und derselbe Baustein wie auf der gelungenen Seite — auch der
            Ausfallzweig fuehrt zum Hub zurueck, und gerade er sollte es. */}
        <Breadcrumb
          ariaLabel={ps(lang, "common.breadcrumb")}
          items={[
            { label: home, href: `${prefix}/` },
            { label: hubStrings(lang)("cmp.crumb"), href: `${prefix}/weather-compare` },
            { label: `${aLoc} vs ${bLoc}` },
          ]}
        />
        <h1 className="text-2xl font-semibold tracking-tight text-ink text-balance hyphens-auto break-words sm:text-3xl">{aLoc} vs {bLoc}</h1>
        <p className="text-sm text-ink-dim">{tstr(lang, "cmp.unavailable")}</p>
        <div className="flex gap-2">
          <Link href={cityPath(a)} className="chip">{aLoc}</Link>
          <Link href={cityPath(b)} className="chip">{bLoc}</Link>
        </div>
        {/* Was AUCH OHNE Live-Daten gilt, stand hier bisher nicht: die Geometrie des Paares
            (Entfernung, Breitengrad-Abstand, Halbkugel) und was die dreissigjährigen Normale der
            beiden übereinander sagen. Beides ist reine Rechnung aus Koordinaten und Klimamittel
            — es war schon da, der Zweig hat es nur weggeworfen und den Leser mit einem Satz
            „gerade nicht verfügbar" und zwei Chips stehen lassen. */}
        <ViewProse paragraphs={[compareGeometry, climateStory]} />
      </div>
    );
  }

  const sa = weatherScore(ba);
  const sb = weatherScore(bb);

  // Parent city for a district / surrounding so it's clear WHICH same-name place is compared.
  const [ra, rb] = await revPromise;
  const parentOf = (city: City, rev: Awaited<ReturnType<typeof reverseGeocodeDirect>>): string | undefined => {
    const p = (rev?.city || rev?.locality || "").trim();
    if (!p) return undefined;
    const nl = city.name.toLowerCase(), pl = p.toLowerCase();
    if (pl === nl || nl.includes(pl) || pl.includes(nl)) return undefined;
    return canonicalCityName(p, { admin1: rev?.principalSubdivision, countryCode: city.countryCode, lon: city.lon });
  };

  const mkSide = (city: City, brief: typeof ba, score: number, context?: string): CompareSide => ({
    name: holidayLabel(citySlug(city), lang) ?? city.name, context, countryCode: city.countryCode, country: countryName(city.countryCode), path: cityPath(city), slug: city.slug,
    temp: brief.temperature, apparent: brief.apparentTemperature, tempMax: brief.tempMax, tempMin: brief.tempMin,
    code: brief.weatherCode, precip: brief.precipProbMax, wind: brief.windSpeed, humidity: brief.humidity, cloud: brief.cloudCover, uv: brief.uvIndexMax, score,
    // Resolved HERE rather than in the view: a zone's offset changes at a DST boundary, and two
    // sides computing it at slightly different instants would disagree for that hour.
    utcOffsetHours: utcOffsetHours(brief.timezone) ?? undefined,
  });

  // Localized FAQ for the JSON-LD — matches what the /<lang>/ page (and a crawler requesting
  // it) renders. The `< 4` tie threshold is CompareView's, and has to stay in step with it.
  const winner = Math.abs(sa - sb) < 4 ? null : sa > sb ? { loc: aLoc, city: a } : { loc: bLoc, city: b };
  // Must mirror CompareView's rendered FAQ one-to-one (same four questions, same branch
  // choices) — the FAQPage node may only list what the page actually shows.
  // The same lookup the view uses, only server-side: the strings live in i18n-extra now, so
  // the 34-language tables no longer travel in the client bundle.
  const tr = (key: string) => tstr(lang, key);
  const fq = compareFaq(tr);
  const degC = (v: number) => `${round(v)} °C`;
  const clockRaw = clockGap(aLoc, utcOffsetHours(ba.timezone), bLoc, utcOffsetHours(bb.timezone));
  const howClock = clockRaw ? { ...clockRaw, hours: formatHours(clockRaw.hours, inLanguage) } : null;
  const faqs = [
    {
      q: interp(fq.qBetter, { a: aLoc, b: bLoc }, lang),
      // Same builders as the rendered page — the FAQPage node may only list what the page shows.
      a: compareBetterAnswer(
        tr,
        { label: aLoc, score: String(sa), condition: localizedCondition(ba.weatherCode, inLanguage) },
        { label: bLoc, score: String(sb), condition: localizedCondition(bb.weatherCode, inLanguage) },
        winner ? winner.city === a : null,
      ),
    },
    {
      q: interp(fq.qTemp, { a: aLoc, b: bLoc }, lang),
      a: compareTempAnswer(
        tr,
        { label: aLoc, temp: ba.temperature, apparent: ba.apparentTemperature },
        { label: bLoc, temp: bb.temperature, apparent: bb.apparentTemperature },
        degC,
      ),
    },
    {
      q: interp(fq.qHow, { a: aLoc, b: bLoc }, lang),
      // Same builder as the rendered page, so the FAQPage node cannot state a different method —
      // or a different "widest gap" — from the paragraph the reader sees.
      a: compareHowAnswer(
        tr,
        { label: aLoc, temp: ba.temperature, precip: ba.precipProbMax, wind: ba.windSpeed, humidity: ba.humidity, uv: ba.uvIndexMax },
        { label: bLoc, temp: bb.temperature, precip: bb.precipProbMax, wind: bb.windSpeed, humidity: bb.humidity, uv: bb.uvIndexMax },
        { temp: tstr(lang, "cmp.temperature"), rain: tstr(lang, "cmp.rain"), wind: tstr(lang, "m.wind"), humidity: tstr(lang, "m.humidity"), uv: tstr(lang, "m.uvIndex") },
        { temp: degC, pct: (v) => fmtPercent(round(v), inLanguage), wind: (v) => `${round(v)} km/h`, num: (v) => String(round(v)) },
        howClock,
      ),
    },
    { q: interp(fq.qWhen, { a: aLoc, b: bLoc }, lang), a: interp(fq.aWhen, { a: aLoc, b: bLoc }, lang) },
    // The "key questions" block, which the page has always rendered and the FAQPage node has
    // always omitted: four questions were advertised where nine were shown. Same builder as
    // CompareView, so the two cannot describe different pages. Metric units, like degC above —
    // the structured data states one canonical unit rather than the reader's preference.
    ...compareQaItems(tr, inLanguage, "metric",
      { label: aLoc, temp: ba.temperature, precip: ba.precipProbMax, wind: ba.windSpeed, uv: ba.uvIndexMax, humidity: ba.humidity, score: sa },
      { label: bLoc, temp: bb.temperature, precip: bb.precipProbMax, wind: bb.windSpeed, uv: bb.uvIndexMax, humidity: bb.humidity, score: sb },
    ).items,
  ];
  const ld = jsonLdScript([
    // Dieselben drei Sprossen, die die Seite sichtbar zeigt — ein BreadcrumbList-Knoten darf
    // keinen anderen Pfad behaupten als die Krume darueber.
    trailLd([
      { name: tstr(lang, "nav.home"), url: `${prefix}/` },
      { name: hubStrings(lang)("cmp.crumb"), url: `${prefix}/weather-compare` },
      { name: `${aLoc} vs ${bLoc}`, url: `${prefix}/weather-compare/${slug}` },
    ]),
    webPageLd({ path: `${prefix}/weather-compare/${slug}`, name: `${aLoc} vs ${bLoc}`, description: interp(tstr(lang, "cmp.metaDesc"), { a: aLoc, b: bLoc }, lang), dateModified: new Date().toISOString(), inLanguage }),
    faqLd(faqs),
  ]);

  const { countryCities, suggestTargets } = await suggestBounded;

  // Ad monetizability mirrors the page's own index decision (compareDetailMetadata):
  // only the canonical showcase/indexable pair carries ads; the reverse direction,
  // country-scoped forms and non-curated pairs are noindex → ad-free. Data is known
  // available here (the !ba||!bb branch returned above).
  const adBareSlug = comparePairSlug(citySlug(a), citySlug(b));
  const adIndexedSlug = SHOWCASE_PAIRS.includes(slug)
    ? slug
    : SHOWCASE_CANONICAL[adBareSlug] ?? ((await isIndexableComparePair(adBareSlug)) ? adBareSlug : null);
  const compareIndexable = adIndexedSlug != null && slug === adIndexedSlug;

  // "Urlaubsvergleiche" — the hybrid holiday-comparison strip now lives INSIDE CompareView,
  // rendered BEFORE the FAQ. The server pre-samples a seeded 20 (crawlable); the client
  // re-shuffles a fresh 20 on mount so the list changes on every visit. The full pool ships so
  // the client can resample.
  //
  // The seed mixes the PAIR with the ISR bucket. It used to be the bucket alone, which meant
  // every comparison rendered in the same half hour served the identical 20 links: measured live
  // on 26.08.2026, all 123 sampled pages shipped one and the same link set — 20 identical
  // outbound links on 30,000 URLs. Mixing in the pair keeps the per-bucket rotation (Google
  // still discovers the whole ≤150 pool over time) while making the block differ page by page.
  // Labels localized here when the page renders a fixed language; the untranslated (EN base) form
  // follows the client locale, which only the client knows, and keeps the registry labels.
  const holidayPool = viewLang ? localizeHolidayPairs(holidayTopPool(), viewLang) : holidayTopPool();
  const holidayInitial = sampleHolidayCompare(holidayPool, 6, stableHash(slug) + isrRotationSeed());
  // The "Top comparisons" heading, per language, computed HERE and handed down: the hub dictionary
  // it lives in carries all 34 languages (~350 KB) and must not ride into the client bundle for one
  // short string. CompareView picks the entry for the locale it actually renders in.
  const popularLabels = Object.fromEntries(["en", ...TRANSLATION_LANGS].map((l) => [l, hubStrings(l)("cmp.popularTitle")]));
  // Dieselbe Ueberlegung fuer die beiden Ueberschriften der Vorschlagskarte: `compareSuggestLabels`
  // fuehrt 34 Sprachen, und die Ansicht ist eine Client-Komponente. Zwei kurze Zeichenketten je
  // Sprache reisen als Daten, die Tabelle bleibt auf dem Server.
  const sectionLabels = Object.fromEntries(["en", ...TRANSLATION_LANGS].map((l) => {
    const x = compareSuggestLabels(l);
    return [l, { weather: x.weather, holiday: x.holiday, crumb: hubStrings(l)("cmp.crumb") }];
  }));

  return (
    <AdsAllowedProvider value={compareIndexable}>
    <>
      <SetPagePlace name={a.name} countryCode={a.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      {/* Evergreen comparison geometry — distance, latitude gap, hemisphere and the seasonal
          swing that follows from them — followed by what the two climate normals say about each
          other. Computed here on the server and handed to CompareView, which renders it as the
          prose card right before the FAQ (it used to open the page, above the breadcrumb). */}
      <CompareView a={mkSide(a, ba, sa, parentOf(a, ra))} b={mkSide(b, bb, sb, parentOf(b, rb))} countryCities={countryCities} suggestTargets={suggestTargets} lang={viewLang} holidayPool={holidayPool} holidayInitial={holidayInitial} popularLabels={popularLabels} sectionLabels={sectionLabels} monthly={monthly} prose={[compareGeometry, climateStory]} />
      <FreshnessNote lang={inLanguage} />
    </>
    </AdsAllowedProvider>
  );
}
