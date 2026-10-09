import { svCityCopy } from "@/lib/seo/sv-city-copy";
import { ViewTitle } from "@/components/shell/ViewTitle";
import { dtf } from "@/lib/intl-cache";
import type { Metadata } from "next";
import { retireMetadata } from "@/lib/seo/retired-views";
import { daViewTitle } from "@/lib/seo/da-city-copy";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { countryName, cityPath, countrySlug } from "@/lib/seo/place-format";
import { resolveCityLooseAny } from "@/lib/seo/resolve-city-server";
import { cityDataRobotsLang, citySecondaryIndexableLang } from "@/lib/seo/robots";
import { cityMoreForLinks } from "@/lib/seo/city-vertical-links";
import { getForecastCached } from "@/lib/seo/air-cached";
import { hasForecastData } from "@/lib/seo/data-quality";
import { ACTIVITIES, activityScore, activityBand } from "@/lib/seo/activity-score";
import { ACCENTS } from "@/lib/colors";
import { SITE_URL } from "@/lib/site";
import { fmtNum, speedUnit } from "@/lib/units";
import { BCP47, isRtlLang, localizedHreflang, OG_LOCALE, type PageLang } from "@/lib/seo/i18n-seo";
import { hasOutdoorLocale } from "@/lib/seo/outdoor-i18n";
import { localizedCountry, localizedCity } from "@/lib/place-i18n";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { trailLd, placeLd, webPageLd, faqLd, datasetLd, jsonLdScript } from "@/lib/seo/jsonld";
import { dsVars } from "@/lib/seo/dataset-variables";
import { FaqList } from "@/components/seo/FaqList";
import { NearbyInView } from "@/components/seo/NearbyInView";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { AdsAllowedProvider } from "@/lib/ads/AdsAllowedContext";
import { OutdoorBoard, type OutdoorItem } from "@/components/seo/OutdoorBoard";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { cityVerticalContext } from "@/lib/seo/city-vertical-context";
import { deCityCopy } from "@/lib/seo/de-city-copy";
import { daCityCopy } from "@/lib/seo/da-city-copy";
import { frCityCopy } from "@/lib/seo/fr-city-copy";
import { maghrebCityCopy } from "@/lib/seo/maghreb-city-copy";
import { nlCityCopy } from "@/lib/seo/nl-city-copy";
import { fiCityCopy } from "@/lib/seo/fi-city-copy";
import { plCityCopy } from "@/lib/seo/pl-city-copy";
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
import { capitalCityCopy } from "@/lib/seo/capital-city-copy";
import { naCityCopy } from "@/lib/seo/nafrica-en-city-copy";
import { auCityCopy } from "@/lib/seo/au-city-copy";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { cityVerticalDescription } from "@/lib/seo/city-vertical-meta";
import { placeLabels } from "@/lib/seo/ld-place-labels";

const scoreColor = (s: number) => (s >= 80 ? ACCENTS.good : s >= 60 ? ACCENTS.mod : s >= 40 ? ACCENTS.warn : ACCENTS.bad);
// Daily cloud proxy from the WMO code (the daily payload carries no cloud-cover).
const cloudFromCode = (c: number) => (c <= 1 ? 10 : c === 2 ? 45 : c === 3 ? 85 : c < 48 ? 92 : c < 60 ? 70 : 85);

/** Metadata for /outdoor-weather/<city> in `lang`. Indexable (populated + live forecast) pages emit
 *  a gated hreflang cluster; an untranslated language canonicalises onto the English URL. A thin
 *  (data-down / low-population) render is noindex,follow via cityDataRobots. */
