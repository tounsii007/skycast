import { svCityCopy } from "@/lib/seo/sv-city-copy";
import { ViewTitle } from "@/components/shell/ViewTitle";
import { composeMetaDesc } from "@/lib/seo/meta-description";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { viewPath, withLangPrefix } from "@/lib/seo/view-path";
import { resolveCityLooseAny } from "@/lib/seo/resolve-city-server";
import { getClimateCached, getClimateProbeCached } from "@/lib/seo/climate-cached";
import { gateHasData } from "@/lib/seo/data-probe";
import { hasClimateData } from "@/lib/seo/climate-quality";
import { baselineLabel, type ClimateRecord } from "@/lib/climate";
import type { City } from "@/lib/world-cities";
import { tempColor, fmtNum } from "@/lib/units";
import { ACCENTS } from "@/lib/colors";
import { SITE_URL } from "@/lib/site";
import { BCP47, isRtlLang, localizedHreflang, OG_LOCALE, type PageLang } from "@/lib/seo/i18n-seo";
import { hasClimateCityLocale } from "@/lib/seo/climate-city-i18n";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { ogCityImage } from "@/lib/seo/og-url";
import { trailLd, placeLd, webPageLd, faqLd, datasetLd, jsonLdScript } from "@/lib/seo/jsonld";
import { dsVars } from "@/lib/seo/dataset-variables";
import { cityDataRobotsLang, citySecondaryIndexableLang } from "@/lib/seo/robots";
import { cityMoreForLinks } from "@/lib/seo/city-vertical-links";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { climateCityParagraph } from "@/lib/seo/climate-city-facts";
import { FaqList } from "@/components/seo/FaqList";
import { ViewProse } from "@/components/seo/ViewProse";
import { NearbyInView } from "@/components/seo/NearbyInView";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { AdsAllowedProvider } from "@/lib/ads/AdsAllowedContext";
import { AnimatedBars } from "@/components/seo/AnimatedBars";
import { WarmingStripes } from "@/components/seo/WarmingStripes";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { placeLabels } from "@/lib/seo/ld-place-labels";
import { monthName } from "@/lib/seo/month-name";
import { dtf } from "@/lib/intl-cache";
import { labelSep } from "@/lib/i18n-punctuation";
import { deCityCopy, deVerticalLead, deViewTitle, deViewH1 } from "@/lib/seo/de-city-copy";
import { alpineCityCopy, alpineViewTitle } from "@/lib/seo/alpine-city-copy";
import { frCityCopy } from "@/lib/seo/fr-city-copy";
import { daCityCopy, daViewTitle } from "@/lib/seo/da-city-copy";
import { maghrebCityCopy } from "@/lib/seo/maghreb-city-copy";
import { nlCityCopy } from "@/lib/seo/nl-city-copy";
import { fiCityCopy } from "@/lib/seo/fi-city-copy";
import { plCityCopy, plViewTitle } from "@/lib/seo/pl-city-copy";
import { ruViewTitle } from "@/lib/seo/ru-city-copy";
import { jaCityCopy } from "@/lib/seo/ja-city-copy";
import { ptCityCopy } from "@/lib/seo/pt-city-copy";
import { brCityCopy } from "@/lib/seo/br-city-copy";
import { lusoCityCopy } from "@/lib/seo/lusofonia-city-copy";
import { itCityCopy, itViewTitle } from "@/lib/seo/it-city-copy";
import { esCityCopy } from "@/lib/seo/es-city-copy";
import { elCityCopy } from "@/lib/seo/el-city-copy";
import { trCityCopy } from "@/lib/seo/tr-city-copy";
import { ruCityCopy } from "@/lib/seo/ru-city-copy";
import { usCityCopy } from "@/lib/seo/us-city-copy";
import { gbCityCopy } from "@/lib/seo/gb-city-copy";
import { gbViewTitle } from "@/lib/seo/gb-city-copy";
import { usViewTitle } from "@/lib/seo/us-city-copy";
import { capitalCityCopy, capitalViewTitle } from "@/lib/seo/capital-city-copy";
import { naCityCopy, naViewTitle } from "@/lib/seo/nafrica-en-city-copy";
import { auCityCopy, auViewTitle } from "@/lib/seo/au-city-copy";

