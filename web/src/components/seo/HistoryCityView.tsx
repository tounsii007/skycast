import { svCityCopy } from "@/lib/seo/sv-city-copy";
import type { Metadata } from "next";
import { composeMetaDesc } from "@/lib/seo/meta-description";
import { daViewTitle } from "@/lib/seo/da-city-copy";
import { monthName } from "@/lib/seo/month-name";
import { retireMetadata } from "@/lib/seo/retired-views";
import Link from "next/link";
import { notFound } from "next/navigation";
import { countryName, cityPath, countrySlug } from "@/lib/seo/place-format";
import { resolveCityLoose } from "@/lib/db/seo";
import { resolveCityServer } from "@/lib/seo/resolve-city-server";
import { cityDataRobotsLang, citySecondaryIndexableLang } from "@/lib/seo/robots";
import { cityMoreForLinks } from "@/lib/seo/city-vertical-links";
import { getHistoryCached } from "@/lib/seo/air-cached";
import { getYearHistoryCached } from "@/lib/seo/history-year-server";
import { hasHistoryData } from "@/lib/seo/data-quality";
import { historyTrends } from "@/lib/history";
import { fmtNum, speedUnit, tempColor } from "@/lib/units";
import { ACCENTS } from "@/lib/colors";
import { SITE_URL } from "@/lib/site";
import { BCP47, isRtlLang, localizedHreflang, OG_LOCALE, type PageLang } from "@/lib/seo/i18n-seo";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { histStr, hasHistoryLocale } from "@/lib/seo/history-locales";
import { ogCityImage } from "@/lib/seo/og-url";
import { trailLd, placeLd, webPageLd, faqLd, datasetLd, jsonLdScript } from "@/lib/seo/jsonld";
import { dsVars } from "@/lib/seo/dataset-variables";
import { ViewTitle } from "@/components/shell/ViewTitle";
import { FaqList } from "@/components/seo/FaqList";
import { ViewProse } from "@/components/seo/ViewProse";
import { deCityCopy, deVerticalLead } from "@/lib/seo/de-city-copy";
import { frCityCopy } from "@/lib/seo/fr-city-copy";
import { daCityCopy } from "@/lib/seo/da-city-copy";
import { maghrebCityCopy } from "@/lib/seo/maghreb-city-copy";
import { nlCityCopy } from "@/lib/seo/nl-city-copy";
import { fiCityCopy } from "@/lib/seo/fi-city-copy";
import { plCityCopy } from "@/lib/seo/pl-city-copy";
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
import { capitalCityCopy } from "@/lib/seo/capital-city-copy";
import { naCityCopy } from "@/lib/seo/nafrica-en-city-copy";
import { auCityCopy } from "@/lib/seo/au-city-copy";
import { NearbyInView } from "@/components/seo/NearbyInView";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { AdsAllowedProvider } from "@/lib/ads/AdsAllowedContext";
import { DayRangeChart } from "@/components/seo/DayRangeChart";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { placeLabels } from "@/lib/seo/ld-place-labels";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { dtf } from "@/lib/intl-cache";

