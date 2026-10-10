import { svCityCopy } from "@/lib/seo/sv-city-copy";
import { ViewTitle } from "@/components/shell/ViewTitle";
import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUp, Droplets, Sparkles, Sun, Thermometer, Umbrella } from "lucide-react";
import { resolvePlaceLoose, resolveCityDb, looseCitySlug, topCitiesOf, type ResolvedPlace } from "@/lib/db/seo";
import { countryName, countrySlug } from "@/lib/seo/place-format";
import { countryCcFromSlug } from "@/lib/seo/country-slug";
import { curatedDestSegments } from "@/lib/seo/curated-dest-place";
import { localizedCountry, localizedCity } from "@/lib/place-i18n";
import { resolveVacation, vacationAlias, curatedSlug, resolveBeach, resolveSki } from "@/lib/seo/curated";
import { beachStrings } from "@/lib/seo/beach-i18n";
import { skiStrings } from "@/lib/seo/ski-i18n";
import { getClimateDirectCached, getClimateDirectProbeCached } from "@/lib/seo/climate-cached";
import { gateHasData } from "@/lib/seo/data-probe";
import { hasClimateData } from "@/lib/seo/climate-quality";
import { getForecastDirect } from "@/lib/forecast-server";
import { timezoneForCoords } from "@/lib/seo/air-cached";
import { seasonOf, type Season } from "@/lib/climate";
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import { SITE_URL } from "@/lib/site";
import { localizedHreflang, OG_LOCALE, seoDict, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { bestTimeStrings, hasBestTimeLocale } from "@/lib/seo/best-time-i18n";
import { hubStrings } from "@/lib/seo/hub-i18n";
import { ACCENTS, tint } from "@/lib/colors";
import { hotCls, hotStyle } from "@/lib/hot";
import { trailLd, geoPlaceLd, webPageLd, faqLd, jsonLdScript, viewPagePath } from "@/lib/seo/jsonld";
import { cityDataRobotsLang, citySecondaryIndexableLang } from "@/lib/seo/robots";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { baselineLabel } from "@/lib/climate";
import { ogCityImage } from "@/lib/seo/og-url";
import { NearbyCityLink } from "@/components/seo/NearbyCityLink";
import { Breadcrumb } from "@/components/seo/Breadcrumb";
import { cityVerticalContext } from "@/lib/seo/city-vertical-context";
import { deCityCopy } from "@/lib/seo/de-city-copy";
import { alpineCityCopy } from "@/lib/seo/alpine-city-copy";
import { frCityCopy } from "@/lib/seo/fr-city-copy";
import { maghrebCityCopy } from "@/lib/seo/maghreb-city-copy";
import { nlCityCopy, nlViewTitle } from "@/lib/seo/nl-city-copy";
import { fiCityCopy, fiViewTitle } from "@/lib/seo/fi-city-copy";
import { plCityCopy } from "@/lib/seo/pl-city-copy";
import { daCityCopy, daViewTitle } from "@/lib/seo/da-city-copy";
import { jaCityCopy } from "@/lib/seo/ja-city-copy";
import { ptCityCopy } from "@/lib/seo/pt-city-copy";
import { brCityCopy } from "@/lib/seo/br-city-copy";
import { lusoCityCopy } from "@/lib/seo/lusofonia-city-copy";
import { itCityCopy } from "@/lib/seo/it-city-copy";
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
import { CitySuggestions } from "@/components/seo/CitySuggestions";
import { ShuffledDestinations } from "@/components/seo/ShuffledDestinations";
import { monthName } from "@/lib/seo/month-name";
import { dtf } from "@/lib/intl-cache";
// The per-place strip shows the CURATED pool (operator decision 13.09.2026); the hub keeps the full one.
import { popularDestinations } from "@/lib/seo/travel-destinations";
import { ComfortGauge } from "@/components/seo/ComfortGauge";
import { InfoTip } from "@/components/ui/InfoTip";
import { FaqList } from "@/components/seo/FaqList";
import { ViewProse } from "@/components/seo/ViewProse";
import { holidayTopPool, sampleHolidayCompare, isrRotationSeed, localizeHolidayPairs } from "@/lib/seo/compare-pairs";
import { localizedDestinationName } from "@/lib/seo/destination-name";
import { cityVerticalDescription } from "@/lib/seo/city-vertical-meta";
import { HolidayCompareStrip } from "@/components/seo/HolidayCompareStrip";
import { AdBanner, AdInArticle, AdMobileBanner, AdRectangle } from "@/components/ads";
import { AdsAllowedProvider } from "@/lib/ads/AdsAllowedContext";
import { AnimatedBars } from "@/components/seo/AnimatedBars";
import { rainBandOf, type RainBandKey } from "@/lib/seo/rain-band";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { countryLabel } from "@/lib/seo/ld-place-labels";
import { MonthStrip, MonthTable, type MonthRow, type MonthLabels } from "@/components/seo/BestTimeMonths";
import { getTravelNormalsCached } from "@/lib/seo/travel-normals";
import { withDeadlineOr, VIEW_DATA_BUDGET_MS } from "@/lib/server/deadline";
// Column labels are BORROWED from verticals that already carry them in every language — the
// history view (avg high / avg low / rainfall), the beach view (wind / humidity / sunshine) and the
// climate-change view (wet days) — so the new columns needed no new translations at all.
import { histStr } from "@/lib/seo/history-locales";
import { getClimateDict } from "@/lib/seo/climate-change-i18n";
import {
  BAND_COLOR,
  TAG_COLOR,
  bandOf,
  bestWindow,
  evalYear,
  hasRecommendation,
  seasonSpread,
  type Band,
  type FactorKey,
  type MonthEval,
  type MonthInput,
} from "@/lib/seo/best-time-bands";
import { BestTimeVerdict, type VerdictLabels } from "@/components/seo/BestTimeVerdict";
import { MonthClimateChart, type ClimateColumn } from "@/components/seo/MonthClimateChart";
import { BestTimeSeasons, type SeasonTile } from "@/components/seo/BestTimeSeasons";
import { wideRange, labelSep } from "@/lib/i18n-punctuation";
import { fmtNum } from "@/lib/units";
import { dominantLimit, factorLabels, limitLabel } from "@/lib/seo/best-time-factor-labels";

const round = (n: number) => Math.round(n);
const mean = (a: number[]) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);
const nn = (x: number | null): x is number => x != null && Number.isFinite(x);

/** Resolve a best-time path: 2–3 segments = a country/(region/)city (disambiguates
 *  same-named cities, each its own canonical); 1 segment = famous-destination alias →
 *  world dataset → curated beaches/ski. */
export async function resolveBestTime(segments: string[]): Promise<ResolvedPlace | null> {
  const asDest = (v: { name: string; countryCode: string; lat: number; lon: number }): ResolvedPlace =>
    ({ lat: v.lat, lon: v.lon, name: v.name, countryCode: v.countryCode, isCountry: false, slug: curatedSlug(v.name), pop: Number.MAX_SAFE_INTEGER });
  if (segments.length >= 2) {
    const rc = await resolveCityDb(segments);
    if (rc) return { lat: rc.lat, lon: rc.lon, name: rc.name, countryCode: rc.countryCode, isCountry: false, slug: await looseCitySlug(rc), pop: rc.pop };
    return null;
  }
  const slug = segments[0] ?? "";
  const alias = vacationAlias(slug);
  if (alias) return asDest(alias);
  // A CURATED DESTINATION before the loose lookup, for the same reason as in CompareDetailView:
  // resolvePlaceLoose answers a bare slug with the most populous candidate, and for four of the
  // 229 curated destinations that is a different city on a different continent —
  // /best-time-to-visit/bridgetown was headed "Best Time to Visit Portland". `kos` escaped it only
  // because it happens to sit in the vacation-alias table above; the curated table is the complete
  // statement. See lib/seo/curated-dest-place.
  const dest = curatedDestSegments(slug);
  if (dest) {
    const rd = await resolveCityDb(dest);
    if (rd) return { lat: rd.lat, lon: rd.lon, name: rd.name, countryCode: rd.countryCode, isCountry: false, slug: await looseCitySlug(rd), pop: rd.pop };
  }
  const p = await resolvePlaceLoose(slug);
  if (p) return p;
  const v = resolveVacation(slug);
  if (v) return asDest(v);
  // Intl country slug the Java tier indexes under a different name (turkiye, congo-kinshasa,
  // cote-divoire, netherlands, …) → resolvePlaceLoose misses it. Recover the country from the
  // Intl reverse map and represent it by its most-populous city's coords, so the country
  // best-time page resolves instead of 404ing (parity with the country hub + weather pages).
  const cc = countryCcFromSlug(slug);
  if (cc) {
    try {
      const top = await topCitiesOf(cc, 1);
      if (top.length) {
        const c0 = top[0];
        return { lat: c0.lat, lon: c0.lon, name: countryName(cc), countryCode: cc, isCountry: true, slug, pop: Number.MAX_SAFE_INTEGER };
      }
    } catch {
      /* backend down → fall through to null (page shows its graceful notFound) */
    }
  }
  return null;
}

