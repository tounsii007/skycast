// Locale-aware UV-index / sun-safety page body — rendered by /uv-index/<…> and its /<lang>/ twins.
// Server component, ISR. Built on the Open-Meteo UV fields: the UV index now + clear-sky reference,
// today's hourly UV curve, the daily maximum for the week, and the WHO UV bands + sun-protection
// window. Uses the shared modern theme (UV violet→orange hero + colour-graded UV gauge).
import { svCityCopy } from "@/lib/seo/sv-city-copy";
import { ViewTitle } from "@/components/shell/ViewTitle";
import { dtf } from "@/lib/intl-cache";
import Link from "next/link";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { ViewHero } from "@/components/seo/ViewHero";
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
import { uvSiteParagraph } from "@/lib/seo/uv-site-facts";
import { sunGeometry } from "@/lib/seo/place-sun-geometry";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { topCitiesOf } from "@/lib/db/seo";
import { citySecondaryIndexableLang } from "@/lib/seo/robots";
import { cityMoreForLinks } from "@/lib/seo/city-vertical-links";
import { localizedCountry, localizedCity } from "@/lib/place-i18n";
import { getUvCached } from "@/lib/seo/uv-cached";
import { hasUvData } from "@/lib/seo/data-quality";
import type { UvDay } from "@/lib/uv-server";
import { uvBandOf, type UvBand } from "@/lib/weather/uv-scale";
import { burnMinutes, burnUrgency, SKIN_TYPES, SKIN_NUMERAL } from "@/lib/weather/uv-burn";
import { fmtNum } from "@/lib/units";
import { ACCENTS, tint } from "@/lib/colors";
import { HoverTip } from "@/components/ui/chart-tooltip";
import { ScrubOverlay, type ScrubCol } from "@/components/ui/ScrubOverlay";
import { trailLd, placeLd, webPageLd, datasetLd, faqLd, jsonLdScript, viewPagePath } from "@/lib/seo/jsonld";
import { dsVars } from "@/lib/seo/dataset-variables";
import { FaqList } from "@/components/seo/FaqList";
import { ViewProse } from "@/components/seo/ViewProse";
import { Flag } from "@/components/ui/Flag";
import { WorldViewStrip } from "@/components/seo/WorldViewStrip";
import { ExploreMore, ExploreGroup } from "./ExploreMore";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { AdsAllowedProvider } from "@/lib/ads/AdsAllowedContext";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { uvUi } from "@/lib/seo/seo-page-labels";
import { BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { dayColumnLabel } from "@/lib/day-column";
import type { City } from "@/lib/world-cities";
import { placeLabels } from "@/lib/seo/ld-place-labels";
import { numRange } from "@/lib/i18n-punctuation";

// Die WHO-Baender als BREITEN auf der 0–12er Achse: 0–3 gering, 3–6 maessig, 6–8 hoch,
// 8–11 sehr hoch, 11+ extrem. Aus denselben Grenzen, nach denen uvBandOf() einstuft.
const UV_SCALE_BANDS = [
  { key: "low" as const, width: (3 / 12) * 100 },
  { key: "moderate" as const, width: (3 / 12) * 100 },
  { key: "high" as const, width: (2 / 12) * 100 },
  { key: "veryHigh" as const, width: (3 / 12) * 100 },
  { key: "extreme" as const, width: (1 / 12) * 100 },
];
const UV_TICKS = [0, 3, 6, 8, 11];
// Dieselben Schwellen als waagerechte Marken im Wochenbild (die 0 braucht dort keine Linie).
const OUTLOOK_TICKS = [3, 6, 8, 11];

const UV_COLOR: Record<UvBand, string> = {
  low: ACCENTS.good,
  moderate: ACCENTS.mod,
  high: ACCENTS.warn,
  veryHigh: ACCENTS.bad,
  extreme: ACCENTS.extreme,
};

// `slug` (the requested segments) is still accepted for route parity but deliberately NOT read:
// every URL this page publishes about itself is derived from the RESOLVED `city`.
export async function UvIndex({ city, lang }: { city: City; lang: PageLang; slug: string[] }) {
  const bcp = BCP47[lang];
  const rtl = isRtlLang(lang);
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
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, `uv.${k}`, vars);
  const n = (v: number | null, digits = 1) => (v == null ? "—" : fmtNum(v, bcp, { maximumFractionDigits: digits }));
  const wd = (date: string) => dtf(bcp, { weekday: "short" }).format(new Date(`${date}T12:00:00`));

  const data = await getUvCached(city.lat, city.lon);
  // ONE canonical path per render, built from the RESOLVED place: the breadcrumb leaf, the WebPage
  // @id/url and the Dataset url below all reuse this value. It was assembled from the REQUEST
  // segments before, so a superseded or mis-cased slug declared ITSELF canonical while the city
  // rung above it already named the resolved place. null ⇒ no publishable URL for this place in
  // this view; the url-bearing nodes are then dropped rather than aimed at a guess.
  const path = viewPagePath("uv-index", city, prefix);

  if (!data || !hasUvData(data)) {
    return (
      <div dir={rtl ? "rtl" : "ltr"} className="pb-6">
        <ViewTitle view="uv" title={p("h1", { city: cityLabel, country: h1Land })} summary={p("unavailable")} />
      </div>
    );
  }

  const cur = data.current;
  const band = cur.band ?? data.peakBand;
  const bandColor = band ? UV_COLOR[band] : ACCENTS.info;
  const bandLabel = band ? p(`band.${band}`) : "—";
  // Headline value: current UV by day, otherwise the day's peak (so a night visit still informs).
  const headlineUv = cur.isDay && cur.uv != null ? cur.uv : data.peakUv;
  // Zeigt der Kopf den LEBENDEN Wert oder den Tageshoechstwert? Nachts (und wenn die Messung
  // fehlt) faellt er auf die Spitze zurueck — die grosse Zahl stand dann als "UV 6" da, waehrend
  // der Satz darueber "Der UV-Index liegt bei 0" sagte. Dieselbe Seite, zwei Zahlen, kein Hinweis,
  // dass die eine von heute Nachmittag stammt.
  const showingPeak = !(cur.isDay && cur.uv != null);
  const tomorrow = data.days[1] ?? null;
  const tomorrowColor = tomorrow?.band ? UV_COLOR[tomorrow.band] : ACCENTS.info;
  // Klarhimmel-Vergleich passend zum angezeigten Wert: jetzt gegen jetzt, Spitze gegen Spitze.
  const clearShown = showingPeak ? (data.days[0]?.uvClearMax ?? cur.uvClear) : cur.uvClear;
  // Sonnenbrandzeit je Hauttyp auf den Wert, der oben gross steht. Die Dauer formatiert Intl
  // (style "unit") — "min"/"мин"/"分" trifft damit jede Sprache, ohne ein neues Wort.
  const mins = new Intl.NumberFormat(bcp, { style: "unit", unit: "minute", unitDisplay: "short", maximumFractionDigits: 0 });
  const hours = new Intl.NumberFormat(bcp, { style: "unit", unit: "hour", unitDisplay: "short", maximumFractionDigits: 1 });
  const BURN_COLOR = [ACCENTS.good, ACCENTS.mod, ACCENTS.warn, ACCENTS.bad] as const;
  const burnRows = SKIN_TYPES.flatMap((t) => {
    const m = burnMinutes(headlineUv, t);
    if (m == null) return [];
    const urgency = burnUrgency(m);
    // Ab zwei Stunden in Stunden: "150 min" liest niemand als "zweieinhalb Stunden".
    return [{ type: t, numeral: SKIN_NUMERAL[t], urgency, color: BURN_COLOR[urgency], text: m >= 120 ? hours.format(m / 60) : mins.format(m) }];
  });
  const headlineBand = uvBandColorKey(headlineUv);
  const headColor = headlineBand ? UV_COLOR[headlineBand] : bandColor;
  const days = data.days.slice(0, 7);
  // EINMAL je Render statt in jeder Spalte neu — und gross genug, dass auch der Klarhimmel-Deckel
  // der Woche noch in die Saeule passt.
  const outlookScale = Math.max(6, ...days.map((x) => Math.max(x.uvMax ?? 0, x.uvClearMax ?? 0)));

  const summary = p("summary", {
    uv: n(cur.uv, 1),
    band: bandLabel.toLowerCase(),
    peak: n(data.peakUv, 1),
    time: data.peakTime ?? "—",
  });

  // Values for the two chart captions. Both say something the tiles above do not: how much
  // cloud is taking off today, and how far the week ahead spreads. Chart captions were the
  // weakest measured surface on the site — 1 of 6 carried any number at all.
  const clearPeak = Math.max(0, ...data.todayHours.map((h) => h.uvClear ?? 0));
  const dayRank = [...data.days.slice(0, 7)].filter((d) => d.uvMax != null).sort((x, y) => (x.uvMax ?? 0) - (y.uvMax ?? 0));
  const weakDay = dayRank[0];
  const strongDay = dayRank[dayRank.length - 1];

  // Gauge scale: WHO bands sit at 0/3/6/8/11; show up to 12 (11+ = extreme).
  const SCALE = 12;
  const markerPct = Math.max(1, Math.min(99, ((headlineUv ?? 0) / SCALE) * 100));

  // Today's hourly UV curve.
  const hrs = data.todayHours;
  const curveMax = Math.max(3, ...hrs.map((x) => x.uv ?? 0), data.peakUv ?? 0);
  const W = 300;
  const H = 110;
  const cx = (i: number) => (hrs.length > 1 ? (i / (hrs.length - 1)) * W : W / 2);
  const cy = (uv: number) => H - (uv / curveMax) * H;
  const curvePts = hrs.map((x, i) => (x.uv != null ? `${cx(i).toFixed(1)},${cy(x.uv).toFixed(1)}` : null)).filter(Boolean).join(" ");
  const areaD = curvePts ? `M${curvePts.split(" ")[0]} L${curvePts} L${cx(hrs.length - 1).toFixed(1)},${H} L${cx(0).toFixed(1)},${H} Z` : "";
  // Klarhimmel-Kurve: was OHNE Wolken auf den Boden kaeme. Die Bildunterschrift nennt die
  // Differenz seit jeher als Zahl ("Spitze 8.9, wolkenlos 9.2") — sichtbar war sie nie.
  const clearPts = hrs.map((x, i) => (x.uvClear != null ? `${cx(i).toFixed(1)},${cy(x.uvClear).toFixed(1)}` : null)).filter(Boolean).join(" ");
  // Waagerechte Marke bei UV 3 — die Schwelle, ab der die WHO zu Schutz raet, und genau die
  // Zahl, nach der das Schutzfenster unten geschnitten ist.
  const uv3Pct = curveMax > 3 ? (1 - 3 / curveMax) * 100 : null;
  // Das Schutzfenster als senkrechtes Band ueber denselben Stunden, die die Kachel nennt.
  const idxOfHm = (t: string | null) => (t == null ? -1 : hrs.findIndex((x) => x.time.slice(11, 16) === t));
  const iProtStart = idxOfHm(data.protectStart);
  const iProtEnd = idxOfHm(data.protectEnd);
  const span = hrs.length > 1 ? 100 / (hrs.length - 1) : 100;
  const protectBand = iProtStart >= 0 && iProtEnd >= iProtStart
    ? { left: iProtStart * span, width: Math.max(span, (iProtEnd - iProtStart) * span) }
    : null;
  // Der Jetzt-Punkt reitet auf der Kurve — nur am Tag, und nur wenn die Stunde in der Reihe steht.
  const iNow = cur.isDay ? idxOfHm(cur.time) : -1;
  const nowPoint = iNow >= 0 && hrs[iNow]?.uv != null
    ? { left: iNow * span, bottom: ((hrs[iNow].uv as number) / curveMax) * 100 }
    : null;

  const curveCols: ScrubCol[] = hrs.map((x, i) => ({
    xPct: hrs.length > 1 ? (i / (hrs.length - 1)) * 100 : 50,
    yPct: x.uv != null ? (1 - x.uv / curveMax) * 100 : undefined,
    accent: uvBandColorKey(x.uv) ? UV_COLOR[uvBandColorKey(x.uv)!] : ACCENTS.info,
    content: {
      label: x.time.slice(11, 16),
      value: `UV ${n(x.uv, 1)}`,
      sub: x.uvClear != null ? `${p("clearSky")} ${n(x.uvClear, 1)}` : undefined,
      accent: uvBandColorKey(x.uv) ? UV_COLOR[uvBandColorKey(x.uv)!] : ACCENTS.info,
    },
  }));

  // Only link siblings/cross-verticals that are indexable (50k gate); wider fetch keeps the
  // country strip full for small countries. Same predicate gates the same-city cross-vertical chips.
  const secondaryIndexable = citySecondaryIndexableLang(city, lang);
  const others = (await topCitiesOf(city.countryCode, 24)).filter((c) => c.name.toLowerCase() !== city.name.toLowerCase()).filter((c) => citySecondaryIndexableLang(c, lang)).slice(0, 12);
  // Built ONCE and reused by the breadcrumb crumb below, which rebuilt it: cityPath() costs
  // 13.1 us per call (a fresh Intl.DisplayNames per country slug; node 25, measured 30.08.2026).
  const weatherHref = `${prefix}${cityPath(city)}`;
  const updatedIso = new Date().toISOString();

  // Evergreen, per-place sun geometry (place-sun-geometry.ts) — see city-vertical-context.ts.
  const sunContext = cityVerticalContext("uv", lang as never, city);
  // Deutscher Zusatzabsatz, nur für deutsche Orte auf der deutschen Fassung dieser Seite
  // (lib/seo/de-city-copy). Gibt überall sonst undefined zurück; ViewProse verwirft das.
  const deContext = deCityCopy("uv", lang, city);
  // Dansk afsnit, kun for danske steder paa den danske udgave af denne side
  // (lib/seo/da-city-copy). Overalt ellers undefined, og ViewProse kasserer det.
  const daContext = daCityCopy("uv", lang, city);
  // Alpenraum-Zusatzabsatz fuer die Schweiz, Oesterreich und Liechtenstein (lib/seo/alpine-city-copy):
  // Deutsch fuer alle drei, Franzoesisch nur fuer die Schweiz. Die drei fallen durch das deutsche
  // Tor (verlangt DE) wie durch das franzoesische (verlangt FR); hier bekommen sie ihren eigenen.
  // Ueberall sonst undefined, und ViewProse verwirft das.
  const alpineContext = alpineCityCopy("uv", lang, city);
  // English extra paragraph, only for US places on the English version of
  // this page (lib/seo/us-city-copy). Undefined everywhere else, and the
  // caller drops that, so at worst a paragraph is missing.
  const usContext = usCityCopy("uv", lang, city);
  // English paragraph for UK places on the English version of this page only
  // (lib/seo/gb-city-copy). It speaks this view's own MEASURED BRITISH product word, which is
  // not always the American one — "rain radar" rather than "radar", birch and grass rather
  // than ragweed, fourteen days rather than ten — and it names the county and the nation, which
  // every competitor title carries and ours carried nowhere. Undefined everywhere else,
  // including London, which capital-city-copy already owns, and the caller drops that.
  const gbContext = gbCityCopy("uv", lang, city);
  // English paragraph for the world's capitals and the curated world cities, on the English
  // version of this page only (lib/seo/capital-city-copy). It speaks this view's own measured
  // English product word and names the country, which Trends ranks as a primary query modifier
  // ("portugal lisbon weather" at 100). Undefined everywhere else — including US places, which
  // us-city-copy above already owns — and ViewProse drops that.
  const capContext = capitalCityCopy("uv", lang, city);
  // And the same for Egypt, Libya, Mauritania and Western Sahara, on the English page: the
  // paragraph names the governorate or district — which every competitor carries in its title
  // and which appears nowhere on our pages — and the word this view actually owns. The gate is
  // English PLUS one of those four countries, so it cannot fire anywhere else, and the capital
  // layer above keeps Cairo, Tripoli, Nouakchott and Laayoune. See lib/seo/nafrica-en-city-copy.
  const naContext = naCityCopy("uv", lang, city);
  // And the same for Australian places on the English version of this page
  // (lib/seo/au-city-copy). It speaks this view's own MEASURED AUSTRALIAN product word —
  // "bushfire" rather than "wildfire", "flood map", "rain radar" and its loop, "UV rating",
  // "rainfall totals" — and names the state, which every national competitor's title carries
  // and ours carried nowhere. Undefined everywhere else, including the capitals layer's own
  // places, which now refuses Australia; ViewProse drops undefined.
  const auContext = auCityCopy("uv", lang, city);
  // Paragraphe français, uniquement pour les communes françaises sur la version
  // française de cette page (lib/seo/fr-city-copy). undefined partout ailleurs, et
  // l'appelant l'écarte, donc au pire il manque un paragraphe.
  const frContext = frCityCopy("uv", lang, city);
  // Et le paragraphe français des villes du Maghreb, même porte et même raison : langue `fr`
  // ET Maroc, Algérie ou Tunisie. Il nomme la région, la wilaya ou le gouvernorat — l'entité
  // par laquelle ce marché trie ses lieux — et le mot propre à cette vue. Voir
  // lib/seo/maghreb-city-copy. Les deux portes françaises sont disjointes par construction :
  // fr-city-copy exige un territoire français, celle-ci les exclut.
  const maghrebContext = maghrebCityCopy("uv", lang, city);
  const ptContext = ptCityCopy("uv", lang, city);
  const brContext = brCityCopy("uv", lang, city);
  const lusoContext = lusoCityCopy("uv", lang, city);
  // E lo stesso per le localita italiane sulla versione italiana: il paragrafo nomina la
  // regione — l'entita con cui il mercato italiano ordina i luoghi — e parla la parola
  // italiana misurata di questa vista. Vedi lib/seo/it-city-copy.
  const itContext = itCityCopy("uv", lang, city);
  // Nederlandse alinea, uitsluitend voor plaatsen in Nederland op de Nederlandse versie
  // van deze pagina (lib/seo/nl-city-copy). Overal elders undefined, en de aanroeper laat
  // haar dan weg — in het slechtste geval ontbreekt er dus een alinea.
  const nlContext = nlCityCopy("uv", lang, city);
  // Polski akapit, wyłącznie dla polskich miejscowości na polskiej wersji tej strony
  // (lib/seo/pl-city-copy). Wszędzie indziej undefined, a wywołujący wtedy go pomija — w
  // najgorszym razie brakuje więc akapitu, nigdy nie pojawia się akapit błędny.
  const plContext = plCityCopy("uv", lang, city);
  // Finnischer Absatz, nur fuer finnische Orte auf der finnischen Fassung dieser Seite
  // (lib/seo/fi-city-copy). Die gemeinsame finnische Reihe sagt „16 päivän ennuste" — ein
  // Horizontwort, das in NULL von 199 gemessenen Autovervollstaendigungslisten vorkommt;
  // gesucht werden 10 vrk und 15 vrk. undefined ueberall sonst, und ViewProse verwirft das.
  const fiContext = fiCityCopy("uv", lang, city);
  // Y el párrafo español para los municipios españoles, con la misma puerta: lengua `es`
  // Y país ES. Fuera de ahí devuelve undefined y ViewProse lo descarta.
  const esContext = esCityCopy("uv", lang, city);
  // Japanischer Absatz, nur fuer japanische Orte auf der japanischen Fassung
  // (lib/seo/ja-city-copy). Die gemeinsame Vorlage sagte 16日間 — ein Fenster, das in
  // NULL von 132 gemessenen Autovervollstaendigungslisten vorkommt. undefined
  // ueberall sonst, und ViewProse verwirft das.
  const jaContext = jaCityCopy("uv", lang, city);
  // Και το ίδιο για τους ελληνικούς τόπους στην ελληνική έκδοση. Η παράγραφος ηλιακής
  // γεωμετρίας βγαίνει από το γεωγραφικό πλάτος ΜΟΝΟ, άρα δύο πόλεις στον ίδιο παράλληλο
  // έμπαιναν στα αποτελέσματα με την ίδια περίοδο και χωρίς καμία ελληνική λέξη του
  // αντικειμένου. Ο νομός, ο τύπος κλίματος και η λέξη της όψης μπαίνουν από εδώ.
  // undefined σε κάθε άλλη γλώσσα και κάθε άλλη χώρα. Δες lib/seo/el-city-copy.
  const elContext = elCityCopy("uv", lang, city);
  // Und der russische Absatz fuer russische Orte auf der russischen Fassung. Derselbe
  // Grund wie bei den Schwesterschichten und ein eigener dazu: der sonnengeometrische
  // Absatz kommt aus dem BREITENGRAD allein, und 767 von 813 russischen Seiten druckten
  // ihren Ortsnamen ueberdies LATEINISCH. Tor: Sprache `ru` UND Land RU. Siehe
  // lib/seo/ru-city-copy; ueberall sonst undefined, und ViewProse verwirft das.
  const ruContext = ruCityCopy("uv", lang, city);
  // Och den svenska paragrafen, för svenska orter på den svenska versionen av den här sidan
  // (lib/seo/sv-city-copy). Den talar vyns egna MÄTTA svenska produktord — `regnradar`,
  // `pollenprognos` med björkens årscykel i stället för en uppräkning av datalagren,
  // i stället för `klimat`, `soltimmar` med december som det ord marknaden faktiskt lägger
  // till — och den nämner LÄNET, som varje svensk konkurrent bär och som våra sidor inte
  // nämnde någonstans i löpande text. undefined överallt annars, Finland och Åland
  // inräknade, och ViewProse kastar bort det.
  const svContext = svCityCopy("uv", lang, city);
  // Ve Turk yerlerinin Turkce sayfasi. Bu gorunumler bugune kadar enlemden turetilmis
  // ORTAK bir paragrafi tasiyordu — iki sayisi degismis ayni cumle. undefined her baska
  // dil ve ulkede atlanir. Bkz. lib/seo/tr-city-copy.
  const trContext = trCityCopy("uv", lang, city);

  // What today and this week make of what the latitude allows — where true solar noon actually
  // falls against the clock, how broad the day's dose is against the peak the page prints five
  // times, the WEEK's cloud tax, how fast the daylight window is moving, and the run-up from
  // sunrise to UV 3. Measured 29.08.2026, 65 % of a UV page stood word for word on every other
  // one, and its FAQ was once logged at 0.995 similarity between siblings.
  //
  // The two biggest fields were simply unread: days[].sunrise and days[].sunset appear NOWHERE
  // else in this component. Silent on every printed value, and on clock times of any kind — the
  // peak time, the protection window and the current index are all on the page already.
  // See lib/seo/uv-site-facts.
  const uvStory = uvSiteParagraph(lang as PageLang, {
    name: cityName,
    days: data.days,
    todayHours: data.todayHours,
    peakUv: data.peakUv,
    protectStart: data.protectStart,
  });
  const faqs = [
    { q: p("faqQ1", { city: cityName }), a: p("faqA1", { city: cityName, band: bandLabel.toLowerCase(), peak: n(data.peakUv, 1), time: data.peakTime ?? "—" }) },
    // Questions 2 and 3 used to take NO city at all: the WHO ladder and an abstract note about
    // sun angle, identical under every one of the 56,912 city pages. Measured 22.08.2026, this
    // was the most similar FAQ block on the site — strict 0.97 between siblings, 0.995 once the
    // name is masked. Both values were already ON the page: the protection window in the tile
    // above, and the sun elevation the geo-paragraph below computes.
    {
      q: p("faqQ2", { city: cityName }),
      a: data.protectStart && data.protectEnd
        ? p("faqA2", { city: cityName, from: data.protectStart, to: data.protectEnd, peak: n(data.peakUv, 1) })
        // No hour reaches UV 3 today — a real answer, and a seasonal statement rather than a
        // permanent one. An empty slot would be worse than the boilerplate it replaces.
        : p("faqA2None", { city: cityName }),
    },
    {
      q: p("faqQ3", { city: cityName }),
      a: p("faqA3", {
        city: cityName,
        maxElev: n(Math.round(sunGeometry(city.lat).maxNoonElevation), 0),
        eqElev: n(Math.round(sunGeometry(city.lat).equinoxNoonElevation), 0),
      }),
    },
  ];

  const ld = jsonLdScript([
    trailLd([
      { name: ps(lang, "common.weatherForecast"), url: prefix || "/" },
      { name: cityName, url: weatherHref },
      { name: p("breadcrumb"), url: path },
    ]),
    placeLd(city, prefix, placeLabels(city, lang)),
    path ? webPageLd({ path, name: p("h1", { city: cityLabel, country: h1Land }), description: p("metaDesc", { city: cityName, country }), dateModified: updatedIso, inLanguage: bcp }) : null,
    path ? datasetLd({
      name: p("metaTitle", { city: cityLabel }),
      description: p("metaDesc", { city: cityName, country }),
      path,
      variables: dsVars(lang, ["UV index (now)", "Peak UV (today)", "Clear-sky UV", "Daily maximum UV", "WHO UV band"]),
      dateModified: updatedIso,
      inLanguage: bcp,
    }) : null,
    faqLd(faqs),
  ]);

  return (
    <AdsAllowedProvider value={secondaryIndexable}>
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-4 pb-6">
      <SetPagePlace name={city.name} countryCode={city.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="crumb-link">{ps(lang, "common.weatherForecast")}</Link>
        <span className="mx-1.5">/</span>
        <Link href={weatherHref} className="crumb-link">{cityName}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{p("breadcrumb")}</span>
      </nav>

      <ViewHero view="uv" title={p("h1", { city: cityLabel, country: h1Land })} summary={summary} />

      {/* ── UV gauge ────────────────────────────────────────────────────────── */}
      <section className="rounded-3xl glass p-5" aria-labelledby="uv-index-gauge">
        <h2 id="uv-index-gauge" className="mb-4 text-sm font-semibold text-ink">{showingPeak ? p("peakLabel") : p("nowHeading")}</h2>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="shrink-0">
            <div className="text-[11px] font-medium text-ink-dim">{showingPeak ? p("peakLabel") : uvUi(lang, "now")}</div>
            <div className="flex items-baseline gap-2">
              <span className="text-[11px] font-medium text-ink-dim">UV</span>
              <span className="tnum text-5xl font-bold leading-none" style={{ color: headColor }}>{n(headlineUv, headlineUv != null && headlineUv < 10 ? 1 : 0)}</span>
            </div>
            <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold" style={{ background: tint(headColor, 16), color: headColor }}>
              <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: headColor }} />
              {(headlineBand ? p(`band.${headlineBand}`) : bandLabel)}
            </div>
            {/* Steht dort die Spitze, gehoert ihre Uhrzeit dazu — sonst liest sich ein abendlicher
                Besuch wie eine Warnung fuer JETZT. */}
            {showingPeak && data.peakTime && (
              <div className="mt-1 text-[11px] tnum text-ink-dim">{p("peakAt", { time: data.peakTime })}</div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            {/* Die WHO-Skala in ihren FUENF Baendern statt als durchlaufender Verlauf: der
                Verlauf verwischte die Grenzen (3, 6, 8, 11), und die fuenf Namen darunter standen
                gleichverteilt — "Hoch" sass ueber dem Band "maessig". Jedes Segment ist jetzt so
                breit wie sein Band, das eigene leuchtet, die uebrigen treten zurueck. */}
            <div className="relative" dir="ltr">
              <div className="flex h-3 gap-[2px] overflow-hidden rounded-full" aria-hidden="true">
                {UV_SCALE_BANDS.map((b) => (
                  <span
                    key={b.key}
                    className="h-full"
                    style={{ width: `${b.width}%`, background: UV_COLOR[b.key], opacity: b.key === headlineBand ? 1 : 0.3 }}
                  />
                ))}
              </div>
              <div className="absolute -top-1 h-5 w-[3px] -translate-x-1/2 rounded-full bg-white shadow-[0_0_0_1.5px_rgba(0,0,0,0.35)]" style={{ left: `${markerPct}%` }} />
            </div>
            {/* Die Bandgrenzen als Zahlen, jede an ihrer Stelle — sie sind die Aussage der Skala. */}
            <div className="relative mt-1 h-3.5 text-[10px] tnum text-ink-dim" dir="ltr" aria-hidden="true">
              {UV_TICKS.map((t) => (
                <span key={t} className="absolute -translate-x-1/2" style={{ left: `${(t / SCALE) * 100}%` }}>{n(t, 0)}</span>
              ))}
            </div>
            {/* Und die Leiter der Namen als eigene Zeile, damit sie in jeder Breite lesbar bleibt
                und nicht in ein 8-%-Segment gequetscht wird. Das eigene Band steht hervorgehoben:
                man sieht, wo man ist UND was als Naechstes kaeme. */}
            {/* dir=ltr auch im arabischen Satzlauf: die Leiter benennt die Baender der Leiste
                darueber, und die laeuft von gering nach extrem nach RECHTS. Gespiegelt stuenden
                die Namen in umgekehrter Reihenfolge zu ihren Farben. Die Woerter selbst bleiben
                rechtslaeufig, nur ihre Abfolge folgt der Skala. */}
            <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[11px]" dir="ltr">
              {UV_SCALE_BANDS.map((b) => {
                const active = b.key === headlineBand;
                return (
                  <span key={b.key} className="inline-flex items-center gap-1" style={{ opacity: active ? 1 : 0.55 }}>
                    <span className="inline-block size-1.5 rounded-full" style={{ background: UV_COLOR[b.key] }} />
                    <span className={active ? "font-semibold" : "text-ink-dim"} style={active ? { color: UV_COLOR[b.key] } : undefined}>{p(`band.${b.key}`)}</span>
                  </span>
                );
              })}
            </div>
            <p className="mt-2 text-[12px] leading-relaxed text-ink-dim">{headlineBand ? p(`advice.${headlineBand}`) : p("gaugeNote")}</p>
          </div>
        </div>

        {/* Zwei Spalten auch am Telefon, wie "Heute" (22.09.2026). */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {/* Steht die Tagesspitze schon gross im Kopf (abends), waere diese Kachel ihre dritte
              Kopie auf derselben Karte. Dann beantwortet sie die Frage, die abends wirklich
              ansteht: was bringt morgen? Der Wochentag kommt aus Intl. */}
          {showingPeak && tomorrow?.uvMax != null ? (
            <HoverTip className="block" ariaLabel={`${uvUi(lang, "tomorrow")}: UV ${n(tomorrow.uvMax, 1)} · ${tomorrow.band ? p(`band.${tomorrow.band}`) : wd(tomorrow.date)}`} tip={{ label: uvUi(lang, "tomorrow"), value: `UV ${n(tomorrow.uvMax, 1)}`, sub: tomorrow.band ? p(`band.${tomorrow.band}`) : undefined, accent: tomorrowColor }}>
              <div className="metric-tile px-3.5 py-3">
                <div className="text-[11px] font-medium text-ink-dim">{uvUi(lang, "tomorrow")}</div>
                <div className="tnum mt-1 text-2xl font-semibold" style={{ color: tomorrowColor }}>{n(tomorrow.uvMax, 1)}</div>
                <div className="mt-0.5 text-[11px] text-ink-dim">{tomorrow.band ? p(`band.${tomorrow.band}`) : wd(tomorrow.date)}</div>
              </div>
            </HoverTip>
          ) : (
            <HoverTip className="block" ariaLabel={`${p("peakLabel")}: UV ${n(data.peakUv, 1)} · ${data.peakTime ? p("peakAt", { time: data.peakTime }) : "—"}`} tip={{ label: p("peakLabel"), value: `UV ${n(data.peakUv, 1)}`, sub: data.peakTime ? p("peakAt", { time: data.peakTime }) : undefined, accent: data.peakBand ? UV_COLOR[data.peakBand] : ACCENTS.info }}>
              <div className="metric-tile px-3.5 py-3">
                <div className="text-[11px] font-medium text-ink-dim">{p("peakLabel")}</div>
                <div className="tnum mt-1 text-2xl font-semibold text-ink">{n(data.peakUv, 1)}</div>
                <div className="mt-0.5 text-[11px] text-ink-dim">{data.peakTime ? p("peakAt", { time: data.peakTime }) : "—"}</div>
              </div>
            </HoverTip>
          )}
          {/* Der Vergleichswert gehoert zu dem, was daneben steht: nachts also zum Tageshoechstwert
              und nicht zur Stunde nach Mitternacht, in der beide 0 sind. "0 — was ein wolkenloser
              Himmel gaebe" war eine Zeile ohne Aussage. */}
          <HoverTip className="block" ariaLabel={`${p("clearSky")}: UV ${n(clearShown, 1)} · ${p("clearSkyNote")}`} tip={{ label: p("clearSky"), value: `UV ${n(clearShown, 1)}`, sub: p("clearSkyNote"), accent: ACCENTS.info }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[11px] font-medium text-ink-dim">{p("clearSky")}</div>
              <div className="tnum mt-1 text-2xl font-semibold text-ink">{n(clearShown, 1)}</div>
              <div className="mt-0.5 text-[11px] text-ink-dim">{p("clearSkyNote")}</div>
            </div>
          </HoverTip>
          <div className="metric-tile col-span-2 px-3.5 py-3">
            <div className="text-[11px] font-medium text-ink-dim">{p("protection")}</div>
            {data.protectStart ? (
              <>
                <div className="tnum mt-1 text-2xl font-semibold text-ink">{numRange(data.protectStart, data.protectEnd ?? "", bcp)}</div>
                <div className="mt-0.5 text-[11px] text-ink-dim">{p("protectionWindowNote")}</div>
              </>
            ) : (
              <>
                <div className="mt-1 text-lg font-semibold text-ink">{p("protectionNone")}</div>
                <div className="mt-0.5 text-[11px] text-ink-dim">{p("protectionNoneNote")}</div>
              </>
            )}
          </div>
        </div>

        {/* ── Zeit bis Sonnenbrand ──────────────────────────────────────────
            "UV 8,9" ist eine Zahl ohne Einheit — sie sagt niemandem, wie lange er draussen
            bleiben kann. Hier steht sie als Dauer, und zwar je Hauttyp eine andere: genau der
            Unterschied, den eine Skala mit einer einzigen Zahl verschweigt. Gerechnet auf den
            Wert, der oben gross steht (jetzt bzw. Tageshoechstwert); unter UV 1 entfaellt der
            Block, weil die Frage sich dann nicht stellt. Die roemischen Ziffern brauchen keine
            Uebersetzung, die Dauer formatiert Intl in der Sprache der Seite. */}
        {burnRows.length > 0 && (
          <div className="mt-4">
            <div className="mb-2 flex flex-wrap items-baseline gap-x-2">
              <h3 className="text-[11px] font-medium text-ink-dim">{uvUi(lang, "burnTime")}</h3>
              <span className="text-[11px] text-ink-dim opacity-80">{uvUi(lang, "skinType")} I–VI</span>
            </div>
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {burnRows.map((b) => (
                <li key={b.type} className="metric-tile px-3 py-2.5 text-center" style={b.urgency >= 2 ? { borderColor: tint(b.color, 40) } : undefined}>
                  <div className="text-[11px] font-semibold text-ink-dim">{b.numeral}</div>
                  <div className="tnum mt-0.5 text-sm font-semibold" style={{ color: b.color }}>{b.text}</div>
                </li>
              ))}
            </ul>
            {/* Die Annahme gehoert dazu: ungeschuetzte Haut. Ohne sie waere die Zahl eine
                Erlaubnis statt einer Warnung. */}
            <p className="mt-1.5 text-[10px] leading-relaxed text-ink-dim">{uvUi(lang, "burnNote")}</p>
          </div>
        )}
      </section>

      {/* ── Today's hourly UV curve ─────────────────────────────────────────── */}
      {hrs.length >= 4 && (
        <section className="rounded-3xl glass p-5" aria-labelledby="uv-index-today-heading">
          <h2 id="uv-index-today-heading" className="mb-1 text-sm font-semibold text-ink">{p("todayHeading")}</h2>
          <p className="mb-4 text-[12px] leading-relaxed text-ink-dim">{p("todayNote", { city: cityName, peak: n(data.peakUv, 1), clear: n(clearPeak || null, 1) })}</p>
          <ScrubOverlay ariaLabel={p("todayHeading")} cols={curveCols}>
            <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" style={{ height: "8.5rem" }} preserveAspectRatio="none" role="img" aria-hidden="true">
              <defs>
                <linearGradient id="uv-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={ACCENTS.extreme} stopOpacity="0.32" />
                  <stop offset="100%" stopColor={ACCENTS.extreme} stopOpacity="0.02" />
                </linearGradient>
              </defs>
              {areaD && <path d={areaD} fill="url(#uv-fill)" />}
              {/* Erst die Geisterlinie, dann die echte Kurve darueber. */}
              {clearPts && <polyline points={clearPts} fill="none" stroke={ACCENTS.mod} strokeWidth={1.5} strokeDasharray="4 4" strokeOpacity={0.7} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />}
              {curvePts && <polyline points={curvePts} fill="none" stroke={ACCENTS.extreme} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
            </svg>
            {/* Schutzfenster, UV-3-Marke und Jetzt-Punkt liegen als HTML ueber der Zeichnung:
                das SVG skaliert ungleichmaessig (preserveAspectRatio="none"), ein Kreis darin
                waere ein Ei und ein Strichmuster in die Breite gezogen. */}
            {protectBand && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 rounded-sm"
                style={{ left: `${protectBand.left}%`, width: `${protectBand.width}%`, background: tint(ACCENTS.warn, 10), borderInline: `1px solid ${tint(ACCENTS.warn, 35)}` }}
              />
            )}
            {uv3Pct != null && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-x-0" style={{ top: `${uv3Pct}%` }}>
                <div className="h-px w-full" style={{ background: `repeating-linear-gradient(to right, var(--color-ink) 0 4px, transparent 4px 9px)`, opacity: 0.35 }} />
                <span className="absolute -top-3.5 right-0 rounded-sm bg-menu px-1 text-[9px] font-bold tnum text-ink-dim">{n(3, 0)}</span>
              </div>
            )}
            {nowPoint && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute size-2.5 -translate-x-1/2 translate-y-1/2 rounded-full ring-2 ring-menu"
                style={{ left: `${nowPoint.left}%`, bottom: `${nowPoint.bottom}%`, background: headColor }}
              />
            )}
          </ScrubOverlay>
          {/* Kurze Legende: welche Linie ist welche. Beide Woerter liegen schon uebersetzt vor. */}
          <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-ink-dim">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-4 rounded-full" style={{ background: ACCENTS.extreme }} />
              UV
            </span>
            {clearPts && (
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-0.5 w-4 rounded-full" style={{ background: `repeating-linear-gradient(to right, ${ACCENTS.mod} 0 4px, transparent 4px 7px)` }} />
                {p("clearSky")}
              </span>
            )}
            {protectBand && (
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block size-2 rounded-sm" style={{ background: tint(ACCENTS.warn, 25) }} />
                {p("protection")}
              </span>
            )}
          </div>
          <div className="mt-1 flex justify-between text-[10px] text-ink-dim" dir="ltr">
            <span>{hrs[0]?.time.slice(11, 16)}</span>
            <span>{hrs[Math.floor(hrs.length / 2)]?.time.slice(11, 16)}</span>
            <span>{hrs[hrs.length - 1]?.time.slice(11, 16)}</span>
          </div>
        </section>
      )}

      <AdInArticle />

      {/* ── 7-day UV-max outlook ────────────────────────────────────────────── */}
      {days.length >= 2 && (
        <section className="rounded-3xl glass p-5" aria-labelledby="uv-index-outlook-heading">
          <h2 id="uv-index-outlook-heading" className="mb-1 text-sm font-semibold text-ink">{p("outlookHeading")}</h2>
          <p className="mb-4 text-[12px] leading-relaxed text-ink-dim">{p("outlookNote", { city: cityName, lowUv: n(weakDay?.uvMax ?? null, 1), lowDay: weakDay ? wd(weakDay.date) : "—", hiUv: n(strongDay?.uvMax ?? null, 1), hiDay: strongDay ? wd(strongDay.date) : "—" })}</p>
          <ScrubOverlay
            ariaLabel={p("outlookHeading")}
            cols={days.map((day, i) => ({
              xPct: ((i + 0.5) / days.length) * 100,
              accent: day.band ? UV_COLOR[day.band] : ACCENTS.info,
              content: {
                label: wd(day.date),
                value: `UV ${n(day.uvMax, 1)} · ${day.band ? p(`band.${day.band}`) : "—"}`,
                sub: day.uvClearMax != null ? `${p("clearSky")} ${n(day.uvClearMax, 1)}` : undefined,
                accent: day.band ? UV_COLOR[day.band] : ACCENTS.info,
              },
            }))}
          >
            <div className="flex items-end justify-between gap-1.5" dir="ltr">
              {days.map((day: UvDay) => {
                const uv = day.uvMax ?? 0;
                const col = day.band ? UV_COLOR[day.band] : ACCENTS.info;
                const clearTop = day.uvClearMax != null && day.uvClearMax > uv * 1.02 ? Math.min(100, (day.uvClearMax / outlookScale) * 100) : null;
                return (
                  <div key={day.date} className="flex flex-1 flex-col items-center gap-1.5">
                    <span className="tnum text-[11px] font-semibold" style={{ color: col }}>{n(day.uvMax, day.uvMax != null && day.uvMax < 10 ? 1 : 0)}</span>
                    <div className="relative flex h-24 w-full items-end justify-center">
                      {/* Die WHO-Schwellen quer durch die Woche: ohne sie sind sieben aehnlich
                          hohe Balken nur relativ zueinander hoch, ohne Bezug zu der Grenze, um
                          die es geht. Je Spalte gezeichnet, damit sie an der Saeule kleben —
                          ueber die Luecken hinweg liest sich daraus eine Linie. */}
                      {OUTLOOK_TICKS.filter((t) => t / outlookScale < 0.95).map((t) => (
                        <span
                          key={t}
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 h-px"
                          style={{ bottom: `${(t / outlookScale) * 100}%`, background: "var(--color-ink)", opacity: 0.18 }}
                        />
                      ))}
                      {/* Der Klarhimmel-Deckel: was ohne Wolken droht. Nur, wo er ueber dem
                          erwarteten Wert liegt — sonst zeichnet er eine Linie auf den Balken. */}
                      {clearTop != null && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute h-0.5 w-full max-w-[2.25rem] rounded-full"
                          style={{ bottom: `${clearTop}%`, background: ACCENTS.mod, opacity: 0.85 }}
                        />
                      )}
                      <div className="w-full max-w-[2.25rem] rounded-t-md" style={{ height: `${Math.max(4, (uv / outlookScale) * 100)}%`, background: `linear-gradient(to top, ${col}, ${tint(col, 55)})` }} />
                    </div>
                    <span className="text-[10px] font-medium capitalize text-ink-soft">{dayColumnLabel(day.date, bcp)}</span>
                  </div>
                );
              })}
            </div>
          </ScrubOverlay>
          <div className="mt-2 text-[10px] text-ink-dim">{p("outlookLegend")}</div>
        </section>
      )}

      {/* ── Weiter erkunden: Ansichten dieser Stadt, dieselbe Ansicht anderswo ─── */}
      <ExploreMore heading={ps(lang, "common.exploreMore")}>
        <ExploreGroup label={ps(lang, "common.moreFor", { city: cityName })}>
          {cityMoreForLinks(city, lang, "uv").map((l) => (
            <Link key={l.view} href={l.href} className="chip">{l.label}</Link>
          ))}
        </ExploreGroup>
        {others.length > 0 && (
          <ExploreGroup label={`${p("breadcrumb")} · ${country}`}>
            {others.map((c) => (
              <Link key={c.name} href={`${prefix}${cityPath(c).replace("/weather/", "/uv-index/")}`} className="chip-icon">
                <Flag code={city.countryCode} className="-ms-0.5" />
                {localizedCity(c.name, lang, c.countryCode)}
              </Link>
            ))}
          </ExploreGroup>
        )}
        <WorldViewStrip lang={lang} view="uv-index" heading={ps(lang, "common.worldwide")} prefix={prefix} asGroup />
      </ExploreMore>



      {/* This place's own paragraphs, moved here from under the hero (v1.26.11): see ViewProse. */}
      <ViewProse paragraphs={[sunContext, uvStory, deContext, alpineContext, usContext, gbContext, frContext, maghrebContext, ptContext, brContext, lusoContext, capContext, naContext, auContext, nlContext, plContext, fiContext, itContext, esContext, jaContext, elContext, ruContext, svContext, trContext, daContext]} />
      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <p className="px-1 text-[11px] leading-relaxed text-ink-dim">{p("source")}</p>
      <Link href={`${prefix}/about`} className="block px-1 py-1 text-[11px] text-ink-dim transition hover:text-ink-soft">{ps(lang, "common.freshness")}</Link>
    </div>
    </AdsAllowedProvider>
  );
}

/** WHO-band key for a UV value, from the shared scale. This view prints one decimal (`n(uv, 1)`),
 *  so it bands at that precision — the colour can never contradict the number it sits on. */
function uvBandColorKey(uv: number | null): UvBand | null {
  return uvBandOf(uv, 1);
}