const round = (n: number) => Math.round(n);
// `dtf` statt `toLocaleDateString(bcp, …)`: der rohe Tag laesst ICU fuer ar/fa die
// arabisch-indischen Ziffern (und fuer fa den persischen Kalender) waehlen, waehrend
// `fmtNum` daneben lateinisch zaehlt. Auf /ar/long-range-forecast stand deshalb die
// ganze Tagesspalte in ٢٦ سبتمبر neben lateinischen Werten (gemessen 26.09.2026).
// `dtf` geht durch stableCalendarTag und haelt beides beieinander.
const dOf = (iso: string, bcp: string, opts: Intl.DateTimeFormatOptions) => dtf(bcp, { ...opts, timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
const monthShort = (ym: string, bcp: string) => {
  const [y, m] = ym.split("-").map(Number);
  return monthName(bcp, m - 1, "short");
};

const resolve = async (segs: string[]) => (await resolveCityLoose(segs))?.city ?? (await resolveCityServer(segs));

export async function historyCityMetadata(citySegs: string[], lang: PageLang): Promise<Metadata> {
  const city = await resolve(citySegs);
  if (!city) return { title: "Weather history — location not found" };
  const s = (k: string, v?: Record<string, string | number>) => histStr(lang, k, v);
  const cityLoc = localizedCity(city.name, lang, city.countryCode);
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  const enPath = cityPath(city).replace("/weather/", "/weather-history/");
  const translated = lang !== "en" && hasHistoryLocale(lang);
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${enPath}`;
  const [h, year] = await Promise.all([getHistoryCached(city.lat, city.lon, 21), getYearHistoryCached(city.lat, city.lon)]);
  const robots = cityDataRobotsLang(city, hasHistoryData(h) || !!year, lang);
  // Le localita italiane sulla versione italiana portano un titolo proprio, perche la domanda
  // vera di questa pagina e su IERI. Misurato il 06.10.2026 su Google Trends Italia, media di
  // dodici mesi: «meteo ieri» 54,9 contro 29,4 di «storico meteo» e 21,8 di «archivio meteo» —
  // e la parola «ieri» non compariva nel titolo, che diceva «Storico meteo di {city} – ultimi 12
  // mesi e record». «storico» resta, perche e il nome della pagina e vale 29,4; passa solo
  // dietro la lineetta. Vedi lib/seo/it-city-copy (VISTA_TITOLI.history).
  // Og på dansk, hvor ledeordet er `vejrarkiv`. Se lib/seo/da-city-copy.
  const title = itViewTitle("history", cityLoc, lang, city)
    ?? daViewTitle("history", cityLoc, lang, city)
    ?? s("metaTitle", { city: cityLoc });
  // Wie bei den uebrigen Ansichten: deutscher Ortsabsatz als Lead, sonst unveraendert.
  const description = composeMetaDesc(deVerticalLead("history", lang, city) ?? itCityCopy("history", lang, city) ?? esCityCopy("history", lang, city), s("metaDesc", { city: cityLoc, country }));
  const images = ogCityImage(city.name, country, (translated ? lang : "en"), title, { kind: "history", cc: city.countryCode });
  // RUHESTAND (19.09.2026): die Familie ist aus dem Index und aus der Sitemap. Die Seite bleibt
  // vollstaendig, wer sie oeffnet bekommt alles — sie wird nur nicht mehr beworben.
  // Begruendung und Zahlen: lib/seo/retired-views.ts.
  return retireMetadata({
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: cityHreflang(localizedHreflang(enPath, SITE_URL, hasHistoryLocale), city) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[(translated ? lang : "en") as PageLang], type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  });
}

export async function HistoryCityView({ citySegs, lang }: { citySegs: string[]; lang: PageLang }) {
  const city = await resolve(citySegs);
  if (!city) notFound();
  const bcp = BCP47[lang];
  const rtl = isRtlLang(lang);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const s = (k: string, v?: Record<string, string | number>) => histStr(lang, k, v);
  const num = (n: number) => fmtNum(n, bcp, { maximumFractionDigits: 0 });
  const cityLoc = localizedCity(city.name, lang, city.countryCode);
  // Deutscher Zusatzabsatz, nur für deutsche Orte auf der deutschen Fassung dieser Seite
  // (lib/seo/de-city-copy). Gibt überall sonst undefined zurück; ViewProse verwirft das.
  const deContext = deCityCopy("history", lang, city);
  // Dansk afsnit, kun for danske steder paa den danske udgave af denne side
  // (lib/seo/da-city-copy). Overalt ellers undefined, og ViewProse kasserer det.
  const daContext = daCityCopy("history", lang, city);
  // English extra paragraph, only for US places on the English version of
  // this page (lib/seo/us-city-copy). Undefined everywhere else, and the
  // caller drops that, so at worst a paragraph is missing.
  const usContext = usCityCopy("history", lang, city);
  // English paragraph for UK places on the English version of this page only
  // (lib/seo/gb-city-copy). It speaks this view's own MEASURED BRITISH product word, which is
  // not always the American one — "rain radar" rather than "radar", birch and grass rather
  // than ragweed, fourteen days rather than ten — and it names the county and the nation, which
  // every competitor title carries and ours carried nowhere. Undefined everywhere else,
  // including London, which capital-city-copy already owns, and the caller drops that.
  const gbContext = gbCityCopy("history", lang, city);
  // English paragraph for the world's capitals and the curated world cities, on the English
  // version of this page only (lib/seo/capital-city-copy). It speaks this view's own measured
  // English product word and names the country, which Trends ranks as a primary query modifier
  // ("portugal lisbon weather" at 100). Undefined everywhere else — including US places, which
  // us-city-copy above already owns — and ViewProse drops that.
  const capContext = capitalCityCopy("history", lang, city);
  // And the same for Egypt, Libya, Mauritania and Western Sahara, on the English page: the
  // paragraph names the governorate or district — which every competitor carries in its title
  // and which appears nowhere on our pages — and the word this view actually owns. The gate is
  // English PLUS one of those four countries, so it cannot fire anywhere else, and the capital
  // layer above keeps Cairo, Tripoli, Nouakchott and Laayoune. See lib/seo/nafrica-en-city-copy.
  const naContext = naCityCopy("history", lang, city);
  // And the same for Australian places on the English version of this page
  // (lib/seo/au-city-copy). It speaks this view's own MEASURED AUSTRALIAN product word —
  // "bushfire" rather than "wildfire", "flood map", "rain radar" and its loop, "UV rating",
  // "rainfall totals" — and names the state, which every national competitor's title carries
  // and ours carried nowhere. Undefined everywhere else, including the capitals layer's own
  // places, which now refuses Australia; ViewProse drops undefined.
  const auContext = auCityCopy("history", lang, city);
  // Paragraphe français, uniquement pour les communes françaises sur la version
  // française de cette page (lib/seo/fr-city-copy). undefined partout ailleurs, et
  // l'appelant l'écarte, donc au pire il manque un paragraphe.
  const frContext = frCityCopy("history", lang, city);
  // Et le paragraphe français des villes du Maghreb, même porte et même raison : langue `fr`
  // ET Maroc, Algérie ou Tunisie. Il nomme la région, la wilaya ou le gouvernorat — l'entité
  // par laquelle ce marché trie ses lieux — et le mot propre à cette vue. Voir
  // lib/seo/maghreb-city-copy. Les deux portes françaises sont disjointes par construction :
  // fr-city-copy exige un territoire français, celle-ci les exclut.
  const maghrebContext = maghrebCityCopy("history", lang, city);
  const ptContext = ptCityCopy("history", lang, city);
  const brContext = brCityCopy("history", lang, city);
  const lusoContext = lusoCityCopy("history", lang, city);
  // E lo stesso per le localita italiane sulla versione italiana: il paragrafo nomina la
  // regione — l'entita con cui il mercato italiano ordina i luoghi — e parla la parola
  // italiana misurata di questa vista. Vedi lib/seo/it-city-copy.
  const itContext = itCityCopy("history", lang, city);
  // Nederlandse alinea, uitsluitend voor plaatsen in Nederland op de Nederlandse versie
  // van deze pagina (lib/seo/nl-city-copy). Overal elders undefined, en de aanroeper laat
  // haar dan weg — in het slechtste geval ontbreekt er dus een alinea.
  const nlContext = nlCityCopy("history", lang, city);
  // Polski akapit, wyłącznie dla polskich miejscowości na polskiej wersji tej strony
  // (lib/seo/pl-city-copy). Wszędzie indziej undefined, a wywołujący wtedy go pomija — w
  // najgorszym razie brakuje więc akapitu, nigdy nie pojawia się akapit błędny.
  const plContext = plCityCopy("history", lang, city);
  // Finnischer Absatz, nur fuer finnische Orte auf der finnischen Fassung dieser Seite
  // (lib/seo/fi-city-copy). Die gemeinsame finnische Reihe sagt „16 päivän ennuste" — ein
  // Horizontwort, das in NULL von 199 gemessenen Autovervollstaendigungslisten vorkommt;
  // gesucht werden 10 vrk und 15 vrk. undefined ueberall sonst, und ViewProse verwirft das.
  const fiContext = fiCityCopy("history", lang, city);
  // Y el párrafo español para los municipios españoles, con la misma puerta: lengua `es`
  // Y país ES. Fuera de ahí devuelve undefined y ViewProse lo descarta.
  const esContext = esCityCopy("history", lang, city);
  // Japanischer Absatz, nur fuer japanische Orte auf der japanischen Fassung
  // (lib/seo/ja-city-copy). Die gemeinsame Vorlage sagte 16日間 — ein Fenster, das in
  // NULL von 132 gemessenen Autovervollstaendigungslisten vorkommt. undefined
  // ueberall sonst, und ViewProse verwirft das.
  const jaContext = jaCityCopy("history", lang, city);
  // Και το ίδιο για τους ελληνικούς τόπους στην ελληνική έκδοση. Η παράγραφος ηλιακής
  // γεωμετρίας βγαίνει από το γεωγραφικό πλάτος ΜΟΝΟ, άρα δύο πόλεις στον ίδιο παράλληλο
  // έμπαιναν στα αποτελέσματα με την ίδια περίοδο και χωρίς καμία ελληνική λέξη του
  // αντικειμένου. Ο νομός, ο τύπος κλίματος και η λέξη της όψης μπαίνουν από εδώ.
  // undefined σε κάθε άλλη γλώσσα και κάθε άλλη χώρα. Δες lib/seo/el-city-copy.
  const elContext = elCityCopy("history", lang, city);
  // Und der russische Absatz fuer russische Orte auf der russischen Fassung. Derselbe
  // Grund wie bei den Schwesterschichten und ein eigener dazu: der sonnengeometrische
  // Absatz kommt aus dem BREITENGRAD allein, und 767 von 813 russischen Seiten druckten
  // ihren Ortsnamen ueberdies LATEINISCH. Tor: Sprache `ru` UND Land RU. Siehe
  // lib/seo/ru-city-copy; ueberall sonst undefined, und ViewProse verwirft das.
  const ruContext = ruCityCopy("history", lang, city);
  // Och den svenska paragrafen, för svenska orter på den svenska versionen av den här sidan
  // (lib/seo/sv-city-copy). Den talar vyns egna MÄTTA svenska produktord — `regnradar`,
  // `pollenprognos` med björkens årscykel i stället för en uppräkning av datalagren,
  // i stället för `klimat`, `soltimmar` med december som det ord marknaden faktiskt lägger
  // till — och den nämner LÄNET, som varje svensk konkurrent bär och som våra sidor inte
  // nämnde någonstans i löpande text. undefined överallt annars, Finland och Åland
  // inräknade, och ViewProse kastar bort det.
  const svContext = svCityCopy("history", lang, city);
  // Ve Turk yerlerinin Turkce sayfasi. Bu gorunumler bugune kadar enlemden turetilmis
  // ORTAK bir paragrafi tasiyordu — iki sayisi degismis ayni cumle. undefined her baska
  // dil ve ulkede atlanir. Bkz. lib/seo/tr-city-copy.
  const trContext = trCityCopy("history", lang, city);
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  // The /weather leaf of the RESOLVED place, built ONCE: every crumb, breadcrumb link and sibling
  // path below rewrites this one string instead of calling cityPath() again — it cost 13.1 us a
  // call here, eight times per render (a fresh Intl.DisplayNames per country slug; node 25,
  // measured 30.08.2026).
  const enWeatherPath = cityPath(city);
  const weatherHref = `${prefix}${enWeatherPath}`;
  const enHistoryPath = enWeatherPath.replace("/weather/", "/weather-history/");
  const histPrefixPath = `${prefix}${enHistoryPath}`;

  const [h, year] = await Promise.all([getHistoryCached(city.lat, city.lon, 21), getYearHistoryCached(city.lat, city.lon)]);
  const hasRecent = !!h && hasHistoryData(h);

  if (!hasRecent && !year) {
    const fbLd = jsonLdScript([
      trailLd([{ name: s("home"), url: prefix || "/" }, { name: cityLoc, url: weatherHref }, { name: s("crumb"), url: histPrefixPath }]),
      placeLd(city, prefix, placeLabels(city, lang)),
      webPageLd({ path: histPrefixPath, name: s("fallbackH1", { city: cityLoc }), description: s("metaDesc", { city: cityLoc, country }), dateModified: new Date().toISOString(), inLanguage: bcp }),
    ]);
    return (
      <div dir={rtl ? "rtl" : "ltr"} className="pb-6">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: fbLd }} />
        <ViewTitle view="history" title={s("fallbackH1", { city: cityLoc })} summary={s("fallbackBody")} />
      </div>
    );
  }

  // ── Past 12 months ──
  const monthRange = year
    ? year.months.map((m) => ({ label: monthShort(m.ym, bcp), high: round(m.avgMax), low: round(m.avgMin), highLabel: `${num(m.avgMax)}°`, lowLabel: `${num(m.avgMin)}°`, precipLabel: `${num(m.totalPrecip)}mm` }))
    : [];
  const yearRecords = year
    ? [
        year.warmest && { label: s("recHottest"), value: `${num(year.warmest.value)} °C`, date: dOf(year.warmest.date, bcp, { day: "numeric", month: "short", year: "numeric" }), iso: year.warmest.date, accent: ACCENTS.bad },
        year.coldest && { label: s("recColdest"), value: `${num(year.coldest.value)} °C`, date: dOf(year.coldest.date, bcp, { day: "numeric", month: "short", year: "numeric" }), iso: year.coldest.date, accent: "var(--color-cold)" },
        year.wettest && { label: s("recWettest"), value: `${num(year.wettest.value)} mm`, date: dOf(year.wettest.date, bcp, { day: "numeric", month: "short", year: "numeric" }), iso: year.wettest.date, accent: ACCENTS.info },
      ].filter(Boolean) as Array<{ label: string; value: string; date: string; iso: string; accent: string }>
    : [];
  const yearSummary =
    year && year.warmest && year.coldest
      ? s("yearSummary", {
          city: cityLoc, country, avgMax: num(year.avgMax), avgMin: num(year.avgMin), precip: num(year.totalPrecip),
          hotV: num(year.warmest.value), hotD: dOf(year.warmest.date, bcp, { day: "numeric", month: "short", year: "numeric" }),
          coldV: num(year.coldest.value), coldD: dOf(year.coldest.date, bcp, { day: "numeric", month: "short", year: "numeric" }),
        })
      : "";

  // ── Recent 3 weeks ──
  const t = hasRecent ? historyTrends(h!) : null;
  const recentRange = hasRecent
    ? h!.days.map((d) => ({ label: dOf(d.date, bcp, { weekday: "narrow" }), high: round(d.tempMax), low: round(d.tempMin), highLabel: `${num(d.tempMax)}°`, lowLabel: `${num(d.tempMin)}°` }))
    : [];
  const trendWord = t ? s(t.tempChange >= 0.5 ? "trendWarming" : t.tempChange <= -0.5 ? "trendCooling" : "trendSteady") : "";
  const recentSummary = t ? s("recentSummary", { n: num(h!.days.length), mean: num(t.meanTemp), precip: num(t.totalPrecip), trend: trendWord }) : "";
  const recentRecords = t
    ? [
        t.warmest && { label: s("recWarmest"), value: `${num(t.warmest.tempMax)} °C`, date: dOf(t.warmest.date, bcp, { day: "numeric", month: "short" }), accent: ACCENTS.bad },
        t.coldest && { label: s("recColdest"), value: `${num(t.coldest.tempMin)} °C`, date: dOf(t.coldest.date, bcp, { day: "numeric", month: "short" }), accent: "var(--color-cold)" },
        t.wettest && { label: s("recWettest"), value: `${num(t.wettest.precipitationSum)} mm`, date: dOf(t.wettest.date, bcp, { day: "numeric", month: "short" }), accent: ACCENTS.info },
        t.windiest && { label: s("recWindiest"), value: `${num(t.windiest.windMax)} ${speedUnit("metric", lang)}`, date: dOf(t.windiest.date, bcp, { day: "numeric", month: "short" }), accent: ACCENTS.warn },
      ].filter(Boolean) as Array<{ label: string; value: string; date: string; accent: string }>
    : [];

  const headline = yearSummary || recentSummary;
  const faqs = [
    { q: s("faqYearQ", { city: cityLoc }), a: yearSummary || recentSummary },
    ...(hasRecent ? [{ q: s("faqRecentQ", { city: cityLoc }), a: recentSummary }] : []),
    ...(year && year.warmest && year.coldest
      ? [{ q: s("faqExtremesQ", { city: cityLoc }), a: s("faqExtremesA", { hotV: num(year.warmest.value), hotD: dOf(year.warmest.date, bcp, { day: "numeric", month: "short", year: "numeric" }), coldV: num(year.coldest.value), coldD: dOf(year.coldest.date, bcp, { day: "numeric", month: "short", year: "numeric" }), wetV: year.wettest ? num(year.wettest.value) : "0" }) }]
      : []),
    { q: s("faqClimateQ", { city: cityLoc }), a: s("faqClimateA", { city: cityLoc }) },
  ];

  const ld = jsonLdScript([
    trailLd([{ name: s("home"), url: prefix || "/" }, { name: cityLoc, url: weatherHref }, { name: s("crumb"), url: histPrefixPath }]),
    placeLd(city, prefix, placeLabels(city, lang)),
    webPageLd({ path: histPrefixPath, name: s("h1", { city: cityLoc }), description: s("metaDesc", { city: cityLoc, country }), dateModified: new Date().toISOString(), inLanguage: bcp }),
    datasetLd({
      name: s("metaTitle", { city: cityLoc }),
      description: s("metaDesc", { city: cityLoc, country }),
      path: enHistoryPath,
      temporalCoverage: year ? "P1Y" : `P${h!.days.length}D`,
      spatialPlace: `${cityLoc}, ${country}`,
      variables: dsVars(lang, ["Daily maximum temperature (°C)", "Daily minimum temperature (°C)", "Daily precipitation (mm)", "Monthly mean temperature (°C)"]),
      dateModified: new Date().toISOString(),
      inLanguage: bcp,
    }),
    faqLd(faqs),
  ]);

  return (
    <AdsAllowedProvider value={citySecondaryIndexableLang(city, lang)}>
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-4 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="crumb-link">{s("home")}</Link>
        <span className="mx-1.5">/</span>
        <Link href={weatherHref} className="crumb-link">{cityLoc}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{s("crumb")}</span>
      </nav>

      {/* Derselbe Kopf wie jede Ansicht (ViewTitle: Menue-Symbol + h1), 22.09.2026. */}
      <ViewTitle view="history" title={s("h1", { city: cityLoc })} summary={headline} />

      {year && (
        <>
          <section className="rounded-3xl glass p-5" aria-labelledby="history-city-view-month-by-month">
            <h2 id="history-city-view-month-by-month" className="text-sm font-semibold text-ink">{s("monthByMonth", { city: cityLoc })}</h2>
            <div className="mt-4"><DayRangeChart days={monthRange} ariaLabel={s("monthByMonth", { city: cityLoc })} colLabels={{ day: s("thMonth"), high: s("thHigh"), low: s("thLow"), precip: s("thRain") }} /></div>
          </section>

          {yearRecords.length > 0 && (
            <section className="rounded-3xl glass p-5" aria-labelledby="history-city-view-extremes-title">
              <h2 id="history-city-view-extremes-title" className="text-sm font-semibold text-ink">{s("extremesTitle")}</h2>
              <p className="mt-1 text-xs text-ink-dim">{s("extremesHint")}</p>
              <dl className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {yearRecords.map((rec, i) => (
                  // metric-tile wie "Heute" (statt eingelassener Flaeche mit Farbstreifen); bei
                  // ungerader Zahl fuellt die letzte Kachel am Telefon beide Spalten (22.09.2026).
                  <Link key={rec.label} href={`${histPrefixPath}/${rec.iso}`} className={`group metric-tile px-3.5 py-3${yearRecords.length % 2 === 1 && i === yearRecords.length - 1 ? " max-sm:col-span-2" : ""}`}>
                    <dt className="relative text-[11px] font-medium text-ink-dim">{rec.label}</dt>
                    <dd className="relative tnum mt-1 text-lg font-semibold" style={{ color: rec.accent }}>{rec.value}</dd>
                    <dd className="relative text-[11px] text-ink-dim group-hover:text-brand">{rec.date} &rarr;</dd>
                  </Link>
                ))}
              </dl>
            </section>
          )}
        </>
      )}

      <AdInArticle />

      {hasRecent && (
        <>
          <section className="rounded-3xl glass p-5" aria-labelledby="history-city-view-last3w-title">
            <h2 id="history-city-view-last3w-title" className="text-sm font-semibold text-ink">{s("last3wTitle")}</h2>
            {recentSummary && <p className="mt-1 text-sm text-ink-soft">{recentSummary}</p>}
            <div className="mt-4"><DayRangeChart days={recentRange} ariaLabel={s("last3wTitle")} colLabels={{ high: s("thHigh"), low: s("thLow") }} /></div>
          </section>

          {recentRecords.length > 0 && (
            <section className="rounded-3xl glass p-5" aria-labelledby="history-city-view-notable-title">
              <h2 id="history-city-view-notable-title" className="text-sm font-semibold text-ink">{s("notableTitle")}</h2>
              <dl className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {recentRecords.map((rec, i) => (
                  <div key={rec.label} className={`metric-tile px-3.5 py-3${recentRecords.length % 2 === 1 && i === recentRecords.length - 1 ? " max-sm:col-span-2" : ""}`}>
                    <dt className="relative text-[11px] font-medium text-ink-dim">{rec.label}</dt>
                    <dd className="relative tnum mt-1 text-lg font-semibold" style={{ color: rec.accent }}>{rec.value}</dd>
                    <dd className="relative text-[11px] text-ink-dim">{rec.date}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </>
      )}

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{s("moreTitle", { city: cityLoc })}</h2>
        <p className="mt-1 text-sm text-ink-soft">{s("moreBody")}</p>
        <div className="mt-3 flex flex-wrap gap-2 suggest-row">
          {/* The country hub — the one exit here that is not a per-city page, so it survives below
              every secondary gate alongside the cluster's two PRIMARY-tier chips.
              Vorgezogen, seit die Reihe auf drei bis fuenf Chips deckelt: sonst
              verschwaende genau der kuratierte Ausgang als erster. */}
          <Link href={`${prefix}/country/${countrySlug(city.countryCode)}`} className="chip">{country}</Link>
          {cityMoreForLinks(city, lang, "history").map((l) => (
            <Link key={l.view} href={l.href} className="chip">{l.label}</Link>
          ))}
        </div>
      </section>
      <NearbyInView city={city} lang={lang} hrefFor={(c) => `${prefix}${cityPath(c).replace("/weather/", "/weather-history/")}`} />
      {/* Ortsabsatz direkt vor den Fragen – derselbe Platz wie auf den übrigen Ansichten
          (ViewProse, v1.26.11). Diese Seite trug als einzige Stadtansicht gar keinen. */}
      <ViewProse paragraphs={[deContext, usContext, gbContext, frContext, maghrebContext, ptContext, brContext, lusoContext, capContext, naContext, auContext, nlContext, plContext, fiContext, itContext, esContext, jaContext, elContext, ruContext, svContext, trContext, daContext]} />
      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <FreshnessNote lang={lang} />
    </div>
    </AdsAllowedProvider>
  );
}
