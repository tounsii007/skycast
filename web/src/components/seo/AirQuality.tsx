// Locale-aware air-quality page body — rendered by both /air-quality/<…> (en) and
// /<lang>/air-quality/<…>. Server component, ISR. AQI band labels localize via
// aqiBand(aqi, lang); the rest via the ps() secondary-page strings.
import { svCityCopy } from "@/lib/seo/sv-city-copy";
import { ViewTitle } from "@/components/shell/ViewTitle";
import Link from "next/link";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { cityVerticalContext } from "@/lib/seo/city-vertical-context";
import { deCityCopy } from "@/lib/seo/de-city-copy";
import { daCityCopy } from "@/lib/seo/da-city-copy";
import { alpineCityCopy } from "@/lib/seo/alpine-city-copy";
import { frCityCopy } from "@/lib/seo/fr-city-copy";
import { maghrebCityCopy } from "@/lib/seo/maghreb-city-copy";
import { nlCityCopy } from "@/lib/seo/nl-city-copy";
import { fiCityCopy } from "@/lib/seo/fi-city-copy";
import { plCityCopy } from "@/lib/seo/pl-city-copy";
import { jaCityCopy, jaViewH1Klammer } from "@/lib/seo/ja-city-copy";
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
import { ViewHero } from "@/components/seo/ViewHero";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { topCitiesOf } from "@/lib/db/seo";
import { citySecondaryIndexableLang, cityMicroNicheIndexableLang } from "@/lib/seo/robots";
import { cityMoreForLinks } from "@/lib/seo/city-vertical-links";
import { aht, isAirHistoryTranslated } from "@/lib/seo/air-history-i18n";
import { localizedCountry, localizedCity } from "@/lib/place-i18n";
import { getAirBriefs, type AirHour, type AirBrief } from "@/lib/forecast-server";
import { getAirExtCached } from "@/lib/seo/air-cached";
import { hasAirQualityData } from "@/lib/seo/data-quality";
import { stopFor } from "@/lib/seo/sentence-join";
import { AirCityList, type AirCityItem } from "@/components/seo/AirCityList";
import { WorldAirStrip } from "@/components/seo/WorldAirStrip";
import { ExploreMore, ExploreGroup } from "@/components/seo/ExploreMore";
import { HourlyBarStrip, type HourBar } from "@/components/seo/HourlyBarStrip";
import { AIR_LINK_POOL, spreadPool } from "@/lib/air-city-pool";
import { aqiBand, fmtNum } from "@/lib/units";
import { trailLd, placeLd, webPageLd, faqLd, datasetLd, jsonLdScript, viewPagePath } from "@/lib/seo/jsonld";
import { dsVars } from "@/lib/seo/dataset-variables";
import { FaqList } from "@/components/seo/FaqList";
import { ViewProse } from "@/components/seo/ViewProse";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { AdsAllowedProvider } from "@/lib/ads/AdsAllowedContext";
import { PollutantMeter } from "@/components/seo/PollutantMeter";
import { pollutantLevel, aqLevelLabel, AQ_COLORS, type Pollutant } from "@/lib/seo/fact-levels";
import { eaqiLevel } from "@/lib/weather/aqi-standard";
import { pollutantLoad } from "@/lib/seo/air-load";
import { ACCENTS, tint } from "@/lib/colors";
import { airTrend } from "@/lib/seo/air-trend";
import { TrendingUp, TrendingDown, Minus, Clock3, HeartPulse, Footprints, Wind, type LucideIcon } from "lucide-react";
import { airVerdict, type AirTopic, type AirVerdict } from "@/lib/seo/air-guidance";
import { RingGauge } from "@/components/dashboard/MetricViz";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { aqiUi, type AqiUiKey } from "@/lib/seo/seo-page-labels";
import { faqx } from "@/lib/seo/faq-extra";
import { BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import type { City } from "@/lib/world-cities";
import { placeLabels } from "@/lib/seo/ld-place-labels";

const round = (n: number) => Math.round(n);
const bandIndex = (aqi: number) => (aqi <= 50 ? 0 : aqi <= 100 ? 1 : aqi <= 150 ? 2 : aqi <= 200 ? 3 : aqi <= 300 ? 4 : 5);

// Die fuenf AQI-Baender der Gesundheitsskala als BREITEN auf der 0–300er Achse (50/50/50/50/100
// Punkte). Sie zeichnen die Skala unter dem Wertezeiger — segmentiert, nicht als Verlauf, damit
// die Bandgrenzen (50, 100, 150, 200) sichtbar sind; der Verlauf verwischte genau sie.
const SCALE_BANDS = [
  { to: 50, width: 100 / 6, color: ACCENTS.good },
  { to: 100, width: 100 / 6, color: ACCENTS.mod },
  { to: 150, width: 100 / 6, color: ACCENTS.warn },
  { to: 200, width: 100 / 6, color: ACCENTS.bad },
  { to: 300, width: 100 / 3, color: ACCENTS.extreme },
] as const;

// Die drei Fragen der "Was das heisst"-Reihe, in der Reihenfolge, in der sie kippen:
// empfindliche Gruppen zuerst, dann Sport, dann Lueften (siehe lib/seo/air-guidance).
const GUIDANCE_ROWS = [
  { topic: "sensitive", labelKey: "groupSensitive", Icon: HeartPulse },
  { topic: "sport", labelKey: "groupSport", Icon: Footprints },
  { topic: "ventilation", labelKey: "groupVentilation", Icon: Wind },
] as const satisfies ReadonlyArray<{ topic: AirTopic; labelKey: AqiUiKey; Icon: LucideIcon }>;

const VERDICT_COLOR: Record<AirVerdict, string> = { ok: ACCENTS.good, limit: ACCENTS.warn, avoid: ACCENTS.bad };
const VERDICT_KEY: Record<AirVerdict, AqiUiKey> = { ok: "verdictOk", limit: "verdictLimit", avoid: "verdictAvoid" };

// `slug` (the requested segments) is still accepted for route parity but deliberately NOT read:
// every URL this page publishes about itself is derived from the RESOLVED `city`.
export async function AirQuality({ city, lang }: { city: City; lang: PageLang; slug: string[] }) {
  const bcp = BCP47[lang];
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  const cityName = localizedCity(city.name, lang, city.countryCode);
  // Same-name places carry their region in the HEADING here too, exactly as the /weather page
  // does — "UV Index in Friedberg" is as ambiguous as "Weather in Friedberg" was.
  const cityLabel = cityLabelWithRegion(cityName, city, lang);
  // Die H1-Klammer trug das LAND; die Praefektur ist die Sortierebene der japanischen Suche.
  // `jaViewH1Klammer` liefert sie fuer ja+JP und sonst `undefined` — dann bleibt es beim Land.
  // Siehe lib/seo/ja-city-copy (jaViewH1Klammer) fuer die Messung, welche Ansichten das betrifft.
  const h1Land = jaViewH1Klammer(cityLabel, lang, city) ?? country;
  const prefix = lang === "en" ? "" : `/${lang}`;
  const airContext = cityVerticalContext("air", lang, city);
  // Deutscher Zusatzabsatz, nur für deutsche Orte auf der deutschen Fassung dieser Seite
  // (lib/seo/de-city-copy). Gibt überall sonst undefined zurück; ViewProse verwirft das.
  const deContext = deCityCopy("air", lang, city);
  // Dansk afsnit, kun for danske steder paa den danske udgave af denne side
  // (lib/seo/da-city-copy). Overalt ellers undefined, og ViewProse kasserer det.
  const daContext = daCityCopy("air", lang, city);
  // Alpenraum-Zusatzabsatz fuer die Schweiz, Oesterreich und Liechtenstein (lib/seo/alpine-city-copy):
  // Deutsch fuer alle drei, Franzoesisch nur fuer die Schweiz. Die drei fallen durch das deutsche
  // Tor (verlangt DE) wie durch das franzoesische (verlangt FR); hier bekommen sie ihren eigenen.
  // Ueberall sonst undefined, und ViewProse verwirft das.
  const alpineContext = alpineCityCopy("air", lang, city);
  // English extra paragraph, only for US places on the English version of
  // this page (lib/seo/us-city-copy). Undefined everywhere else, and the
  // caller drops that, so at worst a paragraph is missing.
  const usContext = usCityCopy("air", lang, city);
  // English paragraph for UK places on the English version of this page only
  // (lib/seo/gb-city-copy). It speaks this view's own MEASURED BRITISH product word, which is
  // not always the American one — "rain radar" rather than "radar", birch and grass rather
  // than ragweed, fourteen days rather than ten — and it names the county and the nation, which
  // every competitor title carries and ours carried nowhere. Undefined everywhere else,
  // including London, which capital-city-copy already owns, and the caller drops that.
  const gbContext = gbCityCopy("air", lang, city);
  // English paragraph for the world's capitals and the curated world cities, on the English
  // version of this page only (lib/seo/capital-city-copy). It speaks this view's own measured
  // English product word and names the country, which Trends ranks as a primary query modifier
  // ("portugal lisbon weather" at 100). Undefined everywhere else — including US places, which
  // us-city-copy above already owns — and ViewProse drops that.
  const capContext = capitalCityCopy("air", lang, city);
  // And the same for Egypt, Libya, Mauritania and Western Sahara, on the English page: the
  // paragraph names the governorate or district — which every competitor carries in its title
  // and which appears nowhere on our pages — and the word this view actually owns. The gate is
  // English PLUS one of those four countries, so it cannot fire anywhere else, and the capital
  // layer above keeps Cairo, Tripoli, Nouakchott and Laayoune. See lib/seo/nafrica-en-city-copy.
  const naContext = naCityCopy("air", lang, city);
  // And the same for Australian places on the English version of this page
  // (lib/seo/au-city-copy). It speaks this view's own MEASURED AUSTRALIAN product word —
  // "bushfire" rather than "wildfire", "flood map", "rain radar" and its loop, "UV rating",
  // "rainfall totals" — and names the state, which every national competitor's title carries
  // and ours carried nowhere. Undefined everywhere else, including the capitals layer's own
  // places, which now refuses Australia; ViewProse drops undefined.
  const auContext = auCityCopy("air", lang, city);
  // Paragraphe français, uniquement pour les communes françaises sur la version
  // française de cette page (lib/seo/fr-city-copy). undefined partout ailleurs, et
  // l'appelant l'écarte, donc au pire il manque un paragraphe.
  const frContext = frCityCopy("air", lang, city);
  // Et le paragraphe français des villes du Maghreb, même porte et même raison : langue `fr`
  // ET Maroc, Algérie ou Tunisie. Il nomme la région, la wilaya ou le gouvernorat — l'entité
  // par laquelle ce marché trie ses lieux — et le mot propre à cette vue. Voir
  // lib/seo/maghreb-city-copy. Les deux portes françaises sont disjointes par construction :
  // fr-city-copy exige un territoire français, celle-ci les exclut.
  const maghrebContext = maghrebCityCopy("air", lang, city);
  const ptContext = ptCityCopy("air", lang, city);
  const brContext = brCityCopy("air", lang, city);
  const lusoContext = lusoCityCopy("air", lang, city);
  // E lo stesso per le localita italiane sulla versione italiana: il paragrafo nomina la
  // regione — l'entita con cui il mercato italiano ordina i luoghi — e parla la parola
  // italiana misurata di questa vista. Vedi lib/seo/it-city-copy.
  const itContext = itCityCopy("air", lang, city);
  // Nederlandse alinea, uitsluitend voor plaatsen in Nederland op de Nederlandse versie
  // van deze pagina (lib/seo/nl-city-copy). Overal elders undefined, en de aanroeper laat
  // haar dan weg — in het slechtste geval ontbreekt er dus een alinea.
  const nlContext = nlCityCopy("air", lang, city);
  // Polski akapit, wyłącznie dla polskich miejscowości na polskiej wersji tej strony
  // (lib/seo/pl-city-copy). Wszędzie indziej undefined, a wywołujący wtedy go pomija — w
  // najgorszym razie brakuje więc akapitu, nigdy nie pojawia się akapit błędny.
  const plContext = plCityCopy("air", lang, city);
  // Finnischer Absatz, nur fuer finnische Orte auf der finnischen Fassung dieser Seite
  // (lib/seo/fi-city-copy). Die gemeinsame finnische Reihe sagt „16 päivän ennuste" — ein
  // Horizontwort, das in NULL von 199 gemessenen Autovervollstaendigungslisten vorkommt;
  // gesucht werden 10 vrk und 15 vrk. undefined ueberall sonst, und ViewProse verwirft das.
  const fiContext = fiCityCopy("air", lang, city);
  // Y el párrafo español para los municipios españoles, con la misma puerta: lengua `es`
  // Y país ES. Fuera de ahí devuelve undefined y ViewProse lo descarta.
  const esContext = esCityCopy("air", lang, city);
  // Japanischer Absatz, nur fuer japanische Orte auf der japanischen Fassung
  // (lib/seo/ja-city-copy). Die gemeinsame Vorlage sagte 16日間 — ein Fenster, das in
  // NULL von 132 gemessenen Autovervollstaendigungslisten vorkommt. undefined
  // ueberall sonst, und ViewProse verwirft das.
  const jaContext = jaCityCopy("air", lang, city);
  // Και το ίδιο για τους ελληνικούς τόπους στην ελληνική έκδοση. Η παράγραφος ηλιακής
  // γεωμετρίας βγαίνει από το γεωγραφικό πλάτος ΜΟΝΟ, άρα δύο πόλεις στον ίδιο παράλληλο
  // έμπαιναν στα αποτελέσματα με την ίδια περίοδο και χωρίς καμία ελληνική λέξη του
  // αντικειμένου. Ο νομός, ο τύπος κλίματος και η λέξη της όψης μπαίνουν από εδώ.
  // undefined σε κάθε άλλη γλώσσα και κάθε άλλη χώρα. Δες lib/seo/el-city-copy.
  const elContext = elCityCopy("air", lang, city);
  // Und der russische Absatz fuer russische Orte auf der russischen Fassung. Derselbe
  // Grund wie bei den Schwesterschichten und ein eigener dazu: der sonnengeometrische
  // Absatz kommt aus dem BREITENGRAD allein, und 767 von 813 russischen Seiten druckten
  // ihren Ortsnamen ueberdies LATEINISCH. Tor: Sprache `ru` UND Land RU. Siehe
  // lib/seo/ru-city-copy; ueberall sonst undefined, und ViewProse verwirft das.
  const ruContext = ruCityCopy("air", lang, city);
  // Och den svenska paragrafen, för svenska orter på den svenska versionen av den här sidan
  // (lib/seo/sv-city-copy). Den talar vyns egna MÄTTA svenska produktord — `regnradar`,
  // `pollenprognos` med björkens årscykel i stället för en uppräkning av datalagren,
  // i stället för `klimat`, `soltimmar` med december som det ord marknaden faktiskt lägger
  // till — och den nämner LÄNET, som varje svensk konkurrent bär och som våra sidor inte
  // nämnde någonstans i löpande text. undefined överallt annars, Finland och Åland
  // inräknade, och ViewProse kastar bort det.
  const svContext = svCityCopy("air", lang, city);
  // Ve Turk yerlerinin Turkce sayfasi. Bu gorunumler bugune kadar enlemden turetilmis
  // ORTAK bir paragrafi tasiyordu — iki sayisi degismis ayni cumle. undefined her baska
  // dil ve ulkede atlanir. Bkz. lib/seo/tr-city-copy.
  const trContext = trCityCopy("air", lang, city);
  // Built ONCE and reused by the breadcrumb crumb below, which rebuilt it: cityPath() costs
  // 13.1 us per call (a fresh Intl.DisplayNames per country slug; node 25, measured 30.08.2026).
  const weatherHref = `${prefix}${cityPath(city)}`;
  // ONE canonical path per render for this page AND for the two same-place sibling links below —
  // all three were assembled from the REQUEST segments before, so a superseded or mis-cased slug
  // declared ITSELF canonical while the city rung above it already named the resolved place, and
  // the sibling links carried the same wrong identity into the crawl. null ⇒ no publishable URL
  // for this place; the url-bearing nodes and the affected links are dropped, not guessed.
  const path = viewPagePath("air-quality", city, prefix);
  const airHistoryHref = viewPagePath("air-quality-history", city, prefix);

  // Shared per-request fetch (see air-cached) so generateMetadata already probed this and
  // noindexed the page if it is null — no second upstream call here.
  const ext = await getAirExtCached(city.lat, city.lon);

  if (!ext || !hasAirQualityData(ext)) {
    // Kein Messwert heisst nicht: Sackgasse. Die Seite stand hier aus einer Ueberschrift und
    // einem Satz — kein Weg zurueck zum Wetter dieses Ortes, kein Weg zu den Nachbaransichten,
    // die es sehr wohl gibt. Beide Ausgaenge kosten keine Netzabfrage.
    return (
      <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="space-y-4 pb-6">
        <ViewTitle view="air-quality" title={ps(lang, "aqi.h1", { city: cityLabel, country: h1Land })} summary={ps(lang, "aqi.unavailable")} />
        <section className="rounded-3xl glass p-5">
          <h2 className="text-sm font-semibold text-ink">{ps(lang, "common.moreFor", { city: cityName })}</h2>
          <div className="mt-3 flex flex-wrap gap-2 suggest-row">
            <Link href={weatherHref} className="chip">{cityName}</Link>
            {cityMoreForLinks(city, lang, "air-quality").map((l) => (
              <Link key={l.view} href={l.href} className="chip">{l.label}</Link>
            ))}
          </div>
        </section>
      </div>
    );
  }

  const air = ext.current;
  const band = aqiBand(air.aqi, lang);

  // European AQI (CAMS 0–100+ scale) → our shared 0–3 air-quality level, so it reuses the
  // localized aqLevelLabel + AQ_COLORS ramp (no new per-language band strings). Complements
  // the US AQI with the standard Europeans actually read.
  const euAqi = ext.euAqi;
  // CAMS European AQI bands (Good 0–20, Fair 20–40, Moderate 40–60, Poor 60–80, Very poor
  // 80–100, Extremely poor 100+) folded onto our 4 shared levels: Good→0, Fair+Moderate→1,
  // Poor→2, Very poor+ →3 — so the label matches the EU standard's severity, not an
  // over-aggressive quartering (e.g. index 41 reads "moderate", not "high").
  // Die Bandgrenzen stehen seit v1.35.33 in lib/weather/aqi-standard — dieselbe Faltung auf
  // die vier Stufen, die die Startseiten-Kachel jetzt auch benutzt.
  const euLevel = euAqi == null ? null : eaqiLevel(euAqi);
  // 24-hour hourly trend + each pollutant's 24 h peak, from the extended fetch.
  const trend = ext.hours;
  const trendMax = Math.max(100, ...trend.map((h) => h.usAqi ?? 0));
  const peakOf = (sel: (h: AirHour) => number | null): number | null => {
    let m: number | null = null;
    for (const h of trend) { const v = sel(h); if (v != null) m = m == null ? v : Math.max(m, v); }
    return m;
  };
  const PEAK_SEL: Record<Pollutant, (h: AirHour) => number | null> = {
    pm25: (h) => h.pm25, pm10: (h) => h.pm10, ozone: (h) => h.ozone, no2: (h) => h.no2, so2: (h) => h.so2, co: (h) => h.co, dust: () => null,
  };
  // Bars for the hover-tooltip 24 h AQI strip (labels built server-side, in the route language).
  const trendBars: HourBar[] = trend.map((h) => {
    const v = h.usAqi ?? 0;
    return { t: h.t, pct: Math.max(6, Math.round((v / trendMax) * 100)), color: aqiBand(v, lang).color, label: `${h.t.slice(11, 16)} · ${ps(lang, "aqi.usAqi")} ${fmtNum(round(v), bcp)}` };
  });
  // European AQI (EAQI) 48-hour trend — the EU-standard counterpart to the US-AQI strip, coloured
  // by the CAMS band (Good/Fair/Moderate/Poor folded onto our shared 0–3 ramp). Uses the hourly
  // european_aqi series from the same fetch.
  const euBandColor = (v: number): string => AQ_COLORS[eaqiLevel(v)];
  const euTrendMax = Math.max(60, ...ext.euAqiHours.map((h) => h.euAqi ?? 0));
  const euBars: HourBar[] = ext.euAqiHours
    .filter((h) => h.euAqi != null)
    .map((h) => {
      const v = h.euAqi as number;
      return { t: h.t, pct: Math.max(6, Math.round((v / euTrendMax) * 100)), color: euBandColor(v), label: `${h.t.slice(11, 16)} · ${aqiUi(lang, "euAqi")} ${fmtNum(round(v), bcp)}` };
    });

  // Tendenz der kommenden Stunden (siehe lib/seo/air-trend) — derselbe Datensatz, der die
  // Balkenreihe traegt, nur als Satz statt als Silhouette.
  const trend24 = airTrend(air.aqi, trend);
  const trendColor = trend24.dir === "up" ? ACCENTS.warn : ACCENTS.good;
  const TrendIcon = trend24.dir === "up" ? TrendingUp : TrendingDown;
  const scaleIndex = Math.min(SCALE_BANDS.length - 1, bandIndex(air.aqi));

  const advice = ps(lang, `aqi.advice.${bandIndex(air.aqi)}`);
  // Der Satz trug das Bandwort ZWEIMAL, in allen 34 Sprachen: einmal als `band.label`, und dann
  // noch einmal am Anfang von `advice`. Live belegt —
  //   en "Unhealthy — US AQI 168. Unhealthy — everyone should limit…"
  //   zh "不健康 — US AQI 103. 对敏感人群不健康——…"
  // Gemessen ueber alle 34 Sprachen x 6 Baender: in JEDER Kombination beginnt `advice` mit dem
  // Urteil — entweder mit dem Bandwort selbst (77 von 204 woertlich) oder mit einem Satz, der es
  // ausspricht ("Air quality is good —", 「大気質は良好です。」). `band.label` ist hier also
  // restlos redundant, und es faellt weg statt der Beratung: die steht auch in der FAQ-Antwort
  // (aqi.faqQ2, unten) und geht von dort ins FAQPage-JSON-LD, wo Google ein Q/A-Paar ALLEIN
  // ausspielen kann. Dort ist das Bandwort das einzige Urteil der Antwort und muss bleiben.
  //
  // Und der Satzbau selbst war lateinisch verdrahtet — " — " und ". " fuer jede Sprache. Im
  // Chinesischen und Japanischen sind beide falsch; die Hub-Vorlage (air-hub-copy.ts) schreibt
  // an derselben Stelle "——". Kein Waechter sah das: typography.guard laeuft ueber die
  // Sprachtabellen in src/lib/seo, und ein Satz, den eine Komponente im Template-Literal
  // zusammenbaut, hat dort keinen Eintrag. Deshalb sentence-join.ts.
  const summary = `${ps(lang, "aqi.usAqi")} ${fmtNum(round(air.aqi), bcp)}${stopFor(lang)}${advice}`;

  const pollutants: Array<{ label: string; value: number; p: Pollutant }> = [
    { label: "PM2.5", value: air.pm25, p: "pm25" },
    { label: "PM10", value: air.pm10, p: "pm10" },
    // The one pollutant with a WORD for a name: it stood as English "Ozone (O₃)" on all 34
    // language pages (the formula-named rows need no translation). Localized since v1.26.4.
    { label: `${ps(lang, "aqi.pollutant.ozone")} (O₃)`, value: air.ozone, p: "ozone" },
    { label: "NO₂", value: air.no2, p: "no2" },
    { label: "SO₂", value: air.so2, p: "so2" },
    { label: "CO", value: air.co, p: "co" },
    // Saharan / desert dust — only present (and relevant) in affected regions, so shown on demand.
    ...(air.dust > 0 ? [{ label: ps(lang, "aqi.pollutant.dust"), value: air.dust, p: "dust" as Pollutant }] : []),
  ];
  // The pollutant sitting in the highest band drives the overall reading. Gleichstand im Band
  // loest die bandnormalisierte Last auf — zwei "hohe" Werte sind selten gleich hoch.
  const dominant = pollutants.reduce((a, b) => (pollutantLoad(b.p, b.value) > pollutantLoad(a.p, a.value) ? b : a));
  // Anzeigereihenfolge: der treibende Schadstoff zuerst, dann absteigend nach Last.
  const ranked = [...pollutants].sort((a, b) => pollutantLoad(b.p, b.value) - pollutantLoad(a.p, a.value));
  const dominantLevel = pollutantLevel(dominant.p, dominant.value);
  const dominantColor = AQ_COLORS[dominantLevel];

  // "Air quality by city" crawlable link lists: this country's major cities + a worldwide set
  // (metros + holiday destinations), each with its live US AQI badge. One batched air-quality
  // call covers both; a dead upstream degrades to plain links (getAirBriefs never throws).
  const countrySrc = (await topCitiesOf(city.countryCode, 16)).filter((c) => c.name.toLowerCase() !== city.name.toLowerCase()).slice(0, 12);
  // Deterministic SSR world set (crawlable); the client WorldAirStrip reshuffles it per refresh.
  const worldSrc = spreadPool(AIR_LINK_POOL.filter((c) => c.countryCode !== city.countryCode), 12);
  let listBriefs: (AirBrief | null)[] = [];
  try {
    listBriefs = await getAirBriefs([...countrySrc, ...worldSrc].map((c) => ({ lat: c.lat, lon: c.lon })));
  } catch {
    listBriefs = [];
  }
  // The country rows come from topCitiesOf() — real store rows — so their canonical slug + shadow
  // flags ride along to AirCityList, which builds the chip URL from them. Dropping them here is
  // what left that list re-slugifying the display name. The world pool carries no slug (curated
  // name+coords only), so those stay undefined and keep their own fallback.
  const toItem = (c: { name: string; countryCode: string; lat: number; lon: number; slug?: string; shadowed?: boolean; region?: string }, i: number): AirCityItem => ({ name: c.name, countryCode: c.countryCode, lat: c.lat, lon: c.lon, slug: c.slug, shadowed: c.shadowed, region: c.region, brief: listBriefs[i] ?? null });
  const countryItems = countrySrc.map((c, i) => toItem(c, i));
  const worldItems = worldSrc.map((c, i) => toItem(c, countrySrc.length + i));

  // Distinct, richer FAQ: Q1 = the reading (band + AQI + dominant pollutant), Q2 = the health
  // guidance (advice), Q3 = the dual-standard explainer — so no answer just repeats another.
  const dominantLevelLabel = aqLevelLabel(lang, pollutantLevel(dominant.p, dominant.value));
  const faqs = [
    { q: ps(lang, "aqi.faqQ1", { city: cityName }), a: faqx(lang, "aqiA1", { city: cityName, band: band.label, aqi: fmtNum(round(air.aqi), bcp), pollutant: dominant.label, level: dominantLevelLabel }) },
    { q: ps(lang, "aqi.faqQ2", { city: cityName }), a: advice },
    { q: faqx(lang, "aqiQ3"), a: faqx(lang, "aqiA3") },
  ];
  const updatedIso = new Date().toISOString();
  const ld = jsonLdScript([
    trailLd([
      { name: ps(lang, "common.weatherForecast"), url: prefix || "/" },
      { name: cityName, url: weatherHref },
      { name: ps(lang, "aqi.breadcrumb"), url: path },
    ]),
    placeLd(city, prefix, placeLabels(city, lang)),
    path ? webPageLd({ path, name: ps(lang, "aqi.h1", { city: cityLabel, country: h1Land }), description: ps(lang, "aqi.metaDesc", { city: cityName, country }), dateModified: updatedIso, inLanguage: BCP47[lang] }) : null,
    // Dataset LD (parity with /climate) → Google Dataset Search eligibility + richer
    // structured data: the live EAQI plus the 24 h pollutant trend behind this page.
    path ? datasetLd({
      name: ps(lang, "aqi.metaTitle", { city: cityLabel }),
      description: ps(lang, "aqi.metaDesc", { city: cityName, country }),
      path,
      temporalCoverage: `${new Date(Date.parse(updatedIso) - 864e5).toISOString()}/${updatedIso}`,
      spatialPlace: `${cityName}, ${country}`,
      variables: dsVars(lang, ["European Air Quality Index (EAQI)", "PM2.5 (µg/m³)", "PM10 (µg/m³)", "Nitrogen dioxide NO₂ (µg/m³)", "Ozone O₃ (µg/m³)", "Sulphur dioxide SO₂ (µg/m³)"]),
      dateModified: updatedIso,
      inLanguage: BCP47[lang],
    }) : null,
    faqLd(faqs),
  ]);

  return (
    <AdsAllowedProvider value={citySecondaryIndexableLang(city, lang)}>
    <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="space-y-4 pb-6">
      <SetPagePlace name={city.name} countryCode={city.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="crumb-link">{ps(lang, "common.weatherForecast")}</Link>
        <span className="mx-1.5">/</span>
        <Link href={weatherHref} className="crumb-link">{cityName}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{ps(lang, "aqi.breadcrumb")}</span>
      </nav>

      <ViewHero view="air-quality" title={ps(lang, "aqi.h1", { city: cityLabel, country: h1Land })} summary={summary} />

      {/* Die Indexkarte traegt den Befund: ein Farbschleier in der Bandfarbe liegt ueber ihrem
          Kopf, damit "Gut" und "Sehr ungesund" sich schon vor der ersten Zahl unterscheiden.
          `overflow-hidden`, weil der Schleier bis an die Rundung laeuft. */}
      <section className="relative overflow-hidden rounded-3xl glass p-5" aria-labelledby="air-quality-aqi-index-section">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-36"
          style={{ background: `linear-gradient(to bottom, ${tint(band.color, 14)}, transparent)` }}
        />
        {/* Visible H2 over the AQI block — the section previously led straight into the
            gauge with only an aria-label, so the outline had no heading here (K6). */}
        <h2 id="air-quality-aqi-index-section" className="relative mb-4 text-sm font-semibold text-ink">{ps(lang, "aqi.indexSection")}</h2>
        {/* Wraps: ring, text and the EU box in one fixed row left the text ~110 px on a phone, and
            the Russian "Умеренное" / "чувствительным" ran out of it (15.09.2026). The text keeps
            at least 11rem beside the ring; the EU box drops to its own line when it would not fit. */}
        <div className="relative flex flex-wrap items-center gap-x-4 gap-y-3">
          {/* AQI as a radial gauge (value centred) on the 0–300 health scale — the
              same metric-ring language as the overview page. */}
          <span className="relative grid size-16 shrink-0 place-items-center">
            <RingGauge value={air.aqi} max={300} color={band.color} size={64} />
            <span className="absolute text-xl font-bold tracking-tight tnum" style={{ color: band.color }}>{fmtNum(round(air.aqi), bcp)}</span>
          </span>
          <div className="min-w-0 flex-1 basis-44 hyphens-auto [overflow-wrap:break-word]">
            <div className="text-[11px] font-medium text-ink-dim">{ps(lang, "aqi.usAqi")}</div>
            <div className="text-lg font-semibold text-ink">{band.label}</div>
            {/* HIER STAND `advice` — und damit derselbe Satz ZWEIMAL auf der Seite. Der Hero
                direkt darueber (ViewHero, unbedingt gerendert) traegt ihn seit v1.35.11 als
                Ende seines summary: `US AQI 87. Air quality is moderate — …`. Ein paar Pixel
                weiter unten kam er wortgleich noch einmal, und weil `advice` in JEDER der 34
                Sprachen mit dem Urteil beginnt (siehe die Messung oben bei `summary`), stand
                direkt darueber auch noch `band.label` mit demselben Wort:

                  US AQI
                  Moderate                 <- band.label
                  Air quality is moderate — unusually sensitive people …   <- advice

                Im Chinesischen ohne Wortabstand las sich das ueber den Zeilenumbruch als ein
                zusammenhaengender Block. Die Karte braucht den Satz nicht: ihr Befund ist die
                Bandfarbe, die Zahl im Ring und `band.label`. Die Beratung selbst steht im Hero
                und ein drittes Mal als FAQ-Antwort (aqi.faqQ2), von wo sie ins FAQPage-JSON-LD
                geht — dort MUSS sie vollstaendig bleiben.
                Gegen die Rueckkehr: aqi-advice-once.guard.test.ts. */}
          </div>
          {/* European AQI (CAMS) alongside the US AQI — the dual-standard reading pros expect. */}
          {euLevel != null && euAqi != null && (
            <div className="ms-auto shrink-0 rounded-2xl px-3.5 py-2 text-center" style={{ background: `${AQ_COLORS[euLevel]}14`, border: `1px solid ${AQ_COLORS[euLevel]}33` }}>
              <div className="text-[11px] font-medium text-ink-dim">{aqiUi(lang, "euAqi")}</div>
              <div className="tnum text-2xl font-bold leading-tight" style={{ color: AQ_COLORS[euLevel] }}>{fmtNum(round(euAqi), bcp)}</div>
              <div className="text-[11px] font-medium" style={{ color: AQ_COLORS[euLevel] }}>{aqLevelLabel(lang, euLevel)}</div>
            </div>
          )}
        </div>
        {/* Tendenz statt Momentaufnahme: wohin die naechsten Stunden laufen, und wann die Spitze
            faellt. Der Chip traegt die Bedeutung als Farbe (steigend = warn, fallend = gut), nicht
            nur als Pfeil — und er erscheint nur, wenn es etwas zu melden gibt. */}
        {(trend24.dir !== "flat" || trend24.peakTime) && (
          <div className="relative mt-4 flex flex-wrap items-center gap-2">
            {trend24.dir !== "flat" && (
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
                style={{ background: tint(trendColor, 14), color: trendColor }}
              >
                <TrendIcon className="size-3.5 shrink-0" aria-hidden="true" />
                {aqiUi(lang, trend24.dir === "up" ? "worsening" : "improving")}
                {/* dir=ltr: im arabischen Satzlauf rutschte das Vorzeichen hinter die Zahl
                    ("50+"). Ein Vorzeichen gehoert vor seine Zahl, in jeder Schreibrichtung. */}
                <span className="tnum font-medium opacity-80" dir="ltr">
                  {trend24.delta > 0 ? "+" : "−"}{fmtNum(Math.abs(trend24.delta), bcp)}
                </span>
              </span>
            )}
            {trend24.dir === "flat" && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1 text-xs font-semibold text-ink-dim">
                <Minus className="size-3.5 shrink-0" aria-hidden="true" />
                {aqiUi(lang, "steady")}
              </span>
            )}
            {trend24.peakTime && trend24.peakValue != null && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1 text-xs text-ink-soft">
                <Clock3 className="size-3.5 shrink-0 text-ink-dim" aria-hidden="true" />
                {aqiUi(lang, "peakAt").replace("{time}", trend24.peakTime)}
                <span className="tnum font-semibold" style={{ color: aqiBand(trend24.peakValue, lang).color }}>
                  {fmtNum(trend24.peakValue, bcp)}
                </span>
              </span>
            )}
          </div>
        )}

        {/* AQI position on the 0–300+ health scale. Die Skala ist in ihre FUENF amtlichen Baender
            zerlegt statt in einen durchlaufenden Verlauf: der Verlauf sah huebsch aus, liess aber
            nicht ablesen, wo ein Band endet — und genau die Grenze (100, 150) ist die Aussage.
            Werteabhaengig: das Band, in dem der Wert steht, leuchtet; die anderen treten zurueck. */}
        <div className="relative mt-6 pt-5" dir="ltr">
          <div className="relative">
            <div
              className="absolute bottom-full z-10 mb-1 flex -translate-x-1/2 flex-col items-center"
              style={{ left: `${Math.max(3, Math.min(97, (air.aqi / 300) * 100))}%` }}
            >
              {/* on-brand, not white: the band colours are bright in the dark theme — white on the
                  green/amber bands measured 1.7:1 and 1.4:1 (15.09.2026). on-brand is the dark ink
                  there and white in the light theme, whose band colours are dark. */}
              <span className="tnum rounded-md px-1.5 py-0.5 text-[11px] font-bold text-on-brand shadow-md" style={{ background: band.color }}>
                {fmtNum(round(air.aqi), bcp)}
              </span>
              <span className="size-0 border-x-[5px] border-t-[5px] border-x-transparent" style={{ borderTopColor: band.color }} aria-hidden="true" />
            </div>
            <div className="flex h-2.5 gap-[2px] overflow-hidden rounded-full" aria-hidden="true">
              {SCALE_BANDS.map((s, i) => (
                <span
                  key={s.to}
                  className="h-full transition-opacity"
                  style={{
                    width: `${s.width}%`,
                    background: s.color,
                    // Das eigene Band voll, die uebrigen gedaempft — die Karte zeigt damit nicht
                    // "hier ist eine Skala", sondern "hier stehst du".
                    opacity: i === scaleIndex ? 1 : 0.28,
                  }}
                />
              ))}
            </div>
          </div>
          <div className="mt-1 flex justify-between text-[10px] text-ink-dim tnum"><span>0</span><span>50</span><span>100</span><span>150</span><span>200</span><span>300+</span></div>
        </div>

        {/* "Was das heisst" — die drei Fragen, die hinter der Zahl stehen, einzeln beantwortet
            und einzeln abgestuft (siehe lib/seo/air-guidance). Der eine Gesundheitssatz darueber
            beantwortet sie nacheinander und ungefaehr; hier steht je Frage ein Wort, in der
            Farbe seiner Deutlichkeit. */}
        <div className="relative mt-5">
          <h3 className="mb-2 text-[11px] font-medium text-ink-dim">{aqiUi(lang, "guidance")}</h3>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {GUIDANCE_ROWS.map(({ topic, labelKey, Icon }) => {
              const v = airVerdict(topic, bandIndex(air.aqi));
              const color = VERDICT_COLOR[v];
              return (
                <li key={topic} className="metric-tile flex items-center gap-3 px-3.5 py-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-xl" style={{ background: tint(color, 13) }}>
                    <Icon className="size-4" style={{ color }} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[11px] font-medium text-ink-dim">{aqiUi(lang, labelKey)}</span>
                    <span className="block text-sm font-semibold" style={{ color }}>{aqiUi(lang, VERDICT_KEY[v])}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* 24-hour US-AQI trend — hourly bars coloured by band, with a hover/focus tooltip that
            reveals each hour's exact reading (improving or worsening through the day). */}
        <HourlyBarStrip
          heading={aqiUi(lang, "next24h")}
          bars={trendBars}
          markFirst
          refs={[
            { pct: (50 / trendMax) * 100, label: "50", color: ACCENTS.mod },
            { pct: (100 / trendMax) * 100, label: "100", color: ACCENTS.warn },
          ]}
        />

        {/* 48-hour European AQI (EAQI) trend — the standard Europeans read, on a longer window. */}
        {euBars.length >= 6 && (
          <div className="mt-4">
            <HourlyBarStrip
              heading={`${aqiUi(lang, "euAqi")} · 48 h`}
              bars={euBars}
              markFirst
              refs={[
                { pct: (20 / euTrendMax) * 100, label: "20", color: ACCENTS.mod },
                { pct: (60 / euTrendMax) * 100, label: "60", color: ACCENTS.warn },
              ]}
            />
          </div>
        )}

        {/* Die Ueberschrift der Kachelwand nennt gleich, was die Luft treibt — seit die Kacheln
            nach Belastung stehen, ist das die Kachel daneben, und ein eigener Kasten UNTER der
            Wand wiederholte sie nur. Als Zeile darueber liest sie sich als Einleitung der
            Rangfolge statt als Nachklapp. */}
        <div className="relative mb-2 mt-5 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[11px] font-medium text-ink-dim">{aqiUi(lang, "pollutants")}</h3>
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px]"
            style={{ background: tint(dominantColor, 13) }}
          >
            <span className="size-2 shrink-0 rounded-full" style={{ background: dominantColor }} aria-hidden="true" />
            <span className="font-semibold" style={{ color: dominantColor }}>{dominant.label}</span>
            <span className="text-ink-dim">{aqLevelLabel(lang, dominantLevel)}</span>
            <span className="tnum text-ink-dim">{fmtNum(round(dominant.value), bcp)} µg/m³</span>
          </span>
        </div>
        {/* Die Kacheln stehen nach BELASTUNG, nicht nach Alphabet oder Messreihe: was die Luft
            heute bestimmt, steht vorn. Und sie sind verschieden laut — eine gute Kachel bekommt
            keinen Farbschleier, eine sehr hohe bekommt Rand und Leuchten. Eine Wand, in der
            alles gleich aussieht, macht den einen Wert unsichtbar, auf den es ankommt. */}
        <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {ranked.map((pl) => {
            const lvl = pollutantLevel(pl.p, pl.value);
            const color = AQ_COLORS[lvl];
            const isMain = pl.p === dominant.p;
            const peak = peakOf(PEAK_SEL[pl.p]);
            return (
              <div
                key={pl.label}
                className="metric-tile px-3.5 py-3"
                style={isMain || lvl >= 2 ? { borderColor: tint(color, lvl >= 3 ? 55 : 40) } : undefined}
              >
                {/* Der Schleier erst ab dem dritten Band — er ist ein Warnzeichen, kein Schmuck. */}
                {lvl >= 2 && (
                  <span aria-hidden="true" className="pointer-events-none absolute -right-7 -top-7 size-20 rounded-full opacity-40 blur-2xl" style={{ background: color }} />
                )}
                <div className="relative flex items-center justify-between gap-2">
                  <dt className="text-[11px] font-medium text-ink-dim">{pl.label}</dt>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${lvl === 3 ? "weathervio-alarm" : ""}`} style={{ background: `${tint(color, 13)}`, color }}>{aqLevelLabel(lang, lvl)}</span>
                </div>
                <dd className="relative tnum mt-1.5 text-base font-semibold" style={{ color }}>{fmtNum(round(pl.value), bcp)} <span className="text-[11px] font-normal text-ink-dim">µg/m³</span></dd>
                <div className="relative"><PollutantMeter pos={pollutantLoad(pl.p, pl.value)} color={color} level={lvl} /></div>
                {peak != null && peak > pl.value * 1.05 && (
                  <div className="relative mt-1.5 flex items-center gap-1 text-[10px] tnum text-ink-dim">
                    <span aria-hidden="true">▲</span>{fmtNum(round(peak), bcp)}<span className="opacity-70"> · {aqiUi(lang, "peak")}</span>
                  </div>
                )}
              </div>
            );
          })}
        </dl>
      </section>

      <ExploreMore heading={ps(lang, "common.exploreMore")}>
        <ExploreGroup label={ps(lang, "common.moreFor", { city: cityName })}>
          {/* The multi-year history of THIS page's metric. /air-quality-history was a closed orphan
              cluster: its pages are indexable and in the sitemap, and they link six sibling
              air-quality-history cities — but nothing outside the cluster linked IN, on any surface
              or language (checked: home, city page, this page, country page). Crawled, indexable,
              and unreachable by anyone navigating the site. This is its way in, from the page whose
              intent it continues.
              Two gates, both mirroring the target's own metadata: cityMicroNicheIndexable is the
              300k floor microNicheRobots applies (deliberately without the admin-seat exemption),
              and isAirHistoryTranslated keeps an English label off a page that claims another
              language — untranslated locales canonicalise back to the English URL anyway.
              Vorgezogen, seit die Reihe auf drei bis fuenf Chips deckelt: sonst
              verschwaende genau der kuratierte Ausgang als erster. */}
          {airHistoryHref && cityMicroNicheIndexableLang(city, lang) && isAirHistoryTranslated(lang) && (
            <Link href={airHistoryHref} className="chip">{aht(lang, "breadcrumb")}</Link>
          )}
          {cityMoreForLinks(city, lang, "air-quality").map((l) => (
            <Link key={l.view} href={l.href} className="chip">{l.label}</Link>
          ))}
        </ExploreGroup>

        {/* Air quality in OTHER cities — the country's majors + a worldwide set, each a real
            <Link> with its live US AQI. Server-rendered → a crawlable internal-link mesh across
            the air-quality page family, and a fast jump to any other city. */}
        <AirCityList kind="air-quality" heading={aqiUi(lang, "inCountry").replace("{country}", country)} items={countryItems} lang={lang} prefix={prefix} asGroup />
        <WorldAirStrip kind="air-quality" heading={aqiUi(lang, "worldwide")} lang={lang} prefix={prefix} initial={worldItems} asGroup />
      </ExploreMore>

      {/* 2 ads on small/medium for this content page: in-article (above) + a
          mobile banner here (the desktop banner is hidden on mobile). */}
      <AdInArticle />
    {/* This place's own paragraphs, moved here from under the hero (v1.26.11): see ViewProse. */}
    <ViewProse paragraphs={[airContext, deContext, alpineContext, usContext, gbContext, frContext, maghrebContext, ptContext, brContext, lusoContext, capContext, naContext, auContext, nlContext, plContext, fiContext, itContext, esContext, jaContext, elContext, ruContext, svContext, trContext, daContext]} />
    <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      {/* Source/standard attribution (US-EPA + CAMS) — an E-E-A-T trust cue (K25). */}
      <p className="px-1 text-[11px] text-ink-dim">{ps(lang, "aqi.source")}</p>
      <Link href="/about" className="block px-1 py-1 text-[11px] text-ink-dim transition hover:text-ink-soft">{ps(lang, "common.freshness")}</Link>
    </div>
    </AdsAllowedProvider>
  );
}
