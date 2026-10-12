// Locale-aware pollen page body — rendered by both /pollen/<…> (en) and
// /<lang>/pollen/<…>. Server component, ISR. All strings via the ps() secondary-page
// table; pollen-type + risk-band names localize per language.
import { svCityCopy } from "@/lib/seo/sv-city-copy";
import { IconTile } from "@/components/ui/IconTile";
import { dtf } from "@/lib/intl-cache";
import Link from "next/link";
import { ArrowDown, ArrowUp, Flower2, Footprints, Leaf, Shirt, Sprout, Sun, TreeDeciduous, TreePine, Trees, Wheat, Wind, type LucideIcon } from "lucide-react";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { ViewHero } from "@/components/seo/ViewHero";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { jaViewH1Klammer } from "@/lib/seo/ja-city-copy";
import { citySecondaryIndexableLang } from "@/lib/seo/robots";
import { cityMoreForLinks } from "@/lib/seo/city-vertical-links";
import { topCitiesOf } from "@/lib/db/seo";
import { localizedCountry, localizedCity } from "@/lib/place-i18n";
import { getAirBriefs, type AirBrief } from "@/lib/forecast-server";
import { getAirExtCached } from "@/lib/seo/air-cached";
import { AIR_LINK_POOL, POLLEN_CC, oneCountryEach } from "@/lib/air-city-pool";
import { ACCENTS, tint } from "@/lib/colors";
import { fmtNum } from "@/lib/units";
import { trailLd, placeLd, webPageLd, faqLd, datasetLd, jsonLdScript, viewPagePath } from "@/lib/seo/jsonld";
import { dsVars } from "@/lib/seo/dataset-variables";
import { FaqList } from "@/components/seo/FaqList";
import { ViewProse } from "@/components/seo/ViewProse";
import { deCityCopy } from "@/lib/seo/de-city-copy";
import { daCityCopy } from "@/lib/seo/da-city-copy";
import { alpineCityCopy } from "@/lib/seo/alpine-city-copy";
import { frCityCopy } from "@/lib/seo/fr-city-copy";
import { maghrebCityCopy } from "@/lib/seo/maghreb-city-copy";
import { nlCityCopy } from "@/lib/seo/nl-city-copy";
import { fiCityCopy } from "@/lib/seo/fi-city-copy";
import { plCityCopy } from "@/lib/seo/pl-city-copy";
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
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { AdsAllowedProvider } from "@/lib/ads/AdsAllowedContext";
import { PollutantMeter } from "@/components/seo/PollutantMeter";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { aqiUi, pollenUi } from "@/lib/seo/seo-page-labels";
import { pollenRank, pollenLoad, RANK_COLOR } from "@/lib/seo/pollen-rank";
import { pp } from "@/lib/seo/pollen-product-locales";
import { hourLoads, pollenInsights, firstRainRelief, type RainHour } from "@/lib/seo/pollen-insights";
import { PollenAmpel, type AmpelTone, type AmpelItem, type AmpelActivity } from "@/components/seo/PollenAmpel";
import { pollenActivityLevel, type PollenActivity } from "@/lib/seo/pollen-activities";
import { getForecastCached } from "@/lib/seo/air-cached";
import { faqx } from "@/lib/seo/faq-extra";
import { AirCityList, type AirCityItem } from "@/components/seo/AirCityList";
import { WorldAirStrip } from "@/components/seo/WorldAirStrip";
import { ExploreMore, ExploreGroup } from "@/components/seo/ExploreMore";
import { HourlyBarStrip, type HourBar } from "@/components/seo/HourlyBarStrip";
import { BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import type { City } from "@/lib/world-cities";
import { placeLabels } from "@/lib/seo/ld-place-labels";
import { listJoin, nameJoin, labelColon, numRange, labelSep } from "@/lib/i18n-punctuation";

const round = (n: number) => Math.round(n);

const TYPES = ["grass", "birch", "mugwort", "ragweed", "olive", "alder"] as const;
// A distinct botanical icon per allergen so each card has its own identity at a glance
// (grasses vs. trees vs. weeds). Icons are language-neutral → no i18n impact.
const TYPE_ICON: Record<(typeof TYPES)[number], LucideIcon> = {
  grass: Wheat,
  birch: TreeDeciduous,
  mugwort: Leaf,
  ragweed: Sprout,
  olive: Trees,
  alder: TreePine,
};

// `slug` (the requested segments) is still accepted for route parity but deliberately NOT read:
// every URL this page publishes about itself is derived from the RESOLVED `city`.
export async function Pollen({ city, lang }: { city: City; lang: PageLang; slug: string[] }) {
  const bcp = BCP47[lang];
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  const cityName = localizedCity(city.name, lang, city.countryCode);
  // Deutscher Zusatzabsatz, nur für deutsche Orte auf der deutschen Fassung dieser Seite
  // (lib/seo/de-city-copy). Gibt überall sonst undefined zurück; ViewProse verwirft das.
  const deContext = deCityCopy("pollen", lang, city);
  // Dansk afsnit, kun for danske steder paa den danske udgave af denne side
  // (lib/seo/da-city-copy). Overalt ellers undefined, og ViewProse kasserer det.
  const daContext = daCityCopy("pollen", lang, city);
  // Alpenraum-Zusatzabsatz fuer die Schweiz, Oesterreich und Liechtenstein (lib/seo/alpine-city-copy):
  // Deutsch fuer alle drei, Franzoesisch nur fuer die Schweiz. Die drei fallen durch das deutsche
  // Tor (verlangt DE) wie durch das franzoesische (verlangt FR); hier bekommen sie ihren eigenen.
  // Ueberall sonst undefined, und ViewProse verwirft das.
  const alpineContext = alpineCityCopy("pollen", lang, city);
  // English extra paragraph, only for US places on the English version of
  // this page (lib/seo/us-city-copy). Undefined everywhere else, and the
  // caller drops that, so at worst a paragraph is missing.
  const usContext = usCityCopy("pollen", lang, city);
  // English paragraph for UK places on the English version of this page only
  // (lib/seo/gb-city-copy). It speaks this view's own MEASURED BRITISH product word, which is
  // not always the American one — "rain radar" rather than "radar", birch and grass rather
  // than ragweed, fourteen days rather than ten — and it names the county and the nation, which
  // every competitor title carries and ours carried nowhere. Undefined everywhere else,
  // including London, which capital-city-copy already owns, and the caller drops that.
  const gbContext = gbCityCopy("pollen", lang, city);
  // English paragraph for the world's capitals and the curated world cities, on the English
  // version of this page only (lib/seo/capital-city-copy). It speaks this view's own measured
  // English product word and names the country, which Trends ranks as a primary query modifier
  // ("portugal lisbon weather" at 100). Undefined everywhere else — including US places, which
  // us-city-copy above already owns — and ViewProse drops that.
  const capContext = capitalCityCopy("pollen", lang, city);
  // And the same for Egypt, Libya, Mauritania and Western Sahara, on the English page: the
  // paragraph names the governorate or district — which every competitor carries in its title
  // and which appears nowhere on our pages — and the word this view actually owns. The gate is
  // English PLUS one of those four countries, so it cannot fire anywhere else, and the capital
  // layer above keeps Cairo, Tripoli, Nouakchott and Laayoune. See lib/seo/nafrica-en-city-copy.
  const naContext = naCityCopy("pollen", lang, city);
  // And the same for Australian places on the English version of this page
  // (lib/seo/au-city-copy). It speaks this view's own MEASURED AUSTRALIAN product word —
  // "bushfire" rather than "wildfire", "flood map", "rain radar" and its loop, "UV rating",
  // "rainfall totals" — and names the state, which every national competitor's title carries
  // and ours carried nowhere. Undefined everywhere else, including the capitals layer's own
  // places, which now refuses Australia; ViewProse drops undefined.
  const auContext = auCityCopy("pollen", lang, city);
  // Paragraphe français, uniquement pour les communes françaises sur la version
  // française de cette page (lib/seo/fr-city-copy). undefined partout ailleurs, et
  // l'appelant l'écarte, donc au pire il manque un paragraphe.
  const frContext = frCityCopy("pollen", lang, city);
  // Et le paragraphe français des villes du Maghreb, même porte et même raison : langue `fr`
  // ET Maroc, Algérie ou Tunisie. Il nomme la région, la wilaya ou le gouvernorat — l'entité
  // par laquelle ce marché trie ses lieux — et le mot propre à cette vue. Voir
  // lib/seo/maghreb-city-copy. Les deux portes françaises sont disjointes par construction :
  // fr-city-copy exige un territoire français, celle-ci les exclut.
  const maghrebContext = maghrebCityCopy("pollen", lang, city);
  const ptContext = ptCityCopy("pollen", lang, city);
  const brContext = brCityCopy("pollen", lang, city);
  const lusoContext = lusoCityCopy("pollen", lang, city);
  // E lo stesso per le localita italiane sulla versione italiana: il paragrafo nomina la
  // regione — l'entita con cui il mercato italiano ordina i luoghi — e parla la parola
  // italiana misurata di questa vista. Vedi lib/seo/it-city-copy.
  const itContext = itCityCopy("pollen", lang, city);
  // Nederlandse alinea, uitsluitend voor plaatsen in Nederland op de Nederlandse versie
  // van deze pagina (lib/seo/nl-city-copy). Overal elders undefined, en de aanroeper laat
  // haar dan weg — in het slechtste geval ontbreekt er dus een alinea.
  const nlContext = nlCityCopy("pollen", lang, city);
  // Polski akapit, wyłącznie dla polskich miejscowości na polskiej wersji tej strony
  // (lib/seo/pl-city-copy). Wszędzie indziej undefined, a wywołujący wtedy go pomija — w
  // najgorszym razie brakuje więc akapitu, nigdy nie pojawia się akapit błędny.
  const plContext = plCityCopy("pollen", lang, city);
  // Finnischer Absatz, nur fuer finnische Orte auf der finnischen Fassung dieser Seite
  // (lib/seo/fi-city-copy). Die gemeinsame finnische Reihe sagt „16 päivän ennuste" — ein
  // Horizontwort, das in NULL von 199 gemessenen Autovervollstaendigungslisten vorkommt;
  // gesucht werden 10 vrk und 15 vrk. undefined ueberall sonst, und ViewProse verwirft das.
  const fiContext = fiCityCopy("pollen", lang, city);
  // Y el párrafo español para los municipios españoles, con la misma puerta: lengua `es`
  // Y país ES. Fuera de ahí devuelve undefined y ViewProse lo descarta.
  const esContext = esCityCopy("pollen", lang, city);
  // Και το ίδιο για τους ελληνικούς τόπους στην ελληνική έκδοση. Η παράγραφος ηλιακής
  // γεωμετρίας βγαίνει από το γεωγραφικό πλάτος ΜΟΝΟ, άρα δύο πόλεις στον ίδιο παράλληλο
  // έμπαιναν στα αποτελέσματα με την ίδια περίοδο και χωρίς καμία ελληνική λέξη του
  // αντικειμένου. Ο νομός, ο τύπος κλίματος και η λέξη της όψης μπαίνουν από εδώ.
  // undefined σε κάθε άλλη γλώσσα και κάθε άλλη χώρα. Δες lib/seo/el-city-copy.
  const elContext = elCityCopy("pollen", lang, city);
  // Und der russische Absatz fuer russische Orte auf der russischen Fassung. Derselbe
  // Grund wie bei den Schwesterschichten und ein eigener dazu: der sonnengeometrische
  // Absatz kommt aus dem BREITENGRAD allein, und 767 von 813 russischen Seiten druckten
  // ihren Ortsnamen ueberdies LATEINISCH. Tor: Sprache `ru` UND Land RU. Siehe
  // lib/seo/ru-city-copy; ueberall sonst undefined, und ViewProse verwirft das.
  const ruContext = ruCityCopy("pollen", lang, city);
  // Och den svenska paragrafen, för svenska orter på den svenska versionen av den här sidan
  // (lib/seo/sv-city-copy). Den talar vyns egna MÄTTA svenska produktord — `regnradar`,
  // `pollenprognos` med björkens årscykel i stället för en uppräkning av datalagren,
  // i stället för `klimat`, `soltimmar` med december som det ord marknaden faktiskt lägger
  // till — och den nämner LÄNET, som varje svensk konkurrent bär och som våra sidor inte
  // nämnde någonstans i löpande text. undefined överallt annars, Finland och Åland
  // inräknade, och ViewProse kastar bort det.
  const svContext = svCityCopy("pollen", lang, city);
  // Ve Turk yerlerinin Turkce sayfasi. Bu gorunumler bugune kadar enlemden turetilmis
  // ORTAK bir paragrafi tasiyordu — iki sayisi degismis ayni cumle. undefined her baska
  // dil ve ulkede atlanir. Bkz. lib/seo/tr-city-copy.
  const trContext = trCityCopy("pollen", lang, city);
  // Same-name places carry their region in the HEADING here too, exactly as the /weather page
  // does — "UV Index in Friedberg" is as ambiguous as "Weather in Friedberg" was.
  const cityLabel = cityLabelWithRegion(cityName, city, lang);
  // Dieselbe Klammer wie auf den anderen Ansichten. Die Pollenseite ist fuer Japan `noindex`
  // (ausserhalb des CAMS-Europa-Gebiets, jeder Wert null), die Korrektur also richtig und
  // billig, aber nicht so viel wert wie auf den zehn lebenden Ansichten.
  const h1Land = jaViewH1Klammer(cityLabel, lang, city) ?? country;
  const prefix = lang === "en" ? "" : `/${lang}`;
  // Built ONCE and reused by the breadcrumb crumb below, which rebuilt it: cityPath() costs
  // 13.1 us per call (a fresh Intl.DisplayNames per country slug; node 25, measured 30.08.2026).
  const weatherHref = `${prefix}${cityPath(city)}`;
  // ONE canonical path per render for this page AND for the air-quality sibling link below — both
  // were assembled from the REQUEST segments before, so a superseded or mis-cased slug declared
  // ITSELF canonical while the city rung above it already named the resolved place. null ⇒ no
  // publishable URL for this place; the url-bearing nodes and the link are dropped, not guessed.
  const path = viewPagePath("pollen", city, prefix);

  // Shared per-request fetch (see air-cached) — generateMetadata already probed this and
  // noindexed the page when unavailable/out-of-coverage; no second upstream call here.
  const ext = await getAirExtCached(city.lat, city.lon);

  const p = ext?.current.pollen;
  const rows = TYPES.map((key) => {
    const grains = p?.[key];
    const rank = pollenRank(grains);
    // `missing` ist NICHT dasselbe wie Rang 0, und genau darum gibt es das Feld.
    //
    // GEMESSEN AM 12.10.2026 auf /de/pollen/australia/sydney: die Seite sagt oben ehrlich
    // „Fuer Sydney sind derzeit keine Pollendaten verfuegbar." und unten „Am dichtesten sind
    // die Pollendaten in Europa" — und dazwischen stand eine Tabelle, in der alle sechs Arten
    // und vier Tage „Keine" lasen. „Keine" ist die Beschriftung von Rang 0 und liest sich als
    // GEMESSENE NULL; der Wert war aber gar nicht erhoben. Der Auftrag nennt genau das:
    // „Unterschied zwischen Nullbelastung und fehlenden Daten."
    //
    // `pollenRank` bildet beides auf 0 ab, und das ist dort richtig — es ist eine Farb- und
    // Bandfunktion. Die Unterscheidung gehoert hierher, wo die Zeile gezeichnet wird.
    return { key, label: ps(lang, `pollen.type.${key}`), grains, rank, missing: grains == null, color: RANK_COLOR[rank], riskLabel: ps(lang, `pollen.risk.${rank}`) };
  });
  const hasData = rows.some((row) => row.grains != null);
  // Dominant allergen = highest risk rank, tie-broken by the higher grain count so the "strongest
  // today" label never names a same-band allergen with fewer grains (e.g. Grass 5 over Mugwort 7).
  const worst = rows.reduce((a, b) => (b.rank > a.rank || (b.rank === a.rank && (b.grains ?? 0) > (a.grains ?? 0)) ? b : a), rows[0]);
  // Aggregate stats across all allergens today.
  const activeCount = rows.filter((row) => row.rank >= 1).length;
  // Anzeigereihenfolge der sechs Arten: was heute fliegt, zuerst. Eine feste botanische
  // Reihenfolge stellt an schlechten Tagen die stillen Arten nach vorn, und der eine Wert, auf
  // den es ankommt, steht unten rechts. Gleichstand im Rang loest die Koernerzahl auf.
  const rankedRows = [...rows].sort((a, b) => b.rank - a.rank || (b.grains ?? 0) - (a.grains ?? 0));
  // Fliegt ueberhaupt etwas? Messwerte gibt es (hasData), aber ausserhalb der Saison stehen sie
  // alle auf null — und eine Seite, die dann eine leere Leiste, eine Nullreihe und sechs Kacheln
  // "Keine" zeigt, laesst den Leser nach dem Fehler suchen, statt ihm zu sagen: heute nichts.
  const anyFlying = rows.some((r) => r.rank > 0);
  // Anteil JEDER Art an der heutigen Last — in Koernern, nicht in Rangstufen. Die Leiste wuchs
  // vorher nach Rang: "gering" und "sehr hoch" bekamen 1 und 4 Teile, obwohl zwischen ihnen
  // Faktor hundert liegen kann. So zeigt sie, was die Luft wirklich ausmacht.
  const grainTotal = rows.reduce((sum, r) => sum + Math.max(0, r.grains ?? 0), 0);

  // Grain display that never contradicts the risk band: a POSITIVE reading that rounds to 0
  // (e.g. 0.4 grains/m³) is shown as "<1", not "0" — so an allergen ranked "Low" is never
  // paired with a misleading "0/m³". An exact 0 (rank "None") still shows "0". This is the
  // fix for the "Ragweed · Low · 0/m³" contradiction.
  const fmtGrains = (g: number): string => {
    if (g <= 0) return fmtNum(0, bcp);
    const r = round(g);
    return r === 0 ? `<${fmtNum(1, bcp)}` : fmtNum(r, bcp);
  };
  // The dominant allergen's OWN current reading + today's peak (from the daily-peak row) — the
  // two numbers the redesigned summary labels explicitly, replacing the unlabelled "3/6 · 7/m³".
  const worstCurrent = worst.grains ?? 0;
  const todayPeaks = ext?.pollenDays?.[0];
  const worstDailyMax = todayPeaks ? todayPeaks[worst.key] : null;

  // Multi-day outlook: for each forecast day, the WORST allergen (highest risk rank) — the
  // at-a-glance "is it getting better or worse" strip that a current-only page can't show.
  const outlook = (ext?.pollenDays ?? []).map((d) => {
    const top = TYPES.map((k) => ({ key: k, rank: pollenRank(d[k] ?? undefined) })).reduce((a, b) => (b.rank > a.rank ? b : a));
    // Dieselbe Trennung wie bei den Arten oben: ein Tag ohne einen einzigen Messwert ist nicht
    // ein Tag ohne Pollen. Ausserhalb der CAMS-Abdeckung las der Ausblick vier Tage „Keine".
    const missing = TYPES.every((k) => d[k] == null);
    return { date: d.key, topKey: top.key, rank: top.rank, missing, color: RANK_COLOR[top.rank], label: ps(lang, `pollen.risk.${top.rank}`) };
  });
  // Die Wochenmatrix: je Art eine Zeile, je Tag eine Zelle. Der Ausblick nannte bisher nur die
  // STAERKSTE Art des Tages — wer auf Graeser reagiert und nicht auf Beifuss, las dort vier Tage
  // "Beifuss" und erfuhr ueber sein eigenes Allergen nichts. Zeilen gibt es nur fuer Arten, die
  // in diesen Tagen ueberhaupt fliegen; alles andere waere eine Wand aus Nullen.
  const matrixRows = TYPES.map((key) => {
    const cells = (ext?.pollenDays ?? []).map((d) => {
      const grains = d[key];
      const rank = pollenRank(grains ?? undefined);
      return { date: d.key, grains, rank, color: RANK_COLOR[rank], riskLabel: ps(lang, `pollen.risk.${rank}`) };
    });
    return { key, label: ps(lang, `pollen.type.${key}`), cells, peak: Math.max(0, ...cells.map((c) => c.rank)) };
  })
    .filter((r) => r.peak > 0)
    .sort((a, b) => b.peak - a.peak);

  // Today's hourly pollen — the peak allergen rank + total grain load per hour, for a
  // rise-and-fall strip (pollen typically peaks mid-morning).
  const hourly = (ext?.pollenHours ?? []).map((h) => {
    const rank = TYPES.reduce((m, k) => Math.max(m, pollenRank(h[k] ?? undefined)), 0);
    const total = TYPES.reduce((s, k) => s + (h[k] ?? 0), 0);
    // Wer treibt DIESE Stunde: die staerkste Art des Zeitpunkts. Die Reihe zeigte nur die
    // Summe — aber um 07:00 kann Beifuss und um 17:00 Graeser fuehren, und fuer den Leser
    // haengt daran alles.
    const top = TYPES.reduce((a, k) => ((h[k] ?? 0) > (h[a] ?? 0) ? k : a), TYPES[0]);
    return { t: h.key, rank, total, color: RANK_COLOR[rank], topKey: top, topVal: h[top] ?? 0 };
  });
  const hourlyMax = Math.max(1, ...hourly.map((h) => h.total));
  const hourlyBars: HourBar[] = hourly.map((h) => ({
    t: h.t,
    pct: Math.max(4, Math.round((h.total / hourlyMax) * 100)),
    color: h.rank > 0 ? h.color : "var(--color-ink-soft)",
    // "14:00 · 27/m³ · Beifuss" — die treibende Art nur, wenn sie ueberhaupt fliegt und die
    // Summe nicht ohnehin allein aus ihr besteht.
    label: h.topVal > 0
      ? `${h.t.slice(11, 16)} · ${fmtNum(round(h.total), bcp)}/m³ · ${ps(lang, `pollen.type.${h.topKey}`)}`
      : `${h.t.slice(11, 16)} · ${fmtNum(round(h.total), bcp)}/m³`,
  }));
  const weekday = (date: string) => dtf(bcp, { weekday: "short" }).format(new Date(`${date}T12:00:00`));
  const hm = (iso: string) => iso.slice(11, 16); // "…T14:00" → "14:00"

  // Decision-support insights derived from the hourly forecast: the peak window (+ allergen) and
  // the calmest daytime window. Rendered as plain sentences so the page carries semantic,
  // crawlable, screen-reader-friendly info beyond the bar chart alone.
  const loads = hourLoads(ext?.pollenHours ?? []);
  const insights = pollenInsights(loads);
  const peakRange = insights.peak ? numRange(hm(insights.peak.from), hm(insights.peak.to), lang) : null;
  const peakTypeLabel = insights.peak ? ps(lang, `pollen.type.${insights.peak.topKey}`) : null;
  const lowRange = insights.low ? numRange(hm(insights.low.from), hm(insights.low.to), lang) : null;

  // Dieselben Fenster, die die Saetze darueber nennen, als Baender AUF der Stundenachse: der
  // Text sagt "09:00–13:00", die Reihe zeigte bisher nicht, welche Balken das sind. Die Indizes
  // kommen aus derselben Stundenreihe, aus der die Balken entstehen — kein zweites Zeitgeruest.
  const hourIndex = (iso: string) => hourly.findIndex((h) => h.t === iso);
  const spanOf = (w: { from: string; to: string } | null, color: string, label: string) => {
    if (!w) return null;
    const from = hourIndex(w.from);
    const to = hourIndex(w.to);
    return from < 0 || to < 0 ? null : { from, to, color, label };
  };
  const stripSpans = [
    spanOf(insights.peak, RANK_COLOR[3], `${pp(lang, "peakToday")}${labelSep(lang)}${peakRange ?? ""}`),
    spanOf(insights.low, RANK_COLOR[1], `${pp(lang, "lowestToday")}${labelSep(lang)}${lowRange ?? ""}`),
  ].filter((x) => x != null);

  // Rain relief (the pollen × weather combination that sets this page apart): the first upcoming
  // hour with meaningful rain washes pollen out of the air. Best-effort weather fetch — the whole
  // Ampel degrades gracefully to "no rain in sight" when the forecast is unavailable, and we only
  // pay for it on pages that actually have pollen data.
  const fc = hasData ? await getForecastCached(city.lat, city.lon, city.timezone) : null;
  const rainHours: RainHour[] = (fc?.hourly ?? []).map((h) => ({ time: h.time, precipitation: h.precipitation, precipitationProbability: h.precipitationProbability }));
  // Begrenzt auf das Fenster, das diese Seite ueberhaupt zeigt (die 24 Stunden der Reihe):
  // eine Uhrzeit ohne Datum darf nur von dort kommen. Siehe firstRainRelief.
  const rainReliefIso = hasData && loads[0] ? firstRainRelief(rainHours, loads[0].t, loads[loads.length - 1]?.t) : null;
  // Die Stunde, ab der Regen auswaescht — als Punkt auf derselben Achse. Der Satz dazu steht in
  // der Ampel; hier sieht man, ob die Entlastung vor oder nach der Spitze kommt.
  // Nicht auf Gleichheit suchen: Wetter- und Luftabfrage liefern ihre Stunden unabhaengig
  // voneinander (andere Quelle, eigene Zeitzonenaufloesung), ein Zeichenvergleich verfehlt den
  // Treffer schon bei einem Sekundenanhang. Gesucht ist die erste Stunde der Reihe, die NICHT
  // mehr vor der Regenstunde liegt — liegt sie hinter dem Fenster, gibt es keinen Punkt.
  const rainMarkIndex = rainReliefIso ? hourly.findIndex((h) => h.t.slice(0, 16) >= rainReliefIso.slice(0, 16)) : -1;
  // Liegt die Stunde nicht mehr heute, traegt sie ihren Wochentag — "ab 10:00" allein laesst
  // offen, ob das heute frueh war oder morgen frueh ist. Der Wochentag kommt aus Intl, also
  // ohne ein einziges neues uebersetztes Wort.
  const rainReliefLabel = rainReliefIso
    ? rainReliefIso.slice(0, 10) === (hourly[0]?.t.slice(0, 10) ?? "")
      ? hm(rainReliefIso)
      : `${weekday(rainReliefIso.slice(0, 10))} ${hm(rainReliefIso)}`
    : null;

  // "Pollen by city" crawlable link lists: this country's major cities + a worldwide set,
  // each with its peak pollen load. One batched call (getAirBriefs); dead upstream → plain links.
  const countrySrc = (await topCitiesOf(city.countryCode, 16)).filter((c) => c.name.toLowerCase() !== city.name.toLowerCase()).slice(0, 12);
  // Pollen coverage (Open-Meteo CAMS) is Europe-only, so the deterministic SSR world set draws
  // one destination per pollen-covered country (diverse: Lisbon, Athens, Vienna, …). The client
  // WorldAirStrip reshuffles from the same pollen pool on each refresh.
  const worldSrc = oneCountryEach(AIR_LINK_POOL.filter((c) => POLLEN_CC.has(c.countryCode)), 12, city.countryCode);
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

  const advice = !hasData
    ? ps(lang, "pollen.adviceNone", { city: cityName })
    : worst.rank <= 1
      ? ps(lang, "pollen.adviceLow")
      : worst.rank === 2
        ? ps(lang, "pollen.adviceMod", { type: worst.label })
        : ps(lang, "pollen.adviceHigh", { type: worst.label });

  // ── Allergiker-Ampel view-model ─────────────────────────────────────────────
  // Day verdict from the dominant allergen's risk: ≤Low → good, Moderate → mixed, ≥High → tough.
  const dayTone: AmpelTone = worst.rank >= 3 ? "poor" : worst.rank === 2 ? "mod" : "good";
  const verdictLabel = dayTone === "good" ? pp(lang, "dayGood") : dayTone === "mod" ? pp(lang, "dayMod") : pp(lang, "dayPoor");
  const ampelItems: AmpelItem[] = [
    { label: pp(lang, "bestOutdoor"), value: lowRange ?? (insights.allLow ? pp(lang, "allDayLow") : "—"), tone: "good" },
    ...(peakRange ? [{ label: pp(lang, "worstTime"), value: peakRange, tone: "poor" as const }] : []),
    { label: pp(lang, "rainRelief"), value: rainReliefLabel ? pp(lang, "fromTime", { t: rainReliefLabel }) : pp(lang, "rainNone"), tone: rainReliefIso ? ("good" as const) : undefined },
  ];
  // Laundry is worst-of pollen (grains stick to fabric) and rain (won't dry / gets wet); the rest
  // track the day verdict. Icons are language-neutral.
  // Jede Kachel rechnet selbst (siehe lib/seo/pollen-activities) statt dreimal das Tagesurteil
  // zu wiederholen — und sie sagt nicht nur OB, sondern WANN: das ruhige Fenster steht dabei,
  // solange der Tag nicht ohnehin durchgehend ruhig ist. Beim Lueften gewinnt der Regen, weil
  // er die Luft waescht; bei der Waesche verliert er, weil sie nass wird.
  const hasRain = rainReliefIso != null;
  const calmHint = lowRange; // null, wenn der Tag keine ruhigere Stunde hergibt
  const rainHint = rainReliefLabel ? pp(lang, "fromTime", { t: rainReliefLabel }) : null;
  const lvl = (a: PollenActivity) => pollenActivityLevel(a, worst.rank, hasRain);
  const ampelActivities: AmpelActivity[] = [
    { label: pp(lang, "doJog"), level: lvl("jog"), Icon: Footprints, hint: lvl("jog") === "good" ? undefined : calmHint ?? undefined },
    { label: pp(lang, "doWindows"), level: lvl("windows"), Icon: Wind, hint: (hasRain ? rainHint : calmHint) ?? undefined },
    // Kein Zeithinweis an der Waesche: dieselbe Uhrzeit hiesse hier "ab dann wird sie nass"
    // und an der Fensterkachel "ab dann ist die Luft rein" — zwei Bedeutungen, ein Text. Die
    // Regenzeile steht ohnehin als eigene Kachel darueber.
    { label: pp(lang, "doLaundry"), level: lvl("laundry"), Icon: Shirt },
    { label: pp(lang, "doOutdoor"), level: lvl("outdoor"), Icon: Sun, hint: lvl("outdoor") === "good" ? undefined : calmHint ?? undefined },
  ];

  // Active allergens today, strongest first — feeds the "which pollen is flying" FAQ.
  const activeRows = rows.filter((r) => r.rank >= 1).sort((a, b) => (b.grains ?? 0) - (a.grains ?? 0));

  // Distinct FAQ. Static core: Q1 = the reading, Q2 = allergy guidance, Q3 = daily-peak explainer.
  // Then up to three DYNAMIC, data-derived questions (which pollen is flying, the multi-day
  // trend, the best time of day) that reuse the values already computed above — the kind of
  // answer a plain template page can't give. Each is appended only when its data supports it.
  const faqs = hasData
    ? (() => {
        const list = [
          { q: ps(lang, "pollen.faqQ1", { city: cityName }), a: faqx(lang, "pollenA1", { city: cityName, type: worst.label, risk: worst.riskLabel, count: fmtNum(round(worst.grains ?? 0), bcp) }) },
          { q: ps(lang, "pollen.faqQ2", { city: cityName }), a: advice },
          { q: faqx(lang, "pollenQ3"), a: faqx(lang, "pollenA3") },
          {
            q: pp(lang, "q4", { city: cityName }),
            a: activeRows.length
              ? pp(lang, "a4", { city: cityName, types: listJoin(activeRows.map((r) => r.label), lang), type: worst.label, count: fmtGrains(worstCurrent), risk: worst.riskLabel })
              : pp(lang, "a4None", { city: cityName }),
          },
        ];
        // Multi-day trend — a compact "Mon: Low · Tue: Moderate · …" list from the outlook.
        // Both the inner colon and the separator are script-dependent: Japanese takes the
        // full-width ：and the nakaguro ・, because the ASCII colon and the Latin middle dot
        // U+00B7 render at Latin metrics against kana and read as machine output. The answer
        // template already opens the list with ：, so 、 would blur the two levels — both
        // native reviewers named ・ for the outer separator and rejected 、.
        // Tage ohne Messwert kommen NICHT in den Trendsatz — sie wuerden dort als „Keine"
        // erscheinen und damit eine Messung behaupten, die es nicht gab. Bleibt danach
        // weniger als ein Tagespaar uebrig, entfaellt die Frage ganz: eine Antwort, die einen
        // einzigen Tag aufzaehlt, ist kein Trend.
        const trendDays = outlook.filter((d) => !d.missing);
        if (trendDays.length > 1) {
          const trend = nameJoin(trendDays.map((d) => labelColon(weekday(d.date), d.label, lang)), lang);
          list.push({ q: pp(lang, "q5", { city: cityName }), a: pp(lang, "a5", { city: cityName, list: trend }) });
        }
        // Best time of day — only when there is a real best-vs-worst contrast; add the rain clause.
        if (peakRange && lowRange) {
          const rain = rainReliefLabel ? pp(lang, "a6rain", { t: rainReliefLabel }) : "";
          list.push({ q: pp(lang, "q6", { city: cityName }), a: pp(lang, "a6", { city: cityName, best: lowRange, worst: peakRange }) + rain });
        }
        return list;
      })()
    : [
        // ONE honest answer. This used to be two different questions answered with the SAME
        // sentence — "Pollen data is not currently available for New York City." twice, plus two
        // useless entries in the FAQ JSON-LD. Measured live 22.08.2026 on New York, Tokyo and
        // São Paulo; the pages are already noindex outside CAMS-Europe, so this was never an
        // indexing problem, only a worthless answer for whoever followed an internal link here.
        //
        // The WHY is the useful half and it already exists in all 34 languages: CAMS covers
        // Europe densely and little else. Both strings are existing translations, so this needs
        // no new copy.
        { q: ps(lang, "pollen.faqQ1", { city: cityName }), a: `${advice} ${ps(lang, "pollen.noData")}` },
      ];
  const updatedIso = new Date().toISOString();
  const ld = jsonLdScript([
    trailLd([
      { name: ps(lang, "common.weatherForecast"), url: prefix || "/" },
      { name: cityName, url: weatherHref },
      { name: ps(lang, "pollen.breadcrumb"), url: path },
    ]),
    placeLd(city, prefix, placeLabels(city, lang)),
    path ? webPageLd({ path, name: ps(lang, "pollen.h1", { city: cityLabel, country: h1Land }), description: ps(lang, "pollen.metaDesc", { city: cityName, country }), dateModified: updatedIso, inLanguage: BCP47[lang] }) : null,
    // Dataset LD (parity with /climate) — only when real pollen data exists (outside
    // CAMS-Europe the page is noindexed, so no empty dataset is ever claimed).
    ...(hasData && path
      ? [datasetLd({
          name: ps(lang, "pollen.metaTitle", { city: cityLabel }),
          description: ps(lang, "pollen.metaDesc", { city: cityName, country }),
          path,
          temporalCoverage: `${updatedIso}/${new Date(Date.parse(updatedIso) + 4 * 864e5).toISOString()}`,
          spatialPlace: `${cityName}, ${country}`,
          variables: dsVars(lang, ["Grass pollen (grains/m³)", "Birch pollen (grains/m³)", "Alder pollen (grains/m³)", "Mugwort pollen (grains/m³)", "Ragweed pollen (grains/m³)", "Olive pollen (grains/m³)", "Pollen risk level"]),
          dateModified: updatedIso,
          inLanguage: BCP47[lang],
        })]
      : []),
    faqLd(faqs),
  ]);

  return (
    <AdsAllowedProvider value={citySecondaryIndexableLang(city, lang)}>
    <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="mx-auto max-w-5xl space-y-4 pb-6">
      <SetPagePlace name={city.name} countryCode={city.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="crumb-link">{ps(lang, "common.weatherForecast")}</Link>
        <span className="mx-1.5">/</span>
        <Link href={weatherHref} className="crumb-link">{cityName}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{ps(lang, "pollen.breadcrumb")}</span>
      </nav>

      <ViewHero view="pollen" title={ps(lang, "pollen.h1", { city: cityLabel, country: h1Land })} summary={advice} />

      {hasData && (
        <section className="rounded-3xl glass p-5">
          {/* Dominant allergen — its risk band, then THREE explicitly-labelled numbers so the
              reader knows exactly what each value means (the old header stacked an unlabelled
              "3/6" active-count against a "7/m³" total, which read as a mystery index). */}
          <div className="flex items-center gap-3">
            <IconTile icon={Flower2} color={worst.color} size="lg" />
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-ink-dim">{pp(lang, "strongestToday")}</div>
              <div className="flex flex-wrap items-baseline gap-x-2 leading-tight">
                <span className="text-xl font-semibold" style={{ color: worst.color }}>
                  {hasData ? worst.riskLabel : <><span aria-hidden="true">—</span><span className="sr-only">{ps(lang, "pollen.noData")}</span></>}
                </span>
                {/* Den Namen der Art nur, wenn sie auch fliegt: "Keine · Graeser" nannte an
                    stillen Tagen ein Allergen, das gerade NICHT in der Luft ist. */}
                {anyFlying && <span className="truncate text-sm text-ink-soft">{worst.label}</span>}
              </div>
            </div>
          </div>

          <dl className="mt-4 grid grid-cols-3 gap-2">
            {/* Current reading of the dominant allergen. */}
            <div className="metric-tile px-3 py-2.5">
              <dt className="text-[11px] font-medium text-ink-dim">{pp(lang, "currentLoad")}</dt>
              <dd className="mt-0.5"><span className="tnum text-base font-semibold text-ink">{fmtGrains(worstCurrent)}</span><span className="ms-0.5 text-[11px] text-ink-dim">/m³</span></dd>
            </div>
            {/* Today's forecast peak for that allergen. */}
            <div className="metric-tile px-3 py-2.5">
              <dt className="text-[11px] font-medium text-ink-dim">{pp(lang, "dailyMax")}</dt>
              <dd className="mt-0.5">
                {worstDailyMax != null
                  ? <><span className="tnum text-base font-semibold text-ink">{fmtGrains(worstDailyMax)}</span><span className="ms-0.5 text-[11px] text-ink-dim">/m³</span></>
                  : <span className="text-base text-ink-dim">—</span>}
              </dd>
            </div>
            {/* How many of the six allergens are active (rank ≥ Low) — now clearly a count. */}
            <div className="metric-tile px-3 py-2.5">
              <dt className="text-[11px] font-medium text-ink-dim">{pp(lang, "activeTypes")}</dt>
              <dd className="mt-0.5"><span className="tnum text-base font-semibold text-ink">{fmtNum(activeCount, bcp)}</span><span className="ms-0.5 text-[11px] text-ink-dim">/ {fmtNum(TYPES.length, bcp)}</span></dd>
            </div>
          </dl>

          {/* Zusammensetzung der heutigen Last, in Koernern: jede Art so breit, wie sie
              tatsaechlich beitraegt. An einem stillen Tag entfaellt sie — eine leere Leiste ist
              keine Auskunft. */}
          {anyFlying && grainTotal > 0 && (
            <>
              <div className="mt-4 flex h-2.5 gap-px overflow-hidden rounded-full bg-veil" aria-hidden="true">
                {rankedRows
                  .filter((r) => (r.grains ?? 0) / grainTotal >= 0.02)
                  .map((r) => (
                    <span
                      key={r.key}
                      title={`${r.label}${labelSep(lang)}${r.riskLabel}, ${fmtGrains(r.grains as number)}/m³`}
                      style={{ width: `${((r.grains as number) / grainTotal) * 100}%`, background: r.color }}
                    />
                  ))}
              </div>
              <p className="sr-only">
                {rankedRows
                  .filter((r) => (r.grains ?? 0) > 0)
                  .map((r) => `${r.label}${labelSep(lang)}${Math.round(((r.grains as number) / grainTotal) * 100)}%`)
                  .join(", ")}
              </p>
            </>
          )}
        </section>
      )}

      {/* Allergiker-Ampel — the decision-support hero: a day verdict plus the concrete
          best/worst-time and rain-relief answers and everyday-activity chips. This is the
          differentiator from a plain concentration table. */}
      {hasData && (
        <PollenAmpel
          title={pp(lang, "ampelTitle")}
          sub={pp(lang, "ampelSub")}
          tone={dayTone}
          verdict={verdictLabel}
          advice={advice}
          items={ampelItems}
          activities={ampelActivities}
          levelLabel={{ good: pp(lang, "lvlGood"), mod: pp(lang, "lvlMod"), poor: pp(lang, "lvlPoor") }}
        />
      )}

      {/* 4-day outlook — worst allergen per day, so allergy sufferers can plan ahead
          (the current-only page could never show whether tomorrow is better or worse). */}
      {outlook.length > 1 && (
        <section className="rounded-3xl glass p-5">
          <h2 className="mb-3 text-sm font-semibold text-ink">{pollenUi(lang, "outlook")}</h2>
          {/* EIN Raster statt zweier versetzter: die Tageskacheln sind die Kopfzeile, darunter
              je Art eine Zeile. Vorher lagen Kacheln (vier Spalten) und Matrix (Beschriftung +
              vier Spalten) uebereinander, ohne dass die Spalten desselben Tages untereinander
              standen — die Augen mussten den Tag zweimal suchen.
              Als echte Tabelle, nicht als Gitter aus divs: die Zellen haben eine Zeilen- UND
              eine Spaltenbedeutung, und genau die liest ein Screenreader hier vor. */}
          <table className="w-full table-fixed border-separate border-spacing-1">
            <thead>
              <tr>
                {matrixRows.length > 0 && (
                  // Die Ecke ueber den Zeilennamen ist leer; sie war auf 26/20 % der Tabelle
                  // gestellt und riss damit auf dem Schreibtisch rund 220 px Nichts ueber zwei
                  // kurze Woerter ("Graeser", "Beifuss"). Die Namen brauchen die Breite nicht.
                  <th className="w-[22%] sm:w-[13%]"><span className="sr-only">{ps(lang, "pollen.heading")}</span></th>
                )}
                {outlook.map((d) => (
                  <th key={d.date} scope="col" className="align-top font-normal">
                    {/* Ab sm liegt die Kachel in EINER Zeile: vier Tageskacheln auf 950 px waren
                        je 240 px breit fuer einen Punkt und zwei kurze Woerter. */}
                    <div className="metric-tile flex flex-col items-center gap-1.5 px-2 py-3 text-center sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-2 sm:gap-y-1 sm:py-2.5">
                      <span className="text-[11px] font-medium text-ink-dim">{weekday(d.date)}</span>
                      <span className="size-7 rounded-full" style={{ background: `${tint(d.color, 13)}`, border: `2px solid ${d.color}` }} aria-hidden="true" />
                      <span className="text-[11px] font-semibold" style={{ color: d.rank > 0 ? d.color : undefined }}>
                        {d.missing ? <><span aria-hidden="true">—</span><span className="sr-only">{ps(lang, "pollen.noData")}</span></> : d.label}
                      </span>
                      {d.rank > 0 && <span className="w-full truncate text-[10px] text-ink-dim sm:w-auto">{ps(lang, `pollen.type.${d.topKey}`)}</span>}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            {matrixRows.length > 0 && (
              <tbody className="text-[11px]">
                {matrixRows.map((r) => (
                  <tr key={r.key}>
                    <th scope="row" className="truncate text-start font-medium text-ink-soft">{r.label}</th>
                    {r.cells.map((c) => (
                      <td
                        key={c.date}
                        className="rounded-lg py-1.5 text-center font-semibold tnum"
                        style={{ background: tint(c.color, c.rank > 0 ? 14 : 7), color: c.rank > 0 ? c.color : "var(--color-ink-dim)" }}
                        title={`${weekday(c.date)} · ${r.label}${labelSep(lang)}${c.riskLabel}`}
                      >
                        <span aria-hidden="true">{c.grains != null ? fmtGrains(c.grains) : "—"}</span>
                        <span className="sr-only">{`${r.label} ${weekday(c.date)}${labelSep(lang)}${c.riskLabel}${c.grains != null ? `, ${fmtGrains(c.grains)}/m³` : ""}`}</span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            )}
          </table>
        </section>
      )}

      {/* Today's hourly pollen curve — total grain load per hour, coloured by the peak
          allergen risk (pollen typically peaks in the late morning), with a hover tooltip.
          Above the chart, a plain-language peak/calm callout so the key takeaway is readable
          without decoding the bars (and crawlable / screen-reader friendly). */}
      {/* Die Stundenreihe nur, wenn in diesen Stunden ueberhaupt etwas fliegt: 24 Balken der
          Hoehe null sind ein Diagramm ohne Aussage. */}
      {hasData && hourly.length > 1 && hourly.some((h) => h.total > 0) && (
        <section className="rounded-3xl glass p-5" aria-labelledby="pollen-next24h">
          {/* Die Karte bekommt ihre Ueberschrift wie jede andere (22.09.2026). Vorher begann sie
              mit einem leeren Band und einer 11-px-Unterzeile, die der Balkenstreifen selbst
              mitbrachte — als einzige Karte der Seite ohne Titel. */}
          <h2 id="pollen-next24h" className="text-sm font-semibold text-ink">{aqiUi(lang, "next24h")}</h2>
          {(peakRange || lowRange) && (
            <div className="mt-3 flex flex-wrap gap-2">
              {peakRange && peakTypeLabel && (
                <div className="metric-tile inline-flex items-center gap-2 px-3 py-2">
                  <IconTile icon={ArrowUp} color={RANK_COLOR[3]} size="xs" />
                  <span className="text-xs text-ink-soft">
                    <span className="text-ink-dim">{pp(lang, "peakToday")}: </span>
                    <span className="font-semibold text-ink">{peakTypeLabel}</span>
                    <span className="tnum"> · {peakRange}</span>
                  </span>
                </div>
              )}
              {lowRange && (
                <div className="metric-tile inline-flex items-center gap-2 px-3 py-2">
                  <IconTile icon={ArrowDown} color={RANK_COLOR[1]} size="xs" />
                  <span className="text-xs text-ink-soft">
                    <span className="text-ink-dim">{pp(lang, "lowestToday")}: </span>
                    <span className="tnum font-semibold text-ink">{lowRange}</span>
                  </span>
                </div>
              )}
            </div>
          )}
          <HourlyBarStrip
            heading={aqiUi(lang, "next24h")}
            bars={hourlyBars}
            bare
            markFirst
            spans={stripSpans}
            marks={rainMarkIndex >= 0 ? [{ index: rainMarkIndex, color: ACCENTS.info, label: `${pp(lang, "rainRelief")}${labelSep(lang)}${pp(lang, "fromTime", { t: rainReliefLabel as string })}` }] : []}
          />
        </section>
      )}

      <section className="rounded-3xl glass p-5" aria-labelledby="pollen-heading">
        <h2 id="pollen-heading" className="mb-3 text-sm font-semibold text-ink">{ps(lang, "pollen.heading")}</h2>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {rankedRows.map((row) => {
            const Icon = TYPE_ICON[row.key];
            // Der Balken laeuft auf der bandnormalisierten Achse (pollenLoad): "halb voll" heisst
            // bei jeder Art dasselbe — Grenze zwischen maessig und hoch.
            const meterLevel = Math.max(0, Math.min(3, row.rank - 1)) as 0 | 1 | 2 | 3;
            const dayMax = todayPeaks ? todayPeaks[row.key] : null;
            // Auf dem ANGEZEIGTEN Wert entschieden, nicht auf dem rohen: 0,9 und 1,4 Koerner
            // sind rechnerisch 55 % mehr und stehen beide als "1" da — "1/m³ ▲ 1" ist keine
            // Zusatzangabe, sondern eine Zeile, die den Leser an ihr zweifeln laesst.
            const showMax = dayMax != null && row.grains != null && dayMax > row.grains * 1.05 && fmtGrains(dayMax) !== fmtGrains(row.grains);
            return (
            <div key={row.key} className="metric-tile flex flex-col px-3.5 py-3">
              {/* Der Schleier erst ab "hoch": eine gering belastete Art soll die Kachel nicht
                  anstrahlen, sonst sieht ein ruhiger Tag aus wie ein Alarm. */}
              {row.rank >= 3 && <span aria-hidden="true" className="pointer-events-none absolute -right-7 -top-7 size-20 rounded-full opacity-40 blur-2xl" style={{ background: row.color }} />}
              <dt className="relative flex items-center gap-1.5 text-[11px] font-medium text-ink-dim">
                <Icon className="size-3.5 shrink-0" style={{ color: row.rank > 0 ? row.color : undefined }} aria-hidden="true" />
                <span className="truncate">{row.label}</span>
              </dt>
              <dd className="relative mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="size-2 shrink-0 rounded-full" style={{ background: row.color }} aria-hidden="true" />
                {/* Ein Strich, wo nichts gemessen wurde: er behauptet nichts und braucht keine
                    34 Uebersetzungen. Die Vorlesefassung nennt den Grund mit dem vorhandenen,
                    lokalisierten Satz. */}
                <span className="text-sm font-semibold" style={{ color: row.rank > 0 ? row.color : undefined }}>
                  {row.missing ? <><span aria-hidden="true">—</span><span className="sr-only">{ps(lang, "pollen.noData")}</span></> : row.riskLabel}
                </span>
                {row.grains != null && <span className="tnum text-[11px] text-ink-dim">{fmtGrains(row.grains)}/m³</span>}
              </dd>
              <div className="relative"><PollutantMeter pos={pollenLoad(row.grains)} color={row.color} level={meterLevel} /></div>
              {/* Das Tagesmaximum DIESER Art — der Jetzt-Wert allein verschweigt, ob die Spitze
                  schon vorbei ist oder noch kommt. Nur, wo es ueber dem Jetzt-Wert liegt. */}
              {showMax && (
                <div className="relative mt-1.5 flex items-center gap-1 text-[10px] tnum text-ink-dim">
                  <span aria-hidden="true">▲</span>{fmtGrains(dayMax)}<span className="opacity-70"> · {pp(lang, "dailyMax")}</span>
                </div>
              )}
            </div>
            );
          })}
        </dl>
        {!hasData && <p className="mt-3 text-[11px] text-ink-dim">{ps(lang, "pollen.noData")}</p>}
      </section>

      <ExploreMore heading={ps(lang, "common.exploreMore")}>
        <ExploreGroup label={ps(lang, "common.moreFor", { city: cityName })}>
          {cityMoreForLinks(city, lang, "pollen").map((l) => (
            <Link key={l.view} href={l.href} className="chip">{l.label}</Link>
          ))}
        </ExploreGroup>

        {/* Pollen in OTHER cities — the country's majors + a worldwide set, each a real <Link>
            with its peak pollen load coloured by risk. Server-rendered crawlable internal links. */}
        <AirCityList kind="pollen" heading={pollenUi(lang, "inCountry").replace("{country}", country)} items={countryItems} lang={lang} prefix={prefix} asGroup />
        <WorldAirStrip kind="pollen" heading={pollenUi(lang, "worldwide")} lang={lang} prefix={prefix} initial={worldItems} europeOnly asGroup />
      </ExploreMore>

      {/* 2 ads on small/medium for this content page: in-article (above) + a
          mobile banner here (the desktop banner is hidden on mobile). Only when the
          page actually has pollen data — outside the CAMS-Europe grid the page is
          noindexed and shows the "no data" notice, so it must not carry ads on that
          thin/empty state (matches the early-return-without-ads of the sibling
          air-quality / outdoor / mountain views). */}
      {hasData && <AdInArticle />}
    {/* Ortsabsatz direkt vor den Fragen – derselbe Platz wie auf den übrigen Ansichten
        (ViewProse, v1.26.11). Diese Seite trug als einzige Stadtansicht gar keinen. */}
    <ViewProse paragraphs={[deContext, alpineContext, usContext, gbContext, frContext, maghrebContext, ptContext, brContext, lusoContext, capContext, naContext, auContext, nlContext, plContext, fiContext, itContext, esContext, elContext, ruContext, svContext, trContext, daContext]} />
    <FaqList faqs={faqs} lang={lang} />
      {hasData && (
        <>
          <AdBanner />
          <AdMobileBanner />
        </>
      )}
      {/* Source/methodology attribution (CAMS Europe) — an E-E-A-T trust cue (K25). */}
      <p className="px-1 text-[11px] text-ink-dim">{ps(lang, "pollen.source")}</p>
      <Link href="/about" className="block px-1 py-1 text-[11px] text-ink-dim transition hover:text-ink-soft">{ps(lang, "common.freshness")}</Link>
    </div>
    </AdsAllowedProvider>
  );
}