export async function outdoorWeatherMetadata(slug: string[], lang: PageLang): Promise<Metadata> {
  const r = await resolveCityLooseAny(slug);
  if (!r) return { title: "Outdoor weather — location not found" };
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, k, vars);
  const country = localizedCountry(r.city.countryCode, lang, countryName(r.city.countryCode));
  const city = localizedCity(r.city.name, lang, r.city.countryCode);
  // Dansk titel for danske steder. Se lib/seo/da-city-copy.
  const title = daViewTitle("outdoor", city, lang, r.city) ?? p("outdoor.metaTitle", { city });
  // Lead with the same evergreen, per-city paragraph the body opens with, so this view's snippet
  // stops being one template sentence repeated across every city in it.
  const description = cityVerticalDescription("outdoor", lang, r.city, p("outdoor.metaDesc", { city, country }));
  const enPath = cityPath(r.city).replace("/weather/", "/outdoor-weather/");
  const translated = lang !== "en" && hasOutdoorLocale(lang);
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${enPath}`;
  const ogLang = (translated ? lang : "en") as PageLang;
  // The localized `title` as alt text, like every other view — the literal here was English on
  // all 33 localized pages. And NO explicit eyebrow: OG_KINDS.outdoor already carries a
  // localized kicker ("outdoor.crumb"), which an explicit one silently overrides.
  const images = ogCityImage(r.city.name, country, ogLang, title, { kind: "outdoor", cc: r.city.countryCode });
  // Also noindex when the live forecast is unavailable (transient failure → thin fallback), on top
  // of the population gate. Shared per-request fetch, reused by the page below.
  const fc = await getForecastCached(r.city.lat, r.city.lon, r.city.timezone);
  const robots = cityDataRobotsLang(r.city, hasForecastData(fc), lang);
  // RUHESTAND (19.09.2026): die Familie ist aus dem Index und aus der Sitemap. Die Seite bleibt
  // vollstaendig, wer sie oeffnet bekommt alles — sie wird nur nicht mehr beworben.
  // Begruendung und Zahlen: lib/seo/retired-views.ts.
  return retireMetadata({
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: cityHreflang(localizedHreflang(enPath, SITE_URL, hasOutdoorLocale), r.city) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[ogLang], type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  });
}

export async function OutdoorWeatherView({ slug, lang }: { slug: string[]; lang: PageLang }) {
  const r = await resolveCityLooseAny(slug);
  if (!r) notFound();
  const { city } = r;
  const bcp = BCP47[lang];
  const prefix = lang === "en" ? "" : `/${lang}`;
  const rtl = isRtlLang(lang);
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, k, vars);
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  const cityName = localizedCity(city.name, lang, city.countryCode);
  // Same-name places carry their region in the HEADING here too, exactly as the /weather page
  // does — "UV Index in Friedberg" is as ambiguous as "Weather in Friedberg" was.
  const cityLabel = cityLabelWithRegion(cityName, city, lang);
  // Evergreen per-place paragraph (city-vertical-context.ts) — the daylight window.
  const outdoorContext = cityVerticalContext("outdoor", lang, city);
  // Deutscher Zusatzabsatz, nur für deutsche Orte auf der deutschen Fassung dieser Seite
  // (lib/seo/de-city-copy). Gibt überall sonst undefined zurück.
  const deContext = deCityCopy("outdoor", lang, city);
  // Dansk afsnit, kun for danske steder paa den danske udgave af denne side
  // (lib/seo/da-city-copy). Overalt ellers undefined, og linjen falder bort.
  const daContext = daCityCopy("outdoor", lang, city);
  // English extra paragraph, only for US places on the English version of
  // this page (lib/seo/us-city-copy). Undefined everywhere else, and the
  // caller drops that, so at worst a paragraph is missing.
  const usContext = usCityCopy("outdoor", lang, city);
  // English paragraph for UK places on the English version of this page only
  // (lib/seo/gb-city-copy). It speaks this view's own MEASURED BRITISH product word, which is
  // not always the American one — "rain radar" rather than "radar", birch and grass rather
  // than ragweed, fourteen days rather than ten — and it names the county and the nation, which
  // every competitor title carries and ours carried nowhere. Undefined everywhere else,
  // including London, which capital-city-copy already owns, and the caller drops that.
  const gbContext = gbCityCopy("outdoor", lang, city);
  // English paragraph for the world's capitals and the curated world cities, on the English
  // version of this page only (lib/seo/capital-city-copy). It speaks this view's own measured
  // English product word and names the country, which Trends ranks as a primary query modifier
  // ("portugal lisbon weather" at 100). Undefined everywhere else — including US places, which
  // us-city-copy above already owns.
  const capContext = capitalCityCopy("outdoor", lang, city);
  // And the same for Egypt, Libya, Mauritania and Western Sahara, on the English page: the
  // paragraph names the governorate or district — which every competitor carries in its title
  // and which appears nowhere on our pages — and the word this view actually owns. The gate is
  // English PLUS one of those four countries, so it cannot fire anywhere else, and the capital
  // layer above keeps Cairo, Tripoli, Nouakchott and Laayoune. See lib/seo/nafrica-en-city-copy.
  const naContext = naCityCopy("outdoor", lang, city);
  // And the same for Australian places on the English version of this page
  // (lib/seo/au-city-copy). It speaks this view's own MEASURED AUSTRALIAN product word —
  // "bushfire" rather than "wildfire", "flood map", "rain radar" and its loop, "UV rating",
  // "rainfall totals" — and names the state, which every national competitor's title carries
  // and ours carried nowhere. Undefined everywhere else, including the capitals layer's own
  // places, which now refuses Australia; ViewProse drops undefined.
  const auContext = auCityCopy("outdoor", lang, city);
  // Paragraphe français, uniquement pour les communes françaises sur la version
  // française de cette page (lib/seo/fr-city-copy). undefined partout ailleurs, et
  // l'appelant l'écarte, donc au pire il manque un paragraphe.
  const frContext = frCityCopy("outdoor", lang, city);
  // Et le paragraphe français des villes du Maghreb, même porte et même raison : langue `fr`
  // ET Maroc, Algérie ou Tunisie. Il nomme la région, la wilaya ou le gouvernorat — l'entité
  // par laquelle ce marché trie ses lieux — et le mot propre à cette vue. Voir
  // lib/seo/maghreb-city-copy. Les deux portes françaises sont disjointes par construction :
  // fr-city-copy exige un territoire français, celle-ci les exclut.
  const maghrebContext = maghrebCityCopy("outdoor", lang, city);
  const ptContext = ptCityCopy("outdoor", lang, city);
  const brContext = brCityCopy("outdoor", lang, city);
  const lusoContext = lusoCityCopy("outdoor", lang, city);
  // E lo stesso per le localita italiane sulla versione italiana: il paragrafo nomina la
  // regione — l'entita con cui il mercato italiano ordina i luoghi — e parla la parola
  // italiana misurata di questa vista. Vedi lib/seo/it-city-copy.
  const itContext = itCityCopy("outdoor", lang, city);
  // Nederlandse alinea, uitsluitend voor plaatsen in Nederland op de Nederlandse versie
  // van deze pagina (lib/seo/nl-city-copy). Overal elders undefined, en de aanroeper laat
  // haar dan weg — in het slechtste geval ontbreekt er dus een alinea.
  const nlContext = nlCityCopy("outdoor", lang, city);
  // Polski akapit, wyłącznie dla polskich miejscowości na polskiej wersji tej strony
  // (lib/seo/pl-city-copy). Wszędzie indziej undefined, a wywołujący wtedy go pomija — w
  // najgorszym razie brakuje więc akapitu, nigdy nie pojawia się akapit błędny.
  const plContext = plCityCopy("outdoor", lang, city);
  // Finnischer Absatz, nur fuer finnische Orte auf der finnischen Fassung dieser Seite
  // (lib/seo/fi-city-copy). Die gemeinsame finnische Reihe sagt „16 päivän ennuste" — ein
  // Horizontwort, das in NULL von 199 gemessenen Autovervollstaendigungslisten vorkommt;
  // gesucht werden 10 vrk und 15 vrk. undefined ueberall sonst, und ViewProse verwirft das.
  const fiContext = fiCityCopy("outdoor", lang, city);
  // El párrafo español para municipios españoles — misma puerta, lengua `es` y país ES.
  const esContext = esCityCopy("outdoor", lang, city);
  // Japanischer Absatz, nur fuer japanische Orte auf der japanischen Fassung
  // (lib/seo/ja-city-copy). undefined ueberall sonst, und der Aufrufer verwirft das.
  const jaContext = jaCityCopy("outdoor", lang, city);
  // Και το ίδιο για τους ελληνικούς τόπους στην ελληνική έκδοση. Η παράγραφος ηλιακής
  // γεωμετρίας βγαίνει από το γεωγραφικό πλάτος ΜΟΝΟ, άρα δύο πόλεις στον ίδιο παράλληλο
  // έμπαιναν στα αποτελέσματα με την ίδια περίοδο και χωρίς καμία ελληνική λέξη του
  // αντικειμένου. Ο νομός, ο τύπος κλίματος και η λέξη της όψης μπαίνουν από εδώ.
  // undefined σε κάθε άλλη γλώσσα και κάθε άλλη χώρα. Δες lib/seo/el-city-copy.
  const elContext = elCityCopy("outdoor", lang, city);
  // Und der russische Absatz fuer russische Orte auf der russischen Fassung. Derselbe
  // Grund wie bei den Schwesterschichten und ein eigener dazu: der sonnengeometrische
  // Absatz kommt aus dem BREITENGRAD allein, und 767 von 813 russischen Seiten druckten
  // ihren Ortsnamen ueberdies LATEINISCH. Tor: Sprache `ru` UND Land RU. Siehe
  // lib/seo/ru-city-copy; ueberall sonst undefined, und der Aufrufer verwirft das.
  const ruContext = ruCityCopy("outdoor", lang, city);
  // Och den svenska paragrafen, för svenska orter på den svenska versionen (lib/seo/sv-city-copy).
  // Den talar vyns egna mätta svenska produktord och nämner LÄNET, som varje svensk konkurrent
  // bär och som våra sidor inte nämnde någonstans i löpande text. undefined överallt annars,
  // Finland och Åland inräknade.
  const svContext = svCityCopy("outdoor", lang, city);
  // Ve Turk yerlerinin Turkce sayfasi. Bu gorunumler bugune kadar enlemden turetilmis
  // ORTAK bir paragrafi tasiyordu — iki sayisi degismis ayni cumle. undefined her baska
  // dil ve ulkede atlanir. Bkz. lib/seo/tr-city-copy.
  const trContext = trCityCopy("outdoor", lang, city);
  const basePath = cityPath(city);
  const outdoorPath = basePath.replace("/weather/", "/outdoor-weather/");
  const bandLabel = (b: string) => p(`outdoor.band.${b}`);

  // Shared per-request fetch (see air-cached) — generateMetadata already probed + gated on this.
  const fc = await getForecastCached(city.lat, city.lon, city.timezone);

  const crumb = (
    <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
      <Link href={prefix || "/"} className="crumb-link">{p("outdoor.home")}</Link>
      <span className="mx-1.5">/</span>
      <Link href={`${prefix}${basePath}`} className="crumb-link">{cityName}</Link>
      <span className="mx-1.5">/</span>
      <span className="text-ink-soft">{p("outdoor.crumb")}</span>
    </nav>
  );

  if (!fc || !hasForecastData(fc)) {
    const fbLd = jsonLdScript([
      trailLd([{ name: p("outdoor.home"), url: prefix || "/" }, { name: cityName, url: `${prefix}${basePath}` }, { name: p("outdoor.crumb"), url: `${prefix}${outdoorPath}` }]),
      placeLd(city, "", placeLabels(city, lang)),
      webPageLd({ path: `${prefix}${outdoorPath}`, name: p("outdoor.h1Fallback", { city: cityLabel, country }), description: p("outdoor.metaDesc", { city: cityName, country }), dateModified: new Date().toISOString(), inLanguage: bcp }),
    ]);
    return (
      <div dir={rtl ? "rtl" : "ltr"} className="pb-6">
        <SetPagePlace name={city.name} countryCode={city.countryCode} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: fbLd }} />
        {crumb}
        <ViewTitle view="outdoor" className="mt-3" title={p("outdoor.h1Fallback", { city: cityLabel, country })} summary={p("outdoor.unavailable")} />
      </div>
    );
  }

  const c = fc.current;
  const today = fc.daily[0];
  const week = fc.daily.slice(0, 7);
  const fmtDay = (iso: string) => dtf(bcp, { weekday: "short", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

  const items: OutdoorItem[] = ACTIVITIES.map((a) => {
    const todayScore = activityScore(a, {
      temp: c.temperature,
      windSpeed: c.windSpeed,
      precipProb: today ? today.precipitationProbability : 0,
      cloudCover: c.cloudCover,
      weatherCode: c.weatherCode,
    });
    const days = week.map((d) => {
      const s = activityScore(a, { temp: d.tempMax, windSpeed: d.windSpeedMax, precipProb: d.precipitationProbability, cloudCover: cloudFromCode(d.weatherCode), weatherCode: d.weatherCode });
      return { label: fmtDay(d.date), score: s, color: scoreColor(s) };
    });
    const best = days.reduce((x, y) => (y.score > x.score ? y : x), days[0]);
    return {
      key: a,
      label: p(`outdoor.act.${a}`),
      today: todayScore,
      color: scoreColor(todayScore),
      bandLabel: bandLabel(activityBand(todayScore)),
      bestDayLabel: best ? best.label : "—",
      days,
    };
  });

  const top = [...items].sort((a, b) => b.today - a.today)[0];
  const summary = p("outdoor.summary", { city: cityName, country, top: top.label, topScore: top.today, band: top.bandLabel });

  // FAQ — five questions, each answered in full sentences that name the driving values rather
  // than restating a score. The first answer used to be the page lead verbatim, which made the
  // block look fuller than it was without adding a single indexable sentence. Units are baked
  // into the interpolated value (not the template) so no translation has to place them.
  const n = (v: number, digits = 0) => fmtNum(v, bcp, { maximumFractionDigits: digits });
  const [hiking, running] = items;
  const cond = {
    temp: `${n(c.temperature)} °C`,
    precip: `${n(today ? today.precipitationProbability : 0)} %`,
    wind: `${n(c.windSpeed)} ${speedUnit("metric", lang)}`,
  };
  const faqs = [
    { q: p("outdoor.faq.bestQ", { city: cityName }), a: p("outdoor.faq.bestA", { city: cityName, top: top.label, topScore: n(top.today), band: top.bandLabel, ...cond }) },
    { q: p("outdoor.faq.hikingQ", { city: cityName }), a: p("outdoor.faq.hikingA", { city: cityName, score: n(hiking.today), band: hiking.bandLabel, bestDay: hiking.bestDayLabel, ...cond }) },
    { q: p("outdoor.faq.runningQ", { city: cityName }), a: p("outdoor.faq.runningA", { city: cityName, score: n(running.today), band: running.bandLabel, bestDay: running.bestDayLabel }) },
    { q: p("outdoor.faq.scoreQ", { city: cityName }), a: p("outdoor.faq.scoreA", { city: cityName }) },
    { q: p("outdoor.faq.weekQ", { city: cityName }), a: p("outdoor.faq.weekA", { city: cityName, top: top.label, bestDay: top.bestDayLabel }) },
  ];
  const ld = jsonLdScript([
    trailLd([{ name: p("outdoor.home"), url: prefix || "/" }, { name: cityName, url: `${prefix}${basePath}` }, { name: p("outdoor.crumb"), url: `${prefix}${outdoorPath}` }]),
    placeLd(city, "", placeLabels(city, lang)),
    webPageLd({ path: `${prefix}${outdoorPath}`, name: p("outdoor.h1", { city: cityLabel, country }), description: p("outdoor.metaDesc", { city: cityName, country }), dateModified: new Date().toISOString(), inLanguage: bcp }),
    // Dataset LD for the per-activity suitability scores this page renders — the structured-data
    // gap that held it below its sibling per-city views (climate/air-quality all ship Dataset).
    datasetLd({
      name: p("outdoor.metaTitle", { city: cityLabel }),
      description: p("outdoor.metaDesc", { city: cityName, country }),
      path: `${prefix}${outdoorPath}`,
      spatialPlace: `${cityName}, ${country}`,
      variables: dsVars(lang, ["Outdoor activity suitability score", "Temperature", "Wind speed", "Precipitation", "Cloud cover", "UV index"]),
      dateModified: new Date().toISOString(),
      inLanguage: bcp,
    }),
    faqLd(faqs),
  ]);

  return (
    <AdsAllowedProvider value={citySecondaryIndexableLang(city, lang)}>
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-4 pb-6">
      <SetPagePlace name={city.name} countryCode={city.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      {crumb}

      {/* Derselbe Kopf wie jede Ansicht (ViewTitle: Menue-Symbol + h1), 22.09.2026. */}
      <ViewTitle view="outdoor" className="animate-rise" title={p("outdoor.h1", { city: cityLabel, country })} summary={summary}>
        {/* Evergreen per-place paragraph — the daylight window, which bounds an outdoor plan
            before any forecast does and is the same every year. This was the thinnest page
            measured on the site (491 words) and carried no place-specific prose at all. */}
        {outdoorContext && <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{outdoorContext}</p>}
        {deContext && <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{deContext}</p>}
        {frContext && <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{frContext}</p>}
        {maghrebContext && <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{maghrebContext}</p>}
        {ptContext && <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{ptContext}</p>}
        {brContext && <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{brContext}</p>}
        {lusoContext && <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{lusoContext}</p>}
        {itContext && <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{itContext}</p>}
        {nlContext && <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{nlContext}</p>}
        {plContext && <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{plContext}</p>}
        {fiContext && <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{fiContext}</p>}
        {daContext && <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{daContext}</p>}
        {esContext && <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{esContext}</p>}
        {jaContext && <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{jaContext}</p>}
        {elContext && <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{elContext}</p>}
        {ruContext && <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{ruContext}</p>}
        {svContext && <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{svContext}</p>}
        {usContext && <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{usContext}</p>}
        {gbContext && <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{gbContext}</p>}
        {capContext && <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{capContext}</p>}
        {naContext && <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{naContext}</p>}
        {auContext && <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{auContext}</p>}
        {trContext && <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{trContext}</p>}
        {/* Best-activity status chip — traffic-light headline driven by the top-scoring activity. */}
        <div
          className="mt-3 inline-flex items-center gap-3 rounded-2xl px-3.5 py-2 ring-1"
          style={{ background: `color-mix(in oklab, ${top.color} 12%, transparent)`, ["--tw-ring-color" as string]: `color-mix(in oklab, ${top.color} 40%, transparent)` }}
        >
          <span className="tnum grid size-9 shrink-0 place-items-center rounded-xl text-sm font-bold" style={{ background: `color-mix(in oklab, ${top.color} 22%, transparent)`, color: top.color }}>{top.today}</span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-ink">{top.label}</span>
            <span className="block text-xs" style={{ color: top.color }}>{top.bandLabel}</span>
          </span>
        </div>
      </ViewTitle>

      <OutdoorBoard items={items} bestDayLabel={p("outdoor.bestDay")} lang={lang} />

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{p("common.moreFor", { city: cityName })}</h2>
        <div className="mt-3 flex flex-wrap gap-2 suggest-row">
          {/* The country hub — the one exit here that is not a per-city page, kept from this
              page's own list. It is indexable everywhere, so even a place below every secondary
              gate (measured on /de/outdoor-weather/italy/agliana, 17k) keeps a broad way out on
              top of the two PRIMARY-tier chips the shared cluster always emits.
              Vorgezogen, seit die Reihe auf drei bis fuenf Chips deckelt: sonst
              verschwaende genau der kuratierte Ausgang als erster. */}
          <Link href={`${prefix}/country/${countrySlug(city.countryCode)}`} className="chip">{country}</Link>
          {cityMoreForLinks(city, lang, "outdoor").map((l) => (
            <Link key={l.view} href={l.href} className="chip">{l.label}</Link>
          ))}
        </div>
      </section>

      <NearbyInView city={city} lang={lang} hrefFor={(c) => `${prefix}${cityPath(c).replace("/weather/", "/outdoor-weather/")}`} />

      <p className="text-[11px] text-ink-dim">{p("outdoor.methodology")}</p>
      <AdInArticle />
      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      {/* second mobile ad — content-heavy page shows 2 on small/medium */}
      <AdMobileBanner />
      <FreshnessNote lang={lang} />
    </div>
    </AdsAllowedProvider>
  );
}