const round = (n: number) => Math.round(n);
const monthsShort = (bcp: string) => Array.from({ length: 12 }, (_, m) => monthName(bcp, m, "short"));
const monthsLong = (bcp: string) => Array.from({ length: 12 }, (_, m) => monthName(bcp, m, "long"));
const fmtDateLoc = (iso: string, bcp: string) => dtf(bcp, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

/** A place's canonical path in `view`, already carrying the page language — the exact shape every
 *  link and every JSON-LD node here needs. `null` propagates from viewPath: a place with no
 *  publishable slug gets no link at all, never a path with a hole where its slug should be. */
const pathIn = (view: string, place: City, lang: PageLang, sub?: string): string | null => {
  const p = viewPath(view, place, sub);
  return p && withLangPrefix(p, lang);
};

/**
 * Robots for a place whose canonical URL we cannot name.
 *
 * viewPath() answers null when the resolved place carries no publishable slug — the shape that put
 * `https://weathervio.com/climate/`, the HUB, into /climate/369490429's canonical tag on
 * 29.08.2026, because slugify("桂城街道") is the empty string (732,909 inhabitants, indexable, in
 * the sitemap, pointing at a directory page). Every canonical we could still emit there names
 * SOMEONE ELSE's page, so this page names none and leaves the index; `follow` keeps it a normal,
 * crawlable page for the visitor already on it. Not a 404 — the place, its ERA5 series and the
 * resolver hit are all real, only the URL is unstateable. Unreachable on stored data (all
 * 7,391,669 place rows carry a slug matching ^[a-z0-9][a-z0-9-]*$, counted 29.08.2026); this is
 * the guard for a LIVE-GEOCODED place, which has no slug column behind it at all.
 */
const NO_URL_ROBOTS: Metadata["robots"] = { index: false, follow: true };

/** Page metadata for /climate/<city> in `lang`. Indexable pages emit a gated hreflang cluster; a
 *  language with no native copy canonicalises onto the English URL (hasClimateCityLocale). */
export async function climateCityMetadata(slug: string, lang: PageLang): Promise<Metadata> {
  // Deliberately resolveCityLooseAny, not the bare resolveCityLoose: the bare store lookup has NO
  // recovery chain, so it 404s on everything the other verticals recover — a country slug the store
  // spells differently, a curated travel destination, a reverse-geocoded admin name, and the retired
  // numeric dedup suffix. Measured 28.08.2026 after the v1.23.66 deploy:
  // /weather-history/denmark/avedore-5 and /uv-index/denmark/avedore-5 both answered 200 while
  // /climate/brondbyvester-2 and /climate/frederiksberg-4 stayed 404 — GSC lists exactly those two
  // shapes under "Nicht gefunden (404)". Same lesson as v1.20.37 (faq + outdoor-weather).
  const r = await resolveCityLooseAny([slug]);
  if (!r) return { title: "Climate — location not found" };
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, k, vars);
  const country = localizedCountry(r.city.countryCode, lang, countryName(r.city.countryCode));
  const cityLoc = localizedCity(r.city.name, lang, r.city.countryCode);
  // „Klimatabelle" ist die Suchformel, „Klima von" ist Lexikondeutsch - gemessen am 06.10.2026
  // (siehe de-city-copy, ANSICHT_TITEL.climate). Nur der <title>: der Dataset-Name im JSON-LD
  // beschreibt weiter den Datensatz und muss dem Seitentitel nicht gleichen.
  // Und fuer die Hauptstaedte auf Englisch, aus derselben Art Messung: `climate by month` kam
  // fuer 188 von 221 Hauptstaedten zurueck und `average temperature by month` war die erste
  // Fortsetzung mit Abstand, waehrend der englische Titel "Monthly Averages" sagte und das Land
  // nirgends nannte. Siehe lib/seo/capital-city-copy (capitalViewTitle).
  // E le localita italiane sulla versione italiana: il gabarito italiano diceva «Clima di {city}
  // – medie mensili, record e tendenze», e «medie mensili» vale 0,3 su Google Trends Italia,
  // media di dodici mesi, contro 58,9 di «temperature medie». Quasi duecento volte tanto.
  // Vedi lib/seo/it-city-copy (VISTA_TITOLI.climate).
  // Und die beiden englischen Markt-Schichten, aus derselben Art Messung: `weather by month` ist
  // in BEIDEN 20 von 20 auf Rang 1 — in Grossbritannien und in den Vereinigten Staaten —, waehrend
  // die gemeinsame Vorlage „Monthly Averages, Records & Trends" sagt, was niemand tippt, und der
  // Deckel sie fuer 98 % der Orte beider Mengen beschnitt. Siehe lib/seo/gb-city-copy
  // (gbViewTitle) und lib/seo/us-city-copy (usViewTitle); beide antworten nur auf Englisch.
  const title = gbViewTitle("climate", cityLoc, lang, r.city)
    ?? usViewTitle("climate", cityLoc, lang, r.city)
    ?? alpineViewTitle("climate", cityLoc, lang, r.city)
    ?? deViewTitle("climate", cityLoc, lang, r.city)
    ?? auViewTitle("climate", cityLoc, lang, r.city)
    // Und fuer Aegypten, Libyen, Mauretanien und die Westsahara auf Englisch, wo `weather by
    // month` der STAERKSTE Nebenansichtsbegriff des ganzen Marktes ist: 11 von 20 auf Rang 1 im
    // eigenen Praefixraum und 9 von 12 auf Rang 1 ueber die Monatsorte. Von den zwoelf Praefixen,
    // die fuer diese Schicht gesondet wurden, kamen sieben ueberwiegend LEER zurueck — dieser
    // nicht. Siehe lib/seo/nafrica-en-city-copy (naViewTitle).
    ?? naViewTitle("climate", cityLoc, lang, r.city)
    ?? capitalViewTitle("climate", cityLoc, lang, r.city)
    ?? itViewTitle("climate", cityLoc, lang, r.city)
    // I po polsku, bo „klimat <miasto>" to w polskim wyszukiwaniu KLIMATYZACJA: zapytane dla
    // 22 miast daje `klimatyzacja`, `serwis`, `auto`, `firma`, `sklep`, `restauracja`, a w
    // jednej serii Trendów `klimat` 2,8 przy `temperatura` 41,2. Wspólny szablon mówił
    // „Klimat miasta {c}" — podwójny błąd, bo twierdził jeszcze, że miejsce jest miastem.
    // Patrz lib/seo/pl-city-copy (plViewTitle).
    ?? plViewTitle("climate", cityLoc, lang, r.city)
    // И по-русски, потому что форма запроса — РОДИТЕЛЬНЫЙ падеж: автодополнение даёт
    // «климат москвы», «климат санкт-петербурга», «климат новосибирска», «климат
    // екатеринбурга», «климат челябинска», «климат омска», а общий заголовок ставил город в
    // именительный. Добавка, которую несут семь городов из десяти, — «по месяцам».
    // См. lib/seo/ru-city-copy (ruViewTitle).
    ?? ruViewTitle("climate", cityLoc, lang, r.city)
    // Og på dansk, hvor ordet "klimatabel" slet ikke bærer (tomt i alle fire målte byer) og
    // `klima <by>` alene er overvejende POLITISK — klimaplan, klimatilpasning,
    // klima og miljøforvaltningen. Det, der bærer, er MÅNEDEN. Se lib/seo/da-city-copy.
    ?? daViewTitle("climate", cityLoc, lang, r.city)
    ?? p("climate.city.metaTitle", { city: cityLoc });
  // Wie bei den uebrigen Ansichten: deutscher Ortsabsatz als Lead, sonst unveraendert.
  const description = composeMetaDesc(alpineCityCopy("climate", lang, r.city) ?? deVerticalLead("climate", lang, r.city) ?? itCityCopy("climate", lang, r.city) ?? esCityCopy("climate", lang, r.city) ?? daCityCopy("climate", lang, r.city), p("climate.city.metaDesc", { city: cityLoc, country }));
  // THE path, from the RESOLVED place through the one shared rule (lib/seo/view-path), which takes
  // the store's CANONICAL slug — the curated exonym the sitemap lists. This was
  // `/climate/${slugify(r.city.name)}`, and the request slug never enters it: /climate/munich
  // declared /climate/munchen canonical while the sitemap advertises /climate/munich (same for
  // nuremberg → nurnberg, and every other DACH/exonym city). The hreflang cluster below is built
  // from this same path — 35 entries (x-default + en + 33 languages) — so the wrong URL also went
  // out 35 times as a CRAWL instruction on top of the one canonical.
  const enPath = viewPath("climate", r.city);
  const translated = lang !== "en" && hasClimateCityLocale(lang);
  const canonical = enPath ? `${SITE_URL}${withLangPrefix(enPath, translated ? lang : "en")}` : null;
  const climProbe = await getClimateProbeCached(r.city.lat, r.city.lon, new Date().getUTCFullYear());
  const clim = climProbe.data;
  // gateHasData: a failed fetch must not be read as thin content — it froze a noindex into the
  // ISR entry of pages that were never thin. See lib/seo/data-probe.
  const robots = enPath ? cityDataRobotsLang(r.city, gateHasData(hasClimateData(clim), climProbe), lang) : NO_URL_ROBOTS;
  const images = ogCityImage(cityLoc, country, lang, title, { kind: "climate", cc: r.city.countryCode });
  return {
    title,
    description,
    robots,
    // No canonical at all rather than one that names the hub — see NO_URL_ROBOTS.
    alternates: enPath && canonical
      ? robots
        ? { canonical }
        : { canonical, languages: cityHreflang(localizedHreflang(enPath, SITE_URL, hasClimateCityLocale), r.city) }
      : undefined,
    openGraph: { title, description, ...(canonical ? { url: canonical } : {}), siteName: "Weathervio", locale: OG_LOCALE[(translated ? lang : "en") as PageLang], type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export async function ClimateCityView({ slug, lang }: { slug: string; lang: PageLang }) {
  const r = await resolveCityLooseAny([slug]);
  if (!r) notFound();
  const { city } = r;
  const bcp = BCP47[lang];
  const prefix = lang === "en" ? "" : `/${lang}`;
  const rtl = isRtlLang(lang);
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, k, vars);
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  const cityLoc = localizedCity(city.name, lang, city.countryCode);
  // EINMAL fuer alle vier Stellen: zwei sichtbare Ueberschriften und zwei
  // webPageLd.name. Laufen die auseinander, behauptet der strukturierte Teil etwas
  // anderes als die Seite. Siehe de-city-copy (deViewH1).
  const h1 = deViewH1("climate", cityLoc, country, lang, city)
    ?? p("climate.city.h1", { city: cityLoc, country });
  const num = (n: number, digits = 0) => fmtNum(n, bcp, { maximumFractionDigits: digits });
  const MONTHS_SHORT = monthsShort(bcp);
  const MONTHS_LONG = monthsLong(bcp);

  const year = new Date().getUTCFullYear();
  const clim = await getClimateCached(city.lat, city.lon, year);
  // The three URLs this page names, built ONCE per request from the RESOLVED place by the same rule
  // the canonical uses (lib/seo/view-path) — `slug` is the REQUEST segment and answers on every
  // alias the 17.08. glyph migration left behind, so it must not reach a link either: a page that
  // canonicalises to /climate/munich while linking onward to /best-time-to-visit/munchen just moves
  // the duplicate one hop down. All three are null together (both views take the bare city slug),
  // so a place with no publishable slug simply drops the links instead of pointing at a hub.
  const selfHref = pathIn("climate", city, lang);
  const futureHref = pathIn("climate", city, lang, "future");
  const bestTimeHref = pathIn("best-time-to-visit", city, lang);
  // Same-city cross-links (climate/future · best-time-to-visit) share the 50k gate with this page;
  // link them only where indexable so a sub-threshold (noindex) climate page doesn't chain onward.
  const secondaryIndexable = citySecondaryIndexableLang(city, lang);

  // No ERA5 data → graceful fallback (never a 404 on a transient upstream failure).
  if (!clim || !hasClimateData(clim)) {
    // No self URL ⇒ no breadcrumb leaf and no WebPage node: both would have to name the /climate
    // hub, and the page is noindex there anyway (NO_URL_ROBOTS).
    const fbLd = selfHref
      ? jsonLdScript([
          trailLd([{ name: p("climate.city.home"), url: prefix || "/" }, { name: cityLoc, url: `${prefix}${cityPath(city)}` }, { name: p("climate.city.crumb"), url: selfHref }]),
          placeLd(city, prefix, placeLabels(city, lang)),
          webPageLd({ path: selfHref, name: h1, description: p("climate.city.metaDesc", { city: cityLoc, country }), dateModified: new Date().toISOString(), inLanguage: bcp }),
        ])
      : null;
    return (
      <div dir={rtl ? "rtl" : "ltr"} className="space-y-4 pb-6">
        <SetPagePlace name={city.name} countryCode={city.countryCode} />
        {fbLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: fbLd }} />}
        <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
          <Link href={prefix || "/"} className="crumb-link">{p("climate.city.home")}</Link>
          <span className="mx-1.5">/</span>
          <Link href={`${prefix}${cityPath(city)}`} className="crumb-link">{cityLoc}</Link>
          <span className="mx-1.5">/</span>
          <span className="text-ink-soft">{p("climate.city.crumb")}</span>
        </nav>
        <ViewTitle view="climate" title={h1} summary={p("climate.city.fallbackIntro", { city: cityLoc })} />
        <div className="flex flex-wrap gap-2 suggest-row">
          <Link href={`${prefix}${cityPath(city)}`} className="chip">{p("climate.city.link.forecast")}</Link>
          {bestTimeHref && (
            <Link href={bestTimeHref} className="chip">{p("climate.city.link.bestTime")}</Link>
          )}
        </div>
      </div>
    );
  }

  // Das Etikett des Basiszeitraums steht auf dieser Seite elfmal — einmal gebaut, in der
  // Schreibweise der Seitensprache.
  const baseline = baselineLabel(clim, lang);
  const temps = clim.monthlyTempNormal;
  const valid = temps.map((t, m) => ({ t, m })).filter((x): x is { t: number; m: number } => x.t != null);
  const warmest = valid.reduce((a, b) => (b.t > a.t ? b : a), valid[0]);
  const coolest = valid.reduce((a, b) => (b.t < a.t ? b : a), valid[0]);
  const bars = temps.map((t, m) => ({ label: MONTHS_SHORT[m], value: t != null ? round(t) : 0, color: t != null ? tempColor(t) : "#5b6b8c" }));
  // Die zwoelf Monatsbalken sind die EINZIGE Stelle dieser Seite, an der die Monatswerte stehen -
  // die Rekordkacheln, die Tagesstatistik und die Waermestreifen sagen alle etwas anderes. Ohne
  // diesen Satz fehlt das Klima-Jahr also ganz, statt nur doppelt zu fehlen.
  //
  // Monate ohne Messwert werden uebersprungen: die Balken zeichnen sie als Null, und "Januar:
  // 0 Grad" vorzulesen waere eine Temperaturangabe, wo keine vorliegt.
  const monthlyTempText = valid.length
    ? temps.map((t, m) => (t == null ? null : `${MONTHS_LONG[m]}${labelSep(lang)}${num(round(t))} °C`)).filter(Boolean).join(", ")
    : null;

  const anomaly = clim.annualAnomaly;
  const anomalyText = Number.isFinite(anomaly)
    ? p("climate.city.anomaly", { year, val: num(Math.abs(anomaly), 1), dir: anomaly >= 0 ? p("climate.city.above") : p("climate.city.below"), baseline })
    : "";

  // Reference-year PRECIPITATION anomaly vs the baseline annual total (only for a ~complete year).
  const precipPct = clim.precipAnomalyPct;
  const precipAnomalyText = precipPct != null && clim.refYearPrecip != null
    ? p("climate.city.precipAnomaly", {
        year, mm: num(clim.refYearPrecip), val: num(Math.abs(precipPct)),
        dir: precipPct >= 0 ? p("climate.city.wetter") : p("climate.city.drier"), baseline,
      })
    : "";
  const precipAccent = precipPct != null && precipPct < 0 ? ACCENTS.warn : ACCENTS.info;
  const summary = p("climate.city.summary", {
    city: cityLoc, country,
    warmMonth: MONTHS_LONG[warmest.m], warmT: num(warmest.t),
    coolMonth: MONTHS_LONG[coolest.m], coolT: num(coolest.t),
    anomaly: anomalyText, baseline,
  });

  const records: Array<{ label: string; rec: ClimateRecord | null; unit: string; accent: string }> = [
    { label: p("climate.city.rec.hottest"), rec: clim.warmest, unit: "°C", accent: ACCENTS.bad },
    { label: p("climate.city.rec.coldest"), rec: clim.coldest, unit: "°C", accent: "var(--color-cold)" },
    { label: p("climate.city.rec.wettest"), rec: clim.wettest, unit: " mm", accent: ACCENTS.mod },
    { label: p("climate.city.rec.warmestNight"), rec: clim.warmestNight, unit: "°C", accent: ACCENTS.warn },
  ];

  // Up to three derived sentences about THIS city, at most one per family, silent where the data
  // supports nothing worth saying and in any language without copy. Deliberately blind to every
  // value printed elsewhere on the page — including the trend's slope and span, which appear twice
  // over, so only the FIT of that line is available here. See lib/seo/climate-city-facts.
  // Deutscher Zusatzabsatz, nur für deutsche Orte auf der deutschen Fassung dieser Seite
  // (lib/seo/de-city-copy). Gibt überall sonst undefined zurück; ViewProse verwirft das.
  const deContext = deCityCopy("climate", lang, city);
  // Dansk afsnit, kun for danske steder paa den danske udgave af denne side
  // (lib/seo/da-city-copy). Overalt ellers undefined, og ViewProse kasserer det.
  const daContext = daCityCopy("climate", lang, city);
  // Alpenraum-Zusatzabsatz fuer die Schweiz, Oesterreich und Liechtenstein (lib/seo/alpine-city-copy):
  // Deutsch fuer alle drei, Franzoesisch nur fuer die Schweiz. Die drei fallen durch das deutsche
  // Tor (verlangt DE) wie durch das franzoesische (verlangt FR); hier bekommen sie ihren eigenen.
  // Ueberall sonst undefined, und ViewProse verwirft das.
  const alpineContext = alpineCityCopy("climate", lang, city);
  // English extra paragraph, only for US places on the English version of
  // this page (lib/seo/us-city-copy). Undefined everywhere else, and the
  // caller drops that, so at worst a paragraph is missing.
  const usContext = usCityCopy("climate", lang, city);
  // English paragraph for UK places on the English version of this page only
  // (lib/seo/gb-city-copy). It speaks this view's own MEASURED BRITISH product word, which is
  // not always the American one — "rain radar" rather than "radar", birch and grass rather
  // than ragweed, fourteen days rather than ten — and it names the county and the nation, which
  // every competitor title carries and ours carried nowhere. Undefined everywhere else,
  // including London, which capital-city-copy already owns, and the caller drops that.
  const gbContext = gbCityCopy("climate", lang, city);
  // English paragraph for the world's capitals and the curated world cities, on the English
  // version of this page only (lib/seo/capital-city-copy). It speaks this view's own measured
  // English product word and names the country, which Trends ranks as a primary query modifier
  // ("portugal lisbon weather" at 100). Undefined everywhere else — including US places, which
  // us-city-copy above already owns — and ViewProse drops that.
  const capContext = capitalCityCopy("climate", lang, city);
  // And the same for Egypt, Libya, Mauritania and Western Sahara, on the English page: the
  // paragraph names the governorate or district — which every competitor carries in its title
  // and which appears nowhere on our pages — and the word this view actually owns. The gate is
  // English PLUS one of those four countries, so it cannot fire anywhere else, and the capital
  // layer above keeps Cairo, Tripoli, Nouakchott and Laayoune. See lib/seo/nafrica-en-city-copy.
  const naContext = naCityCopy("climate", lang, city);
  // And the same for Australian places on the English version of this page
  // (lib/seo/au-city-copy). It speaks this view's own MEASURED AUSTRALIAN product word —
  // "bushfire" rather than "wildfire", "flood map", "rain radar" and its loop, "UV rating",
  // "rainfall totals" — and names the state, which every national competitor's title carries
  // and ours carried nowhere. Undefined everywhere else, including the capitals layer's own
  // places, which now refuses Australia; ViewProse drops undefined.
  const auContext = auCityCopy("climate", lang, city);
  // Paragraphe français, uniquement pour les communes françaises sur la version
  // française de cette page (lib/seo/fr-city-copy). undefined partout ailleurs, et
  // l'appelant l'écarte, donc au pire il manque un paragraphe.
  const frContext = frCityCopy("climate", lang, city);
  // Et le paragraphe français des villes du Maghreb, même porte et même raison : langue `fr`
  // ET Maroc, Algérie ou Tunisie. Il nomme la région, la wilaya ou le gouvernorat — l'entité
  // par laquelle ce marché trie ses lieux — et le mot propre à cette vue. Voir
  // lib/seo/maghreb-city-copy. Les deux portes françaises sont disjointes par construction :
  // fr-city-copy exige un territoire français, celle-ci les exclut.
  const maghrebContext = maghrebCityCopy("climate", lang, city);
  const ptContext = ptCityCopy("climate", lang, city);
  const brContext = brCityCopy("climate", lang, city);
  const lusoContext = lusoCityCopy("climate", lang, city);
  // E lo stesso per le localita italiane sulla versione italiana: il paragrafo nomina la
  // regione — l'entita con cui il mercato italiano ordina i luoghi — e parla la parola
  // italiana misurata di questa vista. Vedi lib/seo/it-city-copy.
  const itContext = itCityCopy("climate", lang, city);
  // Nederlandse alinea, uitsluitend voor plaatsen in Nederland op de Nederlandse versie
  // van deze pagina (lib/seo/nl-city-copy). Overal elders undefined, en de aanroeper laat
  // haar dan weg — in het slechtste geval ontbreekt er dus een alinea.
  const nlContext = nlCityCopy("climate", lang, city);
  // Polski akapit, wyłącznie dla polskich miejscowości na polskiej wersji tej strony
  // (lib/seo/pl-city-copy). Wszędzie indziej undefined, a wywołujący wtedy go pomija — w
  // najgorszym razie brakuje więc akapitu, nigdy nie pojawia się akapit błędny.
  const plContext = plCityCopy("climate", lang, city);
  // Finnischer Absatz, nur fuer finnische Orte auf der finnischen Fassung dieser Seite
  // (lib/seo/fi-city-copy). Die gemeinsame finnische Reihe sagt „16 päivän ennuste" — ein
  // Horizontwort, das in NULL von 199 gemessenen Autovervollstaendigungslisten vorkommt;
  // gesucht werden 10 vrk und 15 vrk. undefined ueberall sonst, und ViewProse verwirft das.
  const fiContext = fiCityCopy("climate", lang, city);
  // Y el párrafo español para los municipios españoles, con la misma puerta: lengua `es`
  // Y país ES. Fuera de ahí devuelve undefined y ViewProse lo descarta.
  const esContext = esCityCopy("climate", lang, city);
  // Japanischer Absatz, nur fuer japanische Orte auf der japanischen Fassung
  // (lib/seo/ja-city-copy). Die gemeinsame Vorlage sagte 16日間 — ein Fenster, das in
  // NULL von 132 gemessenen Autovervollstaendigungslisten vorkommt. undefined
  // ueberall sonst, und ViewProse verwirft das.
  const jaContext = jaCityCopy("climate", lang, city);
  // Και το ίδιο για τους ελληνικούς τόπους στην ελληνική έκδοση. Η παράγραφος ηλιακής
  // γεωμετρίας βγαίνει από το γεωγραφικό πλάτος ΜΟΝΟ, άρα δύο πόλεις στον ίδιο παράλληλο
  // έμπαιναν στα αποτελέσματα με την ίδια περίοδο και χωρίς καμία ελληνική λέξη του
  // αντικειμένου. Ο νομός, ο τύπος κλίματος και η λέξη της όψης μπαίνουν από εδώ.
  // undefined σε κάθε άλλη γλώσσα και κάθε άλλη χώρα. Δες lib/seo/el-city-copy.
  const elContext = elCityCopy("climate", lang, city);
  // Und der russische Absatz fuer russische Orte auf der russischen Fassung. Derselbe
  // Grund wie bei den Schwesterschichten und ein eigener dazu: der sonnengeometrische
  // Absatz kommt aus dem BREITENGRAD allein, und 767 von 813 russischen Seiten druckten
  // ihren Ortsnamen ueberdies LATEINISCH. Tor: Sprache `ru` UND Land RU. Siehe
  // lib/seo/ru-city-copy; ueberall sonst undefined, und ViewProse verwirft das.
  const ruContext = ruCityCopy("climate", lang, city);
  // Och den svenska paragrafen, för svenska orter på den svenska versionen av den här sidan
  // (lib/seo/sv-city-copy). Den talar vyns egna MÄTTA svenska produktord — `regnradar`,
  // `pollenprognos` med björkens årscykel i stället för en uppräkning av datalagren,
  // i stället för `klimat`, `soltimmar` med december som det ord marknaden faktiskt lägger
  // till — och den nämner LÄNET, som varje svensk konkurrent bär och som våra sidor inte
  // nämnde någonstans i löpande text. undefined överallt annars, Finland och Åland
  // inräknade, och ViewProse kastar bort det.
  const svContext = svCityCopy("climate", lang, city);
  // Ve Turk yerlerinin Turkce sayfasi. Bu gorunumler bugune kadar enlemden turetilmis
  // ORTAK bir paragrafi tasiyordu — iki sayisi degismis ayni cumle. undefined her baska
  // dil ve ulkede atlanir. Bkz. lib/seo/tr-city-copy.
  const trContext = trCityCopy("climate", lang, city);

  const cityStory = climateCityParagraph(lang, {
    name: cityLoc,
    // `degreeDaysNormal` is deliberately NOT passed. It is period-matched — accumulated only over
    // the calendar months the reference year has so far — so it is a year-to-date figure, not an
    // annual one, and the family that read it has been removed. See climate-city-facts.ts.
    monthlyPrecipNormal: clim.monthlyPrecipNormal,
    biggestSwing: clim.biggestSwing,
    coldestDay: clim.coldestDay,
    trend: clim.trend,
  });

  const td = clim.thresholdNormal;
  const dayStats = [
    { label: p("climate.city.day.hot"), sub: "max ≥ 30 °C", n: td.hot },
    { label: p("climate.city.day.summer"), sub: "max ≥ 25 °C", n: td.summer },
    { label: p("climate.city.day.frost"), sub: "min < 0 °C", n: td.frost },
    { label: p("climate.city.day.tropical"), sub: "min ≥ 20 °C", n: td.tropicalNights },
    { label: p("climate.city.day.ice"), sub: "max < 0 °C", n: td.ice },
  ].filter((d) => d.n >= 1);
  const trend = clim.trend;

  // FAQ — up to six questions, each with a written answer. The first one used to be the page
  // summary verbatim, so the block opened by repeating a paragraph the reader had just passed
  // instead of adding a sentence. Rain and record questions appear only where the data backs
  // them, so an answer is never a template with a gap in it.
  const wetIdx = clim.monthlyPrecipNormal.reduce<number | null>((best, v, i) => (v == null ? best : best == null || v > (clim.monthlyPrecipNormal[best] ?? -1) ? i : best), null);
  const dryIdx = clim.monthlyPrecipNormal.reduce<number | null>((best, v, i) => (v == null ? best : best == null || v < (clim.monthlyPrecipNormal[best] ?? Infinity) ? i : best), null);
  const hasRain = clim.baselinePrecip != null && wetIdx != null && dryIdx != null && wetIdx !== dryIdx;
  const faqs = [
    {
      q: p("climate.city.faq.climateQ", { city: cityLoc }),
      a: p("climate.city.faq.climateA", {
        city: cityLoc, coolMonth: MONTHS_LONG[coolest.m], coolT: num(coolest.t),
        warmMonth: MONTHS_LONG[warmest.m], warmT: num(warmest.t),
        swing: num(Math.abs(warmest.t - coolest.t), 1), baseline,
      }),
    },
    {
      q: p("climate.city.faq.hottestQ", { city: cityLoc }),
      a: p("climate.city.faq.hottestA", {
        city: cityLoc, month: MONTHS_LONG[warmest.m], t: num(warmest.t),
        coolMonth: MONTHS_LONG[coolest.m], coolT: num(coolest.t), baseline,
      }),
    },
    ...(hasRain ? [{
      q: p("climate.city.faq.rainQ", { city: cityLoc }),
      a: p("climate.city.faq.rainA", {
        city: cityLoc, precip: num(clim.baselinePrecip as number), baseline,
        wetMonth: MONTHS_LONG[wetIdx as number], wetMm: num(clim.monthlyPrecipNormal[wetIdx as number] as number),
        dryMonth: MONTHS_LONG[dryIdx as number], dryMm: num(clim.monthlyPrecipNormal[dryIdx as number] as number),
      }),
    }] : []),
    ...(td.hot >= 1 ? [{
      q: p("climate.city.faq.hotDaysQ", { city: cityLoc }),
      a: p("climate.city.faq.hotDaysA", { city: cityLoc, n: num(Math.round(td.hot)), summer: num(Math.round(td.summer)), baseline }),
    }] : []),
    ...(clim.warmest && clim.coldest ? [{
      q: p("climate.city.faq.recordQ", { city: cityLoc }),
      a: p("climate.city.faq.recordA", {
        city: cityLoc, baseline,
        hot: num(clim.warmest.value, 1), hotDate: fmtDateLoc(clim.warmest.date, bcp),
        cold: num(clim.coldest.value, 1), coldDate: fmtDateLoc(clim.coldest.date, bcp),
      }),
    }] : []),
    ...(trend ? [{
      q: p("climate.city.faq.warmerQ", { city: cityLoc }),
      a: p("climate.city.faq.warmerA", { city: cityLoc, firstYear: trend.firstYear, slope: num(trend.slopePerDecade, 2), total: num(trend.totalChange, 1) }),
    }] : []),
  ];
  // One stamp for the whole document — the WebPage and Dataset nodes each minted their own, so the
  // two nodes of a single page could disagree by a millisecond.
  const dateModified = new Date().toISOString();
  // Same rule as the fallback branch: without a self URL the breadcrumb leaf, the WebPage and the
  // Dataset would all have to name the /climate hub. Place + FAQ carry no path, so they still ship.
  const ld = selfHref
    ? jsonLdScript([
        trailLd([{ name: p("climate.city.home"), url: prefix || "/" }, { name: cityLoc, url: `${prefix}${cityPath(city)}` }, { name: p("climate.city.crumb"), url: selfHref }]),
        placeLd(city, prefix, placeLabels(city, lang)),
        webPageLd({ path: selfHref, name: h1, description: p("climate.city.metaDesc", { city: cityLoc, country }), dateModified, inLanguage: bcp }),
        datasetLd({
          name: p("climate.city.metaTitle", { city: cityLoc }),
          description: p("climate.city.metaDesc", { city: cityLoc, country }),
          path: selfHref,
          temporalCoverage: "P10Y",
          spatialPlace: `${cityLoc}, ${country}`,
          variables: dsVars(lang, ["Average air temperature (°C)", "Monthly precipitation (mm)"]),
          dateModified,
          inLanguage: bcp,
        }),
        faqLd(faqs),
      ])
    : jsonLdScript([placeLd(city, prefix, placeLabels(city, lang)), faqLd(faqs)]);

  return (
    <AdsAllowedProvider value={secondaryIndexable}>
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-4 pb-6">
      <SetPagePlace name={city.name} countryCode={city.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="crumb-link">{p("climate.city.home")}</Link>
        <span className="mx-1.5">/</span>
        <Link href={`${prefix}${cityPath(city)}`} className="crumb-link">{cityLoc}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{p("climate.city.crumb")}</span>
      </nav>

      <ViewTitle view="climate" title={h1} summary={summary} />

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{p("climate.city.avgMonthly")}</h2>
        <div className="mt-3"><AnimatedBars bars={bars} unit="°" height={72} /></div>
        {/* Die einzige Stelle der Seite, an der die zwoelf Monatswerte stehen. */}
        {monthlyTempText && <p className="sr-only">{monthlyTempText}</p>}
      </section>

      {precipAnomalyText && precipPct != null && (
        <section className="rounded-3xl glass p-5" aria-labelledby="climate-city-view-precip-heading">
          <h2 id="climate-city-view-precip-heading" className="text-sm font-semibold text-ink">{p("climate.city.precipHeading")}</h2>
          <div className="mt-3 flex items-center gap-4">
            <div className="tnum shrink-0 text-3xl font-bold" style={{ color: precipAccent }}>
              {precipPct >= 0 ? "+" : "−"}{num(Math.abs(precipPct))}%
            </div>
            <div className="min-w-0">
              <p className="text-sm text-ink-soft">{precipAnomalyText}</p>
              {clim.baselinePrecip != null && (
                <p className="mt-0.5 text-[11px] text-ink-dim">{p("climate.city.precipNormal", { baseline, mm: num(clim.baselinePrecip) })}</p>
              )}
            </div>
          </div>
        </section>
      )}

      <section className="rounded-3xl glass p-5" aria-labelledby="climate-city-view-records">
        <h2 id="climate-city-view-records" className="text-sm font-semibold text-ink">{p("climate.city.records")}</h2>
        <dl className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {records.map(({ label, rec, unit, accent }) => (
            <div key={label} className="inset-surface rounded-2xl px-3 py-3">
              <dt className="text-[11px] font-medium text-ink-dim">{label}</dt>
              {rec ? (
                <>
                  <dd className="tnum mt-1 text-lg font-semibold" style={{ color: accent }}>{num(rec.value)}{unit}</dd>
                  <dd className="text-[10px] text-ink-dim">{fmtDateLoc(rec.date, bcp)}</dd>
                </>
              ) : (<dd className="mt-1 text-sm text-ink-dim">—</dd>)}
            </div>
          ))}
        </dl>
      </section>

      {dayStats.length > 0 && (
        <section className="rounded-3xl glass p-5" aria-labelledby="climate-city-view-typical-year">
          <h2 id="climate-city-view-typical-year" className="text-sm font-semibold text-ink">{p("climate.city.typicalYear", { city: cityLoc })}</h2>
          <p className="mt-1 text-sm text-ink-soft">{p("climate.city.typicalIntro", { baseline })}</p>
          <dl className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {dayStats.map((d) => (
              <div key={d.label} className="inset-surface rounded-2xl p-3">
                <dt className="text-[11px] font-medium text-ink-dim">{d.label}</dt>
                <dd className="tnum mt-0.5 text-xl font-bold text-ink">{num(Math.round(d.n))}<span className="ms-1 text-xs font-normal text-ink-dim">{p("climate.city.perYear")}</span></dd>
                <dd className="text-[11px] text-ink-soft">{d.sub}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {trend && (
        <section className="rounded-3xl glass p-5" aria-labelledby="climate-city-view-warming-trend">
          <h2 id="climate-city-view-warming-trend" className="text-sm font-semibold text-ink">{p("climate.city.warmingTrend")}</h2>
          {trend.annualMeans.length > 2 && (
            <div className="mt-3">
              <WarmingStripes stripes={trend.annualMeans} ariaLabel={p("climate.city.warmingTrend")} firstLabel={String(trend.firstYear)} lastLabel={String(trend.lastYear)} tag={bcp} />
            </div>
          )}
          <p className="mt-3 text-sm text-ink-soft">
            {p("climate.city.trend", { city: cityLoc, firstYear: trend.firstYear, slope: `${trend.slopePerDecade >= 0 ? "+" : ""}${num(trend.slopePerDecade, 2)}`, total: `${trend.totalChange >= 0 ? "+" : ""}${num(trend.totalChange, 1)}`, years: trend.lastYear - trend.firstYear, lastYear: trend.lastYear })}
          </p>
          {secondaryIndexable && futureHref && (
            <Link href={futureHref} className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-veil px-3.5 py-1.5 text-xs font-semibold text-ink ring-1 ring-veil-strong transition hover:bg-veil-strong">
              {p("climate.city.projected", { city: cityLoc })}
            </Link>
          )}
        </section>
      )}

      <section className="rounded-3xl glass p-5" aria-labelledby="climate-city-view-how-calc">
        <h2 id="climate-city-view-how-calc" className="text-sm font-semibold text-ink">{p("climate.city.howCalc")}</h2>
        <p className="mt-1 text-sm text-ink-soft">{p("climate.city.methodology", { baseline })}</p>
      </section>

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{p("climate.city.moreFor", { city: cityLoc })}</h2>
        <div className="mt-3 flex flex-wrap gap-2 suggest-row">
          {/* The 2050 projection is this page's own continuation and has no entry in the shared
              cluster (it is a sub-page of /climate, not a sibling vertical), so it leads. */}
          {secondaryIndexable && futureHref && (
            <Link href={futureHref} className="chip">{p("climate.city.link.change2050")}</Link>
          )}
          {cityMoreForLinks(city, lang, "climate").map((l) => (
            <Link key={l.view} href={l.href} className="chip">{l.label}</Link>
          ))}
        </div>
      </section>
      {/* Each neighbour's climate URL comes from ITS OWN place record, by the same rule as this
          page's canonical — the strip used to link `/climate/${slugify(name)}`, so a Munich page
          sent Googlebot to /climate/munchen, an alias the sitemap does not list and this very fix
          canonicalises away. `indexable` is the component's own default gate plus the path check:
          it runs on every candidate, so a place that cannot name a URL leaves the strip BEFORE
          hrefFor is asked for one (which is what makes the assertion below sound). */}
      <NearbyInView
        city={city}
        lang={lang}
        indexable={(c) => citySecondaryIndexableLang(c, lang) && viewPath("climate", c) !== null}
        hrefFor={(c) => pathIn("climate", c, lang)!}
      />
      <AdInArticle />
      {/* This place's own paragraphs, moved here from under the hero (v1.26.11): see ViewProse. */}
      <ViewProse paragraphs={[cityStory, deContext, alpineContext, usContext, gbContext, frContext, maghrebContext, ptContext, brContext, lusoContext, capContext, naContext, auContext, nlContext, plContext, fiContext, itContext, esContext, jaContext, elContext, ruContext, svContext, trContext, daContext]} />
      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <Link href={`${prefix}/about`} className="block px-1 py-1 text-[11px] text-ink-dim transition hover:text-ink-soft">{p("climate.city.footer")}</Link>
    </div>
    </AdsAllowedProvider>
  );
}
