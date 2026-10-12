// Shared, locale-aware city weather page body — rendered by BOTH the English
// /weather/<country>/<city> route and the localized /<lang>/weather/... route, so
// there is one implementation. Server component: fetches forecast + air-quality
// directly (ISR) and renders localized SEO content + an embedded interactive chart.
import Link from "next/link";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { countryName, countrySlug, cityPath, citySlug } from "@/lib/seo/place-format";
import { daCityFaq, daCityProfile } from "@/lib/seo/da-city-copy";
import { cityVerticalContext } from "@/lib/seo/city-vertical-context";
import { nearbyCities, topWorldCities, topEuropeCities } from "@/lib/db/seo";
import { getAirQualityDirect, getBriefsDirect } from "@/lib/forecast-server";
import { getForecastCached } from "@/lib/seo/air-cached";
import { hasForecastData } from "@/lib/seo/data-quality";
import { BestWeatherRanking, GROUP_LABEL, SCOPE_LABELS, hasRanking, type BestPool } from "@/components/seo/BestWeatherRanking";
import { BestWeatherTabs } from "@/components/seo/BestWeatherTabs";
import { conditionLabel, inlineCondition, popForCode, weatherInfo } from "@/lib/weather-codes";
import { AQ_COLORS, aqLevelLabel } from "@/lib/seo/fact-levels";
import { aqiBand, compass, fmtNum, fmtPercent, fmtZoned, localizeDigits, speedUnit, tempInk, uvBand } from "@/lib/units";
import { aqiStandardFor, aqiStandardLabel, eaqiLevel } from "@/lib/weather/aqi-standard";
import { pollenReading } from "@/lib/copilot-i18n";
import { STRINGS } from "@/lib/i18n-strings";
import { EXTRA } from "@/lib/i18n-extra";
import { SeoWorldStrip } from "@/components/seo/SeoWorldStrip";
import { breadcrumbLd, placeLd, webPageLd, faqLd, jsonLdScript, viewPagePath } from "@/lib/seo/jsonld";
import { ogCityImage } from "@/lib/seo/og-url";
import { FaqList } from "@/components/seo/FaqList";
import { proseSectionClass, PROSE_COLUMN_CHARS } from "@/components/seo/ViewProse";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { CityForecastDays, type DayDetail, type DayLabels, type DayHours } from "@/components/seo/CityForecastDays";
import { seoDict, BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { bestTimeStrings } from "@/lib/seo/best-time-i18n";
import { tstr } from "@/lib/i18n-server";
import { localizedCity, localizedCountry, localizedRegion } from "@/lib/place-i18n";
import { cityLabelWithRegion, sameNameTwins } from "@/lib/seo/place-disambiguation";
import { comparePartnersOf, isrRotationSeed } from "@/lib/seo/compare-pairs";
import { compareSuggestLabels } from "@/lib/seo/compare-suggest-i18n";
import { CityHourly } from "@/app/(en)/weather/[...slug]/CityHourly";
import { NextHoursCurve } from "@/components/dashboard/NextHoursCurve";
import { CityLiveCards } from "@/components/seo/CityLiveCards";
import { kuerzeFuerLiveKarten } from "@/lib/weather/live-cards-window";
import { CityWeatherFallback, type FallbackLabels } from "@/components/seo/CityWeatherFallback";
import { PrecipBars, TempTrend, HourHeatStrip, WindBars } from "@/components/seo/VariantCharts";
import { DaylightList } from "@/components/seo/DaylightList";
import { showLessLabel } from "@/lib/disclosure-labels";
import { cityClimateIntro } from "@/lib/seo/city-climate-intro";
import { cityDescOverride, cityProfileHeading } from "@/lib/seo/city-desc-overrides";
import { usCityFaq, usCityCopy } from "@/lib/seo/us-city-copy";
import { gbCityFaq, gbCityCopy } from "@/lib/seo/gb-city-copy";
import { enSituationPhrase } from "@/lib/seo/en-city-districts";
import { enAdminPhrase } from "@/lib/seo/en-admin-copy";
import { svCityCopy, svCityFaq } from "@/lib/seo/sv-city-copy";
import { capitalCityCopy, capitalCityFaq } from "@/lib/seo/capital-city-copy";
import { naCityCopy, naCityFaq } from "@/lib/seo/nafrica-en-city-copy";
import { auCityCopy, auCityFaq } from "@/lib/seo/au-city-copy";
import { frCityCopy, frCityFaq, frQuartierPhrase } from "@/lib/seo/fr-city-copy";
import { maghrebCityCopy, maghrebCityFaq } from "@/lib/seo/maghreb-city-copy";
import { trCityCopy, trCityFaq } from "@/lib/seo/tr-city-copy";
import { ptCityCopy, ptCityFaq } from "@/lib/seo/pt-city-copy";
import { brCityCopy, brCityFaq } from "@/lib/seo/br-city-copy";
import { lusoCityCopy, lusoCityFaq } from "@/lib/seo/lusofonia-city-copy";
import { itCityCopy, itCityFaq } from "@/lib/seo/it-city-copy";
import { nlCityFaq, nlCityProfile } from "@/lib/seo/nl-city-copy";
import { fiCityCopy, fiCityFaq } from "@/lib/seo/fi-city-copy";
import { esCityCopy } from "@/lib/seo/es-city-copy";
import { jaCityCopy, jaCityH1 } from "@/lib/seo/ja-city-copy";
import { elCityCopy, elCityFaq } from "@/lib/seo/el-city-copy";
import { ruCityCopy } from "@/lib/seo/ru-city-copy";
import { plCityFaq, plCityH1, plCityProfile } from "@/lib/seo/pl-city-copy";
import { deCityCopy, deCityProfile } from "@/lib/seo/de-city-copy";
import { alpineCityCopy } from "@/lib/seo/alpine-city-copy";
import { citySiteParagraph } from "@/lib/seo/city-site-facts";
import { provenanceText, climateIntroLocalized } from "@/lib/seo/city-page-locales";
import { ForecastFeedback } from "@/components/seo/ForecastFeedback";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { AirportPlanes } from "./AirportPlanes";
import { SECONDARY_CITY_MIN_POP, citySecondaryIndexableLang } from "@/lib/seo/robots";
import { AdsAllowedProvider } from "@/lib/ads/AdsAllowedContext";
import { cityAdsAllowed } from "@/lib/ads/doorway-gate";
import { cityVerticalLinks } from "@/lib/seo/city-vertical-links";
import { NearbyAirports } from "@/components/seo/NearbyAirports";
import { computeInsights, selectInsights } from "@/lib/weather/insights/engine";
import { WeatherInsights } from "@/components/weather/WeatherInsights";
import { consensusFromForecast, modelLabels } from "@/lib/weather/model-consensus";
import { ForecastConfidenceCard } from "@/components/weather/ForecastConfidenceCard";
import { METRIC, ACCENTS, tint } from "@/lib/colors";
import { hotCls, hotStyle } from "@/lib/hot";
import { Cloud, Droplets, Eye, Gauge as GaugeIcon, Hourglass, SunMedium, Sunrise, Sunset, Thermometer, Wind } from "lucide-react";
import { Flag } from "@/components/ui/Flag";
import { WeatherHero, type HeroMetric } from "@/components/weather/WeatherHero";
import { LiveWeatherHero } from "@/components/weather/LiveWeatherHero";
import { weatherTheme } from "@/lib/weather/themes";
import { resolveLocationHero } from "@/lib/images/resolver";
import { lookupPolicy } from "@/lib/images/lookup-gate";
import { HourlyForecast, type HourCell } from "@/components/weather/HourlyForecast";
import { stundenFenster } from "@/lib/weather/current-hour";
import { TodayConditions, type TodayItem } from "@/components/weather/TodayConditions";
import { WeatherIcon } from "@/components/ui/WeatherIcon";
import { WeatherAlerts } from "@/components/weather/WeatherAlerts";
import { deriveAlerts } from "@/lib/alerts";
import { WeatherRadarPreview } from "@/components/weather/WeatherRadarPreview";
import { LiveClock } from "@/components/weather/LiveClock";
import { precipContext } from "@/lib/weather/precip-context";

import { type ForecastVariant, variantStrings, variantNavLabels } from "@/lib/seo/forecast-variant";
import type { City } from "@/lib/world-cities";
import type { GeoPlace } from "@/lib/types";
import { placeLabels } from "@/lib/seo/ld-place-labels";
import { numRange, labelSep } from "@/lib/i18n-punctuation";
import { ExploreMore, ExploreGroup } from "@/components/seo/ExploreMore";

const round = (n: number) => Math.round(n);

export async function CityWeather({ city, lang, variant }: { city: City; lang: PageLang; variant?: ForecastVariant }) {
  const t = seoDict(lang);
  const bcp = BCP47[lang];
  const country = countryName(city.countryCode);
  // Localized city + country for the VISIBLE title/breadcrumb (the English `country`
  // stays for the SEO leads + JSON-LD that a default-'en' crawler renders).
  const cityLoc = localizedCity(city.name, lang, city.countryCode);
  const countryLoc = localizedCountry(city.countryCode, lang, country);
  // admin1 arrives in English from the place store ("State of Berlin", "Bavaria"), which
  // left the middle breadcrumb rung untranslated on every localized page.
  const regionLoc = localizedRegion(city.regionName, lang, city.countryCode);
  // Where another settlement in this country holds the same slug, the bare name is not enough:
  // both Friedbergs rendered "Weather in Friedberg, Germany". Naming the region tells the visitor
  // which town this is and stops the two pages reading as duplicates of each other.
  const cityLabel = cityLabelWithRegion(cityLoc, city, lang);
  // DIE KLAMMER DER H1 TRUG DAS LAND. Die gemeinsame japanische Vorlage setzt 「{c}（{co}）の天気」,
  // also 「清水町（日本）の天気」 auf einer japanischen Seite eines japanischen Orts — und es gibt
  // zwei 清水町 (北海道 und 静岡県), die diese Klammer gerade nicht unterscheidet. Das Land steht
  // ausserdem eine Zeile darueber in der Brotkrume. Die Praefektur ist die Sortierebene der
  // japanischen Suche, und `jaCityTitle` traegt sie seit v1.40.15; die H1 trug weiter das Land.
  // `jaCityH1` liefert `undefined` fuer jede andere Sprache und jedes andere Land — fuer
  // 「ローマ（イタリア）の天気」 bleibt die gemeinsame Vorlage richtig. Siehe lib/seo/ja-city-copy.
  const jaH1 = jaCityH1(cityLabel, lang, city);
  const jaH1Loc = jaCityH1(cityLoc, lang, city);
  // UND DIE POLNISCHE H1, aus demselben Grund eine Stufe weiter: die gemeinsame Reihe setzt
  // den Namen hinter dem Lokativ-Praeposition im NOMINATIV ein (auf der Produktion gemessen:
  // „Pogoda w Zakopane”, „Pogoda w Kluczbork”, „Pogoda w Koło”), wo das Polnische die
  // deklinierte Form verlangt. Nur fuer polnische Orte auf der polnischen Fassung; die
  // japanische Schicht steht davor, und die beiden Tore schliessen sich gegenseitig aus.
  //
  // Zwei Formen, weil diese Datei zwei Etiketten benutzt: `cityLabel` traegt bei Namensvettern
  // die Woiwodschaft in Klammern (fuenf der 85 polnischen Orte), `cityLoc` nicht.
  const plH1 = plCityH1(cityLabel, cityLoc, countryLoc, lang, city);
  const plH1Plain = plCityH1(cityLoc, cityLoc, countryLoc, lang, city);
  // The BreadcrumbList used to emit the raw English rungs ("Home > Germany > Hesse > Marburg an
  // der Lahn") on every localized twin, while the VISIBLE trail three rungs below rendered
  // t.home/countryLoc/regionLoc/cityLoc. Google requires the two to agree — and it is the
  // JSON-LD one it draws in the result. Same object for all three emit sites.
  const crumbLabels = { home: t.home, country: countryLoc, region: regionLoc, city: cityLoc };
  // A region rung that reads exactly like the city ("Startseite / Deutschland / Berlin / Berlin",
  // live 12.09.2026 — the city-states Berlin, Hamburg, Bremen, Wien, Singapur …) says nothing and
  // looks like a bug. Dropped from the visible trail AND the BreadcrumbList, which must agree.
  const showRegionCrumb = !!(city.region && city.regionName && city.regionHubIndexable) &&
    regionLoc.trim().toLowerCase() !== cityLoc.trim().toLowerCase();
  const crumbCity = showRegionCrumb ? city : { ...city, regionHubIndexable: false };
  // Over-fetch a WIDER nearby candidate pool than we show: the geographically
  // nearest towns are often within ~10 km and share the page city's exact rounded
  // temperature, which looks broken ("every town shows 33°"). Briefs for this wider
  // set ride the SAME combined batch (no extra upstream call); below we keep only
  // towns whose weather DIFFERS, ranked by divergence.
  const NEAR_SHOW = 12;
  const NEAR_CANDIDATES = 36;
  // Kick off the forecast + air-quality upstream pulls IMMEDIATELY — they only need the city
  // coords, so they run CONCURRENTLY with the place-pool DB queries below instead of waiting
  // behind them (latency-audit rec.: fetch the forecast in parallel with resolve, not
  // sequentially). Promises are awaited together further down.
  const fcP = getForecastCached(city.lat, city.lon, city.timezone);
  const airP = getAirQualityDirect(city.lat, city.lon);
  // Mark as handled so a rejection during the DB await below can't surface as an
  // unhandledRejection before Promise.allSettled attaches its handler (it still sees the rejection).
  fcP.catch(() => {});
  airP.catch(() => {});
  // Localized pages emit /<lang>/ URLs in their canonical, links AND JSON-LD so the
  // structured-data URLs match the page's own canonical (en pages use "").
  const weatherPrefix = lang === "en" ? "" : `/${lang}`;
  // THE /weather leaf of the RESOLVED place, built ONCE. This is the busiest page of the site and
  // it rebuilt the same string eleven times per render — the WebPage @id, the breadcrumb, the
  // variant tabs (×2 rows), the sibling chips and the two EN-only ones — while cityPath() costs
  // 13.1 us a call (a fresh Intl.DisplayNames per country slug; node 25, measured 30.08.2026).
  // `enWeatherPath` is the un-prefixed form the catch-all rewrites and the EN-only links need.
  const enWeatherPath = cityPath(city);
  const weatherHref = `${weatherPrefix}${enWeatherPath}`;
  // Naming the region says WHICH Friedberg this is; these links get the visitor to the other
  // one. They also carry the only real inbound link the shadowed twin's page ever gets.
  const twins = sameNameTwins(city, lang, weatherPrefix);

  // Internal compare-suggestion links: this city's INDEXABLE curated compare partners, a
  // rotating window (30-min ISR bucket) so successive renders surface DIFFERENT pairs and
  // Google keeps discovering more of the compare corpus. Empty for cities with no curated pair
  // (the section then doesn't render). Un-orphans the compare vertical the same way the
  // region-hub breadcrumb un-orphaned the region hubs.
  const cmpLabels = compareSuggestLabels(lang);
  const cmpSeed = isrRotationSeed();
  const cmpKey = citySlug(city);
  // NICHT HIER ABWARTEN. Dieser Aufruf braucht nur `cmpKey` und `cmpSeed` — beide stehen eine
  // Zeile darueber synchron fest — und sein Ergebnis wird erst ~1.100 Zeilen weiter unten im JSX
  // gelesen. Abgewartet blockierte er die drei UNABHAENGIGEN Ortspool-Abfragen direkt darunter
  // und danach `getBriefsDirect`, das auf deren Ergebnis wartet: die Seite zahlte damit die SUMME
  // von vier Stufen statt der laengsten. Gemessen am 08.10.2026 auf einer frischen Replica, ein
  // einzelner kalter Render ohne Fremdlast: `/weather/portugal/braga` 23,82 s gegen
  // `/uv-index/chile/arica` 1,90 s — dieselbe Stadtklasse, und die /weather-Ansicht ist die, die
  // Bing zu 46,9 % holt.
  //
  // Die Fallback-Kette (leeres Ergebnis -> zweiter Versuch mit `city.slug`) gehoert MIT in das
  // Versprechen, sonst waere nur die erste Haelfte ausgehangen und die zweite liefe weiterhin
  // sequenziell. `.catch` hier statt oben, damit eine Ablehnung nicht als unhandledRejection
  // auftaucht, bevor unten das `await` den Haendler anhaengt — dieselbe Vorsichtsmassnahme wie
  // bei `fcP`/`airP`. Ein Fehlschlag laesst den Abschnitt einfach weg, wie bisher auch.
  const comparePartnersP = (async () => {
    const first = await comparePartnersOf(cmpKey, 8, cmpSeed);
    if (first.length > 0 || !city.slug || city.slug === cmpKey) return first;
    return await comparePartnersOf(city.slug, 8, cmpSeed);
  })().catch(() => [] as Awaited<ReturnType<typeof comparePartnersOf>>);
  const prettyPlace = (s: string) => s.replace(/-/g, " ").replace(/(^|\s)\S/g, (c) => c.toUpperCase());

  // "Best weather today" pools — worldwide, Europe and nearby. The three place-pool DB queries are
  // independent, so run them TOGETHER (not in series). Their conditions come from a SINGLE combined
  // briefs batch (one upstream call, not three) fetched alongside the main forecast, so the extra
  // cost is light + 429-safe (getBriefsDirect falls back to met.no).
  const [nearCandidates, bwWorld, bwEurope] = await Promise.all([
    // Inhabitants floor, or "nearby" degenerates into the page city's OWN districts. Measured on
    // 2026-08-27, /weather/italy/florence offered eleven neighbours and every one was a Florence
    // quarter — Isolotto, Legnaia, Novoli, Soffiano, Torcicoda … Those rows carry population 0, so
    // each chip is an internal link Google discards as noindex, and "best weather nearby" ranks
    // twelve readings of the same weather station. With the floor the same page reaches Prato,
    // Pistoia, Siena, Lucca, Arezzo and Pisa — real towns with their own forecast and their own
    // indexable page. NearbyInView has done this since v1.23.18; the weather view is the busiest
    // one that had been left out. The API widens its radius ladder (1.6°→5°→12°) whenever a floor
    // is set, so a small town still gets neighbours instead of an empty strip.
    nearbyCities(city, NEAR_CANDIDATES, SECONDARY_CITY_MIN_POP),
    topWorldCities(10),
    topEuropeCities(10),
  ]);
  const bwPool = [...bwWorld, ...bwEurope, ...nearCandidates];

  const [fcRes, airRes, bwRes] = await Promise.allSettled([
    fcP,
    airP,
    getBriefsDirect(bwPool.map((c) => ({ lat: c.lat, lon: c.lon }))),
  ]);
  const fc = fcRes.status === "fulfilled" ? fcRes.value : null;
  const air = airRes.status === "fulfilled" ? airRes.value : null;
  const bwBriefs = bwRes.status === "fulfilled" ? bwRes.value : [];
  const bwWorldBriefs = bwBriefs.slice(0, bwWorld.length);
  const bwEuropeBriefs = bwBriefs.slice(bwWorld.length, bwWorld.length + bwEurope.length);
  const nearCandBriefs = bwBriefs.slice(bwWorld.length + bwEurope.length); // CurrentBrief[], index-aligned with nearCandidates

  if (!fc || !hasForecastData(fc)) {
    // BOTH upstreams (Open-Meteo + MET Norway) were transiently unavailable at render
    // time — without a rescue this would render only the <h1> AND ISR would cache that
    // empty shell for the whole revalidate window. Mount the client fallback: it
    // live-fetches via /api/forecast (request-time, own MET Norway fallback, NOT the
    // poisoned full-route cache), so the visitor always sees real weather even when
    // served a cached-empty page. Crawlers still get the h1 + JSON-LD below.
    const fbAppStr = (k: string): string => STRINGS[lang]?.[k] ?? EXTRA[lang]?.[k] ?? STRINGS.en[k] ?? EXTRA.en[k] ?? k;
    const fbLabels: FallbackLabels = {
      loading: fbAppStr("clim.loading"),
      error: fbAppStr("error.weather"),
      retry: fbAppStr("error.retry"),
      feelsLike: t.facts.feelsLike,
      humidity: t.facts.humidity,
      pressure: t.facts.pressure,
      wind: t.facts.wind,
      cloud: t.facts.cloud,
      uv: t.facts.uv,
      visibility: t.facts.visibility,
      hourlyForecast: t.hourlyForecast,
      hourlyAria: t.hourlyAria(cityLoc),
      forecast16: t.forecast16,
    };
    return (
      <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="space-y-4 pb-6">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript([breadcrumbLd(crumbCity, weatherPrefix, crumbLabels), placeLd(city, weatherPrefix, placeLabels(city, lang))]) }} />
        <h1 data-speakable className="text-2xl font-semibold tracking-tight text-ink text-balance hyphens-auto break-words sm:text-3xl">{jaH1 ?? plH1 ?? t.h1(cityLabel, countryLoc)}</h1>
        <CityWeatherFallback lat={city.lat} lon={city.lon} lang={lang} bcp={bcp} labels={fbLabels} />
      </div>
    );
  }

  const c = fc.current;

  // ── Nearby DIVERGENCE ranking ────────────────────────────────────────────────
  // PREFER nearby towns whose weather differs from this page's city (so the list
  // doesn't read as a wall of identical "38°" clones) — but never collapse the
  // section to one or two entries. We rank EVERY candidate by divergence (temp gap
  // first, a different condition family as a tiebreaker) and keep the top NEAR_SHOW;
  // same-temp neighbours still fill the remaining slots (stable sort keeps them in
  // nearest-first order). This guarantees a full nearby ranking + chip set for every
  // city, including hot spells where most neighbours share the page city's temp.
  const pageTempR = round(c.temperature);
  const pageKind = weatherInfo(c.weatherCode).kind;
  const nearScored = nearCandidates
    .map((n, i) => ({ n, b: nearCandBriefs[i] }))
    .filter((x) => x.b != null) // tail candidates can be missing under a partial met.no batch
    .map((x) => ({
      n: x.n,
      b: x.b,
      dTemp: Math.abs(round(x.b.temperature) - pageTempR),
      dKind: weatherInfo(x.b.weatherCode).kind !== pageKind ? 1 : 0,
    }));
  nearScored.sort((a, b) => b.dTemp - a.dTemp || b.dKind - a.dKind);
  const nearSel = nearScored.slice(0, NEAR_SHOW);
  // Two index-aligned arrays the BestWeatherRanking consumes in lockstep (needs live briefs).
  const near = nearSel.map((x) => x.n);
  const bwNearBriefs = nearSel.map((x) => x.b);

  // Chip strips get their own list: the brief-ranked neighbours FIRST, then any remaining nearby
  // candidates (name only) to top up to NEAR_SHOW. This is what stops the "Städte in der Nähe" card
  // from rendering EMPTY when the weather upstream is throttled and every neighbour's brief came
  // back null (line above filters those out) — the strip still lists real nearby cities, just
  // without a temperature. Temps are looked up per-city so the two lists need not stay index-aligned.
  const briefByCity = new Map(nearCandidates.map((n, i) => [n, nearCandBriefs[i]] as const));
  const nearChips: City[] = (() => {
    const out = [...near];
    const used = new Set<City>(out);
    for (const n of nearCandidates) {
      if (out.length >= NEAR_SHOW) break;
      if (!used.has(n)) { out.push(n); used.add(n); }
    }
    return out;
  })();

  const cond = conditionLabel(weatherInfo(c.weatherCode).kind, lang);
  const condInline = inlineCondition(c.weatherCode, lang);

  // Die Farbwelt des Hero: Wettercode + Tageszeit + Temperatur (lib/weather/themes). Sie
  // ersetzt die frueheren `kind === "rain" ? … :`-Ketten und ist dieselbe Tabelle, aus der
  // auch die Uebersicht liest — Startseite und Ortsseite duerfen nicht wie zwei Apps
  // aussehen (§43).
  const heroTheme = weatherTheme({ code: c.weatherCode, kind: weatherInfo(c.weatherCode).kind, isDay: c.isDay, temperature: c.temperature });
  // Das Ortsfoto. Dieser Aufruf geht NIE an einen BILDANBIETER: er liest die eigene Ablage und
  // antwortet sofort — mit dem gespeicherten Bild oder mit "Wetterverlauf". Ist ueber den Ort noch
  // nichts bekannt, stoesst er die Suche im Hintergrund an (`void scheduleLookup`) und antwortet
  // trotzdem sofort. Diese Seite ist ISR-gerendert; ein blockierender Anbieteraufruf laege hier vor
  // dem ersten Byte (§8/§36).
  //
  // ER GEHT ABER SEHR WOHL ANS NETZ, und hier stand bis zum 08.10.2026 "NIE ans Netz" — das ist
  // falsch und hat mich bei der Suche nach der kritischen Kette eine Weile fehlgeleitet.
  // `getHeroImage` (lib/images/store.ts) ist dreistufig: L1 im Prozess (sofort), L2 **Redis**
  // (ein Rundlauf), L3 der **api** (`/api/v1/hero-images/...`) beim Redis-Fehltreffer. Der
  // Kommentar dort sagt zu L3 "Im Normalbetrieb wird dieser Zweig nie erreicht" — und genau diese
  // Annahme gilt hier nicht mehr: `deploy/frontend-recycle.sh` tauscht unter Last alle ~14 Minuten
  // eine Replica (Druckausloeser bei 1.400 MiB RSS, gemessen 11 Recycles in einer Stunde am
  // 08.10.), und nach jedem Tausch ist L1 fuer JEDEN Ort leer. "Nach einem Neustart" IST damit der
  // Normalbetrieb. Im api-Protokoll derselben Nacht standen `/api/v1/hero-images/...`-Abrufe unter
  // den `CannotGetJdbcConnectionException`-Fehlern — der Aufruf traegt also zu der Pool-Last bei,
  // unter der er selbst leidet.
  //
  // Er bleibt an dieser Stelle und wird NICHT nach oben zu `fcP`/`airP` gezogen, obwohl das eine
  // Stufe spart: oberhalb liegt die Ausstiegsstelle fuer den fehlenden Wetterbericht, und dort
  // wuerde er zusaetzlich laufen — samt `scheduleLookup`, also einer Anbietersuche fuer Seiten,
  // die gar kein Foto zeigen. Das ist eine Verhaltensaenderung, keine Beschleunigung.
  const heroImage = await resolveLocationHero({
    placeKey: `${city.countryCode.toLowerCase()}:${citySlug(city)}`,
    name: city.name,
    // Die lokalisierte Schreibweise als ALIAS — nicht als Suchbegriff (die bleiben englisch),
    // sondern fuer die Ortssignal-Pruefung: eine Commons-Datei heisst oft "Skyline von
    // Nürnberg.jpg" oder "兵庫県" statt mit dem englischen Namen.
    nameAliases: cityLoc && cityLoc !== city.name ? [cityLoc] : undefined,
    country,
    countryCode: city.countryCode,
    region: city.regionName,
    lat: city.lat,
    lon: city.lon,
    population: city.pop,
    // Der ISR-Render weiss nicht, wer fragt — meist ein Crawler. Kleine Orte werden hier nicht
    // gesucht, sondern als "offen" ausgeliefert; der Browser eines Menschen fragt dann nach
    // (LiveWeatherHero). Siehe lookup-gate.ts.
    lookup: lookupPolicy({ population: city.pop, automated: null }),
  });
  const heroAlt = [cityLoc, countryLoc].filter(Boolean).join(", ");
  // HIER abgewartet, nicht oben: das Versprechen laeuft seit vor den Ortspool-Abfragen und hat
  // inzwischen die drei DB-Abfragen, `getBriefsDirect` und den Hero-Aufruf an Zeit gehabt. An
  // dieser Stelle ist es praktisch immer schon erfuellt und kostet keine eigene Stufe mehr.
  // Es muss vor dem ersten Lesen im JSX stehen (erstes Vorkommen ~1.100 Zeilen weiter unten) und
  // NACH der Ausstiegsstelle fuer den fehlenden Wetterbericht — die rendert ohne diesen Abschnitt.
  const comparePartners = await comparePartnersP;
  const today = fc.daily[0];

  // A GeoPlace for THIS city so the seeded dashboard cards (air-quality, copilot,
  // alerts) fetch ITS air + warnings, not the visitor's geolocation. The id is a
  // stable lat/lon hash (drives the warnings re-fetch effect).
  const cityPlace: GeoPlace = {
    id: Math.round((city.lat + 90) * 1000) * 1_000_000 + Math.round((city.lon + 180) * 1000),
    name: city.name,
    latitude: city.lat,
    longitude: city.lon,
    country,
    countryCode: city.countryCode,
    admin1: city.region,
    timezone: fc.timezone,
    population: city.pop,
  };
  const feels = Number.isFinite(c.apparentTemperature) && Math.abs(c.apparentTemperature - c.temperature) >= 1 ? c.apparentTemperature : null;

  // Hier stand `findIndex(zeit >= jetzt)`: das trifft ausser exakt zur vollen Stunde IMMER
  // die naechste Stunde — und Position 0 bekam trotzdem das Etikett "Jetzt". Am 27.09.2026
  // stand dort um 10:45 die 11-Uhr-Prognose (18,3 Grad) neben einer Messung von 17,6.
  // Dieselbe Rechnung wie in der Uebersicht, siehe lib/weather/current-hour.
  const { startIdx, hours, jetztIdx } = stundenFenster(fc.hourly, c.time, 24);
  // Per-day wind range (min–max sustained km/h) folded out of the hourly series,
  // keyed by ISO date — the daily payload only carries the max, so the low end is
  // derived here. Falls back to windSpeedMax for days the hourly window misses.
  const windByDay = new Map<string, { min: number; max: number }>();
  for (const h of fc.hourly) {
    const day = h.time.slice(0, 10);
    const cur = windByDay.get(day);
    if (!cur) windByDay.set(day, { min: h.windSpeed, max: h.windSpeed });
    else {
      if (h.windSpeed < cur.min) cur.min = h.windSpeed;
      if (h.windSpeed > cur.max) cur.max = h.windSpeed;
    }
  }
  const aqi = air ? aqiBand(air.aqi, lang) : null;

  const summary = localizeDigits(t.summary({
    city: cityLoc,
    country: countryLoc,
    temp: c.temperature,
    cond,
    feels,
    humidity: c.humidity,
    wind: c.windSpeed,
    compass: compass(c.windDirection, lang),
    tMin: today ? today.tempMin : null,
    tMax: today ? today.tempMax : null,
    precipProb: today ? today.precipitationProbability : null,
  }), lang);

  const kmh = speedUnit("metric", lang); // Dutch uses km/u

  /**
   * Die vier Werte der Glasleiste im Hero (§3).
   *
   * Vier, nicht acht: das ist der ganze Punkt des Umbaus. Welche vier, sagt die Vorlage —
   * Wind, Luftfeuchtigkeit, Sicht, Luftdruck —, und das sind auch die vier, die eine Frage
   * beantworten, mit der jemand eine Wetterseite oeffnet. Bewoelkung und UV stehen in der
   * Zusatzzeile unter dem Hero, Temperatur und gefuehlte Temperatur im Hero selbst.
   *
   * Die Werte kommen FERTIG formatiert: der Hero uebersetzt nichts und rechnet keine
   * Einheiten um (siehe seinen Docblock).
   */
  const heroMetrics: HeroMetric[] = [
    {
      key: "wind",
      label: t.facts.wind,
      value: `${fmtNum(round(c.windSpeed), bcp)} ${kmh}`,
      note: compass(c.windDirection, lang),
      icon: <Wind className="size-3.5" aria-hidden="true" />,
    },
    {
      key: "humidity",
      label: t.facts.humidity,
      value: fmtPercent(round(c.humidity), bcp),
      icon: <Droplets className="size-3.5" aria-hidden="true" />,
    },
    {
      key: "visibility",
      // Ein Wert, den der Anbieter nicht liefert (met.no-Rueckfall), wird NICHT als "—"
      // gezeichnet: das Feld faellt weg, und die Leiste hat dann drei statt vier Feldern.
      label: t.facts.visibility,
      value: c.visibility > 0 ? `${fmtNum(round(c.visibility / 1000), bcp)} km` : "",
      icon: <Eye className="size-3.5" aria-hidden="true" />,
    },
    {
      key: "pressure",
      label: t.facts.pressure,
      value: `${fmtNum(round(c.pressure), bcp)} hPa`,
      icon: <GaugeIcon className="size-3.5" aria-hidden="true" />,
    },
    // Die Bewoelkung steht im Hero wie auf der Uebersicht (Wunsch des Betreibers, 21.09.2026),
    // nicht mehr als eigene Zeile unter der Vorhersage.
    {
      key: "clouds",
      label: t.facts.cloud,
      value: Number.isFinite(c.cloudCover) ? fmtPercent(round(c.cloudCover), bcp) : "",
      icon: <Cloud className="size-3.5" aria-hidden="true" />,
    },
  ].filter((m) => m.value !== "");
  // Airport / airfield places get the ambient flying-aircraft hero animation.
  const isAirport = /flughafen|airport|a[ée]roport|aeropuerto|aeroporto|luchthaven|lufthavn|flygplats|airfield/i.test(city.name);

  // Via fmtZoned (not a bare toLocaleDateString) so ar/fa render Western day
  // numbers — fmtZoned routes through withDigits, which forces Latin digits for
  // the RTL locales. A bare toLocaleDateString(bcp, …) would emit Arabic-Indic.
  const fmtDay = (iso: string) =>
    fmtZoned(iso, bcp, { weekday: "short", day: "numeric", month: "short" });
  const condOf = (wc: number) => conditionLabel(weatherInfo(wc).kind, lang);

  // ── Expandable 16-day detail data (precomputed server-side so the SSR markup stays
  // crawlable + SEO-localized; CityForecastDays only adds the click-to-expand panel). ──
  // Einmal, nicht je Stunde: die Schleife darunter laeuft ueber alle ~400 Stundenwerte.
  const r2 = (n: number): number => Math.round(n * 100) / 100;
  const hourlyByDay = new Map<string, DayHours>();
  for (const hr of fc.hourly) {
    const day = hr.time.slice(0, 10);
    let slot = hourlyByDay.get(day);
    if (!slot) {
      slot = { labels: [], temps: [], feels: [], precipProb: [], humidity: [], cloud: [] };
      hourlyByDay.set(day, slot);
    }
    slot.labels.push(fmtZoned(hr.time, bcp, { hour: "2-digit" }, fc.timezone) || hr.time.slice(11, 16));
    // ZWEI NACHKOMMASTELLEN, nicht siebzehn. Diese fünf Reihen sind Props einer
    // Client-Komponente (CityForecastDays) und landen damit ZUSAETZLICH zum gerenderten Markup im
    // RSC-Flight-Strom. Der Vorlauf liefert gemittelte Werte, also Perioden:
    // `8.033333333333333` sind 17 Zeichen fuer eine Zahl, die jeder Verbraucher ohnehin rundet
    // (`round(h.temps[i])`, `round(avg(h.humidity))`, `round(Math.min(...h.feels))`). Die einzige
    // Stelle mit den Rohwerten ist die Sparkline, und die ist vierzig Pixel hoch.
    //
    // Gemessen an /weather/germany/berlin am 08.10.2026: 1.617 Zahlen mit drei und mehr
    // Nachkommastellen, 22.731 Bytes. Gerundet sind es 6.457 — also **16 KB weniger je Seite**
    // bei 599 KB Gesamtgewicht (2,7 %). Bei Bings 39.268 /weather-Abrufen im Fenster 04.-07.10.
    // sind das rund 600 MB, die niemand braucht.
    //
    // ZWEI Stellen und nicht eine: bei einer koennte ein `round(avg(...))` theoretisch ueber eine
    // Rundungsgrenze kippen. Bei zwei liegt die Abweichung unter 0,005 und kann keinen
    // angezeigten Wert aendern — die Ersparnis ist praktisch dieselbe.
    slot.temps.push(r2(hr.temperature));
    slot.feels.push(r2(hr.apparentTemperature));
    slot.precipProb.push(r2(hr.precipitationProbability));
    slot.humidity.push(r2(hr.humidity));
    slot.cloud.push(r2(hr.cloudCover));
  }
  const fmtClock = (iso: string) => fmtZoned(iso, bcp, { hour: "2-digit", minute: "2-digit" }, fc.timezone) || "—";
  const daylightStr = (a: string, b: string) => {
    const ms = new Date(b).getTime() - new Date(a).getTime();
    if (!Number.isFinite(ms) || ms <= 0) return "—";
    const m = Math.round(ms / 60000);
    return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;
  };
  // Every key through tstr (STRINGS → EXTRA → base language → en). `STRINGS[lang] ?? STRINGS.en`
  // skipped EXTRA — where ja/ko/vi/zh keep their app strings — so the Japanese 14-day and hourly
  // pages read "Sunrise", "Sunset" and "Weather overview" (15.09.2026). Lookups only: never pass
  // this object on as a prop (a Proxy has no keys to serialise).
  const appS = new Proxy({} as Record<string, string>, { get: (_t, k) => tstr(lang, String(k)) });

  /**
   * Die Stundenleiste (§26) — dieselbe, die die Uebersicht zeigt.
   *
   * Das Symbol ist hier das STATISCHE (components/ui/WeatherIcon), nicht das animierte.
   * `AnimatedWeatherIcon` traegt "use client"; vierundzwanzig davon waeren vierundzwanzig
   * Client-Inseln in einer serverseitig gerenderten Seite, jede mit eigener Hydration, fuer
   * eine Flaeche von 32 Pixeln. Im Hero steht das animierte — dort ist es EINES und es traegt
   * die Lage.
   */
  const heroHours: HourCell[] = hours.slice(0, 24).map((h, i) => {
    const istJetzt = i === jetztIdx;
    const hLabel = istJetzt ? appS["lbl.now"] : fmtZoned(h.time, bcp, { hour: "numeric" }, fc.timezone);
    const pop = round(h.precipitationProbability);
    // "Jetzt" traegt die Messung — dieselbe Zahl, die der Hero darueber zeigt.
    const grad = istJetzt && Number.isFinite(c.temperature) ? c.temperature : h.temperature;
    return {
      key: h.time,
      label: hLabel,
      temp: `${fmtNum(round(grad), bcp)}°`,
      icon: <WeatherIcon code={h.weatherCode} isDay={h.isDay} className="size-8 text-ink-soft" aria-hidden="true" />,
      // Erst ab 20 %: darunter sagt die Zahl nichts, was der Wetterzustand nicht schon sagt,
      // und sie kostet auf einer 64 px schmalen Kachel eine ganze Zeile.
      pop: pop >= 20 ? fmtPercent(pop, bcp) : undefined,
      ariaLabel: `${hLabel}, ${fmtNum(round(grad), bcp)} °C, ${condOf(h.weatherCode)}`,
      now: istJetzt,
    };
  });

  /**
   * Die Heute-Karte (§27). Vier Werte, und das UV steht auch dann da, wenn es nichts zu tun
   * gibt — mit seinem Band daneben, siehe den Docblock von TodayConditions.
   */
  /**
   * Die abgeleiteten Wettermeldungen (§28), serverseitig gerechnet.
   *
   * `deriveAlerts` ist rein und braucht nur die Vorhersage, die Luftqualitaet und eine
   * Nachschlagefunktion — alles drei liegt hier vor. Das Ergebnis sind reine Objekte, die
   * eine Client-Komponente entgegennehmen darf.
   */
  const derivedAlerts = deriveAlerts(fc, air, (k) => tstr(lang, k));

  /** Ist Niederschlag hier gerade das Thema? Siehe lib/weather/precip-context. */
  const nass = precipContext(fc);

  const heuteItems: TodayItem[] = today
    ? [
        { key: "sunrise", label: appS["m.sunrise"], value: fmtClock(today.sunrise), icon: <Sunrise className="size-4" aria-hidden="true" />, accent: ACCENTS.warn },
        { key: "sunset", label: appS["m.sunset"], value: fmtClock(today.sunset), icon: <Sunset className="size-4" aria-hidden="true" />, accent: ACCENTS.hot },
        /* DIE TAGESLAENGE — die einzige Sonnenangabe, die auf dieser Seite nirgends stand.
 
           Die Uebersicht fuehrt sie in ihrer Sonnenbogen-Karte; die Ortsseite hat keine, und
           damit fehlte die Spanne zwischen den beiden Zeiten, die direkt daneben stehen.
           Gemessen trug die Karte 68 Zeichen auf 237 px (1.440 px, 27.09.2026) und war damit
           die duennste der Seite.
 
           Sie steht BEI den beiden Sonnenzeiten, nicht am Ende: die drei gehoeren zusammen,
           und die Tageslaenge ist die Rechnung aus den beiden davor.
 
           Nur wenn beide Zeiten da sind. `daylightStr` gibt sonst "—", und eine Kachel, die
           einen Gedankenstrich zeigt, ist die Art Flaeche, die dieses Haus ausraeumt. */
        ...(today.sunrise && today.sunset && daylightStr(today.sunrise, today.sunset) !== "—"
          ? [{
              key: "daylight",
              label: appS["m.daylight"],
              value: daylightStr(today.sunrise, today.sunset),
              icon: <Hourglass className="size-4" aria-hidden="true" />,
              accent: ACCENTS.mod,
            } as TodayItem]
          : []),
        {
          key: "uv",
          label: t.facts.uv,
          value: fmtNum(round(today.uvIndexMax), bcp),
          note: uvBand(today.uvIndexMax, lang).label,
          noteColor: uvBand(today.uvIndexMax, lang).color,
          icon: <SunMedium className="size-4" aria-hidden="true" />,
          accent: METRIC.uv,
        },
        {
          key: "rain",
          label: appS["m.rain"],
          value: fmtPercent(round(today.precipitationProbability), bcp),
          icon: <Droplets className="size-4" aria-hidden="true" />,
          accent: METRIC.precip,
        },
      ]
    : [];
  const dayLabels: DayLabels = {
    feelsLike: t.facts.feelsLike,
    wind: t.facts.wind,
    uv: t.facts.uv,
    humidity: t.facts.humidity,
    cloud: t.facts.cloud,
    sunrise: appS["m.sunrise"],
    sunset: appS["m.sunset"],
    daylight: appS["m.daylight"],
    expand: t.details,
    // `nav.more` and `act.close` live in EXTRA only — fine now that appS goes through tstr.
    more: appS["nav.more"],
    close: appS["act.close"],
  };
  const forecastDays: DayDetail[] = fc.daily.map((d) => {
    const w = windByDay.get(d.date);
    const hrs = hourlyByDay.get(d.date);
    return {
      date: d.date,
      dayLabel: fmtDay(d.date),
      condLabel: condOf(d.weatherCode),
      weatherCode: d.weatherCode,
      tempMin: d.tempMin,
      tempMax: d.tempMax,
      precipSum: d.precipitationSum,
      // Use the real upstream probability when present; otherwise (far-horizon /
      // met.no, where POP is unavailable and arrives as 0) fall back to a value
      // consistent with the day's weather code, so rain days never show "0%".
      precipProb: d.precipitationProbability > 0 ? d.precipitationProbability : popForCode(d.weatherCode),
      uvMax: d.uvIndexMax,
      windMin: w ? w.min : d.windSpeedMax,
      windMax: w ? Math.max(w.max, d.windSpeedMax) : d.windSpeedMax,
      gusts: d.windGustsMax,
      sunrise: fmtClock(d.sunrise),
      sunset: fmtClock(d.sunset),
      daylight: daylightStr(d.sunrise, d.sunset),
      hours: hrs && hrs.temps.length > 2 ? hrs : undefined,
    };
  });

  // Time-variant SEO pages (/weather/<city>/tomorrow|weekend|14-days|hourly) lead
  // with a variant-specific H1 + summary; tomorrow/weekend also get a focused card.
  let vH1: string | null = null;
  let vH1Parts: [string, string] | null = null;
  let vLead: string | null = null;
  // The variant FAQ's own answer. Kept separate from vLead: the lead is the page's opening
  // data line, and reusing it as the answer made the FAQ repeat the paragraph above it.
  let vFaqA: string | null = null;
  let vDays: typeof fc.daily = [];
  // Evergreen per-place paragraph for the two THIN window pages. Measured live 21.08.2026,
  // /tomorrow ran 520 words and /weekend 564 against 1242 on the base city page, and neither
  // carried a sentence that was not a live reading. Sun geometry is the honest evergreen half of
  // both questions: it sets the ceiling a single day can reach, and it is what makes the two days
  // of a weekend differ by weather rather than by season. The 14-day and hourly pages are left
  // alone — they measured 882/982 words at 0.164/0.096 similarity, i.e. neither thin nor duplicate.
  // Deutsche Orte auf der deutschen Fassung fuehren auch hier ihren eigenen Absatz. "wetter
  // <stadt> morgen" ist unter den fuenf haeufigsten verwandten Anfragen (Trends, 05.10.2026),
  // und der sonnengeometrische Absatz nennt weder "morgen" noch "Wochenende".
  // Und die Schweiz, auf Deutsch UND auf Franzoesisch - sie faellt durch das deutsche Tor
  // (verlangt DE). Gemessen am 08.10.2026 wiegt `wetter morgen` im Schweizer Trends-Mittel 56,5
  // und `meteo demain` in der Waadt 52,5; der sonnengeometrische Absatz, der sonst hier steht,
  // nennt weder "morgen" noch "demain" noch das Wochenende, und er wird aus dem BREITENGRAD
  // ALLEIN gebildet - zwei Orte desselben Parallels bekommen denselben Satz.
  //
  // Und seit 09.10.2026 die englische Hauptstadtschicht, vor dem Generikkomponisten: dieselbe
  // Reihenfolge wie bei jeder anderen Ansicht (siehe lib/seo/city-vertical-meta), eine
  // Sprachschicht zuerst, der gemeinsame Breitengrad-Satz zuletzt. Ohne sie bekam eine
  // englische Hauptstadt hier cityVerticalContext, waehrend /air-quality und die zwoelf
  // anderen Familien daneben schon ihren eigenen Absatz trugen. Die drei Tore sind paarweise
  // disjunkt (CH, DE, und Englisch ohne US und AU), die Reihenfolge untereinander ist also
  // gleichgueltig - nur der Generikkomponist muss hinten stehen.
  const windowContext =
    variant === "tomorrow" || variant === "weekend"
      ? (alpineCityCopy(variant, lang, city)
        ?? deCityCopy(variant, lang, city)
        ?? auCityCopy(variant, lang, city)
        ?? capitalCityCopy(variant, lang, city)
        // E dal 09.10.2026 l'italiano. «domani» e la SECONDA riga dei suggerimenti di
        // «meteo <citta> » su 8 citta su 8 (rango mediano 2) - piu forte che in qualunque
        // altro mercato misurato quel giorno, e molto piu forte che nel corpus delle
        // capitali inglesi, dove la stessa parola usciva nuda su 1 caso su 34.
        ?? itCityCopy(variant, lang, city)
        // Y el espanol, desde el 09.10.2026. «manana» sale en 8 ciudades de 8 (rango
        // mediano 3) y «fin de semana» en 6 de 8 - este es el UNICO de los doce mercados
        // medidos en que la ventana del fin de semana se sugiere sola.
        ?? esCityCopy(variant, lang, city)
        // E o portugues, desde 09.10.2026. «amanha» sai em 6 cidades de 6 (posicao
        // mediana 2) e a continuacao de substancia e `hora a hora`.
        ?? ptCityCopy(variant, lang, city)
        ?? cityVerticalContext(variant, lang, city))
      : null;
  if (variant) {
    const vt = variantStrings(lang);
    // The condition label is title-cased for tiles ("Skýjað", "Облачно", "Nublado"), but inside
    // these sentences it sits mid-clause ("Núna 22 °C og skýjað", "…: облачно, 10–22 °C") — so it
    // is lower-cased in every language (locale-aware, so Turkish I/İ come out right). Only
    // German keeps it: its labels are partly nouns ("Regen", "Nebel"), which stay capitalised.
    // Caseless scripts (ar/fa/ja/zh/ko) pass through unchanged. Until v1.26.14 only English did this.
    const cnd = (s: string) => (lang === "de" ? s : s.toLocaleLowerCase(bcp));
    const range = (lo: number, hi: number) => `${numRange(round(lo), round(hi), lang)} °C`;
    if (variant === "tomorrow") {
      const d = fc.daily[1];
      vH1 = vt.h1.tomorrow(cityLabel);
      if (d) {
        vLead = vt.tomorrowLead(cityLoc, countryLoc, cnd(condOf(d.weatherCode)), range(d.tempMin, d.tempMax), `${round(d.precipitationProbability)}`);
        vFaqA = vt.faqA.tomorrow(cityLoc, cnd(condOf(d.weatherCode)), range(d.tempMin, d.tempMax), `${round(d.precipitationProbability)}`);
        vDays = [d];
      }
    } else if (variant === "weekend") {
      const we = fc.daily.filter((d) => {
        const wd = new Date(`${d.date}T00:00:00Z`).getUTCDay();
        return wd === 6 || wd === 0;
      }).slice(0, 2);
      vH1 = vt.h1.weekend(cityLabel);
      if (we.length) {
        // Two day clauses in one sentence. The semicolon is a Latin mark that Japanese prose
        // does not use; and 、 would be worse here than the semicolon, because the Japanese
        // `weekendDay` template already reads 「{day} {range}、{cond}」 — joining with 、 would
        // flatten two days into one four-item list. Both native reviewers landed on the
        // full-width solidus, which separates the pair one level up.
        const daySep = lang === "ja" ? "／" : "; ";
        const days = we.map((d) => vt.weekendDay(fmtDay(d.date), range(d.tempMin, d.tempMax), cnd(condOf(d.weatherCode)))).join(daySep);
        vLead = vt.weekendLead(cityLoc, countryLoc, days);
        vFaqA = vt.faqA.weekend(cityLoc, days);
        vDays = we;
      }
    } else if (variant === "14-days") {
      const lo = Math.min(...fc.daily.map((d) => d.tempMin));
      const hi = Math.max(...fc.daily.map((d) => d.tempMax));
      vH1 = vt.h1["14-days"](cityLabel);
      vLead = vt.days14Lead(cityLoc, countryLoc, `${round(lo)}`, `${round(hi)}`);
      vFaqA = vt.faqA["14-days"](cityLoc, `${round(lo)}`, `${round(hi)}`);
    } else if (variant === "hourly") {
      vH1 = vt.h1.hourly(cityLabel);
      vLead = vt.hourlyLead(cityLoc, countryLoc, `${round(c.temperature)} °C`, cnd(cond));
      vFaqA = vt.faqA.hourly(cityLoc, `${round(c.temperature)} °C`, cnd(cond));
    }
    // The same H1 split around the city, so the place can be set in the brand colour (v1.26.11)
    // — the way every other view titles its place ("Luftqualität · Marburg"). The visible text
    // and the text a crawler reads stay exactly vH1; only a span is added.
    const tpl = vt.h1[variant]("\u0000");
    const at = tpl.indexOf("\u0000");
    if (at >= 0) vH1Parts = [tpl.slice(0, at), tpl.slice(at + 1)];
    // Data-sparse variant (tomorrow/weekend with no matching day in the returned window, e.g.
    // a partial MET Norway fallback): use the 14-day range lead — genuine, URL-unique forecast
    // content — instead of letting `vLead ?? summary` fall back to the base OVERVIEW summary,
    // which would make the variant page a near-duplicate of /weather/<city> (thin + duplicate).
    if (vLead === null && fc.daily.length) {
      const lo = Math.min(...fc.daily.map((d) => d.tempMin));
      const hi = Math.max(...fc.daily.map((d) => d.tempMax));
      vLead = vt.days14Lead(cityLoc, countryLoc, `${round(lo)}`, `${round(hi)}`);
      vFaqA = vt.faqA["14-days"](cityLoc, `${round(lo)}`, `${round(hi)}`);
    }
  }

  // Use the LOCALIZED city name inside the FAQ question/answer templates so an
  // ar/fa page reads "…في دبي…" not "…في Dubai…" (the template is translated, the
  // interpolated name must be too).
  // FAQ — five questions on the site's highest-traffic template. The first answer used to be
  // the page summary verbatim: the block looked full while adding no indexable sentence. Today
  // and tomorrow are separate questions because they are separate searches, and the source
  // question exists because "where does this forecast come from" is asked of every weather site.
  const tomorrow = forecastDays[1];
  const faqs = [
    // `condInline`, not `cond`: these labels land mid-sentence, where a capital is wrong in every
    // Latin-script language — and where German still needs its nouns capitalized.
    ...(today
      ? [{ q: t.faqWeatherToday(cityLoc), a: localizeDigits(t.faqTodayA(cityLoc, condInline, round(today.tempMin), round(today.tempMax), round(today.precipitationProbability)), lang) }]
      : []),
    { q: t.faqTempNow(cityLoc), a: localizeDigits(t.faqTempA(cityLoc, round(c.temperature), condInline, feels != null ? round(feels) : null), lang) },
  ];
  if (today) {
    faqs.push({
      q: t.faqRain(cityLoc),
      a: localizeDigits(t.faqRainA(cityLoc, round(today.precipitationProbability)), lang),
    });
  }
  if (tomorrow) {
    faqs.push({
      q: t.faqTomorrowQ(cityLoc),
      a: localizeDigits(
        t.faqTomorrowA(cityLoc, tomorrow.condLabel.toLowerCase(), round(tomorrow.tempMin), round(tomorrow.tempMax), round(tomorrow.precipProb)),
        lang,
      ),
    });
  }
  // ── DIESELBE LAGEKLAUSEL ZWEIMAL AUF EINER SEITE ────────────────────────────────────────
  //
  // Die Monats-FAQ der drei englischen Korpora endet ihre Kaelteantwort auf „which lies
  // <setting>", und seit die Hauptseite ihren eigenen Absatz hat (v1.41.11 bis v1.41.13)
  // traegt dieser Absatz dasselbe `setting`. GEMESSEN am 11.10.2026: 1.900 der 1.944
  // US-Zeilen, 95 der 476 britischen und 70 der 157 australischen, zusammen 2.065
  // Hauptseiten, auf denen dieselbe Klausel zweimal stand. `settingShown` laesst die
  // FAQ-Haelfte weg — aber NUR, wenn der Absatz hier tatsaechlich gezeichnet wird: auf einer
  // Variantenseite (/tomorrow …) bleibt das Portraet aus, und dort ist die FAQ-Antwort der
  // einzige Traeger der Lage.
  //
  // HIER OBEN VORBERECHNET, weil die Portraet-Kette erst weit unten entsteht und beide
  // Stellen denselben Wert brauchen. Jedes der drei ist ein Laendertor auf eine Tabelle im
  // Speicher, kein zusaetzlicher API- oder DB-Aufruf; `handProfile` wurde unten ohnehin
  // schon gerufen.
  const handProfile = cityDescOverride(city, lang, cityLoc);
  // ── ZWEI NACHBARN ZIEHEN NICHT DIESELBE VORLAGE ──────────────────────────────────────────
  //
  // GEMESSEN am 12.10.2026 vor und nach dem Deployment von v1.41.21, an den achtzehn Orten des
  // AdSense-Pruefcrawls: der bereinigte Median fiel von 34,5 auf 32,2 % — Cupertino gegen
  // Saratoga STIEG aber von 42,5 auf 46,2 %. Beide hatten DIESELBE der drei Fassungen gezogen,
  // und rund 150 Zeichen Rahmen wiegen dann schwerer als die rund 160 Zeichen eigener Inhalt.
  //
  // `nearCandidates` liegt hier ohnehin vor — das Anzeigen-Tor unten benutzt dieselbe Liste und
  // denselben Radius. Der Griff kostet also keinen zusaetzlichen Abruf.
  const nearForm = { self: city, nearby: nearCandidates };
  const usWeatherCopy = usCityCopy("weather", lang, city, nearForm);
  const gbWeatherCopy = gbCityCopy("weather", lang, city, nearForm);
  const auWeatherCopy = auCityCopy("weather", lang, city, nearForm);
  /** Zeichnet DIESE Seite den Faktenabsatz des jeweiligen Korpus? Nur dann ist die
   *  Lageklausel in der FAQ-Antwort eine Wiederholung. */
  const shown = (own: string | undefined) => Boolean(!variant && !handProfile && own);

  // The two evergreen questions Google's own "People also ask" raises for every US city — the
  // hottest and the coldest month. English US places only; an empty list everywhere else, so no
  // other market's FAQ changes. They go BEFORE the source question, which belongs last.
  // See lib/seo/us-city-copy (usCityFaq).
  faqs.push(...usCityFaq(lang, city, cityLoc, { settingShown: shown(usWeatherCopy) }));
  // And for UK places, a DIFFERENT set of questions, because the British market asks a
  // different kind. American PAA asks for a month; the British autocompletions are causal —
  // "why is glasgow so rainy", "why is edinburgh so windy", "why is leeds so cold". So gbCityFaq
  // answers the WETTEST month (rain is the British variable, and unlike the hottest month it
  // actually differs between these cities), the coldest, and for the 15 cities that genuinely
  // carry the reputation a written “why”. English UK places only, London excepted — it is
  // answered by capitalCityFaq below. See lib/seo/gb-city-copy (gbCityFaq).
  faqs.push(...gbCityFaq(lang, city, cityLoc, { settingShown: shown(gbWeatherCopy) }));
  // Och två svenska frågor för svenska orter på den svenska versionen. De är inte de
  // brittiska månadsfrågorna: sv-city-facts har med avsikt inga månadsfält (ingen prövad
  // SMHI-källa i huset, och /sv/climate nämner redan blötaste och torraste månaden två
  // gånger ur ERA5), och att hitta på ett månadssvar är just det tabellen inte får göra.
  // Kvar står de två som går att besvara ärligt och som mätningen bär: LÄNET, som den
  // svenska marknaden sorterar sina orter efter och som varje konkurrent bär i sin titel,
  // och HELGEN — `i helgen` är första fortsättningen i sitt eget prefixrum och `lördag`
  // förekommer hos 61 av 76 orter. Se lib/seo/sv-city-copy (svCityFaq).
  faqs.push(...svCityFaq(lang, city, cityLoc));
  // And the same questions for the world's capitals and the curated world cities outside the
  // United States, where Google asks them just as insistently: on the SERPs read on 06.10.2026
  // it surfaced "Which is the coldest month in Cairo?", "What is Egypt's hottest month?" and
  // "What is the best month to go to Cairo?" — none of which the generated FAQ could answer,
  // because it only answers live questions. Up to four entries, each present only where the
  // station data or the written prose can actually answer it; an empty list everywhere else.
  // See lib/seo/capital-city-copy (capitalCityFaq).
  faqs.push(...capitalCityFaq(lang, city, cityLoc));
  // And the two that Google's own People-also-ask raises for North Africa in English: the
  // named wind (khamsin, ghibli, harmattan — none of them anywhere in our copy) and the sea,
  // where the Red Sea has an evergreen answer the daily figure never gives. Empty list for
  // every other language and country. See lib/seo/nafrica-en-city-copy (naCityFaq).
  faqs.push(...naCityFaq(lang, city, cityLoc));
  // And the same for Australian places, where the live SERP for "adelaide weather by month" on
  // 08.10.2026 asked "What is the best month to visit Adelaide?", "What is the coldest month in
  // Adelaide?" and "Does Adelaide get hot in summer?" Three entries at most — hottest, coldest
  // and wettest month — and the wettest one is here because the Australian probe puts rainfall
  // where the American one puts snow ("rainfall last 24 hours" leads 19 of 20 lists). The
  // wording follows the STATISTIC each month was read off, which in this corpus is the monthly
  // mean for 153 of 157 rows: the capital layer's "average daily maximum" phrasing would have
  // been a false claim about a true number on nearly every Australian page.
  // See lib/seo/au-city-copy (auCityFaq).
  faqs.push(...auCityFaq(lang, city, cityLoc, { settingShown: shown(auWeatherCopy) }));
  // Et les deux que le « Autres questions » de Google pose pour les communes françaises : le
  // type de climat (typologie Météo-France) et le vent régional nommé. Liste vide pour toute
  // autre langue et tout autre pays, donc aucune autre FAQ ne change.
  // Voir lib/seo/fr-city-copy (frCityFaq).
  faqs.push(...frCityFaq(lang, city, cityLoc));
  // Et les trois que le « Autres questions » de Google pose pour les villes du Maghreb : le type
  // de climat (mesuré sur « climat de marrakech »), le vent nommé — chergui, sirocco — (mesuré
  // sur « chergui maroc vent », où le bloc entier y est consacré) et la température de l'eau
  // (mesurée sur « température de la mer agadir »). Liste vide pour toute autre langue et tout
  // autre pays. Voir lib/seo/maghreb-city-copy (maghrebCityFaq).
  faqs.push(...maghrebCityFaq(lang, city, cityLoc));
  // Ve Google'in Turk yerleri icin sordugu sorular. Birincisi dogrudan olcumden gelir:
  // «<sehir> hava durumu» tamamlamalarinda «30 gunluk» 285 yerin 140'inda, 94'unde BIRINCI
  // devam olarak cikiyor — bu projede olculen her pazardan uzun bir ufuk. Soruyu sormamak
  // onu cevaplamamak olurdu; yanlis cevaplamak ise ondan kotu, bu yuzden cevap on alti gunluk
  // tahmin ile iklim ortalamasini acikca ayirir. Baska her dil ve ulke icin bos liste.
  // Bkz. lib/seo/tr-city-copy (trCityFaq).
  faqs.push(...trCityFaq(lang, city, cityLoc));
  // E as que o «As pessoas tambem perguntam» do Google faz para as localidades portuguesas: o
  // tipo de clima, o vento com nome proprio, e a temperatura da agua — que na costa oeste tem
  // uma causa que mais nenhum pais tem assim, o afloramento costeiro que a nortada provoca.
  // Lista vazia para qualquer outra lingua e qualquer outro pais, por isso nenhuma outra FAQ
  // muda. Ver lib/seo/pt-city-copy (ptCityFaq).
  faqs.push(...ptCityFaq(lang, city, cityLoc));
  // E as brasileiras, que sao outras: o tipo de clima, o fenomeno regional com nome proprio
  // (a friagem, o veranico, a ZCAS, o minuano) e a agua — que no Brasil se parte em mar e
  // RIO, porque em Manaus e em Belem a pergunta e a da cheia e da vazante, nao a do banho.
  // Ver lib/seo/br-city-copy (brCityFaq).
  faqs.push(...brCityFaq(lang, city, cityLoc));
  // E as dos restantes paises de lingua portuguesa: Angola, Mocambique, Cabo Verde, a
  // Guine-Bissau, Sao Tome e Timor-Leste. Trazem o que nenhuma traducao traz — o cacimbo, a
  // epoca ciclonica, a bruma seca, a gravana. Ver lib/seo/lusofonia-city-copy.
  faqs.push(...lusoCityFaq(lang, city, cityLoc));
  // E le domande italiane, misurate il 06.10.2026 sulle «Ricerche correlate» di google.it e sui
  // suggerimenti: la prima chiede del clima, la seconda il NOME del vento dove ne esiste uno
  // («vento trieste nome» e fra i suggerimenti di Google), la terza la temperatura dell'acqua,
  // che i suggerimenti chiedono per mese. Nessuna risposta cita un numero, perche un numero
  // cambia da un passaggio del robot all'altro. Vedi lib/seo/it-city-copy (itCityFaq).
  faqs.push(...itCityFaq(lang, city, cityLoc));
  // En de twee die de Nederlandse zoekopdracht zelf stelt voor plaatsen in Nederland:
  // hoeveel windkracht er staat (Nederland leest wind in Beaufort, niet in km/h) en hoe
  // warm het water is, waar de plaats aan water ligt. Allebei gemeten aan de aanvulling,
  // niet verzonnen. Lege lijst voor elke andere taal en elk ander land.
  // Zie lib/seo/nl-city-copy (nlCityFaq).
  faqs.push(...nlCityFaq(lang, city, cityLoc));
  // I dwa pytania polskie, z tą samą bramą: `długoterminowa` to drugie największe słowo tego
  // rynku (166 z 249 list autouzupełniania, mediana pozycji 2) i jedyne, które nie zmieściło
  // się w tytule — tu dostaje całą odpowiedź. Patrz lib/seo/pl-city-copy (plCityFaq).
  faqs.push(...plCityFaq(lang, city, cityLoc));
  // Und die finnischen Fragen, auf der einzigen finnischen Frageform, die ueberhaupt eine
  // WETTERfrage ist: die -ko-Entscheidungsfrage nach dem Regen kam in 10 von 10 gemessenen
  // Listen zurueck, waehrend milloin und koska dort den SCHULKALENDER bedienen und onko die
  // Geschaefte. Leere Liste in jeder anderen Sprache und jedem anderen Land.
  // Siehe lib/seo/fi-city-copy (fiCityFaq).
  faqs.push(...fiCityFaq(lang, city, cityLoc));
  // Και εκείνες που κάνει το «Οι χρήστες ρωτούν επίσης» του Google για τους ελληνικούς τόπους:
  // ο τύπος του κλίματος, ο άνεμος με δικό του όνομα, η θερμοκρασία της θάλασσας — και, για ένα
  // λιμάνι, το ΑΠΑΓΟΡΕΥΤΙΚΟ ΑΠΟΠΛΟΥ, που κρίνεται στα μποφόρ και όχι στη βροχή και δεν έχει
  // αντίστοιχο σε καμία άλλη αγορά του ιστότοπου. Κενή λίστα για κάθε άλλη γλώσσα και κάθε άλλη
  // χώρα, άρα καμία άλλη συχνή ερώτηση δεν αλλάζει. Δες lib/seo/el-city-copy (elCityFaq).
  faqs.push(...elCityFaq(lang, city, cityLoc));
  // Og de to, den danske soegning selv stiller for danske steder: hvad der styrer vejret
  // paa stedet, og hvad der adskiller det fra resten af regionen. Begge svar er stedbundne —
  // et tredje om hvor langt udsigten raekker ville give halvtreds ordret ens svar, og det er
  // netop tyndindholdsmoensteret. Tom liste for ethvert andet sprog og land.
  faqs.push(...daCityFaq(lang, city, cityLoc));
  faqs.push({ q: t.faqSourceQ(cityLoc), a: t.faqSourceA(cityLoc) });
  const updatedIso = new Date().toISOString(); // ISR render/revalidation time
  const ld = jsonLdScript([
    breadcrumbLd(crumbCity, weatherPrefix, crumbLabels),
    placeLd(city, weatherPrefix, placeLabels(city, lang)),
    webPageLd({
      path: weatherHref,
      name: jaH1 ?? plH1 ?? t.h1(cityLabel, countryLoc),
      description: summary, dateModified: updatedIso,
      inLanguage: bcp,
      // The headline + lead paragraph carry data-speakable → voice assistants can read
      // the city's current conditions aloud (Speakable rich result).
      speakable: ["[data-speakable]"],
      // Same per-city card the og:image points at, so the page's primary image = the card.
      // Complete ImageObject (localized caption + intrinsic size) so the card is an eligible
      // image in Google results — the site's image surface WITHOUT a render-blocking hero.
      primaryImage: {
        url: ogCityImage(city.name, countryLoc, lang, undefined, { kind: "weather", cc: city.countryCode })[0].url,
        caption: jaH1Loc ?? plH1Plain ?? t.h1(cityLoc, countryLoc),
        width: 1200,
        height: 630,
      },
    }),
    faqLd(faqs),
  ]);

  // Weather, air-quality, pollen, country and best-weather are all localized, so
  // their links keep the language prefix (weatherPrefix defined above).
  const aqiHref = `${weatherPrefix}${enWeatherPath.replace("/weather/", "/air-quality/")}`;
  const pollenHref = `${weatherPrefix}${enWeatherPath.replace("/weather/", "/pollen/")}`;
  // /climate and /best-time-to-visit are BARE-SLUG views, so they do NOT follow the catch-all
  // rewrite the two lines above use: their URL is the store's canonical slug, and for a curated
  // exonym that is not slugify(name). Both chips were `${weatherPrefix}/<view>/${citySlug(city)}`.
  // Measured live on 30.08.2026, /weather/germany/munich — the page this component renders —
  // offered /climate/munchen and /best-time-to-visit/munchen; the latter answers 200 and
  // canonicalises to /best-time-to-visit/munich, so the busiest page of the site sent Googlebot to
  // a self-declared duplicate of both of its two biggest secondary verticals, in 34 languages.
  // null ⇒ the chip is dropped rather than pointed at a hub (slugify("桂城街道") is "").
  const climateHref = viewPagePath("climate", city, weatherPrefix);
  const bestTimeHref = viewPagePath("best-time-to-visit", city, weatherPrefix);
  // Only surface INTERNAL LINKS to the secondary verticals (air-quality · pollen · weather-history
  // · climate · faq · outdoor · solar · farming · wind-energy · uv · fire · heat-stress ·
  // best-time-to-visit) where the target is actually indexable. Below the 50k gate they render
  // noindex, so linking them from every city page (down to pop 2,000) × 34 languages just fans
  // Googlebot into the noindex tail and starves the indexable pages of crawl budget ("Crawled –
  // currently not indexed"). citySecondaryIndexable mirrors the exact gate those pages use (incl.
  // the admin-seat exemption + shadow rule), so no indexable page ever loses a link — shared helper
  // so every fan-out component gates identically.
  const secondaryIndexable = citySecondaryIndexableLang(city, lang);
  // Only surface the pollen link where the air source actually returns pollen (e.g.
  // Europe). Mirrors the Pollen page's own hasData check (grains != null), so we
  // never link to a page that would just show "no data".
  const hasPollen =
    air != null &&
    (["grass", "birch", "mugwort", "ragweed", "olive", "alder"] as const).some((k) => air.pollen?.[k] != null);

  // Localized evergreen prose (climate intro / quick-facts / E-E-A-T provenance) — these
  // used to render on the EN surface only, leaving localized pages thin. Now every language
  // with a native-quality translation gets them too; a not-yet-translated language returns
  // null and the block stays hidden (never mixed-language text). EN climate intro keeps its
  // own (unit-tested) builder; other languages come from city-page-locales.
  const climateText = variant
    ? null
    : lang === "en"
      ? cityClimateIntro(city.name, country, city.lat, city.lon)
      : climateIntroLocalized(lang, cityLoc, countryLoc, city.lat, city.lon);
  const provenance = variant ? null : provenanceText(lang, cityLoc);

  // Hand-written city profile — the tier above the generated intro, present for capitals,
  // metropolises, islands and holiday destinations (lib/seo/city-desc-overrides). Base page only:
  // repeated across a city's forecast variants it would be five copies of one paragraph.
  // Faellt das handgeschriebene Portraet aus, baut eine sprachEIGENE Ebene eines aus den
  // Ortsfakten: de-city-copy fuer deutsche Orte auf Deutsch, fr-city-copy fuer franzoesische
  // auf Franzoesisch. Beide geben fuer jede andere Sprache und jedes andere Land undefined
  // zurueck, also schliessen sie sich gegenseitig aus und die Reihenfolge ist frei. Das
  // handgeschriebene Portraet hat in jedem Fall Vorrang.
  //
  // Und seit dem 06.10.2026 auch es-city-copy fuer spanische Orte auf Spanisch. Das ist hier
  // der groesste der drei Faelle: von den 148 Gemeinden der spanischen Tabelle haben 76 KEIN
  // handgeschriebenes Portraet, und die bekamen auf der Hauptseite — der einzigen Seite, die
  // unterhalb von 50.000 Einwohnern ueberhaupt indexiert wird — bisher gar keinen eigenen Satz.
  // `usCityCopy("weather", …)` steht HINTER dem handgeschriebenen Portraet und VOR den
  // sprachEIGENEN Ebenen — es greift ohnehin nur fuer US-Orte auf Englisch, schliesst sich
  // mit allen anderen also aus. Nachgetragen am 11.10.2026: die 1.944 handgeschriebenen
  // US-Zeilen erreichten die Hauptseite bis dahin nur ueber zwei FAQ-Antworten ganz unten
  // (usCityFaq), waehrend der Rumpf denselben Koordinatensatz trug wie jede Seite der Welt.
  const writtenProfile = (handProfile ?? usWeatherCopy ?? gbWeatherCopy ?? auWeatherCopy ?? deCityProfile(lang, city) ?? frCityCopy("weather", lang, city) ?? frQuartierPhrase(lang, city) ?? maghrebCityCopy("weather", lang, city) ?? ptCityCopy("weather", lang, city) ?? brCityCopy("weather", lang, city) ?? lusoCityCopy("weather", lang, city) ?? nlCityProfile(lang, city) ?? plCityProfile(lang, city) ?? itCityCopy("weather", lang, city) ?? esCityCopy("weather", lang, city) ?? jaCityCopy("weather", lang, city) ?? elCityCopy("weather", lang, city)
        // Und derselbe Fall auf Finnisch, HINTER cityDescOverride und damit hinter den zehn
        // handgeschriebenen finnischen Portraets (helsinki, espoo, tampere, turku, vantaa,
        // oulu, lahti, kuopio, jyvaskyla, rovaniemi): die bleiben, was sie sind. Die
        // restlichen sechsundsechzig Orte der Tabelle hatten auf der Hauptseite — der
        // einzigen, die unter 50.000 Einwohnern ueberhaupt indexiert — keinen eigenen Satz,
        // nur den aus dem Breitengrad erzeugten. Siehe lib/seo/fi-city-copy.
        ?? fiCityCopy("weather", lang, city)
        // Och detsamma på svenska, BAKOM cityDescOverride och därmed bakom de tolv
        // handskrivna svenska porträtten (gothenburg, helsingborg, jonkoping, linkoping,
        // malmo, orebro, sollentuna, stockholm, umea, uppsala, vasteras, visby): de står
        // kvar som de är. De övriga 64 orterna i tabellen hade på huvudsidan — den enda
        // sida som indexerar under 50 000 invånare — ingen egen mening alls, bara den som
        // härleds ur breddgraden. Se lib/seo/sv-city-copy.
        ?? svCityCopy("weather", lang, city)
        // And the English paragraph for Egypt, Libya, Mauritania and Western Sahara, last in
        // the chain because it is the widest of the English doors: 144 of the 186 cities over
        // 50,000 in those four countries carry no hand-written portrait, so their main page had
        // no place-specific sentence at all — only the latitude paragraph every city shares.
        ?? naCityCopy("weather", lang, city)
        // Und der russische Absatz fuer russische Orte, zuletzt in der Kette, weil es die
        // breiteste Tuer dieser Charge ist: von den 63 Staedten ab 300.000 Einwohnern haben nur
        // SECHS ein handgeschriebenes Portrait (Moskau, Sankt Petersburg, Nowosibirsk,
        // Jekaterinburg, Kasan, Sotschi). Die anderen 57 trugen auf ihrer Hauptseite — der
        // einzigen, die unter 50.000 Einwohnern ueberhaupt indexiert — keinen ortseigenen Satz,
        // und ihr NAME stand dort lateinisch. Siehe lib/seo/ru-city-copy.
        ?? ruCityCopy("weather", lang, city)
        // Ve Turk yerlerinin Turkce ana sayfasi: tabloda portresi olmayan yerlerin burada
        // hic yere ozgu cumlesi yoktu. Bkz. lib/seo/tr-city-copy.
        ?? trCityCopy("weather", lang, city)
        // Og det danske afsnit for danske steder paa dansk: af de 50 danske steder i
        // sitemappet har kun FIRE et haandskrevet portraet (Koebenhavn, Aarhus, Odense,
        // Aalborg). De oevrige 46 havde paa hovedsiden — den eneste danske side, der
        // indekseres for et sted af deres stoerrelse — ingen stedegen saetning overhovedet.
        ?? daCityProfile(lang, city));

  /**
   * Der Absatz, der GEZEICHNET wird — das Geschriebene, und wo es keines gibt, der gerechnete
   * Lagesatz („Neukölln lies about 5.4 km south of the centre of Berlin.", nur Englisch,
   * lib/seo/en-city-districts.ts).
   *
   * BEWUSST GETRENNT von `writtenProfile`, und das ist der Punkt: das Anzeigen-Tor unten darf
   * NICHT an diesem Wert haengen. Sonst haetten 2.626 Seiten, die seit v1.41.8 anzeigenfrei
   * sind, ihre Werbung durch einen gerechneten Einzeiler zurueckbekommen — und die Regel
   * heisst „monetize only what says something of its own", nicht „was eine Zeile hat".
   * Eine Entfernungsangabe ist wahr und nuetzlich, aber sie ist nichts Eigenes.
   */
  // Und als LETZTE englische Tuer die Verwaltungszuordnung aus den Marktkorpora. Sie steht
  // hinter dem Lagesatz, weil der spezifischer ist: wer einen dominanten Nachbarn in 20 km hat,
  // ist ein Bezirk, und „liegt 6 km suedoestlich von Berlin" sagt mehr als „liegt im Land
  // Brandenburg". Gemessen am 12.10.2026: 1.228 der 3.664 westeuropaeischen Sitemap-Seiten
  // hatten auf Englisch GAR KEINEN eigenen Absatz, und 799 davon tragen ein faktengeprueftes
  // Verwaltungsfeld. Begruendung und die verworfenen Alternativen: lib/seo/en-admin-copy.
  const ownProfile = writtenProfile ?? enSituationPhrase(lang, city, cityLoc) ?? enAdminPhrase(lang, city, cityLoc);

  /** Wie bisher: auf einer Variantenseite steht das Portraet NICHT — fuenf Kopien eines
   *  Absatzes waeren es sonst. `ownProfile` darueber sagt dagegen, OB der Ort ueberhaupt
   *  einen eigenen Absatz hat, und das gilt auch auf der Variante. Die Trennung ist noetig,
   *  weil das Anzeigen-Tor unten am Besitz haengt und nicht daran, ob er hier gezeichnet wird. */
  const cityProfile = variant ? null : ownProfile;

  // ── ANZEIGEN-TOR: keine Werbung auf einer Vorstadtseite neben der Grossstadt ──────────────
  //
  // Die Regel, ihre Messung und warum der Index unberuehrt bleibt: lib/ads/doorway-gate.ts.
  // Kurz: eigener Absatz ODER kein groesserer Nachbar unter 10 km → Anzeigen. Betrifft 8.837
  // der 26.987 indexierten Orte, und nearCandidates liegt ohnehin vor, kostet also nichts.
  //
  // ownProfile und NICHT cityProfile: auf einer Variantenseite wird das Portraet bewusst nicht
  // gezeichnet, der Ort HAT es aber. Das Tor haengt am Besitz, nicht an der Darstellung.
  const adsAllowed = cityAdsAllowed(city, nearCandidates, Boolean(writtenProfile));

  // Up to two derived sentences about THIS city right now, at most one per family, silent where the
  // week supports nothing worth saying — which on this pool is the common case, by design.
  //
  // This does not replace the evergreen intro above; it adds what that paragraph cannot have. The
  // intro is stable across crawls on purpose, and that stability is exactly what caps its variety:
  // measured on 29.08.2026, its 1,080 nominal combinations reduce to about ten distinct
  // VOCABULARIES once the city name and the coordinates are masked, across 132,000 URLs. Selection
  // from live data varies per place and per situation. See lib/seo/city-site-facts.
  const cityStory = variant
    ? null
    : citySiteParagraph(lang, {
        name: cityLoc,
        hours: fc.hourly,
        days: fc.daily,
      });

  // Data-driven "information gain": concrete, location-specific insights computed purely
  // from the already-loaded forecast (no extra fetch → CWV-safe). The models behind the blend's
  // spreads are the provenance for the model-consensus insight; without them the single provider
  // is credited. Climatology/yesterday baselines are optional and wired in a later iteration —
  // absent → those insights just skip.
  const blendModels = modelLabels(fc.spreadModels);
  const insightModels = blendModels.length >= 2 ? blendModels : ["Open-Meteo"];
  // Without the model-consensus insight: the forecast-confidence card below is the one place that
  // speaks about model agreement (decision 16.09.2026). The insight judges by temperature alone,
  // so the page would carry two verdicts by two rules, and its copy speaks of "today's forecast"
  // and "less certain than usual" — the spread covers the current hour, and there is no "usual"
  // to compare with. Filtered before selection, so its slot goes to another insight.
  const weatherInsights = variant
    ? []
    : selectInsights(computeInsights(fc, { models: insightModels }).filter((i) => i.category !== "model-consensus"));
  // Multi-model agreement for the current hour. Renders a transparent "model agreement N/100"
  // card — never a fake probability. Hidden without at least two models (MET Norway fallback).
  const consensus = variant ? null : consensusFromForecast(fc);

  // Localized strings for the client "Worldwide" strip, resolved SERVER-SIDE from the app
  // dicts (same fallback order as the client `t`), so the strip never has to read the
  // client locale (which lags the route language until hydration). Both keys are natively
  // reviewed across all languages (travel.worldwide = section heading; tip.currentTemp =
  // the place-chip tooltip template shared with the dashboard lists).
  const appStr = (k: string): string => STRINGS[lang]?.[k] ?? EXTRA[lang]?.[k] ?? STRINGS.en[k] ?? EXTRA.en[k] ?? k;
  const worldHeading = appStr("travel.worldwide");
  const worldTipTemplate = appStr("tip.currentTemp");

  // ── Time-variant pages: a DEDICATED, non-duplicated body ────────────────────
  // Each variant renders ONLY the data for its window (not the full overview
  // page), so /tomorrow, /weekend, /14-days and /hourly stop repeating the base
  // city page. Shared chrome: breadcrumb + variant tabs + a slim SEO footer
  // (internal links + FAQ only — no repeated live-weather blocks). The bespoke,
  // per-variant visualisations are built up across later iterations.
  if (variant) {
    const vProvenance = provenanceText(lang, cityLoc);
    const tomorrow = forecastDays[1];
    const weekendV = forecastDays.filter((d) => { const wd = new Date(`${d.date}T00:00:00Z`).getUTCDay(); return wd === 6 || wd === 0; }).slice(0, 2);
    const localHour = (iso: string) => parseInt(fmtZoned(iso, "en-US", { hour: "2-digit", hour12: false }, fc.timezone) || "0", 10);
    const hLabel = (iso: string) => fmtZoned(iso, bcp, { hour: "2-digit" }, fc.timezone) || iso.slice(11, 16);
    // hLabel is a CHART-AXIS label: hour only, which reads right under a bar ("17", "17 Uhr")
    // and wrong inside a sentence — "the wettest window falls around 17". Prose needs the clock
    // time, and it is the same format the protection window and the sunrise row already show.
    const hClock = (iso: string) =>
      fmtZoned(iso, bcp, { hour: "2-digit", minute: "2-digit" }, fc.timezone) || iso.slice(11, 16);
    const hoursForDate = (date: string) => fc.hourly.filter((h) => h.time.slice(0, 10) === date);
    const hourly48 = fc.hourly.slice(startIdx, startIdx + 48);
    // "Next rain pause" (or next rain / dry outlook) for the hourly view — the most
    // actionable takeaway: when does the rain stop, or when does it start.
    const isRainy = (h: (typeof fc.hourly)[number]) => h.precipitationProbability >= 40;
    const rainChip = (() => {
      if (!hourly48.length) return null;
      const fill = (s: string, time: string) => s.replace("{time}", time);
      if (isRainy(hourly48[0])) {
        const dry = hourly48.findIndex((h) => !isRainy(h));
        return dry > 0 ? fill(appStr("hourly.rainPauseFrom"), hLabel(hourly48[dry].time)) : appStr("hourly.rainAllDay");
      }
      const rain = hourly48.findIndex((h) => isRainy(h));
      return rain > 0 ? fill(appStr("hourly.rainFrom"), hLabel(hourly48[rain].time)) : appStr("hourly.noRain");
    })();
    const tempLabel = appStr("chart.temp");
    const precipLabel = appStr("chart.precip");
    // The 14-day VARIANT's charts and "warmest/coolest day" stats, so they match that
    // variant's own "14-day" promise. The daily payload runs 16.
    //
    // SAGT NICHT, DASS DIE SEITE VIERZEHN TAGE ZEIGT — und das ist hier ausgeschrieben, weil
    // genau so gelesen wurde (v1.38.61, spanische Schicht): „grid" stand im alten Wortlaut
    // dieses Kommentars, der Abschnitt unter dem `forecast16`-H2 bekommt aber `forecastDays`
    // UNGESCHNITTEN, also sechzehn crawlbare Zeilen. Was hier auf vierzehn geht, sind die
    // Diagramme und Kennwerte in EIGENEN Abschnitten mit EIGENEN Überschriften
    // (`chart.temp`, `facts.wind`, `hist.dailyBreakdown`) — nie das Haupt-Raster.
    //
    // Wer also eine Horizontzahl in einer Überschrift oder einem Titel ändert, prüft die Zahl
    // an der Stelle, wo das Raster entsteht (unten, `days={forecastDays}`), nicht an diesem
    // Kommentar. forecast-horizon.test.ts hält beides gegeneinander fest.
    const days14 = forecastDays.slice(0, 14);
    const pick = (better: (a: DayDetail, b: DayDetail) => DayDetail) => days14.reduce(better);
    const dHi = pick((a, b) => (b.tempMax > a.tempMax ? b : a));
    const dLo = pick((a, b) => (b.tempMin < a.tempMin ? b : a));
    const dWet = pick((a, b) => ((b.precipSum ?? 0) > (a.precipSum ?? 0) ? b : a));
    const dWind = pick((a, b) => (b.windMax > a.windMax ? b : a));
    const dUv = pick((a, b) => (b.uvMax > a.uvMax ? b : a));
    // 14-day trend narrative — a second unique, data-driven paragraph (range,
    // warmest/coolest day, how many wet days) for content depth / helpful-content.
    const d14lo = Math.min(...days14.map((d) => d.tempMin));
    const d14hi = Math.max(...days14.map((d) => d.tempMax));
    const wetDays = days14.filter((d) => d.precipProb >= 40).length;
    const lz = (n: number) => localizeDigits(String(round(n)), lang);
    const detail14 = variantStrings(lang).detail14(lz(d14lo), lz(d14hi), dHi.dayLabel, lz(dHi.tempMax), dLo.dayLabel, lz(wetDays));

    // Variant FAQ. Questions 2 and 3 are the VARIANT's own, not the city page's.
    //
    // This block used to append `faqs.slice(1)` — the city page's questions — after the
    // variant's own. That gave every variant the same 172-word tail, and it made /hourly and
    // /14-days answer "What will the weather be like tomorrow?", which is another page's
    // question. Measured live 22.08.2026: cross-variant strict similarity 0.530 over 6 pairs
    // x 5 cities, with that tail the largest shared block.
    //
    // Each answer below is built from values that exist only for THIS place on THIS variant,
    // so the block cannot degenerate into a differently-worded shared template. The source
    // question stays shared on purpose: "where does this forecast come from" is a methodology
    // answer, and a constant legend is not duplicate content.
    //
    // A missing template resolves to "" (sub() on an undefined key), which is how a language
    // that has not been translated yet degrades — the entry is dropped rather than rendered
    // blank. Same for a variant whose data is absent (no weekend day in range, no wet hour).
    const vs = variantStrings(lang);
    const vHeadQ = vs.faqQ[variant](cityLoc);
    const pct = (n: number) => lz(n);
    const peakRain = (hs: typeof hourly48) =>
      hs.length ? hs.reduce((a, b) => (b.precipitationProbability > a.precipitationProbability ? b : a)) : null;
    const vFaqExtras: { q: string; a: string }[] = [];
    const addFaq = (q: string, a: string) => { if (q && a) vFaqExtras.push({ q, a }); };
    if (variant === "tomorrow" && tomorrow) {
      const tHours = hoursForDate(tomorrow.date);
      const wettest = peakRain(tHours);
      if (wettest) {
        addFaq(vs.faqQ2.tomorrow(cityLoc), vs.faqA2.tomorrow({
          c: cityLoc, p: pct(tomorrow.precipProb), when: hClock(wettest.time),
        }));
      }
      if (today) {
        addFaq(vs.faqQ3.tomorrow(cityLoc), vs.faqA3.tomorrow({
          c: cityLoc, tmax: lz(tomorrow.tempMax), todayMax: lz(today.tempMax), tmin: lz(tomorrow.tempMin),
        }));
      }
    } else if (variant === "weekend" && weekendV.length === 2) {
      addFaq(vs.faqQ2.weekend(cityLoc), vs.faqA2.weekend({
        c: cityLoc,
        d1: weekendV[0].dayLabel, t1: lz(weekendV[0].tempMax), p1: pct(weekendV[0].precipProb),
        d2: weekendV[1].dayLabel, t2: lz(weekendV[1].tempMax), p2: pct(weekendV[1].precipProb),
      }));
      const wind = Math.max(...weekendV.map((d) => d.windMax));
      const uv = Math.max(...weekendV.map((d) => d.uvMax));
      addFaq(vs.faqQ3.weekend(cityLoc), vs.faqA3.weekend({ c: cityLoc, wind: lz(wind), uv: lz(uv) }));
    } else if (variant === "14-days") {
      addFaq(vs.faqQ2["14-days"](cityLoc), vs.faqA2["14-days"]({
        c: cityLoc, wet: lz(wetDays), wetDay: dWet.dayLabel,
      }));
      addFaq(vs.faqQ3["14-days"](cityLoc), vs.faqA3["14-days"]({
        c: cityLoc, hiDay: dHi.dayLabel, hiTemp: lz(dHi.tempMax), loDay: dLo.dayLabel,
      }));
    } else if (variant === "hourly" && hourly48.length) {
      const next24 = hourly48.slice(0, 24);
      const wettest = peakRain(next24);
      // 40% is the same threshold the rain chip and the wet-day count use, so the FAQ never
      // contradicts the chip directly above it.
      addFaq(
        vs.faqQ2.hourly(cityLoc),
        wettest && wettest.precipitationProbability >= 40
          ? vs.faqA2.hourly({ c: cityLoc, when: hClock(wettest.time), p: pct(wettest.precipitationProbability) })
          : vs.faqA2HourlyDry({ c: cityLoc }),
      );
      const warm = next24.reduce((a, b) => (b.temperature > a.temperature ? b : a));
      const cold = next24.reduce((a, b) => (b.temperature < a.temperature ? b : a));
      addFaq(vs.faqQ3.hourly(cityLoc), vs.faqA3.hourly({
        c: cityLoc, when: hClock(warm.time), temp: lz(warm.temperature),
        coldWhen: hClock(cold.time), coldTemp: lz(cold.temperature),
      }));
    }
    // Until a language ships the per-variant keys, fall back to the OLD tail rather than to a
    // two-entry FAQ. Degrading to today's behaviour is fine; degrading to a thinner page than
    // today's is not, and it would have hit all 33 translated languages the moment English
    // landed on its own.
    const vFaqs = vFaqExtras.length
      ? [
          { q: vHeadQ, a: vFaqA ?? vLead ?? summary },
          ...vFaqExtras,
          { q: t.faqSourceQ(cityLoc), a: t.faqSourceA(cityLoc) },
        ]
      : [
          { q: vHeadQ, a: vFaqA ?? vLead ?? summary },
          ...faqs.slice(1).filter((f) => f.q !== vHeadQ),
        ];
    const vLd = jsonLdScript([
      breadcrumbLd(crumbCity, weatherPrefix, crumbLabels),
      placeLd(city, weatherPrefix, placeLabels(city, lang)),
      webPageLd({ path: `${weatherHref}/${variant}`, name: vH1 ?? jaH1Loc ?? plH1Plain ?? t.h1(cityLoc, countryLoc), description: vLead ?? summary, dateModified: updatedIso, inLanguage: bcp, speakable: ["[data-speakable]"] }),
      faqLd(vFaqs),
    ]);
    // Minutes-of-day for sunrise/sunset (place-local) → drives the 14-day daylight
    // drift bars, so the sunrise getting earlier / sunset later reads at a glance.
    const sunMin = (iso: string) => {
      const s = fmtZoned(iso, "en-US", { hour: "2-digit", minute: "2-digit", hour12: false }, fc.timezone);
      if (!s) return null;
      const [h, m] = s.split(":").map(Number);
      return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : null;
    };
    const daylightRows = fc.daily.slice(0, 14).map((d, i) => ({
      label: days14[i]?.dayLabel ?? d.date,
      sr: sunMin(d.sunrise), ss: sunMin(d.sunset),
      srStr: days14[i]?.sunrise ?? "", ssStr: days14[i]?.sunset ?? "",
    }));

    // A compact hourly rain-probability bar row (intensity-ramped blue) — the
    // practical "when will it rain" strip; hidden when the window stays dry.
    const precipBars = (hs: typeof fc.hourly, key: string) => {
      const vals = hs.map((h) => h.precipitationProbability);
      if (!vals.some((v) => v > 0)) return null;
      const labels = hs.map((h) => hLabel(h.time));
      return <PrecipBars key={key} values={vals} labels={labels} label={precipLabel} />;
    };

    const dayHourlySection = (d: DayDetail) => {
      const hs = hoursForDate(d.date);
      if (hs.length < 4) return null;
      const peak = Math.max(...hs.map((h) => h.precipitationProbability), 0);
      return (
        // DER BEREICH HEISST WIE SEINE UEBERSCHRIFT, und das ist hier nicht kosmetisch:
        // `aria-label` gewinnt gegen die sichtbare Ueberschrift, und mit `t.hourlyForecast`
        // hiessen bis zu vierzehn Tagesabschnitte gleich — eine Bereichsliste aus
        // vierzehnmal "Stuendliche Vorhersage", in der kein Tag zu finden ist. Mit
        // `aria-labelledby` steht dort, was auch auf dem Bildschirm steht.
        <section key={`h-${d.date}`} className="rounded-3xl glass p-5" aria-labelledby={`hh-${d.date}`}>
          <h2 id={`hh-${d.date}`} className="text-sm font-semibold text-ink">{d.dayLabel} · {t.hourlyForecast}</h2>
          <div className="mt-3">
            <CityHourly times={hs.map((h) => h.time)} temps={hs.map((h) => h.temperature)} timezone={fc.timezone} ariaLabel={t.hourlyAria(cityLoc)} peakRain={peak > 0 ? localizeDigits(t.peakRain(round(peak)), lang) : null} />
          </div>
          {precipBars(hs, `pb-${d.date}`)}
        </section>
      );
    };

    // Tomorrow's temperature by daypart (morning 06–11 / afternoon 12–17 /
    // evening 18–23) — min/max tiles, reusing the /pro daypart labels.
    const tmHours = tomorrow ? hoursForDate(tomorrow.date) : [];
    const minMax = (arr: number[]) => (arr.length ? { min: Math.min(...arr), max: Math.max(...arr) } : null);
    const tmDayparts = (() => {
      const m: number[] = [], a: number[] = [], e: number[] = [];
      for (const h of tmHours) { const hh = localHour(h.time); if (hh >= 6 && hh <= 11) m.push(h.temperature); else if (hh >= 12 && hh <= 17) a.push(h.temperature); else if (hh >= 18 && hh <= 23) e.push(h.temperature); }
      return [{ key: "pro.daypart.morning", r: minMax(m) }, { key: "pro.daypart.afternoon", r: minMax(a) }, { key: "pro.daypart.evening", r: minMax(e) }];
    })();
    // Tomorrow's prevailing wind direction (at the windiest hour) + peak feels-like
    // — the daily payload carries neither, so both come from tomorrow's hourly slice.
    const tmWindiest = tmHours.length ? tmHours.reduce((w, h) => (h.windSpeed > w.windSpeed ? h : w)) : null;
    const tmWindDir = tmWindiest && Number.isFinite(tmWindiest.windDirection) ? compass(tmWindiest.windDirection as number, lang) : null;
    const tmFeels = tmHours.length ? Math.max(...tmHours.map((h) => h.apparentTemperature)) : null;

    // A highlight tile: icon in a tile tinted with the metric's colour, a small label, the value
    // large and the day it falls on beneath it — nothing truncated, nothing crammed on one line.
    const highlightTile = (Icon: typeof Wind, color: string, label: string, value: string, sub: string | null, key: string, className = "") => (
      <div key={key} className={`metric-tile px-3.5 py-3 ${className}`}>
        {/* The icon sits IN the <dt> (a <dl> row allows only dt/dd), small, beside the label; the
            value gets the tile's full width below — side by side, a label like
            "SONNENUNTERGANG" was cut at the tile edge and "12h 50m" broke in two. */}
        <dt className="flex items-center gap-1.5 text-[11px] font-medium leading-tight text-ink-dim">
          <span
            className="grid size-6 shrink-0 place-items-center rounded-md"
            style={{ background: `linear-gradient(150deg, ${tint(color, 22)}, ${tint(color, 8)})`, boxShadow: `inset 0 0 0 1px ${tint(color, 18)}` }}
            aria-hidden="true"
          >
            <Icon className="size-3.5" strokeWidth={2} style={{ color }} />
          </span>
          <span className="min-w-0 break-words hyphens-auto">{label}</span>
        </dt>
        <dd className="tnum mt-2.5 text-xl font-semibold leading-none text-ink">{value}</dd>
        {sub && <dd className="mt-1 text-xs leading-snug text-ink-dim">{sub}</dd>}
      </div>
    );

    return (
      <AdsAllowedProvider value={adsAllowed}>
      <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="space-y-4 pb-6">
        <SetPagePlace name={city.name} countryCode={city.countryCode} weatherCode={c.weatherCode} isDay={c.isDay} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: vLd }} />
        <nav className="text-xs text-ink-dim" aria-label={t.breadcrumb}>
          <Link href={weatherPrefix || "/"} className="crumb-link">{t.home}</Link>
          <span className="mx-1.5">/</span>
          <Link href={`${weatherPrefix}/country/${countrySlug(city.countryCode)}`} className="crumb-link">{countryLoc}</Link>
          <span className="mx-1.5">/</span>
          {showRegionCrumb && (
            <>
              <Link href={`${weatherPrefix}/weather/${countrySlug(city.countryCode)}/${city.region}`} className="crumb-link">{regionLoc}</Link>
              <span className="mx-1.5">/</span>
            </>
          )}
          <Link href={weatherHref} className="crumb-link">{cityLoc}</Link>
        </nav>

        <header>
          <h1 data-speakable className="text-2xl font-semibold tracking-tight text-ink text-pretty hyphens-auto break-words sm:text-3xl lg:text-4xl">
            {vH1Parts ? (
              <>
                {vH1Parts[0]}
                <span className="text-brand">{cityLabel}</span>
                {vH1Parts[1]}
              </>
            ) : (
              vH1 ?? jaH1 ?? plH1 ?? t.h1(cityLabel, countryLoc)
            )}
          </h1>
        </header>

        {/* Variant tabs — active state + a back-link to the overview. */}
        <nav className="flex flex-wrap gap-2" aria-label={t.forecastRanges}>
          <Link href={weatherHref} className="chip">{appS["nav.overview"] ?? "Overview"}</Link>
          {(["tomorrow", "weekend", "14-days", "hourly"] as const).map((v) => (
            <Link key={v} href={`${weatherHref}/${v}`} aria-current={v === variant ? "page" : undefined}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${v === variant ? "glass-strong text-ink" : "inset-surface text-ink-soft hover:text-ink"}`}>
              {variantNavLabels(lang)[v]}
            </Link>
          ))}
        </nav>

        {variant === "tomorrow" && tomorrow && (
          <>
            <section className="rounded-3xl glass p-5">
              <div className="flex items-end gap-4">
                <AnimatedWeatherIcon code={tomorrow.weatherCode} isDay temp={tomorrow.tempMax} glow label={tomorrow.condLabel} className="size-16 shrink-0 self-center text-ink sm:size-20" />
                <span className="tnum text-6xl font-light leading-none text-ink">{round(tomorrow.tempMax)}°</span>
                <div className="min-w-0 flex-1 pb-1 hyphens-auto break-words">
                  <div className="text-lg font-medium text-ink">{tomorrow.condLabel}</div>
                  <div className="text-sm text-ink-soft tnum">{round(tomorrow.tempMin)}° / {round(tomorrow.tempMax)}° · {tomorrow.dayLabel}</div>
                  {tmFeels != null && <div className="text-xs text-ink-dim tnum">{t.feelsLike} {round(tmFeels)}&nbsp;°C</div>}
                </div>
              </div>
              <dl className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {/* Same highlight tiles as the 14-day view (v1.26.8): every tile named — the rain,
                    wind and UV tiles had no label at all — each in its metric's colour. */}
                {highlightTile(Droplets, ACCENTS.info, precipLabel, `${round(tomorrow.precipProb)}%`, `${round(tomorrow.precipSum ?? 0)} mm`, "p")}
                {highlightTile(Wind, ACCENTS.teal, t.facts.wind, `${round(tomorrow.windMax)} ${kmh}`, `${numRange(round(tomorrow.windMin), round(tomorrow.windMax), lang)} ${kmh}${tmWindDir ? ` · ${tmWindDir}` : ""}`, "w")}
                {highlightTile(SunMedium, ACCENTS.extreme, t.facts.uv, `${round(tomorrow.uvMax)}`, null, "u")}
                {/* Only with a value: when the forecast carried no sun times these three tiles
                    rendered a bare "—" each — half the card saying nothing (11.09.2026). */}
                {tomorrow.sunrise !== "—" && highlightTile(Sunrise, ACCENTS.warn, appS["m.sunrise"], tomorrow.sunrise, null, "sr")}
                {tomorrow.sunset !== "—" && highlightTile(Sunset, ACCENTS.hot, appS["m.sunset"], tomorrow.sunset, null, "ss")}
                {tomorrow.daylight !== "—" && highlightTile(Hourglass, ACCENTS.mod, appS["m.daylight"], tomorrow.daylight, null, "dl")}
              </dl>
            </section>
            {tmHours.length > 0 && (
              <section className="rounded-3xl glass p-5" aria-labelledby="city-weather-temp-label-2">
                <h2 id="city-weather-temp-label-2" className="text-sm font-semibold text-ink">{tempLabel}</h2>
                <dl className="mt-3 grid grid-cols-3 gap-2">
                  {tmDayparts.map((p) => (
                    <div key={p.key} className="inset-surface rounded-2xl px-3 py-2 text-center">
                      <dt className="text-[11px] font-medium text-ink-dim">{appStr(p.key)}</dt>
                      {p.r ? (
                        <dd className="tnum mt-1 text-sm font-semibold">
                          <span style={{ color: tempInk(p.r.min) }}>{round(p.r.min)}°</span>
                          <span className="text-ink-dim">–</span>
                          <span style={{ color: tempInk(p.r.max) }}>{round(p.r.max)}°</span>
                        </dd>
                      ) : <dd className="mt-1 text-sm text-ink-dim">—</dd>}
                    </div>
                  ))}
                </dl>
              </section>
            )}
            {dayHourlySection(tomorrow)}
          </>
        )}

        {variant === "weekend" && weekendV.length > 0 && (
          <>
            {/* Saturday vs Sunday at a glance — side-by-side so the better day for
                outdoor plans is obvious (the warmer day's high is highlighted). */}
            <section className="rounded-3xl glass p-5" aria-label={vH1 ?? undefined}>
              <div className="grid grid-cols-2 gap-3">
                {weekendV.map((d) => {
                  const warmer = weekendV.length === 2 && d.tempMax >= Math.max(...weekendV.map((x) => x.tempMax));
                  return (
                    <div key={d.date} className="inset-surface rounded-2xl p-4 text-center">
                      <div className="text-sm font-semibold text-ink">{d.dayLabel}</div>
                      <AnimatedWeatherIcon code={d.weatherCode} isDay temp={d.tempMax} label={d.condLabel} className="mx-auto my-2 size-10 text-ink" />
                      <div className="tnum text-2xl font-light text-ink">
                        <span className={hotCls("", d.tempMax)} style={warmer ? hotStyle(d.tempMax) : undefined}>{round(d.tempMax)}°</span>
                        <span className="text-base text-ink-dim"> / {round(d.tempMin)}°</span>
                      </div>
                      <div className="mt-1 truncate text-xs text-ink-soft">{d.condLabel}</div>
                      <div className="mt-2 flex justify-center gap-3 text-xs text-ink-dim tnum">
                        <span className="inline-flex items-center gap-1"><Droplets className="size-3" aria-hidden="true" />{round(d.precipProb)}%</span>
                        <span className="inline-flex items-center gap-1"><Wind className="size-3" aria-hidden="true" />{round(d.windMax)} {kmh}</span>
                        <span className="inline-flex items-center gap-1"><SunMedium className="size-3" aria-hidden="true" />{round(d.uvMax)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
            <CityForecastDays days={weekendV} labels={dayLabels} kmh={kmh} tag={bcp} />
            {weekendV.map((d) => dayHourlySection(d))}
          </>
        )}

        {variant === "14-days" && (
          <>
            <section className="rounded-3xl glass p-5">
              {/* "Höhepunkte", not "16-Tage-Vorhersage": the card holds the fortnight's extremes, and
                  on the 14-day page the old heading named the wrong span. */}
              <h2 className="text-sm font-semibold text-ink">{appStr("hist.highlights")}</h2>
              {/* The fortnight's extremes (v1.26.7): tinted icon tile in the metric's colour, the
                  value large, the day underneath. Two labels were wrong before — the coldest low
                  sat under "Gefühlt" (it is no feels-like value) and the rain tile had none. */}
              <dl className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
                {highlightTile(Thermometer, ACCENTS.hot, t.facts.temperature, `${round(dHi.tempMax)}°`, `${appStr("chart.high")} · ${dHi.dayLabel}`, "hi")}
                {highlightTile(Thermometer, ACCENTS.cold, t.facts.temperature, `${round(dLo.tempMin)}°`, `${appStr("chart.low")} · ${dLo.dayLabel}`, "lo")}
                {highlightTile(Droplets, ACCENTS.info, precipLabel, `${round(dWet.precipSum ?? 0)} mm`, dWet.dayLabel, "wet")}
                {highlightTile(Wind, ACCENTS.teal, t.facts.wind, `${round(dWind.windMax)} ${kmh}`, dWind.dayLabel, "wind")}
                {highlightTile(SunMedium, ACCENTS.extreme, t.facts.uv, `${round(dUv.uvMax)}`, dUv.dayLabel, "uv", "col-span-2 sm:col-span-1")}
              </dl>
            </section>
            <section className="rounded-3xl glass p-5" aria-labelledby="city-weather-temp-label">
              <h2 id="city-weather-temp-label" className="text-sm font-semibold text-ink">{tempLabel}</h2>
              {/* 14-day temperature trend + rain-probability outlook. */}
              <TempTrend
                maxVals={days14.map((d) => d.tempMax)}
                minVals={days14.map((d) => d.tempMin)}
                labels={days14.map((d) => d.dayLabel)}
                condLabels={days14.map((d) => d.condLabel)}
                tempLabel={tempLabel}
                highLabel={appStr("chart.high")}
                lowLabel={appStr("chart.low")}
              />
              {days14.some((d) => d.precipProb > 0) && (
                <PrecipBars values={days14.map((d) => d.precipProb)} labels={days14.map((d) => d.dayLabel)} label={precipLabel} />
              )}
            </section>
            <section className="rounded-3xl glass p-5" aria-labelledby="city-weather-facts-wind">
              <h2 id="city-weather-facts-wind" className="text-sm font-semibold text-ink">{t.facts.wind}</h2>
              {/* The next six days only: fourteen bars made the day labels run into each other
                  ("Sept.Mo., 21. Sept.") and the far days are the least certain anyway. */}
              <WindBars values={days14.slice(0, 6).map((d) => d.windMax)} labels={days14.slice(0, 6).map((d) => d.dayLabel)} label={t.facts.wind} unit={kmh} showLabel={false} />
            </section>
            {/* Daylight drift — one bar per day (sunrise→sunset within a 24h track),
                so the days lengthening/shortening + sun times read at a glance. */}
            <section className="rounded-3xl glass p-5" aria-label={`${appS["m.sunrise"]} & ${appS["m.sunset"]}`}>
              <h2 className="text-sm font-semibold text-ink">{appS["m.sunrise"]} &amp; {appS["m.sunset"]}</h2>
              <DaylightList
                rows={daylightRows}
                sunriseLabel={appS["m.sunrise"]}
                sunsetLabel={appS["m.sunset"]}
                labelMore={appStr("nav.more")}
                labelLess={showLessLabel(lang)}
                tag={bcp}
              />
            </section>
            <section className="rounded-3xl glass p-5" aria-labelledby="days14-heading">
              {/* Titled now ("Tag für Tag", 34 languages via hist.dailyBreakdown) — it was an
                  unlabelled list opening on blank space. */}
              <h2 id="days14-heading" className="text-sm font-semibold text-ink">{appStr("hist.dailyBreakdown")}</h2>
              <CityForecastDays days={days14} labels={dayLabels} kmh={kmh} tag={bcp} />
            </section>
          </>
        )}

        {variant === "hourly" && hourly48.length >= 6 && (
          <section className="rounded-3xl glass p-5" aria-labelledby="hourly-variant">
            <h2 id="hourly-variant" className="text-sm font-semibold text-ink">{vH1 ?? t.hourlyForecast}</h2>
            {rainChip && (
              <div className="mt-2 inline-flex items-center gap-2 rounded-full inset-surface px-3 py-1.5 text-xs font-medium text-ink-soft">
                <Droplets className="size-3.5 text-brand" aria-hidden="true" />
                {rainChip}
              </div>
            )}
            {/* 48-hour temperature heatmap ribbon (one colour-ramped cell per hour,
                night cells dimmed) — the glanceable "where's the heat" strip. */}
            <HourHeatStrip
              temps={hourly48.map((h) => h.temperature)}
              labels={hourly48.map((h) => hLabel(h.time))}
              isDay={hourly48.map((h) => h.isDay)}
              tempLabel={tempLabel}
            />
            <div className="mt-2 flex items-center gap-4 text-xs text-ink-dim">
              <span className="tnum whitespace-nowrap">{appStr("chart.low")} <span className="font-semibold text-ink-soft">{round(Math.min(...hourly48.map((h) => h.temperature)))}°</span></span>
              <span className="tnum whitespace-nowrap">{appStr("chart.high")} <span className="font-semibold text-ink-soft">{round(Math.max(...hourly48.map((h) => h.temperature)))}°</span></span>
            </div>
            {/* Interactive hour-by-hour temperature curve (scrub for time + temp). */}
            <div className="mt-4">
              <CityHourly times={hourly48.map((h) => h.time)} temps={hourly48.map((h) => h.temperature)} timezone={fc.timezone} ariaLabel={t.hourlyAria(cityLoc)} peakRain={(() => { const mp = Math.max(...hourly48.map((h) => h.precipitationProbability), 0); return mp > 0 ? localizeDigits(t.peakRain(round(mp)), lang) : null; })()} />
            </div>
            {precipBars(hourly48, "pb-48")}
            {/* Exact hour-by-hour table (scrollable): time · temp (feels) · rain% ·
                wind + direction. Crawlable server markup; icon headers avoid new i18n. */}
            <div className="mt-4 max-h-[360px] overflow-y-auto no-scrollbar rounded-2xl inset-surface">
              <table className="w-full text-sm">
                <thead className="sticky top-0 z-10 bg-[--color-surface] backdrop-blur">
                  <tr className="text-ink-dim">
                    <th className="py-2 ps-3 text-start"><span className="sr-only">{t.hourlyForecast}</span></th>
                    <th className="py-2 text-center"><Thermometer className="mx-auto size-4" aria-label={tempLabel} /></th>
                    <th className="py-2 text-center"><Droplets className="mx-auto size-4" aria-label={precipLabel} /></th>
                    <th className="py-2 pe-3 text-center"><Wind className="mx-auto size-4" aria-label={t.facts.wind} /></th>
                  </tr>
                </thead>
                <tbody>
                  {hourly48.map((h) => (
                    <tr key={h.time} className="border-t border-white/[0.06]">
                      <td className="py-1.5 ps-3 text-start tnum text-ink-soft">{hLabel(h.time)}</td>
                      <td className="py-1.5 text-center tnum"><span className="font-semibold text-ink">{round(h.temperature)}°</span> <span className="text-ink-dim">({round(h.apparentTemperature)}°)</span></td>
                      <td className="py-1.5 text-center tnum text-ink-soft">{round(h.precipitationProbability)}%</td>
                      <td className="py-1.5 pe-3 text-center tnum text-ink-soft">{round(h.windSpeed)}{Number.isFinite(h.windDirection) ? ` ${compass(h.windDirection as number, lang)}` : ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}


        <AdBanner />

        {comparePartners.length > 0 && (
        <section className="rounded-3xl glass p-5" aria-label={cmpLabels.weather}>
          <h2 className="text-sm font-semibold text-ink">{cmpLabels.city.replace("{city}", cityLoc)}</h2>
          <div className="mt-3 flex flex-wrap gap-2 suggest-row">
            {comparePartners.map(({ pair, partner }) => (
              <Link key={pair} href={`${weatherPrefix}/weather-compare/${pair}`} className="chip">
                {prettyPlace(partner)}
              </Link>
            ))}
          </div>
        </section>
        )}

        {nearChips.length > 0 && (
        <section className="rounded-3xl glass p-5" aria-labelledby="city-weather-nearby-cities">
          <h2 id="city-weather-nearby-cities" className="text-sm font-semibold text-ink">{t.nearbyCities}</h2>
          <div className="mt-3 flex flex-wrap gap-2 suggest-row">
            {nearChips.map((n) => {
              const b = briefByCity.get(n);
              return (
                <Link key={`${n.name}-${n.lat}-${n.lon}`} href={`${weatherPrefix}${cityPath(n)}`} className="chip-icon">
                  <Flag code={n.countryCode} className="-ms-0.5" />
                  {localizedCity(n.name, lang, n.countryCode)}
                  {b && <span className={hotCls("tnum font-semibold text-ink", b.temperature)} style={hotStyle(b.temperature)}>{round(b.temperature)}°</span>}
                </Link>
              );
            })}
          </div>
        </section>
        )}

        <SeoWorldStrip lang={lang} heading={worldHeading} tipTemplate={worldTipTemplate} weatherPrefix={weatherPrefix} />
        <AdInArticle />
        {/* The page's prose — the lead, the window context and the 14-day detail — now sits here,
            right before the FAQ, as one card (v1.26.11). Above the data it was up to three
            paragraphs between the title and the first number, a wall on a phone. Same words,
            same server HTML and still data-speakable; only the order changed. */}
        {/* Dieselbe Karte wie ViewProse, mit denselben Spalten ab zwei Absaetzen — die Regel
            steht dort, nicht hier ein zweites Mal (proseSectionClass). */}
        <section className={proseSectionClass(1 + (windowContext ? 1 : 0) + (variant === "14-days" && detail14 ? 1 : 0) + (vProvenance ? 1 : 0))}>
          <p data-speakable>{vLead ?? summary}</p>
          {windowContext && <p>{windowContext}</p>}
          {variant === "14-days" && detail14 && <p data-speakable>{detail14}</p>}
          {vProvenance && <p className="text-xs text-ink-dim">{vProvenance}</p>}
        </section>
        <FaqList faqs={vFaqs} lang={lang} />
        <AdBanner />
        <AdMobileBanner />
        <Link href="/about" className="block px-1 py-1 text-[11px] text-ink-dim transition hover:text-ink-soft">{t.freshness}</Link>
      </div>
      </AdsAllowedProvider>
    );
  }

  // Content direction follows the CONTENT language (not the app shell) so an EN city
  // page renders LTR even under an ar/fa app UI, and the /<lang>/ page renders RTL.
  //
  // Der Kommentar stand bis zum 11.10.2026 ZWISCHEN `return (` und dem <div>. Das ging nur,
  // solange das <div> das erste Element war; sobald ein Provider davor kommt, sind die beiden
  // `//`-Zeilen JSX-TEXT und nicht mehr Kommentar — und „/<lang>/" darin liest TypeScript als
  // oeffnendes Tag <lang>. Deshalb steht er jetzt vor dem `return`.
  return (
    <AdsAllowedProvider value={adsAllowed}>
    <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="space-y-4 pb-6">
      <SetPagePlace name={city.name} countryCode={city.countryCode} weatherCode={c.weatherCode} isDay={c.isDay} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <nav className="text-xs text-ink-dim" aria-label={t.breadcrumb}>
        <Link href={weatherPrefix || "/"} className="crumb-link">{t.home}</Link>
        <span className="mx-1.5">/</span>
        <Link href={`${weatherPrefix}/country/${countrySlug(city.countryCode)}`} className="crumb-link">{countryLoc}</Link>
        <span className="mx-1.5">/</span>
        {showRegionCrumb && (
          <>
            <Link href={`${weatherPrefix}/weather/${countrySlug(city.countryCode)}/${city.region}`} className="crumb-link">{regionLoc}</Link>
            <span className="mx-1.5">/</span>
          </>
        )}
        <span className="text-ink-soft">{cityLoc}</span>
      </nav>

      <header className={isAirport ? "relative min-h-[7.5rem]" : undefined}>
        {isAirport && <AirportPlanes />}
        <div className="relative z-10">
          <h1 data-speakable className="text-2xl font-semibold tracking-tight text-ink text-balance hyphens-auto break-words sm:text-3xl">{vH1 ?? jaH1 ?? plH1 ?? t.h1(cityLabel, countryLoc)}</h1>
        </div>
      </header>

      {/* MOBILE HIERARCHY — the current conditions render BEFORE the lead paragraph and the
          variant tabs, not after them. Measured live 30.08.2026 at 375x812: the hero temperature
          started at y=529, behind the breadcrumb, the H1, a six-line lead and a row of tab chips
          — right at the fold on a 4.7" phone, for the one number the visitor came for.

          Nothing was deleted and nothing moved to the client: the SAME server-rendered markup is
          emitted in a different order. The H1 still opens the page, the lead paragraph still
          follows it (now under the hero), and the BreadcrumbList / FAQ / hreflang / speakable
          graph is untouched. A CSS `order` swap was rejected: these blocks contain links, and
          visual order diverging from DOM order breaks the focus sequence (WCAG 2.4.3). */}
      {/* DER WETTER-HERO. Er ersetzt die fruehere Glaskarte mit ihrem acht Kacheln breiten
          Faktenraster (§3: "NICHT sieben grosse Karten nebeneinander darstellen").

          SERVERSEITIG, wie vorher. §2 verbietet ausdruecklich, Wetterdaten clientseitig
          nachzuladen, die heute im HTML stehen — und die Temperatur ist hier das LCP-Element.
          Was sich aendert, ist die FORM, nicht die Herkunft: dieselben Werte, dieselbe
          Render-Zeit, dasselbe Markup-Budget.

          NICHT VERLOREN GEGANGEN sind die vier Fakten, die nicht in die Glasleiste passen.
          Temperatur und gefuehlte Temperatur stehen jetzt gross im Hero selbst; Bewoelkung
          und UV stehen in der Zusatzzeile direkt darunter. Alle acht Werte des frueheren
          Rasters sind weiterhin serverseitig im Dokument.

          DER ALT-TEXT IST DER ORT, nicht die Seitenueberschrift. `t.h1` heisst "Wetter in
          Marburg, Deutschland" — das beschreibt die Seite, nicht das Bild, und ein Stadtfoto
          ist kein Bild des Wetters. §39 nennt genau diesen Fehler ("weather background
          image123") als das, was ein ALT-Text nicht sein darf. */}
      {heroImage.pending ? (
        // Das Foto wird noch gesucht: die Client-Huelle fragt nach, bis es da ist (siehe
        // LiveWeatherHero). Sonst bleibt der Hero eine reine Server-Komponente.
        <LiveWeatherHero
          as="div"
          place={cityLoc}
          placeContext={[showRegionCrumb ? regionLoc : null, countryLoc].filter(Boolean).join(", ")}
          flag={<Flag code={city.countryCode} className="size-5 shrink-0 rounded-[3px]" />}
          // DIE LAUFENDE ORTSZEIT. Hier stand der Zeitstempel der Vorhersage — auf die Stunde
          // gerundet, serverseitig, bis zu 30 min zwischengespeichert: um 08:47 las man "08:00".
          // Der Server rendert ihn weiter als ersten Anstrich; die Insel tauscht ihn beim
          // Einhaengen gegen die echte Uhrzeit des Ortes und stellt sie zu jeder vollen Minute.
          timeLabel={
            <LiveClock
              tag={bcp}
              timeZone={fc.timezone || city.timezone}
              parts={[{ opts: { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" } }]}
              initial={fmtZoned(c.time, bcp, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }, fc.timezone || city.timezone)}
            />
          }
          temperature={`${fmtNum(round(c.temperature), bcp)}°`}
          condition={cond}
          feelsLike={`${t.facts.feelsLike} ${fmtNum(round(c.apparentTemperature), bcp)}°`}
          high={today ? `${fmtNum(round(today.tempMax), bcp)}°` : undefined}
          low={today ? `${fmtNum(round(today.tempMin), bcp)}°` : undefined}
          highLabel={appS["chart.high"]}
          lowLabel={appS["chart.low"]}
          weatherCode={c.weatherCode}
          isDay={c.isDay}
          rawTemperature={c.temperature}
          windSpeed={c.windSpeed}
          theme={heroTheme}
          hero={heroImage}
          metrics={heroMetrics}
          livePlace={{
            countryCode: city.countryCode,
            slug: citySlug(city),
            name: city.name,
            country,
            region: city.regionName,
            lat: city.lat,
            lon: city.lon,
            population: city.pop,
          }}
          photoAltText={heroAlt}
          creditTemplate={tstr(lang, "img.photoCredit")}
        />
      ) : (
        <WeatherHero
          as="div"
          place={cityLoc}
          placeContext={[showRegionCrumb ? regionLoc : null, countryLoc].filter(Boolean).join(", ")}
          flag={<Flag code={city.countryCode} className="size-5 shrink-0 rounded-[3px]" />}
          // DIE LAUFENDE ORTSZEIT. Hier stand der Zeitstempel der Vorhersage — auf die Stunde
          // gerundet, serverseitig, bis zu 30 min zwischengespeichert: um 08:47 las man "08:00".
          // Der Server rendert ihn weiter als ersten Anstrich; die Insel tauscht ihn beim
          // Einhaengen gegen die echte Uhrzeit des Ortes und stellt sie zu jeder vollen Minute.
          timeLabel={
            <LiveClock
              tag={bcp}
              timeZone={fc.timezone || city.timezone}
              parts={[{ opts: { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" } }]}
              initial={fmtZoned(c.time, bcp, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }, fc.timezone || city.timezone)}
            />
          }
          temperature={`${fmtNum(round(c.temperature), bcp)}°`}
          condition={cond}
          feelsLike={`${t.facts.feelsLike} ${fmtNum(round(c.apparentTemperature), bcp)}°`}
          high={today ? `${fmtNum(round(today.tempMax), bcp)}°` : undefined}
          low={today ? `${fmtNum(round(today.tempMin), bcp)}°` : undefined}
          highLabel={appS["chart.high"]}
          lowLabel={appS["chart.low"]}
          weatherCode={c.weatherCode}
          isDay={c.isDay}
          rawTemperature={c.temperature}
          windSpeed={c.windSpeed}
          theme={heroTheme}
          hero={heroImage}
          metrics={heroMetrics}
          photoAlt={heroImage.type === "photo" ? heroAlt : ""}
          creditLabel={(name, provider) => tstr(lang, "img.photoCredit").replace("{name}", name).replace("{provider}", provider)}
        />
      )}


      {/* DIE VORHERSAGE DIREKT UNTER DEM HERO (§24/§26).
          "Der Nutzer darf nicht 700-900 px scrollen muessen, bevor die eigentliche Vorhersage
          beginnt." Bis hierher stand zwischen dem Hero und der ersten Stundenangabe der
          Fliesstext, das Stadtportraet, die Namensvetter-Navigation, die Zuverlaessigkeits-
          karte und die Zeitraum-Chips. Alle bleiben - sie stehen jetzt darunter. */}
      <HourlyForecast
        label={t.hourlyForecast}
        hours={heroHours}
        moreHref={`${weatherHref}/hourly`}
        moreLabel={t.details.replace(/\s*[\u2192\u2190]\s*$/, "")}
      />

      {/* WARNUNGEN direkt unter der Vorhersage (§28).

          Sie standen bisher am ENDE der Seite, in CityLiveCards — auf dem Telefon also nach
          dem Fliesstext, dem Stadtportraet, den 14 Tagen, der FAQ und den Vergleichs-Chips.
          Eine Unwetterwarnung, die man erst nach zwei Minuten Scrollen findet, ist keine.

          Der Kasten rendert NICHTS, wenn es nichts zu melden gibt — §28 verlangt keine
          Entwarnungskarte, und eine Karte, die an jedem ruhigen Tag "keine Warnungen" sagt,
          ist die Art Flaeche, die dieses Haus sonst ausraeumt. */}
      <WeatherAlerts
        place={cityPlace}
        // SERVERSEITIG abgeleitet und als reine Objekte weitergereicht. Eine Funktion als
        // Eigenschaft ginge hier nicht: React laesst keine Funktion von einer Server- an eine
        // Client-Komponente, und der Versuch hat die ganze Seite geworfen. Nebenbei ist das
        // die bessere Form — die abgeleiteten Meldungen stehen damit im ausgelieferten HTML
        // statt erst nach der Hydration (§2).
        initial={derivedAlerts}
        lang={lang}
        label={appS["sec.severe"]}
        tierLabels={{ info: appS["warn.advisory"], elevated: appS["warn.moderate"], severe: appS["warn.critical"] }}
      />

      <TodayConditions label={appS["lbl.today"]} items={heuteItems} />

      {/* WAS HEUTE AUFFAELLT — hier, nicht am Seitenende.

          Der Block stand zuletzt ganz unten: nach der FAQ, nach dem Klima-Absatz, nach der
          Quellenangabe. Gemessen am 27.09.2026 an /de/weather/germany/berlin begann er bei
          4.253 px auf einer 5.154 px hohen Seite — die Seite war zu 83 % gelesen, bevor der
          erste Hinweis auftauchte.

          Er lag dort, weil er zum Abschnitt "immergruener Kontext" gezaehlt wurde. Das ist er
          nicht. Klima-Absatz und Quellenangabe sind fuer diesen Ort immer gleich; die
          Hinweise rechnet der Motor aus der VORHERSAGE DIESES TAGES ("tagsueber durchweg
          trocken", "gefuehlt vier Grad kaelter") und aendert sich mit ihr. Das ist dieselbe
          Art Aussage wie die Warnungen darueber, und fuer die gilt auf dieser Seite schon:
          "Eine Unwetterwarnung, die man erst nach zwei Minuten Scrollen findet, ist keine."

          Der Einwand, der ihn nach unten gebracht hat — "ein Besucher soll nie an Text vorbei
          scrollen muessen, um zum Wetter zu kommen" — greift an dieser Stelle nicht: Hero,
          Stundenleiste, Warnungen und die Heute-Karte stehen bereits darueber. Der Leser
          bekommt die Deutung, nachdem er die Zahlen hat, nicht davor. */}
      {!variant && <WeatherInsights insights={weatherInsights} lang={lang} />}

      {/* DIE FORM DER NAECHSTEN ZWEI TAGE — hier, nicht hinter der Vier-Tage-Statistik.
 
          Der Abschnitt stand an der Stelle, an der frueher der 24-Stunden-Verlauf lag: hinter
          den Live-Karten, also hinter "Bedingungen im Freien", "Copilot" und der
          "Wetterstatistik · 4 Tage". Gemessen begann er damit bei 2.538 px — NACH der
          groeberen Darstellung. Das Feine nach dem Groben zu zeigen dreht die Leserichtung
          um: erst zwei Tage stuendlich, dann vier Tage im Tagesmittel.
 
          Jetzt folgt er der Reihenfolge der Fragen: je Stunde eine Zahl (Leiste) -> was heute
          gilt (Heute) -> was heute auffaellt -> die FORM der naechsten zwei Tage -> danach
          erst der Ausblick ueber Tage. */}
      {hours.length >= 6 && (() => {
        /* EINE TEMPERATURKURVE AUF DIESER SEITE, NICHT ZWEI.
 
           Hier stand ein 24-Stunden-Verlauf (CityHourly, Sparkline), und rund 1.270 px weiter
           oben stand seit v1.35.51 die 48-Stunden-Kurve der Live-Karten. Dieselbe Groesse,
           dieselbe Form, zweimal — und die untere war die schwaechere: keine Nachtbaender,
           keine beschrifteten Extremwerte, keine Bedingung beim Abtasten.
 
           Die Aufteilung ist jetzt nach der FRAGE geschnitten, nicht nach der Reichweite:
 
             "Stündliche Vorhersage" (oben)   je Stunde eine Zahl und ein Zustand — diskret
             diese Karte                      die FORM der naechsten zwei Tage — durchgehend
 
           Und sie steht SERVERSEITIG. Die Live-Karten sind mount-gated (CityLiveCards gibt
           bis zur Hydration einen Platzhalter zurueck), die Kurve war dort also weder im
           ausgelieferten HTML noch ohne JavaScript zu sehen. An dieser Stelle ist sie es.
 
           Die Ueberschrift ist bewusst `pro.temp48.title` und nicht `hourlyAria` ("Stündliche
           Temperaturvorhersage für Berlin"): letztere traegt zwar den Ortsnamen, stuende aber
           als zweite "Stündliche …"-Ueberschrift derselben Seite direkt neben der Leiste
           oben. Ein Gliederungspunkt, den man zweimal lesen muss, um ihn zu unterscheiden,
           ist keiner. Der Ort steht im h1, in der Brotkrume, im Hero, im Stadtportraet und in
           fuenf FAQ-Ueberschriften; das `aria-label` des Abschnitts fuehrt ihn weiter. */
        /* `slice`, NICHT `map`. Der schmalere Prop-Typ (KurvenStunde, vier Felder) verfuehrt
           dazu, hier auf vier Felder umzukopieren — gemessen am 27.09.2026 an
           /de/weather/italy/milan wurde die Seite dadurch um 8,6 KB GROESSER, nicht kleiner:
           459.626 -> 468.240 Bytes.

           Der Grund liegt in der RSC-Nutzlast. `slice` behaelt die OBJEKTIDENTITAET der
           Eintraege aus `fc.hourly` — dieselben Objekte stehen bereits im Baum der Live-Karten,
           und React serialisiert das zweite Vorkommen als Rueckverweis. `map` erzeugt neue
           Objekte: der Rueckverweis entfaellt, sie werden voll ausgeschrieben, und die
           Originale stehen trotzdem noch da. Weniger Felder, mehr Bytes. */
        const kurve = fc.hourly.slice(startIdx, startIdx + 48);
        const grade = kurve.map((h) => h.temperature);
        const tief = Math.min(...grade);
        const hoch = Math.max(...grade);
        // Der Regensatz bleibt — er ist der einzige TEXT dieser Karte und rechnet ueber die
        // ersten 24 Stunden, genau wie seine Vorlage es sagt ("in den naechsten 24 Std.").
        const spitze = Math.max(...hours.map((h) => h.precipitationProbability), 0);
        const regenSatz = spitze > 0 ? localizeDigits(t.peakRain(round(spitze)), lang) : null;
        return (
        <section className="rounded-3xl glass p-5" aria-label={`${appStr("pro.temp48.title")} — ${cityLoc}`}>
          <h2 className="text-sm font-semibold text-ink">{appStr("pro.temp48.title")}</h2>
          <div className="mt-2 flex items-center gap-4 text-xs text-ink-dim">
            <span className="tnum whitespace-nowrap">{appStr("chart.low")} <span className="font-semibold text-ink-soft">{fmtNum(round(tief), bcp)}°</span></span>
            <span className="tnum whitespace-nowrap">{appStr("chart.high")} <span className={hotCls("font-semibold text-ink-soft", hoch)} style={hotStyle(hoch)}>{fmtNum(round(hoch), bcp)}°</span></span>
          </div>
          <NextHoursCurve
            hours={kurve}
            timezone={fc.timezone}
            tag={bcp}
            code={lang}
            units="metric"
            labels={{ low: appStr("chart.low"), high: appStr("chart.high"), now: appS["lbl.now"] }}
            ariaLabel={`${appStr("pro.temp48.title")}${labelSep(bcp)}${appStr("chart.low")} ${fmtNum(round(tief), bcp)}°, ${appStr("chart.high")} ${fmtNum(round(hoch), bcp)}°`}
          />
          {/* Die Reihe zusaetzlich als Tabelle fuer Vorleseprogramme — eine Kurve ist ein Bild,
              und ein Bild kann man nicht durchblaettern. Sie kam bis v1.35.61 aus der Karte in
              den Live-Karten; mit dem Umzug hierher muss sie mitkommen, sonst haette der
              Abschnitt nur noch seine Zusammenfassung im `aria-label`.
 
              WAS SIE KOSTET, ehrlich gemessen: 15,1 KB auf einer 458-KB-Seite, also 3,3 %.
              (Im DOM sind es 2,9 KB — der Rest ist die RSC-Nutzlast, die denselben Baum ein
              zweites Mal als JSON traegt. Wer hier nur den DOM misst, unterschaetzt den Preis
              um das Fuenffache; die erste Fassung dieses Kommentars tat genau das.)
 
              Warum sie den Preis trotzdem wert ist: das gaengige Muster fuer ein Diagramm ist
              Zusammenfassung PLUS vollstaendige Alternative, und zwar daneben. Die
              Stundenleiste oben fuehrt zwar 24 Stunden als Liste, der zweite Tag steht aber
              nirgends sonst — und einen Leser zum Seitenanfang zu schicken, um die Kurve zu
              verstehen, unter der er gerade steht, ist keine Alternative. */}
          <table className="sr-only">
            <caption>{appStr("pro.temp48.title")}</caption>
            <tbody>
              {kurve.map((h) => (
                <tr key={h.time}>
                  <th scope="row">{fmtZoned(h.time, bcp, { weekday: "short", hour: "2-digit", minute: "2-digit" }, fc.timezone)}</th>
                  <td>{fmtNum(round(h.temperature), bcp)}°</td>
                </tr>
              ))}
            </tbody>
          </table>
          {regenSatz && <p className="mt-2 text-[11px] text-ink-dim">{regenSatz}</p>}
        </section>
        );
      })()}


      {/* Das Niederschlagsmodul (§29). Serverseitig gegated: an einem klaren Tag steht hier
          nichts im HTML, nicht einmal ein verborgener Kasten. */}
      {nass.show && (
        <WeatherRadarPreview
          label={appS["chart.precip"]}
          detail={nass.peakPop ? `${appS["m.rain"]} ${fmtPercent(nass.peakPop, bcp)}` : undefined}
          place={cityLoc}
          lat={city.lat}
          lon={city.lon}
          href={`${weatherPrefix}${enWeatherPath.replace("/weather/", "/rain-nowcast/")}`}
          linkLabel={appS["nav.nowcast"]}
          scheme={c.isDay ? "light" : "dark"}
        />
      )}


      {/* The page's lead paragraph. Still `data-speakable` and still the first prose after the
          H1 — it simply sits under the live numbers now instead of pushing them past the fold. */}
      <div>
        {/* `leading-relaxed` wie die drei Absaetze weiter unten auf derselben Seite: dieser hier
            ist auf 75 Zeichen gekappt, also ausdruecklich als Fliesstext gemeint, stand aber als
            einziger auf der Tailwind-Vorgabe fuer `text-sm` (20/14 = 1,43). */}
        <p data-speakable className="max-w-[75ch] text-sm leading-relaxed text-ink-soft">{vLead ?? summary}</p>
        {windowContext && <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{windowContext}</p>}
      </div>

      {/* The hand-written city profile, directly under the lead: what shapes the weather HERE —
          setting, relief, coast, the mechanism behind the seasons. Evergreen by design, so it
          reads the same on every crawl; the live numbers above are what changes. */}
      {cityProfile && (
        <section aria-labelledby="city-profile-heading" className="rounded-3xl glass p-5">
          <h2 id="city-profile-heading" className="text-sm font-semibold text-ink">{cityProfileHeading(lang)}</h2>
          {/* Ein langer Absatz in einer randbreiten Karte: gedeckelt endete er bei 746 von
              1.326 px. Sobald zwei Spalten je 34 rem bekommen, steht er zweispaltig — die Karte
              ist ausgenutzt, die Zeile bleibt lesbar. Regel und Begruendung: ViewProse. */}
          <div className={`mt-2 text-[15px] leading-relaxed text-ink-soft ${cityProfile.length >= PROSE_COLUMN_CHARS ? "columns-[34rem] gap-8" : "max-w-[75ch]"}`}>
            <p data-speakable>{cityProfile}</p>
          </div>
        </section>
      )}

      {twins.length > 0 && (
        // High on the page, right after the live numbers and the lead — the point at which a
        // visitor who landed on the wrong town of this name has seen enough to know it is the
        // wrong one and is still deciding whether to stay. Server-side, so the links crawl.
        <nav className="flex flex-wrap items-center gap-2 text-sm" aria-label={t.sameNameElsewhere}>
          <span className="text-ink-soft">{t.sameNameElsewhere}:</span>
          {twins.map((tw) => (
            <Link key={tw.href} href={tw.href} className="chip">{tw.label}</Link>
          ))}
        </nav>
      )}

      {/* The evergreen SEO prose (climate context · quick-facts · provenance · insights) is
          rendered AFTER the FAQ (see the "evergreen context" block near the bottom) so a visitor
          sees the LIVE weather first instead of a wall of text — no scrolling for the data. */}

      {!variant && consensus && <ForecastConfidenceCard consensus={consensus} lang={lang} />}

      {!variant && (
        // Cross-links to the four time-variant pages — shown on EVERY localized city page
        // (not just EN), with the language prefix in the href and localized chip labels, so
        // each locale internally links its own /<lang>/…/tomorrow|weekend|14-days|hourly pages.
        <nav className="flex flex-wrap gap-2" aria-label={t.forecastRanges}>
          {(["tomorrow", "weekend", "14-days", "hourly"] as const).map((v) => (
            <Link key={v} href={`${weatherHref}/${v}`} className="chip">{variantNavLabels(lang)[v]}</Link>
          ))}
        </nav>
      )}

      {vDays.length > 0 && (
        <section className="grid gap-3 sm:grid-cols-2" aria-label={vH1 ?? undefined}>
          {vDays.map((d) => (
            <div key={d.date} className="rounded-3xl glass p-5">
              <div className="text-sm font-semibold text-ink">{fmtDay(d.date)}</div>
              <div className="mt-2 flex items-end gap-3">
                <span className="tnum text-4xl font-light text-ink">{round(d.tempMax)}°</span>
                <span className="tnum pb-1 text-lg text-ink-dim">{round(d.tempMin)}°</span>
                <span className="pb-1 text-sm text-ink-soft">{condOf(d.weatherCode)}</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-dim tnum">
                <span className="inline-flex items-center gap-1"><Droplets className="size-3.5" aria-hidden="true" />{round(d.precipitationProbability)}%</span>
                <span className="inline-flex items-center gap-1"><SunMedium className="size-3.5" aria-hidden="true" />UV {round(d.uvIndexMax)}</span>
                <span className="inline-flex items-center gap-1" aria-label={t.facts.wind}><Wind className="size-3.5" aria-hidden="true" />{round(d.windSpeedMax)} {kmh}</span>
              </div>
            </div>
          ))}
        </section>
      )}


      {/* Rich dashboard cards (gauges, wind rose, sunrise arc, 48h heatstrip, precip,
          16-day stats), fed with this city's forecast — see CityLiveCards. */}
      {/* Labelled with the existing localized `details` string (arrow stripped — it is a link
          label elsewhere) so no new key is minted in 34 languages just to name a region. */}
      {/* Gekuerzt — siehe kuerzeFuerLiveKarten: die volle Sechzehn-Tage-Stundenreihe war der
          groesste Posten der RSC-Nutzlast (385 Eintraege x 15 Felder), gelesen werden davon
          48 Stunden. Der Server-Baum oberhalb behaelt `fc` unveraendert. */}
      <CityLiveCards forecast={kuerzeFuerLiveKarten(fc)} place={cityPlace} label={t.details.replace(/\s*[→←]\s*$/, "")} />

      {/* Forecast-accuracy feedback — a light user engagement signal per place. */}
      <div className="mt-4"><ForecastFeedback slug={citySlug(city)} cc={city.countryCode} city={cityLoc} /></div>

      {air && aqi && (() => {
        /* DER ORT ENTSCHEIDET, WELCHE SKALA HIER STEHT — nicht, welcher Wert vorliegt.
           Diese Karte zeigte fuer Berlin "US-AQI 56", waehrend die Kachel der Uebersicht
           fuer denselben Ort "EU AQI" nennt (die Regel kam mit v1.35.33 in
           lib/weather/aqi-standard, erreichte aber nur die Uebersicht). Ein deutscher Leser
           sah auf zwei Seiten desselben Hauses zwei verschiedene Zahlen fuer dieselbe Luft.
           Der Rueckfall bleibt ehrlich: ohne europaeischen Wert steht wieder der US-Index,
           mit SEINEM Etikett — lieber die andere Skala richtig benannt als die richtige
           geraten. */
        const standard = aqiStandardFor(city.countryCode);
        const zeigeEu = standard === "eaqi" && air.euAqi != null;
        const wert = zeigeEu ? (air.euAqi as number) : air.aqi;
        const band = zeigeEu
          ? { color: AQ_COLORS[eaqiLevel(air.euAqi as number)], label: aqLevelLabel(lang, eaqiLevel(air.euAqi as number)) }
          : aqi;
        /* POLLEN — die zweite Haelfte der Ueberschrift, die es bisher nicht gab.
           Die Karte hiess "Luftqualitaet & Pollen" und zeigte AQI, PM2.5, PM10, Ozon. Der
           Pollenwert liegt in derselben Antwort (`air.pollen`, sechs Arten) und wurde
           weggeworfen. `pollenHeadline` waehlt die staerkste Art und benennt sie mit ihrem
           Band in 34 Sprachen — dieselben Tabellen und dieselben Schwellen wie die
           Allergie-Zeile des Copiloten, also kein neuer Schluessel und keine zweite Wahrheit.
           Ausserhalb Europas fuehrt die Quelle keine Pollen; dann faellt die Kachel weg — UND
           MIT IHR DAS WORT IN DER UEBERSCHRIFT. Eine Ueberschrift, die etwas verspricht, das
           unter ihr nicht steht, ist der Fehler, den diese Aenderung behebt; ihn auf der
           halben Welt stehen zu lassen waere nur die halbe Korrektur. */
        /* NUR UEBER NULL. `pollenHeadline` liefert die STAERKSTE Art — stehen alle sechs auf
           null, ist das trotzdem eine davon, und die Karte sagte am 27.09.2026 fuer Berlin
           "Ambrosia · Niedrig 0". Das ist zweimal falsch: eine Null ist keine Aussage, und
           die Art ist bei lauter Nullen willkuerlich herausgegriffen — sie liest sich, als
           waere ausgerechnet Ambrosia das Thema. Ende September in Berlin fliegt schlicht
           nichts, und dann gehoert hier nichts hin. */
        const pollen = pollenReading(lang, air.pollen);
        const ueberschrift = pollen ? t.airPollen : appS["m.airQuality"];
        return (
        <section className="rounded-3xl glass p-5" aria-label={ueberschrift}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-ink">{ueberschrift}</h2>
            {/* Link to the full air-quality page only where it is indexable; below the 50k
                gate that page is noindex, so the live AQI tile stays (UX) but we don't invite
                a crawl into the noindex secondary vertical. */}
            {secondaryIndexable && (
              <Link href={aqiHref} className="-my-1 inline-flex min-h-6 items-center text-xs text-ink-dim transition hover:text-ink">{t.details}</Link>
            )}
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="flex flex-wrap items-center gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-lg font-bold tnum" style={{ background: `${tint(band.color, 12)}`, color: band.color }}>{localizeDigits(String(round(wert)), lang)}</span>
              <div className="min-w-0">
                <div className="text-sm font-medium text-ink">{aqiStandardLabel(zeigeEu ? "eaqi" : "us")} · {band.label}</div>
                <div className="text-xs text-ink-dim">PM2.5 {round(air.pm25)} · PM10 {round(air.pm10)} · O₃ {round(air.ozone)} µg/m³</div>
              </div>
            </div>
            {pollen && (
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-lg font-bold tnum"
                  style={{ background: `${tint(AQ_COLORS[pollen.severity], 12)}`, color: AQ_COLORS[pollen.severity] }}
                >
                  {localizeDigits(String(pollen.value), lang)}
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-ink">{pollen.name} · {pollen.level}</div>
                  {/* Die Zeile benennt, WAS die Zahl ist — die Kachel links tut dasselbe mit ihren
                      Schadstoffen. "nav.pollenShort" liegt in allen 34 Sprachen; eine
                      Einheitenangabe ("grains/m³") gibt es dort nicht, und eine unuebersetzte
                      waere auf 33 Seiten ein englischer Rest. */}
                  <div className="text-xs text-ink-dim">{appS["nav.pollenShort"]}</div>
                </div>
              </div>
            )}
          </div>
        </section>
        );
      })()}

      {/* Ad — after the hourly + air/pollen blocks, before the 16-day forecast. */}
      <AdBanner />

      {/* SECHZEHN ZEILEN STEHEN HIER, NICHT VIERZEHN — `forecastDays` ist ungeschnitten, und
          `CityForecastDays` rendert jeden Eintrag. Ab der vierten Zeile tragen sie `hidden`,
          bis der Besucher aufklappt; im DOM und für den Crawler sind alle sechzehn da
          (DayParts.tsx: „CityForecastDays, sechzehn Tage, serverseitig vorberechnet und
          crawlbar"). `forecast_days=16` im Fetcher, kein Trim auf dem Weg.

          DAS IST DER GEGENSTAND, AUF DEN SICH `forecast16` BEZIEHT. Die Zahl in dieser
          Überschrift ist damit in jeder Sprache, die sechzehn sagt, korrekt — eine kleinere
          Zahl unterbietet das Raster, statt es zu beschreiben. Der `days14`-Schnitt weiter
          oben gehört zu anderen Abschnitten und ist kein Befund über dieses Raster; er wurde
          am 07.10.2026 einmal so gelesen und hat die spanische Zeile auf vierzehn gezogen. */}
      <section className="rounded-3xl glass p-5" aria-labelledby="city-weather-forecast16">
        <h2 id="city-weather-forecast16" className="text-sm font-semibold text-ink">{t.forecast16}</h2>
        <CityForecastDays days={forecastDays} labels={dayLabels} kmh={kmh} tag={bcp} />
      </section>

      {/* "Best weather today" — worldwide, Europe and near this city (one combined briefs
          batch, ranked by weatherScore). Each section self-hides if its briefs are empty. */}
      {/* grid-cols-1 (minmax(0,1fr)), not the implicit auto column: a truncated city name still
          counts its full width as the column minimum, and the three cards grew 8-60 px past a
          320 px screen (fr already at 375) — live probe 17.09.2026. Three columns only from xl: at
          1024 px, beside the sidebar, each card was ~300 px wide, the score "88/100" sat on the
          "↓ 21°" line and names shrank to "Bei…" (same probe; 1280 px and up were clean). */}
      {/* Ab xl weiter die Dreierreihe, darunter EINE Karte mit Umschalter — die drei stapelten
          sich sonst zu 1.473 px (20 % der Handy-Seite). Das Raster und seine Begruendung sind
          mit umgezogen; `hasRanking` haelt Reiter und Karte an derselben Bedingung. */}
      <BestWeatherTabs
        pools={(
          [
            hasRanking(bwWorld, bwWorldBriefs) ? "world" : null,
            hasRanking(bwEurope, bwEuropeBriefs) ? "europe" : null,
            hasRanking(near, bwNearBriefs) ? "nearby" : null,
          ] as const
        ).filter((p): p is BestPool => p !== null)}
        labels={SCOPE_LABELS[lang]}
        ariaLabel={GROUP_LABEL[lang]}
        world={<BestWeatherRanking cities={bwWorld} briefs={bwWorldBriefs} lang={lang} pool="world" />}
        europe={<BestWeatherRanking cities={bwEurope} briefs={bwEuropeBriefs} lang={lang} pool="europe" />}
        nearby={<BestWeatherRanking cities={near} briefs={bwNearBriefs} lang={lang} pool="nearby" />}
      />

      {/* Die Verweiskarten (mehr fuer diesen Ort · Vergleich · Umgebung · Flughaefen · weltweit)
          standen erst einzeln und in voller Breite — 1.100-px-Karten fuer je eine Chipzeile —,
          dann ab lg in zwei Spalten. Das nahm die verschenkte Breite, liess aber bei ungerader
          Zahl ein Loch: zuletzt sassen "Mehr fuer Berlin" und "Flughaefen in der Naehe"
          nebeneinander und "Weltweit" allein in der linken Spalte, die rechte leer (gemessen
          26.09.2026 auf /de/weather/germany/berlin, 1440 px).
          Jetzt dieselbe Karte wie am Fuss der Nebenansichten: EINE Ueberschrift, darunter
          benannte Zeilen mit Trennstrichen — kein Loch, und die Gliederung fuehrt die
          Zeilentitel als h3 statt als fuenf gleichrangige h2. */}
      <ExploreMore heading={tstr(lang, "navg.explore")}>
      <ExploreGroup label={t.moreFor(cityLoc)} raw>
        <div className="mt-3 flex flex-wrap gap-2">
          {secondaryIndexable && (
            <Link href={aqiHref} className="chip">{t.airQuality}</Link>
          )}
          {secondaryIndexable && hasPollen && (
            <Link href={pollenHref} className="chip">{t.pollenForecast}</Link>
          )}
          <Link href={`${weatherPrefix}/best-weather/${countrySlug(city.countryCode)}`} className="chip">{t.bestWeatherIn(countryLoc)}</Link>
          {/* Best-time-to-visit IS localized (/<lang>/best-time-to-visit/…), so it's linked on
              EVERY language — but it is itself a 50k cityDataRobots vertical, so gate it on
              secondaryIndexable like the others (below the gate its page is noindex). */}
          {bestTimeHref && secondaryIndexable && (
            <Link href={bestTimeHref} className="chip">{bestTimeStrings(lang)("bestWindow")}</Link>
          )}
          {/* climate + weather-history graduated to full SEO_NATIVE (localized per-city
              twins), so link them on EVERY language with the localized prefix + label —
              but ONLY where they are indexable (secondaryIndexable). Below the 50k gate both
              targets render noindex, so linking them just fans Googlebot into the noindex tail
              in all 34 languages instead of feeding crawl equity to pages that can rank. */}
          {secondaryIndexable && (
            <>
              <Link href={`${weatherPrefix}${enWeatherPath.replace("/weather/", "/weather-history/")}`} className="chip">{tstr(lang, "nav.history")}</Link>
              {/* Long-range was linked from exactly ONE surface in the whole site (the English
                  /faq page), measured 03.09.2026 — not even from here, the page whose own forecast
                  it extends. Same 50k gate as its neighbours in this block. */}
              <Link href={`${weatherPrefix}${enWeatherPath.replace("/weather/", "/long-range-forecast/")}`} className="chip">{tstr(lang, "nav.longrange")}</Link>
              {climateHref && <Link href={climateHref} className="chip">{tstr(lang, "nav.climate")}</Link>}
            </>
          )}
          {/* outdoor-weather + faq keep their per-city ×33 index surface held out (pending
              operator decision), so they stay EN-only to avoid de→en cross-language links —
              and, like the other secondary verticals, only where indexable (sub-50k = noindex). */}
          {lang === "en" && secondaryIndexable && (
            <>
              <Link href={enWeatherPath.replace("/weather/", "/outdoor-weather/")} className="chip">Outdoor activity weather</Link>
              <Link href={enWeatherPath.replace("/weather/", "/faq/")} className="chip">Weather FAQ</Link>
            </>
          )}
          {/* The SPECIALIST verticals (uv · heat-stress · rain-nowcast · fire · mountain · solar ·
              farming · wind-energy · soaring · forecast-confidence). Each renders a real per-city
              page in all 34 languages, but none of them was linked from anywhere in the UI — the
              only way in was typing the URL, so a visitor could not reach their own city's
              heat-stress or fire page at all. cityVerticalLinks applies each target's OWN
              population gate (50k secondary / 300k micro-niche), so this never links a noindex
              page; below the gates the list is simply empty and the block stays as it was. */}
          {cityVerticalLinks(city, lang).map((v) => (
            <Link key={v.view} href={v.href} className="chip">{v.label}</Link>
          ))}
        </div>
      </ExploreGroup>

      {comparePartners.length > 0 && (
      <ExploreGroup label={cmpLabels.city.replace("{city}", cityLoc)} raw>
        <div className="mt-3 flex flex-wrap gap-2 suggest-row">
          {comparePartners.map(({ pair, partner }) => (
            <Link key={pair} href={`${weatherPrefix}/weather-compare/${pair}`} className="chip">
              {prettyPlace(partner)}
            </Link>
          ))}
        </div>
      </ExploreGroup>
      )}

      {nearChips.length > 0 && (
      <ExploreGroup label={t.nearbyCities} raw>
        <div className="mt-3 flex flex-wrap gap-2 suggest-row">
          {nearChips.map((n) => {
            const b = briefByCity.get(n);
            return (
              <Link
                key={`${n.name}-${n.lat}-${n.lon}`}
                href={`${weatherPrefix}${cityPath(n)}`}
                className="chip-icon"
              >
                <Flag code={n.countryCode} className="-ms-0.5" />
                {localizedCity(n.name, lang, n.countryCode)}
                {b && <span className={hotCls("tnum font-semibold text-ink", b.temperature)} style={hotStyle(b.temperature)}>{round(b.temperature)}°</span>}
              </Link>
            );
          })}
        </div>
      </ExploreGroup>
      )}

      {/* The airports you fly from — the return half of an edge that only ran one way: the
          /airport-weather/<iata> page has always linked its nearest city, and no city page
          linked back. Deliberately on the BASE page only, not on the forecast variants: the
          same three links repeated across a city's hourly/weekend/… twins would be five copies
          of one edge, and it is the base page the airport family needs the inbound link from. */}
      <NearbyAirports lat={city.lat} lon={city.lon} pop={city.pop} lang={lang} prefix={weatherPrefix} asGroup />

      {/* "Worldwide" — a rotating dozen of global metropolises + holiday destinations,
          crawlable <Link>s (deterministic set in SSR, reshuffled on every refresh), with the
          same live-temperature tooltip as the dashboard's discovery lists. Shown on the base
          city page AND every forecast variant (hourly / weekend / …). */}
      <SeoWorldStrip lang={lang} heading={worldHeading} tipTemplate={worldTipTemplate} weatherPrefix={weatherPrefix} asGroup />
      </ExploreMore>

      {/* Native in-article unit before the FAQ — one of two mobile ads on this
          long, content-heavy page, placed deep in the content. */}
      <AdInArticle />
    <FaqList faqs={faqs} lang={lang} />

      {/* ── Evergreen context, moved BELOW the live weather + FAQ ──────────────────────────
          Climate intro · data provenance. Kept for SEO / answer-engines
          (distinguishing prose) but placed last so a visitor never scrolls past text to reach
          the weather. All blocks are localized and responsive.

          OHNE die Schnellfakten-Kachel (Land · Koordinaten · Zeitzone · Jetzt · Heute): vier
          ihrer fuenf Werte standen weiter oben auf derselben Seite, und die Koordinaten stehen
          maschinenlesbar in den strukturierten Daten (GeoCoordinates). Uebrig blieb eine
          Kachel, die dem Leser am Seitenende sagt, was er beim Hereinkommen gelesen hat. */}
      {/* max-w-[75ch]: on a large screen these ran 1,100–1,340 px wide, ~180 characters a line
          (measured 11.09.2026) — well past the ~75 at which a reader loses the next line. */}
      {climateText && (
        <p data-speakable className="max-w-[75ch] text-sm leading-relaxed text-ink-soft">{climateText}</p>
      )}

      {cityStory && (
        <p className="max-w-[75ch] text-sm leading-relaxed text-ink-soft">{cityStory}</p>
      )}

      {provenance && (
        <p className="max-w-[75ch] text-xs leading-relaxed text-ink-soft">{provenance}</p>
      )}

      {/* Final banner before the footer (tablet/desktop) + a SECOND mobile ad
          (this is a long page, so it carries 2 ads on small/medium: the in-article
          unit above + this mobile banner). */}
      <AdBanner />
      <AdMobileBanner />
      <Link href="/about" className="block px-1 py-1 text-[11px] text-ink-dim transition hover:text-ink-soft">{t.freshness}</Link>
    </div>
    </AdsAllowedProvider>
  );
}