/** Localize the resolved place's DISPLAY name to the active language (country → "Spanien"
 *  not "Spain"; city → its exonym where one exists). Mutates the freshly-resolved object
 *  (never a shared dataset entry), leaving p.slug/coords untouched for canonical URLs. */
function localizeName(p: ResolvedPlace, lang: string): void {
  if (p.isCountry) {
    p.name = localizedCountry(p.countryCode, lang, p.name);
    return;
  }
  // A curated holiday destination (an island, a resort, a region, a country-sized alias) is named
  // by the chain its own beach/ski page uses — see lib/seo/destination-name. /ar/best-time-to-visit/
  // koh-samui was headed "Koh Samui" while /ar/beach-weather/koh-samui said "كو ساموي". A settlement
  // from the place store keeps the city table alone, exactly as before.
  const curated = vacationAlias(p.slug) ?? resolveVacation(p.slug) ?? resolveBeach(p.slug) ?? resolveSki(p.slug);
  p.name = curated && curated.countryCode === p.countryCode
    ? localizedDestinationName(p.name, p.countryCode, lang, p.slug)
    : localizedCity(p.name, lang, p.countryCode);
}

/** Localized metadata for a best-time page (shared by the bare + /<lang>/ routes). */
export async function bestTimeMetadata(segments: string[], lang: string): Promise<Metadata> {
  const t = bestTimeStrings(lang);
  const p = await resolveBestTime(segments);
  if (!p) return { title: hubStrings(lang)("bt.metaTitle") };
  // Auch die Metadaten unter der Frist — `generateMetadata` laeuft im selben Render, also haengt
  // mit ihr die ganze Seite. Der Ersatzwert ist mit Bedacht `upstreamOk: false` und nicht
  // `upstreamOk: true, data: null`: der Unterschied ist genau der, den lib/seo/data-probe
  // beschreibt. "Der Abruf hat nicht geantwortet" darf die Indexierung NICHT verhindern (sonst
  // friert die ISR ein `noindex, follow` fuer 24 h auf einer Seite ein, die nie duenn war — am
  // 31.08.2026 traf das fuenfzehn Millionenstaedte); "es gibt hier keine Daten" darf es. Eine
  // abgelaufene Frist ist der erste Fall.
  const climProbe = await withDeadlineOr(
    getClimateDirectProbeCached(p.lat, p.lon, new Date().getUTCFullYear()),
    VIEW_DATA_BUDGET_MS,
    { data: null, upstreamOk: false } as const,
    "bt:meta-climate",
  );
  localizeName(p, lang);
  // `Best Time to Visit {name} — Month-by-Month Weather` is already the measured phrasing on
  // both halves (`best time to visit … is` 224 continuations, `… month by month` 222). What it
  // lacked was the country, which Trends ranks a primary query modifier and which every
  // competing SERP title carries. See lib/seo/capital-city-copy (capitalViewTitle).
  // En de Nederlandse titel. Het leidwoord klopte — "beste reistijd" is de Nederlandse
  // wending — maar met 51 eenheden tegen een budget van 49 sneed de kap "weer maand per
  // maand" eraf, en de MAAND is hier het hele punt. Zie lib/seo/nl-city-copy.
  // Und die beiden englischen Markt-Schichten. Hier kauft die Leiter NICHT das Leitwort — die
  // gemeinsame Vorlage trug es schon („Best Time to Visit {name}", gemessen 16/20 in GB und
  // 11/20 in den USA) —, sondern den Ortszusatz und den Monat: der Deckel schnitt
  // „— Month-by-Month Weather" fuer 437 von 476 britischen und 1.810 von 1.944 amerikanischen
  // Orten ab, und der MONAT ist auf dieser Seite der ganze Punkt. Dieselbe Lehre wie im
  // Niederlaendischen direkt darunter. Siehe lib/seo/gb-city-copy und lib/seo/us-city-copy.
  //
  // KEIN regionName: diese Ansicht gibt der Schicht nur Name, Land und Slug. Das Staatenkuerzel
  // kommt darum aus der Faktenzeile (usStateAbbr), und genau dafuer hat die Funktion den
  // zweiten Weg.
  const title = gbViewTitle("besttime", p.name, lang, { countryCode: p.countryCode, slug: p.slug })
    ?? usViewTitle("besttime", p.name, lang, { countryCode: p.countryCode, slug: p.slug })
    ?? auViewTitle("besttime", p.name, lang, { name: p.name, countryCode: p.countryCode, slug: p.slug })
    // Und fuer Nordafrika auf Englisch, aber NUR fuer 60 der 286 Orte: `best time to visit` ist
    // ueber die zwoelf Monatsorte 7 von 12 auf Rang 1, und `best month` kam dort 8 von 12 LEER
    // zurueck — „Best Month" ist also nicht die Wendung. Fuer die uebrigen 226 antwortet
    // naViewTitle absichtlich `undefined`: ihre Leiter wuerde die gemeinsame Vorlage Wort fuer
    // Wort wiederholen, und eine Dopplung ist keine Verbesserung. Siehe
    // lib/seo/nafrica-en-city-copy (naViewTitle, der `besttime`-Zweig).
    ?? naViewTitle("besttime", p.name, lang, { name: p.name, countryCode: p.countryCode, slug: p.slug })
    ?? capitalViewTitle("besttime", p.name, lang, { name: p.name, countryCode: p.countryCode, slug: p.slug })
    ?? nlViewTitle("besttime", p.name, lang, { name: p.name, countryCode: p.countryCode, slug: p.slug })
    // Und auf Finnisch, aus demselben Grund wie im Niederlaendischen: „ilmasto <kaupunki>" ist
    // in Finnland ueberwiegend POLITIK — von 30 gemessenen Listen trugen die Fortsetzungen
    // „ilmasto-ohjelma" und „ilmasto ja ympaeristoepolitiikka". Was traegt, ist der MONAT
    // (`kuukauden sää`, 26 von 30). Siehe lib/seo/fi-city-copy.
    ?? fiViewTitle("besttime", p.name, lang, { name: p.name, countryCode: p.countryCode, slug: p.slug })
    ?? daViewTitle("besttime", p.name, lang, { name: p.name, countryCode: p.countryCode, slug: p.slug })
    ?? t("metaTitle", { name: p.name });
  // Lead with the same evergreen, per-place paragraph the body opens with (localizeName ran
  // above, so p.name is already the localized name the body uses).
  const description = cityVerticalDescription("besttime", lang as never, { name: p.name, lat: p.lat, countryCode: p.countryCode }, t("metaDesc", { name: p.name }));
  // A translated language self-canonicals under /<lang>/; a not-yet-translated one renders
  // EN copy and canonicals to the EN page, so it never competes as a thin duplicate.
  const translated = lang !== "en" && hasBestTimeLocale(lang);
  const enPath = `/best-time-to-visit/${p.slug}`;
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${enPath}`;
  const ogLocale = OG_LOCALE[(translated ? lang : "en") as PageLang];
  const images = ogCityImage(p.name, p.isCountry ? "" : localizedCountry(p.countryCode, lang), lang, title, { kind: "besttime", cc: p.countryCode });
  // gateHasData, not the bare fetch result: "the archive had nothing for this coordinate" and
  // "the archive did not answer" arrived here as the same `null`, and the gate read both as thin
  // content. ISR then freezes whichever render hit the blip — `noindex, follow` for the whole
  // 24-hour window, on a page that was never thin. See lib/seo/data-probe. The POPULATION half of
  // the gate is untouched, so a small town stays out of the index either way; only a place that
  // already earned its page keeps it through an outage.
  const robots = cityDataRobotsLang(p, gateHasData(hasClimateData(climProbe.data), climProbe), lang);
  return {
    title,
    description,
    robots,
    alternates: robots
      ? { canonical }
      : { canonical, languages: cityHreflang(localizedHreflang(enPath, SITE_URL, hasBestTimeLocale), p) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: ogLocale, type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

// The rating itself lives in lib/seo/best-time-bands — pure, unit-tested and importable by the
// region hubs, which previously could not say a word about WHEN to go because the only copy of
// this logic was inline in this file. See that module's header for what changed and why.

export async function BestTimeView({ segments, lang }: { segments: string[]; lang: string }) {
  const p = await resolveBestTime(segments);
  if (!p) notFound();
  localizeName(p, lang);
  const t = bestTimeStrings(lang);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const dir = isRtlLang(lang) ? "rtl" : "ltr";
  // DECOUPLED render path (latency-audit rec.): the heavy climate + forecast pulls (multi-decade
  // ERA5 climatology) now stream inside a Suspense boundary, so the shell — breadcrumb + H1 —
  // flushes immediately and TTFB no longer waits on the upstream hop. The body still SERVER-renders
  // (SEO copy + JSON-LD intact); it just arrives as a later stream chunk. The place resolution above
  // is a fast indexed DB lookup (~5 ms), so the shell is cheap.
  return (
    <div dir={dir} className="space-y-4 pb-6">
      <SetPagePlace name={p.name} countryCode={p.countryCode} />
      <Breadcrumb ariaLabel={seoDict(lang as PageLang).breadcrumb} items={[
        { label: t("crumbHome"), href: `${prefix}/` },
        { label: hubStrings(lang)("bt.crumb"), href: `${prefix}/best-time-to-visit` },
        { label: t("crumb", { name: p.name }) },
      ]} />
      {/* Heading FIRST in the DOM, decorative icon after it — order-* keeps the row looking
          identical. Why it matters: seo/heading-icon-order.guard.test.ts. */}
      <ViewTitle view="best-time" speakable className="animate-rise" title={t("h1", { name: p.name })} />
      <Suspense fallback={<BestTimeSkeleton />}>
        <BestTimeBody p={p} lang={lang} />
      </Suspense>
    </div>
  );
}

/** Skeleton shown while the streamed climate body computes — keeps CLS low with fixed-height blocks. */
function BestTimeSkeleton() {
  return (
    <div className="space-y-5" aria-hidden="true">
      <div className="h-28 animate-pulse rounded-3xl glass" />
      <div className="h-24 animate-pulse rounded-3xl glass" />
      <div className="h-64 animate-pulse rounded-3xl glass" />
      <div className="grid gap-4 md:grid-cols-2"><div className="h-40 animate-pulse rounded-3xl glass" /><div className="h-40 animate-pulse rounded-3xl glass" /></div>
    </div>
  );
}

interface OutlookDay { date: Date; code: number; hi: number; lo: number; pop: number }

/** The live 16-day strip. ONE copy: the full page and the degraded branch rendered the same
 *  twenty lines of JSX twice, which is how two surfaces of one page drift apart. */
function OutlookStrip({ days, lang, heading, badge }: { days: OutlookDay[]; lang: string; heading: string; badge: string }) {
  if (!days.length) return null;
  return (
    <section className="rounded-3xl glass p-5" aria-labelledby="bt-outlook-h">
      <div className="flex items-center gap-2">
        <h2 id="bt-outlook-h" className="text-sm font-semibold text-ink">{heading}</h2>
        <span className="rounded-full bg-veil-strong px-2 py-0.5 text-[10px] font-medium text-ink-dim">{badge}</span>
      </div>
      <div className="mt-3 -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {days.map((d, i) => {
          const cond = conditionLabel(weatherInfo(d.code).kind, lang);
          return (
            <div key={i} className="flex w-[52px] shrink-0 flex-col items-center gap-1 rounded-xl bg-veil py-2">
              <span className="text-[10px] font-medium text-ink-dim">{dtf(lang, { weekday: "short", timeZone: "UTC" }).format(d.date)}</span>
              <AnimatedWeatherIcon code={d.code} isDay temp={d.hi} label={cond} className="size-7" />
              <span className="text-xs font-semibold text-ink tnum"><span className={hotCls("", d.hi)} style={hotStyle(d.hi)}>{d.hi}°</span></span>
              <span className="text-[10px] text-ink-dim tnum">{d.lo}°</span>
              <span className="inline-flex items-center gap-0.5 text-[10px] text-cold tnum"><Droplets className="size-2.5" aria-hidden="true" />{d.pop}%</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** The data-heavy body: fetches climate + forecast and renders the full analysis. Rendered inside
 *  the Suspense boundary above so its upstream latency streams instead of blocking first byte. */
async function BestTimeBody({ p, lang }: { p: ResolvedPlace; lang: string }) {
  const t = bestTimeStrings(lang);
  // Evergreen, per-destination context (place-sun-geometry.ts) — see city-vertical-context.ts. Built
  // here, in the streamed body, since v1.26.11: it renders beside the FAQ now, not under the H1.
  const sunContext = cityVerticalContext("besttime", lang as never, { name: p.name, lat: p.lat, countryCode: p.countryCode });
  // Deutscher Zusatzabsatz, nur für deutsche Orte auf der deutschen Fassung dieser Seite
  // (lib/seo/de-city-copy). Gibt überall sonst undefined zurück.
  const deContext = deCityCopy("besttime", lang, { name: p.name, countryCode: p.countryCode, slug: p.slug });
  // Dansk afsnit, kun for danske steder paa den danske udgave af denne side
  // (lib/seo/da-city-copy). Overalt ellers undefined, og ViewProse kasserer det.
  const daContext = daCityCopy("besttime", lang, { name: p.name, countryCode: p.countryCode, slug: p.slug });
  // Alpenraum-Zusatzabsatz fuer die Schweiz, Oesterreich und Liechtenstein (lib/seo/alpine-city-copy):
  // Deutsch fuer alle drei, Franzoesisch nur fuer die Schweiz. Die drei fallen durch das deutsche
  // Tor (verlangt DE) wie durch das franzoesische (verlangt FR); hier bekommen sie ihren eigenen.
  // Ueberall sonst undefined, und ViewProse verwirft das.
  const alpineContext = alpineCityCopy("besttime", lang, { name: p.name, countryCode: p.countryCode, slug: p.slug });
  // English extra paragraph, only for US places on the English version of
  // this page (lib/seo/us-city-copy). Undefined everywhere else, and the
  // caller drops that, so at worst a paragraph is missing.
  const usContext = usCityCopy("besttime", lang, { name: p.name, countryCode: p.countryCode, slug: p.slug });
  // English paragraph for UK places on the English version of this page only
  // (lib/seo/gb-city-copy). It speaks this view's own MEASURED BRITISH product word, which is
  // not always the American one — "rain radar" rather than "radar", birch and grass rather
  // than ragweed, fourteen days rather than ten — and it names the county and the nation, which
  // every competitor title carries and ours carried nowhere. Undefined everywhere else,
  // including London, which capital-city-copy already owns, and the caller drops that.
  const gbContext = gbCityCopy("besttime", lang, { name: p.name, countryCode: p.countryCode, slug: p.slug });
  // English paragraph for the world's capitals and the curated world cities, on the English
  // version of this page only (lib/seo/capital-city-copy). It speaks this view's own measured
  // English product word and names the country, which Trends ranks as a primary query modifier
  // ("portugal lisbon weather" at 100). Undefined everywhere else — including US places, which
  // us-city-copy above already owns — and ViewProse drops that.
  const capContext = capitalCityCopy("besttime", lang, { name: p.name, countryCode: p.countryCode, slug: p.slug });
  // And the same for Egypt, Libya, Mauritania and Western Sahara, on the English page: the
  // paragraph names the governorate or district — which every competitor carries in its title
  // and which appears nowhere on our pages — and the word this view actually owns. The gate is
  // English PLUS one of those four countries, so it cannot fire anywhere else, and the capital
  // layer above keeps Cairo, Tripoli, Nouakchott and Laayoune. See lib/seo/nafrica-en-city-copy.
  const naContext = naCityCopy("besttime", lang, { name: p.name, countryCode: p.countryCode, slug: p.slug });
  // And the same for Australian places on the English version of this page
  // (lib/seo/au-city-copy). It speaks this view's own MEASURED AUSTRALIAN product word —
  // "bushfire" rather than "wildfire", "flood map", "rain radar" and its loop, "UV rating",
  // "rainfall totals" — and names the state, which every national competitor's title carries
  // and ours carried nowhere. Undefined everywhere else, including the capitals layer's own
  // places, which now refuses Australia; ViewProse drops undefined.
  const auContext = auCityCopy("besttime", lang, { name: p.name, countryCode: p.countryCode, slug: p.slug });
  // Paragraphe français, uniquement pour les communes françaises sur la version
  // française de cette page (lib/seo/fr-city-copy). undefined partout ailleurs, et
  // l'appelant l'écarte, donc au pire il manque un paragraphe.
  const frContext = frCityCopy("besttime", lang, { name: p.name, countryCode: p.countryCode, slug: p.slug });
  // Et le paragraphe français des villes du Maghreb, même porte et même raison : langue `fr`
  // ET Maroc, Algérie ou Tunisie. Il nomme la région, la wilaya ou le gouvernorat — l'entité
  // par laquelle ce marché trie ses lieux — et le mot propre à cette vue. Voir
  // lib/seo/maghreb-city-copy. Les deux portes françaises sont disjointes par construction :
  // fr-city-copy exige un territoire français, celle-ci les exclut.
  const maghrebContext = maghrebCityCopy("besttime", lang, { name: p.name, countryCode: p.countryCode, slug: p.slug });
  const ptContext = ptCityCopy("besttime", lang, { name: p.name, countryCode: p.countryCode, slug: p.slug });
  const brContext = brCityCopy("besttime", lang, { name: p.name, countryCode: p.countryCode, slug: p.slug });
  const lusoContext = lusoCityCopy("besttime", lang, { name: p.name, countryCode: p.countryCode, slug: p.slug });
  // E lo stesso per le localita italiane sulla versione italiana: il paragrafo nomina la
  // regione — l'entita con cui il mercato italiano ordina i luoghi — e parla la parola
  // italiana misurata di questa vista. Vedi lib/seo/it-city-copy.
  const itContext = itCityCopy("besttime", lang, { name: p.name, countryCode: p.countryCode, slug: p.slug });
  // Nederlandse alinea, uitsluitend voor plaatsen in Nederland op de Nederlandse versie
  // van deze pagina (lib/seo/nl-city-copy). Overal elders undefined, en de aanroeper laat
  // haar dan weg — in het slechtste geval ontbreekt er dus een alinea.
  const nlContext = nlCityCopy("besttime", lang, { name: p.name, countryCode: p.countryCode, slug: p.slug });
  // Polski akapit, wyłącznie dla polskich miejscowości na polskiej wersji tej strony
  // (lib/seo/pl-city-copy). Wszędzie indziej undefined, a wywołujący wtedy go pomija — w
  // najgorszym razie brakuje więc akapitu, nigdy nie pojawia się akapit błędny.
  const plContext = plCityCopy("besttime", lang, { name: p.name, countryCode: p.countryCode, slug: p.slug });
  // Finnischer Absatz, nur fuer finnische Orte auf der finnischen Fassung dieser Seite
  // (lib/seo/fi-city-copy). Die gemeinsame finnische Reihe sagt „16 päivän ennuste" — ein
  // Horizontwort, das in NULL von 199 gemessenen Autovervollstaendigungslisten vorkommt;
  // gesucht werden 10 vrk und 15 vrk. undefined ueberall sonst, und ViewProse verwirft das.
  const fiContext = fiCityCopy("besttime", lang, { name: p.name, countryCode: p.countryCode, slug: p.slug });
  // El párrafo español para municipios españoles — misma puerta, lengua `es` y país ES.
  const esContext = esCityCopy("besttime", lang, { name: p.name, countryCode: p.countryCode, slug: p.slug });
  // Japanischer Absatz, nur fuer japanische Orte auf der japanischen Fassung
  // (lib/seo/ja-city-copy). undefined ueberall sonst, und der Aufrufer verwirft das.
  const jaContext = jaCityCopy("besttime", lang, { name: p.name, countryCode: p.countryCode, slug: p.slug });
  // Και το ίδιο για τους ελληνικούς τόπους στην ελληνική έκδοση. Η παράγραφος ηλιακής
  // γεωμετρίας βγαίνει από το γεωγραφικό πλάτος ΜΟΝΟ, άρα δύο πόλεις στον ίδιο παράλληλο
  // έμπαιναν στα αποτελέσματα με την ίδια περίοδο και χωρίς καμία ελληνική λέξη του
  // αντικειμένου. Ο νομός, ο τύπος κλίματος και η λέξη της όψης μπαίνουν από εδώ.
  // undefined σε κάθε άλλη γλώσσα και κάθε άλλη χώρα. Δες lib/seo/el-city-copy.
  const elContext = elCityCopy("besttime", lang, { name: p.name, countryCode: p.countryCode, slug: p.slug });
  // Und der russische Absatz fuer russische Orte auf der russischen Fassung. Derselbe
  // Grund wie bei den Schwesterschichten und ein eigener dazu: der sonnengeometrische
  // Absatz kommt aus dem BREITENGRAD allein, und 767 von 813 russischen Seiten druckten
  // ihren Ortsnamen ueberdies LATEINISCH. Tor: Sprache `ru` UND Land RU. Siehe
  // lib/seo/ru-city-copy; ueberall sonst undefined, und ViewProse verwirft das.
  const ruContext = ruCityCopy("besttime", lang, { name: p.name, countryCode: p.countryCode, slug: p.slug });
  // Och den svenska paragrafen (lib/seo/sv-city-copy). NEGATIVBEFUND som står i mallen: 
  // „bästa tiden att besöka " ger uteslutande utländska mål — japan, island, lofoten,
  // vietnam, london — och inte en enda svensk ort. Vyn indexerar i Sverige men har ingen mätt
  // ortsefterfrågan, så den svenska paragrafen jagar inget sökord utan beskriver vad
  // månadstabellen faktiskt ger. undefined överallt annars.
  const svContext = svCityCopy("besttime", lang, { name: p.name, countryCode: p.countryCode, slug: p.slug });
  // Ve Turk yerlerinin Turkce sayfasi. Bu gorunumler bugune kadar enlemden turetilmis
  // ORTAK bir paragrafi tasiyordu — iki sayisi degismis ayni cumle. undefined her baska
  // dil ve ulkede atlanir. Bkz. lib/seo/tr-city-copy.
  const trContext = trCityCopy("besttime", lang, { name: p.name, countryCode: p.countryCode, slug: p.slug });
  const prefix = lang === "en" ? "" : `/${lang}`;
  // "Urlaubsvergleiche" — hybrid holiday-comparison strip (flags per place). SSR seeded 20 for
  // crawlable links that rotate per ISR bucket (Google keeps discovering the ≤150 pool); the
  // client re-shuffles a fresh 20 on each visit from this high-intent decision surface.
  const holidayPool = localizeHolidayPairs(holidayTopPool(), lang);
  const holidayInitial = sampleHolidayCompare(holidayPool, 6, isrRotationSeed());
  // The same-city /climate link shares the 50k gate with this page — link it only where indexable
  // (below the gate both are noindex, so linking just chains one noindex page to another).
  const secondaryIndexable = citySecondaryIndexableLang(p, lang);
  // The two same-place links this page offers — "full climate" and "live weather" — were both ONE
  // BARE segment, `/climate/${p.slug}` and `/weather/${p.slug}`, and a bare segment is resolved
  // WORLDWIDE. resolveBestTime above deliberately overrides that for two of its five branches: the
  // curated holiday aliases (the whole point of vacationAlias is that "bali" is Indonesia, not
  // Rajasthan) and the country fallback. Measured live on 30.08.2026:
  //   • /best-time-to-visit/bali offered /climate/bali → "Climate of Bāli, India", and /weather/bali
  //     → canonical /weather/india/bali.
  //   • /best-time-to-visit/santorini offered /weather/santorini → canonical /weather/mexico/santorini.
  //   • /best-time-to-visit/spain offered /climate/spain → HTTP 404, noindex, canonical /climate.
  // The country-qualified /weather form named the right place in every probe and self-canonicalises
  // (/weather/indonesia/bali, /weather/greece/santorini, /weather/turkiye/oludeniz, all 200), so that
  // is the shape used here; for a country the equivalent page is the /country hub.
  //
  // /climate has NO country-qualified form (it is a BARE_SLUG_VIEW), so it is linked only where the
  // bare slug is this place's own: not a country, not a curated destination, and not a slug that
  // looseCitySlug already had to qualify (those carry a "/"). Otherwise the chip is dropped — a
  // missing link beats one that opens another continent. All three checks are in-memory registry
  // lookups, no I/O.
  const bareSlugIsThisPlace =
    !p.isCountry && !p.slug.includes("/") && !vacationAlias(p.slug) && !resolveVacation(p.slug);
  const climateHref = bareSlugIsThisPlace ? viewPagePath("climate", p, prefix) : null;
  const liveWeatherHref = p.isCountry
    ? `${prefix}/country/${countrySlug(p.countryCode)}`
    : p.slug.includes("/")
      ? `${prefix}/weather/${p.slug}` // looseCitySlug already returned the country(/region)/city tail
      : viewPagePath("weather", p, prefix);
  // Localized month + date formatters.
  // monthName() statt toLocaleDateString: ICU formatiert fuer fa im PERSISCHEN Kalender,
  // Monatsindex 0 kaeme als "دی" zurueck — und fuer el im Genitiv. Siehe lib/seo/month-name.
  const monthLabel = (m: number, style: "long" | "short") => monthName(lang, m, style);
  const MONTHS_LONG = Array.from({ length: 12 }, (_, m) => monthLabel(m, "long"));
  const MONTHS_SHORT = Array.from({ length: 12 }, (_, m) => monthLabel(m, "short"));
  const listMonths = (names: string[]) => { try { return new Intl.ListFormat(lang, { type: "conjunction" }).format(names); } catch { return names.join(", "); } };
  // Integers through the house formatter, not a bare Intl.NumberFormat(lang): `fmtNum` routes via
  // stableCalendarTag, which pins ar/fa to Latin digits — the standing product decision for every
  // locale (lib/units, localizeDigits). A chart that built its own formatter would be the one
  // place on the page that quietly opted out of it.
  const intFmt = { format: (v: number) => fmtNum(v, lang) };

  // The curated world strip needs NOTHING from this place — `lang` is its only input — but it was
  // fetched last, after the climate bundle and after every derived value above it, so a cold page
  // paid its hop (topWorldCities(6000) + a slug lookup per pick) on top of the bundle instead of
  // beside it. Started HERE and awaited in whichever branch renders it. Same shape as
  // CompareDetailView, 06.10.2026.
  // Unter einer Frist, wie jedes Datum dieser Ansicht: eine leere Liste blendet den Streifen aus,
  // ein haengender Abruf blendete die ganze Seite aus. Siehe VIEW_DATA_BUDGET_MS.
  const destinationsPromise = withDeadlineOr(popularDestinations(lang), VIEW_DATA_BUDGET_MS, [], "bt:destinations");
  // Das frueher hier noetige `void destinationsPromise.catch(() => {})` ist entfallen: ein eifrig
  // gestartetes Versprechen, das niemand abwartet, meldet eine unhandled rejection und nimmt den
  // Render mit — aber `withDeadlineOr` lehnt nie ab, es loest auf den Ersatzwert auf. Die Gefahr
  // ist damit an der Quelle weg und nicht mehr nur abgefangen.

  const year = new Date().getUTCFullYear();
  // The timezone is a real dependency OF THE FORECAST — without it the met.no fallback buckets days
  // by a longitude-guessed offset (forecast-tz-wiring.test.ts) — but of nothing else here. Awaited
  // INLINE in the array it suspended the whole literal mid-construction, so the travel normals
  // below it, which need only the coordinates, did not start until the zone came back: a stage
  // that bought nothing. Moved into an immediately-called step, all three elements are created in
  // the same tick and only the forecast waits for the zone. Immediately-called, not hoisted to a
  // variable: Promise.all then attaches its handlers in that same tick, so a climate or normals
  // rejection can never land in a window where nobody is listening.
  // HARTE FRIST um das ganze Buendel. Jeder dieser drei Abrufe ist einzeln gedeckelt, aber keiner
  // dieser Deckel bindet den Aufruf, solange Nexts Ersatz-`fetch` davor noch Cache-Arbeit
  // verrichtet (lib/server/deadline.ts) — und selbst mit echten Deckeln addiert sich eine Kette
  // langsamer Schritte. Laeuft das Budget ab, kommt `clim: null` heraus, und das ist genau die
  // Gestalt, die der Zweig darunter seit immer behandelt: die degradierte, aber nuetzliche Seite
  // mit Zwei-Wochen-Ausblick, Nachbarorten und Weltzielen. Eine Seite statt gar keiner Antwort.
  const [clim, forecast, travel] = await withDeadlineOr(
    Promise.all([
      getClimateDirectCached(p.lat, p.lon, year),
      (async () => {
        const tz = await timezoneForCoords(p.lat, p.lon);
        return getForecastDirect(p.lat, p.lon, 1800, tz).catch(() => null);
      })(),
      // Optional wind / sunshine / humidity normals — never throws, null hides those columns.
      getTravelNormalsCached(p.lat, p.lon, year),
    ]),
    VIEW_DATA_BUDGET_MS,
    [null, null, null] as [null, null, null],
    "bt:bundle",
  );

  if (!clim || !hasClimateData(clim)) {
    const fbLd = jsonLdScript([
      trailLd([{ name: t("crumbHome"), url: prefix || "/" }, { name: hubStrings(lang)("bt.crumb"), url: `${prefix}/best-time-to-visit` }, { name: t("crumb", { name: p.name }), url: `${prefix}/best-time-to-visit/${p.slug}` }]),
      geoPlaceLd({ type: "City", name: p.name, path: `/best-time-to-visit/${p.slug}`, lat: p.lat, lon: p.lon, countryCode: p.countryCode, countryLabel: countryLabel(p.countryCode, lang) }),
      webPageLd({ path: `${prefix}/best-time-to-visit/${p.slug}`, name: t("h1", { name: p.name }), description: t("metaDesc", { name: p.name }), dateModified: new Date().toISOString(), inLanguage: lang }),
    ]);
    // GRACEFUL DEGRADATION: climate normals (ERA5) are momentarily unavailable (e.g. the archive's
    // daily quota is spent, or a transient throttle survived the retry + stale-cache recovery in
    // getClimateBriefDirect). Still render a USEFUL page — the live 2-week outlook + nearby places +
    // popular destinations — instead of a near-empty "unavailable" shell, so no city/island/country
    // ever shows a blank best-time page.
    const fbOutlook = (forecast?.daily ?? []).slice(0, 16).map((d) => ({ date: new Date(`${d.date}T00:00:00Z`), code: d.weatherCode, hi: round(d.tempMax), lo: round(d.tempMin), pop: round(d.precipitationProbability) }));
    const fbDests = await destinationsPromise;
    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: fbLd }} />
        <p data-speakable className="text-sm text-ink-soft">{t("unavailableBody", { name: p.name })}</p>
        <OutlookStrip days={fbOutlook} lang={lang} heading={t("nextTwoWeeks", { name: p.name })} badge={t("liveForecast")} />
        <CitySuggestions lat={p.lat} lon={p.lon} basePath={`${prefix}/best-time-to-visit`} heading={t("nearbyHeading", { country: localizedCountry(p.countryCode, lang) })} lang={lang} countryCode={p.countryCode} excludeSlug={p.slug} />
        {fbDests.length > 0 && (
          <section className="rounded-3xl glass p-5" aria-labelledby="bt-world-fb-h">
            {/* Its own id: this block and the one on the full render are exclusive branches, so
                the document never carries the pair — but a FILE that defines one id twice is a
                trap waiting for someone to render both, and the guard is right to say so. */}
            <h2 id="bt-world-fb-h" className="flex items-center gap-1.5 text-sm font-semibold text-ink"><Sparkles className="size-4" style={{ color: ACCENTS.info }} aria-hidden="true" />{t("worldHeading")}</h2>
            <p className="mt-1 text-[11px] text-ink-dim">{t("worldNote")}</p>
            <div className="mt-3"><ShuffledDestinations items={fbDests} basePath={`${prefix}/best-time-to-visit`} count={12} /></div>
          </section>
        )}
        <NearbyCityLink lat={p.lat} lon={p.lon} countryCode={p.countryCode} lang={lang} prefix={prefix} />
        {holidayPool.length > 0 && <HolidayCompareStrip pool={holidayPool} initial={holidayInitial} lang={lang} />}
        {/* The place's own evergreen paragraph (sun geometry, latitude, day length). It needs no
            climate brief at all and was being thrown away with it — the degraded page is where a
            paragraph of real, place-specific text is worth MOST, not least. */}
        <ViewProse paragraphs={[sunContext, deContext, alpineContext, usContext, gbContext, frContext, maghrebContext, ptContext, brContext, lusoContext, capContext, naContext, auContext, nlContext, plContext, fiContext, itContext, esContext, jaContext, elContext, ruContext, svContext, trContext, daContext]} />
        <div className="flex flex-wrap gap-2">
          {climateHref && secondaryIndexable && (
            <Link href={climateHref} className="chip">{t("unavailableLink")}</Link>
          )}
          {liveWeatherHref && <Link href={liveWeatherHref} className="chip">{t("liveWeather", { name: p.name })}</Link>}
          {/* Reciprocal with the marine / snow pages, exactly as on the full render: a curated
              beach keeps its beach link whether or not ERA5 answered this minute. */}
          {resolveBeach(p.slug) && <Link href={`${prefix}/beach-weather/${p.slug}`} className="chip">{beachStrings(lang)("crumb", { name: p.name })}</Link>}
          {resolveSki(p.slug) && <Link href={`${prefix}/ski-weather/${p.slug}`} className="chip">{skiStrings(lang)("crumb", { name: p.name })}</Link>}
        </div>
        <Link href={`${prefix}/about`} className="block px-1 py-1 text-[11px] text-ink-dim transition hover:text-ink-soft">{t("sourceNote")}</Link>
      </>
    );
  }

  const temps = clim.monthlyTempNormal;
  const precs = clim.monthlyPrecipNormal;
  const validTemps = temps.filter(nn);
  const validPrec = precs.filter(nn);
  const maxRain = validPrec.length ? Math.max(...validPrec) : 0;
  const tMin = validTemps.length ? Math.min(...validTemps) : 0;
  const tMax = validTemps.length ? Math.max(...validTemps) : 0;

  // One MonthInput per month. The daily maximum normal is the point of this block: the rating
  // used to run on `mean + 7` even where the brief carried the real figure. Wet days, wind,
  // sunshine and humidity are NOT passed — they are shown as columns of the month table, and the
  // page's published method says in every language that the score does not include them. See
  // FACTOR_WEIGHT and best-time-method.guard.test.ts.
  const daysIn = (m: number) => new Date(Date.UTC(2001, m + 1, 0)).getUTCDate();
  const monthInputs: MonthInput[] = temps.map((tm, m) => ({
    mean: tm,
    high: clim.monthlyMaxNormal?.[m] ?? null,
    low: clim.monthlyMinNormal?.[m] ?? null,
    rain: precs[m] ?? null,
  }));
  const evals: MonthEval[] = evalYear(monthInputs);
  // The window is a RUN, and the year is a circle — see bestWindow(). `kind` says what sort of
  // answer this place even has, and the page is shaped by it: a destination with no decent month
  // gets no window card and no "comfortable, drier conditions" sentence.
  const win = bestWindow(evals);
  const recommend = hasRecommendation(win.kind);
  const bestMonths = recommend ? win.months : [];
  const bestNames = bestMonths.map((m) => MONTHS_LONG[m]);
  const bestEvals = bestMonths.map((m) => evals[m]);
  // The 24-hour mean of the window — the figure `summaryBest` and `avgAbout` have always quoted.
  const avgBest = bestMonths.length ? Math.round(mean(bestMonths.map((m) => temps[m] ?? 0))) : null;
  // The average daily HIGH of the window. New, and the reason the hero no longer contradicts the
  // tiles one card below it: both numbers are on the page, each under its own label.
  const windowHighs = bestMonths.map((m) => clim.monthlyMaxNormal?.[m] ?? null).filter(nn);
  const avgBestHigh = windowHighs.length ? Math.round(mean(windowHighs)) : null;
  const bestScore = recommend ? win.score : 0;
  const bestBand: Band = recommend ? (evals[bestMonths[0]]?.band ?? "fair") : "fair";
  // A run of three months or more reads as a range; one or two stay a list, because
  // "July – August" is no easier to read than "July, August".
  const rangeLabel = bestMonths.length >= 3
    ? wideRange(MONTHS_LONG[bestMonths[0]], MONTHS_LONG[bestMonths[bestMonths.length - 1]], lang)
    : null;
  // Mean factor profile of the window, for the rail on the verdict card. Averaged factor by
  // factor across the window's months; the weights are identical for every month of one place
  // (they depend only on WHICH figures exist), so averaging them is averaging a constant.
  const windowFactors = (() => {
    if (!bestEvals.length) return [];
    const byKey = new Map<FactorKey, { value: number; weight: number; n: number }>();
    for (const e of bestEvals) {
      for (const f of e.factors) {
        const cur = byKey.get(f.key) ?? { value: 0, weight: f.weight, n: 0 };
        byKey.set(f.key, { value: cur.value + f.value, weight: f.weight, n: cur.n + 1 });
      }
    }
    return [...byKey.entries()].map(([key, v]) => ({ key, value: Math.round(v.value / v.n), weight: v.weight }));
  })();
  const spread = seasonSpread(evals);

  const driest = validPrec.length ? evals.filter((e) => nn(e.rain)).sort((a, b) => (a.rain as number) - (b.rain as number))[0] : null;
  const warmestMonth = validTemps.length ? evals.filter((e) => nn(e.temp)).sort((a, b) => (b.temp as number) - (a.temp as number))[0] : null;
  const coolestMonth = validTemps.length ? evals.filter((e) => nn(e.temp)).sort((a, b) => (a.temp as number) - (b.temp as number))[0] : null;

  const south = p.lat < 0;
  const seasonEn: Record<Season, string> = south
    ? { DJF: "Summer", MAM: "Autumn", JJA: "Winter", SON: "Spring" }
    : { DJF: "Winter", MAM: "Spring", JJA: "Summer", SON: "Autumn" };
  const seasonKeys: Season[] = south ? ["JJA", "SON", "DJF", "MAM"] : ["DJF", "MAM", "JJA", "SON"];
  const seasons: SeasonTile[] = seasonKeys.map((k) => {
    const ms = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter((m) => seasonOf(m) === k);
    const st = ms.map((m) => temps[m]).filter(nn);
    const sh = ms.map((m) => clim.monthlyMaxNormal?.[m] ?? null).filter(nn);
    const sr = ms.map((m) => precs[m]).filter(nn);
    const sc = Math.round(mean(ms.map((m) => evals[m].score)));
    // bandOf, not four inline thresholds. The season band and the month band used to be two
    // copies of the same ladder in one file; a hub that grades differently from the page behind
    // it is worse than a hub with no grade, and the same goes for two blocks of one page.
    const band = bandOf(sc);
    // The season's own weakest point: the factor most of its months are held back by. A season
    // the page is RECOMMENDING says so instead (see BestTimeSeasons) — never both.
    const limit = dominantLimit(lang, ms.map((m) => evals[m]));
    return {
      name: t(`season.${seasonEn[k]}`),
      monthNames: ms.map((m) => MONTHS_SHORT[m]),
      band,
      score: sc,
      high: sh.length ? Math.round(mean(sh)) : null,
      mean: st.length ? Math.round(mean(st)) : null,
      rain: sr.length ? Math.round(mean(sr)) : null,
      windowMonths: ms.filter((m) => bestMonths.includes(m)).length,
      limit,
    };
  });

  const beachT = beachStrings(lang);
  const factorLabel = factorLabels(lang);
  // The twelve-month temperature chart. A CLIMOGRAPH (daily low → daily high per month) on an
  // axis that includes zero, not twelve bars rising from a zero floor: the old `AnimatedBars`
  // strip was handed `Math.max(0, mean)` and therefore drew nothing at all for any month at or
  // below freezing. See MonthClimateChart's header for the measurement.
  const tempColumns: ClimateColumn[] = evals.map((e) => ({
    label: MONTHS_SHORT[e.m],
    long: MONTHS_LONG[e.m],
    mean: e.temp,
    high: clim.monthlyMaxNormal?.[e.m] ?? null,
    low: clim.monthlyMinNormal?.[e.m] ?? null,
    color: BAND_COLOR[e.band],
    bandLabel: t(`band.${e.band}`),
    best: bestMonths.includes(e.m),
  }));
  // Month-by-month block (BestTimeMonths). Highs, lows and wet days come from the brief — absent on
  // a brief cached before 13.09.2026, in which case the table falls back to the 24-h mean — and wind,
  // sunshine and humidity from the separate, optional travel pull.
  const monthRows: MonthRow[] = evals.map((e) => ({
    m: e.m,
    short: MONTHS_SHORT[e.m],
    long: MONTHS_LONG[e.m],
    mean: e.temp,
    high: clim.monthlyMaxNormal?.[e.m] ?? null,
    low: clim.monthlyMinNormal?.[e.m] ?? null,
    rain: e.rain,
    wetDays: clim.monthlyWetDays?.[e.m] ?? null,
    daysInMonth: daysIn(e.m),
    wind: travel?.windMax[e.m] ?? null,
    sun: travel?.sunHours[e.m] ?? null,
    humidity: travel?.humidity[e.m] ?? null,
    bandColor: BAND_COLOR[e.band],
    bandLabel: t(`band.${e.band}`),
    tagLabel: t(`tag.${e.tag}`),
    tagColor: TAG_COLOR[e.tag] ?? BAND_COLOR[e.band],
    best: bestMonths.includes(e.m),
    score: e.score,
    limit: limitLabel(lang, e),
  }));
  const monthLabels: MonthLabels = {
    bestWindow: t("bestWindow"),
    low: histStr(lang, "thLow"),
    high: histStr(lang, "thHigh"),
    rain: histStr(lang, "thRain"),
    wetDays: getClimateDict(lang).metrics.wetDays,
    wind: beachT("wind"),
    sun: beachT("bdSun"),
    humidity: beachT("humidity"),
    legend: (["ideal", "good", "fair", "avoid"] as Band[]).map((b) => ({ label: t(`band.${b}`), color: BAND_COLOR[b] })),
  };
  // ── Die Regenreihe bekommt eine Bewertung ─────────────────────────────────────────────
  // Alle zwoelf Balken standen in derselben Farbe: laenger und kuerzer war die ganze Aussage.
  // Gestuft wird gegen den NASSESTEN Monat DIESES Ortes, nicht gegen eine feste Millimeter-
  // skala - 80 mm sind in Sevilla ein Wolkenbruch und in Cherrapunji eine Trockenphase, und
  // eine Skala, die beide gleich nennt, beschreibt den Breitengrad statt den Monat.
  //
  // Die Temperaturreihe braucht das nicht: sie traegt seit jeher BAND_COLOR, also die
  // Komfortbewertung aus evalMonth() — jetzt aus lib/seo/best-time-bands.
  const rainMax = Math.max(0, ...precs.filter(nn).map((r) => r as number));
  // Die Regel selbst liegt rein in lib/seo/rain-band; hier haengt nur die Farbe daran.
  const RAIN_BAND_COLOR: Record<RainBandKey, string> = {
    wettest: ACCENTS.info,
    wet: tint(ACCENTS.info, 70),
    light: tint(ACCENTS.info, 45),
    dry: tint(ACCENTS.info, 22),
  };
  // NOT `bandOf` — that is the comfort ladder, imported above. The two names collided, and
  // because this one is a `const` declared further down the function the season block above
  // would have reached it in its temporal dead zone: a ReferenceError at render, not a
  // type error. tsc caught it only because the two return different unions.
  const rainBandFor = (r: number | null) => rainBandOf(r, rainMax);
  const rainBars = precs.map((r, m) => ({ label: MONTHS_SHORT[m], value: nn(r) ? Math.max(0, round(r)) : 0, color: RAIN_BAND_COLOR[rainBandFor(r)] }));
  // Der trockenste und der nassesteste Monat - die zwei Werte, wegen derer man eine
  // Niederschlagsreihe ueberhaupt ansieht, und die nirgends auf der Seite standen.
  const rainMonths = precs.map((r, m) => ({ m, r })).filter((x) => nn(x.r)) as Array<{ m: number; r: number }>;
  const driestMonth = rainMonths.length >= 2 ? rainMonths.reduce((a, b) => (b.r < a.r ? b : a)) : null;
  const wettestMonth = rainMonths.length >= 2 ? rainMonths.reduce((a, b) => (b.r > a.r ? b : a)) : null;
  // Die Stufe je Monat vorgelesen. Die Millimeter selbst stehen schon im aria-label der
  // Monatskacheln darueber und in der Monatstabelle - wiederholt wird hier NICHT die Zahl,
  // sondern das Wort zur Farbe, das es bisher nirgends gab.
  //
  // EIN SUPERLATIV, DER VIERMAL VORKOMMT, IST KEINER. `rainBand.wettest` heisst "am nassesten",
  // bezeichnet aber das oberste VIERTEL — auf /best-time-to-visit/santorini sagte die
  // vorgelesene Zeile deshalb "Januar: Am nassesten. Februar: Am nassesten. Maerz: Am nassesten.
  // … Dezember: Am nassesten", und zwar unmittelbar nach dem sichtbaren Chip "Am nassesten:
  // Dezember, 54 mm". Zwei Aussagen derselben Karte, die einander widersprechen. Das Wort bleibt
  // jetzt dem EINEN nassesten Monat; die uebrigen Monate des obersten Bandes lesen "Nass".
  const spokenBand = (m: number, r: number) => {
    const key = rainBandFor(r);
    return t(`rainBand.${key === "wettest" && m !== wettestMonth?.m ? "wet" : key}`);
  };
  const rainBandText = rainMonths.length >= 2
    // Monate ohne Messwert werden uebersprungen, statt still als "trocken" durchzugehen.
    ? precs.map((r, m) => (nn(r) ? `${MONTHS_LONG[m]}${labelSep(lang)}${spokenBand(m, r)}` : null)).filter(Boolean).join(". ")
    : null;

  const outlook = (forecast?.daily ?? []).slice(0, 16).map((d) => ({ date: new Date(`${d.date}T00:00:00Z`), code: d.weatherCode, hi: round(d.tempMax), lo: round(d.tempMin), pop: round(d.precipitationProbability) }));

  // A SENTENCE THAT COULD NOT BE TRUE. `summaryBest` says the recommended months are "comfortable,
  // drier conditions" — and the old code reached it for every place on earth, because when no
  // month made the ideal band it simply took the top three by score. For an Antarctic station that
  // produced "The best time to visit X is January, February, March, when average temperatures sit
  // around −38 °C with comfortable, drier conditions". `summaryNone` — which has existed in all 34
  // languages the whole time and was unreachable — is the honest answer there, and it is also the
  // right answer for a place whose twelve months are genuinely alike (Singapore).
  const summary = recommend && bestNames.length
    ? t("summaryBest", { name: p.name, months: rangeLabel ?? listMonths(bestNames), temp: String(avgBest) })
    : t("summaryNone", { name: p.name });

  const th = clim.thresholdNormal;
  const faqs = [
    // Own answer instead of the page summary verbatim.
    // Same gate as the summary: `faqA1` promises "at their driest and most comfortable", and
    // `faqA1none` is the sentence for a place where no window stands out.
    { q: t("faqQ1", { name: p.name }), a: recommend && bestNames.length ? t("faqA1", { name: p.name, months: rangeLabel ?? listMonths(bestNames), temp: String(avgBest) }) : t("faqA1none", { name: p.name }) },
    { q: t("faqQ2", { name: p.name }), a: t("faqA2", { name: p.name, min: round(tMin), coolMonth: coolestMonth ? MONTHS_LONG[coolestMonth.m] : "", max: round(tMax), warmMonth: warmestMonth ? MONTHS_LONG[warmestMonth.m] : "", summer: round(th.summer), hot: round(th.hot) }) },
    { q: t("faqQ3", { name: p.name }), a: driest ? t("faqA3", { name: p.name, month: MONTHS_LONG[driest.m], mm: round(driest.rain as number) }) : t("faqA3none", { name: p.name }) },
  ];
  const ld = jsonLdScript([
    trailLd([{ name: t("crumbHome"), url: prefix || "/" }, { name: hubStrings(lang)("bt.crumb"), url: `${prefix}/best-time-to-visit` }, { name: t("crumb", { name: p.name }), url: `${prefix}/best-time-to-visit/${p.slug}` }]),
    geoPlaceLd({ type: "City", name: p.name, path: `/best-time-to-visit/${p.slug}`, lat: p.lat, lon: p.lon, countryCode: p.countryCode, countryLabel: countryLabel(p.countryCode, lang) }),
    webPageLd({ path: `${prefix}/best-time-to-visit/${p.slug}`, name: t("h1", { name: p.name }), description: t("metaDesc", { name: p.name }), dateModified: new Date().toISOString(), inLanguage: lang, speakable: ["[data-speakable]"], primaryImage: { url: ogCityImage(p.name, p.isCountry ? "" : localizedCountry(p.countryCode, lang), lang, undefined, { kind: "besttime", cc: p.countryCode })[0].url, caption: t("h1", { name: p.name }), width: 1200, height: 630 } }),
    faqLd(faqs),
  ]);

  // THE PAGE IS SHAPED BY THE KIND OF ANSWER IT HAS.
  //
  // Where there is a window, the verdict card leads and the seasons follow the charts, as a
  // summary of what has already been shown. Where there is NOT — a year whose twelve months are
  // alike, or one where no month is any good — the page used to lose its lead card and gain
  // nothing in its place, so it opened on a two-week forecast and left the reader to assemble the
  // answer out of a month table. There the four seasons ARE the answer, and they move to the top.
  // No new string for either arrangement: it is the same block in a different place.
  const seasonsBlock = (
    <BestTimeSeasons
      seasons={seasons}
      fmt={(v) => intFmt.format(v)}
      labels={{
        heading: t("seasonBySeason"),
        bandLabel: { ideal: t("band.ideal"), good: t("band.good"), fair: t("band.fair"), avoid: t("band.avoid") },
        high: monthLabels.high,
        avg: t("avg"),
        rain: monthLabels.rain,
        bestWindow: t("bestWindow"),
      }}
    />
  );

  const destinations = await destinationsPromise;

  return (
    <AdsAllowedProvider value={secondaryIndexable}>
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <p data-speakable className="animate-rise -mt-1 text-sm text-ink-soft">{summary}</p>

      {/* Where there is NO window, the four seasons take the lead position. See seasonsBlock. */}
      {!recommend && seasonsBlock}

      {/* The verdict card. Rendered ONLY where there is a verdict to give — see bestWindow():
          a place whose twelve months are alike, or whose best month is still poor, gets the
          month-by-month block and the season cards instead of a green card recommending three
          months picked out of a flat list by noise. */}
      {recommend && bestNames.length > 0 && (
        <BestTimeVerdict
          band={bestBand}
          score={bestScore}
          monthNames={bestNames}
          rangeLabel={rangeLabel}
          factors={windowFactors}
          figures={[
            ...(avgBestHigh != null
              // The VALUE in its own dir="ltr" run. Concatenating a localized label with a
              // latin measurement makes one mixed string, and on /ar the bidi algorithm put the
              // unit first: "C° 28~" instead of "~28 °C" (measured 04.10.2026). The three figures
              // below need no such treatment — they come from translated templates, which order
              // their own number (Arabic's `avgAbout` starts with it).
              ? [{ key: "high", icon: <Thermometer className="size-3.5 text-hot" aria-hidden="true" />, text: <>{monthLabels.high} <span dir="ltr">~{intFmt.format(avgBestHigh)} °C</span></> }]
              : []),
            ...(avgBest != null
              ? [{ key: "mean", icon: <Sparkles className="size-3.5" style={{ color: BAND_COLOR[bestBand] }} aria-hidden="true" />, text: t("avgAbout", { temp: avgBest }) }]
              : []),
            ...(driest ? [{ key: "driest", icon: <Umbrella className="size-3.5" style={{ color: ACCENTS.info }} aria-hidden="true" />, text: t("driest", { month: MONTHS_SHORT[driest.m] }) }] : []),
            { key: "warm", icon: <Sun className="size-3.5" style={{ color: ACCENTS.mod }} aria-hidden="true" />, text: t("warmDaysYr", { n: round(th.summer) }) },
          ]}
          labels={{
            heading: t("bestWindow"),
            comfort: t("comfort"),
            comfortTip: t("comfortTip"),
            verdict: t(`band.${bestBand}`),
            factor: factorLabel,
          } satisfies VerdictLabels}
        />
      )}

      <OutlookStrip days={outlook} lang={lang} heading={t("nextTwoWeeks", { name: p.name })} badge={t("liveForecast")} />

      <section className="rounded-3xl glass p-5" aria-labelledby="bt-months-h">
        <h2 id="bt-months-h" className="flex items-center gap-1.5 text-sm font-semibold text-ink">{t("monthByMonth")}<InfoTip label={t("monthTip")} /></h2>
        <p className="mt-1 text-[11px] text-ink-dim">{t("monthByMonthSub", { baseline: baselineLabel(clim, lang) })}</p>
        {/* 12 comfort tiles (6×2 on phones, one row from sm) + a month table that is a card list
            on phones and a real grid with a header row from md — see BestTimeMonths.tsx. */}
        <MonthStrip rows={monthRows} labels={monthLabels} lang={lang} />
        <MonthTable rows={monthRows} labels={monthLabels} lang={lang} />
      </section>

      {/* Temperature (half) + a fitting rectangle ad exactly where rainfall used to sit
          (md+ only; on mobile the grid is one column and the ad is hidden). */}
      {/* grid-cols-1, not the implicit auto column: the twelve temperature bars counted their full
          width as the column minimum and pushed a 320 px page 13 px sideways (live probe 17.09.2026),
          while the same bars in the rainfall card below — outside a grid — fit. */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:items-start">
        <section className="min-w-0 rounded-3xl glass p-5" aria-labelledby="bt-temp-h">
          <h2 id="bt-temp-h" className="flex items-center gap-1.5 text-sm font-semibold text-ink"><Thermometer className="size-4 text-hot" aria-hidden="true" />{t("avgTemperature")}</h2>
          <MonthClimateChart
            columns={tempColumns}
            height={118}
            lang={lang}
            labels={{ high: monthLabels.high, low: monthLabels.low, freezing: `${intFmt.format(0)} °C`, bestWindow: t("bestWindow") }}
          />
          <p className="mt-3 text-[11px] text-ink-dim">{t("tempNote")}</p>
        </section>
        <AdRectangle className="!my-0" />
      </div>

      {/* Rainfall gets its OWN full-width row so all 12 months + values fit (no overflow). */}
      <section className="rounded-3xl glass p-5" aria-labelledby="bt-rain-h">
        <h2 id="bt-rain-h" className="flex items-center gap-1.5 text-sm font-semibold text-ink"><Umbrella className="size-4" style={{ color: ACCENTS.info }} aria-hidden="true" />{t("avgRainfall")}</h2>
        {(driestMonth || wettestMonth) && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {driestMonth && (
              <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold" style={{ background: tint(ACCENTS.good, 14), color: ACCENTS.good }}>
                {t("driestMonth")}
                <span className="font-medium opacity-80">{MONTHS_LONG[driestMonth.m]}</span>
                <span className="tnum font-medium opacity-80" dir="ltr">{round(driestMonth.r)} mm</span>
              </span>
            )}
            {wettestMonth && (
              <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold" style={{ background: tint(ACCENTS.info, 14), color: ACCENTS.info }}>
                {t("wettestMonth")}
                <span className="font-medium opacity-80">{MONTHS_LONG[wettestMonth.m]}</span>
                <span className="tnum font-medium opacity-80" dir="ltr">{round(wettestMonth.r)} mm</span>
              </span>
            )}
          </div>
        )}
        <div className="mt-3"><AnimatedBars bars={rainBars} unit="mm" height={72} /></div>
        {/* Nur die Stufe, nicht die Millimeter: die stehen schon im aria-label der Monatskacheln
            und in der Monatstabelle. Was fehlte, war das Wort zur Farbe. */}
        {rainBandText && <p className="sr-only">{rainBandText}</p>}
        <p className="mt-3 text-[11px] text-ink-dim">{t("rainNote")}</p>
      </section>

      {recommend && seasonsBlock}

      {/* De-duplicated vs. /climate: this page owns the TRAVEL-TIMING angle (warmest/coolest
          month), while the all-time records + long-term warming trend — pure climate-reference —
          live on /climate/<city> (linked below + at the page foot). Keeping both blocks here made
          two indexable pages for the same city share a large ERA5 body; this keeps them distinct. */}
      <section className="rounded-3xl glass p-5" aria-labelledby="bt-climate-h">
        <h2 id="bt-climate-h" className="text-sm font-semibold text-ink">{t("climateDetail")}</h2>
        <p className="mt-3 flex items-center gap-1.5 text-sm text-ink-dim">
          <ArrowUp className="size-3.5" aria-hidden="true" />{t("warmestCoolest", { warm: warmestMonth ? `${MONTHS_LONG[warmestMonth.m]} (${round(warmestMonth.temp as number)} °C)` : "—", cool: coolestMonth ? `${MONTHS_LONG[coolestMonth.m]} (${round(coolestMonth.temp as number)} °C)` : "—" })}
        </p>
        {climateHref && secondaryIndexable && (
          <p className="mt-2 text-xs text-ink-dim">
            <Link href={climateHref} className="text-ink-soft underline-offset-2 transition hover:text-ink hover:underline">{t("fullClimate")}</Link>
          </p>
        )}
      </section>

      {/* Mid-page ad (responsive: in-article fills tablet/desktop, mobile banner on phones). */}
      <AdInArticle />
      <AdMobileBanner />

      {/* Popular worldwide destinations — a fresh, shuffled pick each refresh (SEO + discovery). */}
      {destinations.length > 0 && (
        <section className="rounded-3xl glass p-5" aria-labelledby="bt-world-h">
          <h2 id="bt-world-h" className="flex items-center gap-1.5 text-sm font-semibold text-ink"><Sparkles className="size-4" style={{ color: ACCENTS.info }} aria-hidden="true" />{t("worldHeading")}</h2>
          <p className="mt-1 text-[11px] text-ink-dim">{t("worldNote")}</p>
          <div className="mt-3">
            <ShuffledDestinations items={destinations} basePath={`${prefix}/best-time-to-visit`} count={12} />
          </div>
        </section>
      )}

      <CitySuggestions lat={p.lat} lon={p.lon} basePath={`${prefix}/best-time-to-visit`} heading={t("nearbyHeading", { country: localizedCountry(p.countryCode, lang) })} lang={lang} countryCode={p.countryCode} excludeSlug={p.slug} />
      <NearbyCityLink lat={p.lat} lon={p.lon} countryCode={p.countryCode} lang={lang} prefix={prefix} />
      {holidayPool.length > 0 && (
        <HolidayCompareStrip pool={holidayPool} initial={holidayInitial} lang={lang} />
      )}
      {/* This place's own paragraphs, moved here from under the hero (v1.26.11): see ViewProse.
          DIESE LISTE UND DIE DES DEGRADIERTEN ZWEIGS (oben) MUESSEN DIESELBEN SEIN. Sie waren es
          nicht: jede neue Sprachschicht wurde in die ERSTE Liste der Datei eingehaengt, und das
          ist die des Fallbacks — der volle Zweig, den fast jeder Besucher sieht, verlor so
          Maghreb, Nordafrika, Polnisch, Russisch und Daenisch. `view-prose-wiring.test.ts`
          vergleicht die Listen jetzt Zeichen fuer Zeichen. */}
      <ViewProse paragraphs={[sunContext, deContext, alpineContext, usContext, gbContext, frContext, maghrebContext, ptContext, brContext, lusoContext, capContext, naContext, auContext, nlContext, plContext, fiContext, itContext, esContext, jaContext, elContext, ruContext, svContext, trContext, daContext]} />
      <FaqList faqs={faqs} lang={lang} />
      {/* Single pre-footer ad (the mid-page unit above already covers this page); keeps ad
          density — and CLS/CWV headroom — sensible on an otherwise strong SEO page. */}
      <AdBanner />
      <AdMobileBanner />
      <div className="flex flex-wrap gap-2">
        {climateHref && secondaryIndexable && (
          <Link href={climateHref} className="chip">{t("fullClimate")}</Link>
        )}
        {liveWeatherHref && <Link href={liveWeatherHref} className="chip">{t("liveWeather", { name: p.name })}</Link>}
        {/* If this destination is a curated beach, link to its marine forecast — reciprocal with
            BeachView's best-time chip. Reuses the localized beach crumb label (no extra i18n). */}
        {resolveBeach(p.slug) && (
          <Link href={`${prefix}/beach-weather/${p.slug}`} className="chip">{beachStrings(lang)("crumb", { name: p.name })}</Link>
        )}
        {/* If this destination is a curated ski resort, link to its snow report — reciprocal with
            SkiView's best-time chip. Reuses the localized ski crumb label (no extra i18n). */}
        {resolveSki(p.slug) && (
          <Link href={`${prefix}/ski-weather/${p.slug}`} className="chip">{skiStrings(lang)("crumb", { name: p.name })}</Link>
        )}
      </div>
      <Link href={`${prefix}/about`} className="block px-1 py-1 text-[11px] text-ink-dim transition hover:text-ink-soft">{t("sourceNote")}</Link>
    </>
    </AdsAllowedProvider>
  );
}
