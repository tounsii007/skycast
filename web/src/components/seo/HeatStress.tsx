// Locale-aware heat-stress (Hitzestress) page body — rendered by /heat-stress/<…> and its
// /<lang>/ twins. Server component, ISR. Built on the Open-Meteo forecast fields: the apparent
// ("feels-like") temperature and the WET-BULB temperature, fused into a WBGT-near heat-stress
// level (0 none … 4 extreme). The hourly timeline is the hero; the level drives colour-coded
// status, the outlook and per-level health advice. All copy localized via ps().
import { svCityCopy } from "@/lib/seo/sv-city-copy";
import { ViewTitle } from "@/components/shell/ViewTitle";
import { dtf } from "@/lib/intl-cache";
import Link from "next/link";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { topCitiesOf } from "@/lib/db/seo";
import { citySecondaryIndexableLang } from "@/lib/seo/robots";
import { cityMoreForLinks } from "@/lib/seo/city-vertical-links";
import { localizedCountry, localizedCity } from "@/lib/place-i18n";
import { getHeatStressCached } from "@/lib/seo/heatstress-cached";
import { hasHeatStressData } from "@/lib/seo/data-quality";
import type { HeatStressLevel } from "@/lib/heatstress-server";
import { fmtNum, speedUnit } from "@/lib/units";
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
import { heatUi, aqiUi } from "@/lib/seo/seo-page-labels";
import { pp } from "@/lib/seo/pollen-product-locales";
import { heatVerdict } from "@/lib/seo/heat-guidance";
import type { AirVerdict } from "@/lib/seo/air-guidance";
import { heatPeakRelief } from "@/lib/seo/heat-relief";
import { TrendingUp, TrendingDown, HeartPulse, Footprints, Sun } from "lucide-react";
import { formatHours } from "@/lib/seo/tz-offset";
import { WeatherIcon } from "@/components/ui/WeatherIcon";
import { localizedCondition } from "@/lib/weather-codes";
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
import { heatStressSiteParagraph } from "@/lib/seo/heatstress-site-facts";
import { BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { dayColumnLabel } from "@/lib/day-column";
import type { City } from "@/lib/world-cities";
import { placeLabels } from "@/lib/seo/ld-place-labels";
import { wideRange, labelSep } from "@/lib/i18n-punctuation";

// Die drei Fragen der "Was das heisst"-Reihe, in der Reihenfolge, in der sie kippen. Die
// Beschriftungen kommen aus den Tabellen, die die Luftqualitaets- und die Pollenseite schon in
// allen 34 Sprachen fuellen — dieselbe Frage verdient dieselben Woerter, und kein neues Label.
const HEAT_GUIDANCE_ROWS = [
  { topic: "sensitive" as const, label: (l: PageLang) => aqiUi(l, "groupSensitive"), Icon: HeartPulse },
  { topic: "sport" as const, label: (l: PageLang) => aqiUi(l, "groupSport"), Icon: Footprints },
  { topic: "outdoor" as const, label: (l: PageLang) => pp(l, "doOutdoor"), Icon: Sun },
];
const HEAT_VERDICT_COLOR: Record<AirVerdict, string> = { ok: ACCENTS.good, limit: ACCENTS.warn, avoid: ACCENTS.bad };
const HEAT_VERDICT_KEY: Record<AirVerdict, "verdictOk" | "verdictLimit" | "verdictAvoid"> = { ok: "verdictOk", limit: "verdictLimit", avoid: "verdictAvoid" };

/** Level → accent (good → extreme), mirroring the status ramp in colors.ts. */
const LEVEL_ACCENT: Record<HeatStressLevel, string> = {
  0: ACCENTS.good,
  1: ACCENTS.mod,
  2: ACCENTS.warn,
  3: ACCENTS.bad,
  4: ACCENTS.extreme,
};

// `slug` (the requested segments) is still accepted for route parity but deliberately NOT read:
// every URL this page publishes about itself is derived from the RESOLVED `city`.
export async function HeatStress({ city, lang }: { city: City; lang: PageLang; slug: string[] }) {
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
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, `heatstress.${k}`, vars);
  const n = (v: number | null, digits = 0) => (v == null ? "—" : fmtNum(v, bcp, { maximumFractionDigits: digits }));
  const deg = (v: number | null, digits = 0) => (v == null ? "—" : `${n(v, digits)} °C`);
  const levelName = (lv: HeatStressLevel) => p(`level.${lv}`);
  // The level as the PREDICATE of "Heat stress in X is currently ___:" (summary, FAQ). Levels 1–4
  // fit as their lower-cased names ("moderate", "high"); level 0 did not — its name is the bare
  // "None"/"Kein"/"Aucun", which gave "Der Hitzestress in Marburg ist derzeit kein:" on every cool
  // day, i.e. on most pages most of the time. It takes an adjective of its own (levelPhrase.0,
  // agreeing with each template's subject noun: "vernachlässigbar", "незначительная" …).
  const levelPredicate = (lv: HeatStressLevel) => (lv === 0 ? p("levelPhrase.0") : levelName(lv).toLowerCase());

  const data = await getHeatStressCached(city.lat, city.lon);

  // ONE canonical path per render, built from the RESOLVED place: the breadcrumb leaf, the WebPage
  // @id/url and the Dataset url below all reuse this value. It was assembled from the REQUEST
  // segments before, so a superseded or mis-cased slug declared ITSELF canonical while the city
  // rung above it already named the resolved place. null ⇒ no publishable URL for this place in
  // this view; the url-bearing nodes are then dropped rather than aimed at a guess.
  const path = viewPagePath("heat-stress", city, prefix);

  if (!data || !hasHeatStressData(data)) {
    return (
      <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="pb-6">
        <ViewTitle view="heatstress" title={p("h1", { city: cityLabel, country: h1Land })} summary={p("unavailable")} />
      </div>
    );
  }

  const cur = data.current;
  const level = cur.level;
  const accent = LEVEL_ACCENT[level];

  const summary = p("summary", {
    city: cityName,
    level: levelPredicate(level),
    apparent: deg(cur.apparentC, 0),
    peak: deg(data.peakApparentC, 0),
  });

  // ── Hourly timeline window: from now across the next 24 h. ──────────────────
  const win = data.hours.slice(data.nowIndex, data.nowIndex + 24);
  const vals = win.flatMap((hh) => [hh.apparentC, hh.wetBulbC].filter((v): v is number => v != null));
  const yMin = vals.length ? Math.floor(Math.min(...vals) - 1) : 0;
  const yMax = vals.length ? Math.ceil(Math.max(...vals) + 1) : 40;
  const span = Math.max(1, yMax - yMin);
  const yOf = (v: number) => 100 - ((v - yMin) / span) * 100; // 0..100 within viewBox
  const xOf = (i: number) => (win.length > 1 ? (i / (win.length - 1)) * 100 : 50);

  const line = (pick: (hh: (typeof win)[number]) => number | null) =>
    win
      .map((hh, i) => ({ i, v: pick(hh) }))
      .filter((pt): pt is { i: number; v: number } => pt.v != null)
      .map((pt) => `${xOf(pt.i).toFixed(2)},${yOf(pt.v).toFixed(2)}`)
      .join(" ");
  const apparentLine = line((hh) => hh.apparentC);
  const wetBulbLine = line((hh) => hh.wetBulbC);

  // Die Nassthermometer-Schwellen der fuenf Stufen (23/25/28/32 °C), wie heatStressLevel sie zieht.
  const THRESHOLDS: Array<{ from: number; to: number; lv: HeatStressLevel }> = [
    { from: 23, to: 25, lv: 1 },
    { from: 25, to: 28, lv: 2 },
    { from: 28, to: 32, lv: 3 },
    { from: 32, to: 999, lv: 4 },
  ];
  // Die Schwellen als LINIEN statt als flaechige Baender.
  //
  // Befund 23.09.2026 in Dubai: die Baender sind Nassthermometer-Schwellen, die kraeftige rote
  // Linie ist die GEFUEHLTE Temperatur — 37 bis 43 °C. Die lag damit im obersten Band, also in
  // "extrem", waehrend die Karte darueber "Hoch" sagte. Ein Diagramm, das der eigenen Kachel
  // widerspricht, ist schlimmer als eines ohne Hintergrund. Die Schwellen gehoeren zur
  // gestrichelten Nassthermometer-Linie und stehen jetzt als duenne Marken in DEREN Farbe, mit
  // ihrem Wert am Rand; die Stufe je Stunde traegt das Band unter der Zeichnung.
  const refLines = THRESHOLDS.filter((b) => b.from > yMin && b.from < yMax).map((b) => ({ y: yOf(b.from), c: b.from, lv: b.lv }));

  // Wie viele Stunden ein Tag auf SEINER Stufe steht. "Sehr hoch" sagt, wie schlimm es wird;
  // erst die Dauer sagt, ob das eine Mittagsstunde ist oder der halbe Tag — und genau daran
  // haengt, ob man den Termin verschiebt. Die Stunden liegen vor (fuenf Tage, dieselbe Abfrage),
  // gezaehlt wird nach derselben Regel, die den Tag einstuft.
  const hoursAtDayLevel = new Map<string, number>();
  for (const hh of data.hours) {
    const d = hh.time.slice(0, 10);
    const day = data.days.find((x) => x.date === d);
    if (day && hh.level === day.level) hoursAtDayLevel.set(d, (hoursAtDayLevel.get(d) ?? 0) + 1);
  }

  // Spitze und Entspannung (siehe lib/seo/heat-relief): die beiden Angaben, die an einem heissen
  // Tag ueber den Tagesablauf entscheiden und bisher nirgends standen — der Hoechstwert nur im
  // Einleitungssatz und ohne Uhrzeit, die Entspannung gar nicht.
  const pr = heatPeakRelief(win);

  // Das Stundenband als Satz: zusammenhaengende Abschnitte gleicher Stufe mit ihrer Zeitspanne.
  // Farbe allein ist fuer einen Screenreader keine Auskunft, und der Satz steht ohnehin schon
  // in den Daten — er muss nur gebildet werden.
  const hm = (iso: string) => dtf(bcp, { hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
  const levelSpansText = (() => {
    const spans: Array<{ lv: HeatStressLevel; from: string; to: string }> = [];
    for (const hh of win) {
      const last = spans[spans.length - 1];
      if (last && last.lv === hh.level) last.to = hh.time;
      else spans.push({ lv: hh.level, from: hh.time, to: hh.time });
    }
    return spans.map((sp) => `${levelName(sp.lv)}${labelSep(lang)}${wideRange(hm(sp.from), hm(sp.to), lang)}`).join(". ");
  })();

  const scrubCols: ScrubCol[] = win.map((hh, i) => ({
    xPct: xOf(i),
    yPct: hh.apparentC != null ? yOf(hh.apparentC) : undefined,
    accent: LEVEL_ACCENT[hh.level],
    content: {
      label: dtf(bcp, { hour: "2-digit", minute: "2-digit" }).format(new Date(hh.time)),
      value: deg(hh.apparentC, 0),
      sub: `${hh.weatherCode != null ? `${localizedCondition(hh.weatherCode, lang)} · ` : ""}${levelName(hh.level)}${hh.wetBulbC != null ? ` · ${p("wetBulb")} ${deg(hh.wetBulbC, 0)}` : ""}`,
      accent: LEVEL_ACCENT[hh.level],
    },
  }));

  // Cross-links: this country's other cities' heat-stress pages.
  // Only link siblings/cross-verticals that are indexable (50k gate); wider fetch keeps the
  // country strip full for small countries. Same predicate gates the same-city cross-vertical chips.
  const secondaryIndexable = citySecondaryIndexableLang(city, lang);
  const others = (await topCitiesOf(city.countryCode, 24)).filter((c) => c.name.toLowerCase() !== city.name.toLowerCase()).filter((c) => citySecondaryIndexableLang(c, lang)).slice(0, 12);
  // Built ONCE and reused by the breadcrumb crumb below, which rebuilt it: cityPath() costs
  // 13.1 us per call (a fresh Intl.DisplayNames per country slug; node 25, measured 30.08.2026).
  const weatherHref = `${prefix}${cityPath(city)}`;
  const updatedIso = new Date().toISOString();

  // The survivability limit the answer above cites, and today's peak against it. Kept next to the
  // FAQ so the two can never drift apart.
  const WET_BULB_LIMIT_C = 35;
  const wetVals = win.map((hh) => hh.wetBulbC).filter((v): v is number => v != null);
  const peakWet = wetVals.length ? Math.max(...wetVals) : null;

  // How far this place actually walks UP the scale the third answer describes in the abstract.
  // The chart draws the bands; no sentence counts the hours, and "none through moderate, high and
  // very high to extreme" is the same 56 words under all 60,000 cities without them.
  const reach = (() => {
    if (win.length < 6) return null;
    const top = win.reduce<HeatStressLevel>((a, hh) => (hh.level > a ? hh.level : a), 0);
    return { level: top, hours: win.filter((hh) => hh.level === top).length };
  })();

  // What is true of THIS place rather than of heat-stress pages in general — how much
  // evaporative room the air leaves, whether the night gives the load back, when the muggiest
  // hour falls, whether the forecast days resemble each other, and what the sky is contributing.
  // Measured 29.08.2026, 76 % of a heat-stress page stood word for word on every other one.
  // Silent on every tile value, and on the two pairs the FAQ answers already own: the wet-bulb
  // PEAK with its distance from 35 °C, and a level name with an hour count.
  // See lib/seo/heatstress-site-facts.
  const siteStory = heatStressSiteParagraph(lang as PageLang, {
    name: cityName,
    hours: data.hours,
    days: data.days,
    nowIndex: data.nowIndex,
  });

  const faqs = [
    { q: p("faqQ1", { city: cityName }), a: p("faqA1", { city: cityName, level: levelPredicate(level), apparent: deg(cur.apparentC, 0) }) },
    {
      q: p("faqQ2"),
      // The definition of the wet-bulb temperature is the same everywhere and stays so; what is
      // NOT the same is how close this place gets to the 35 °C limit the answer names. Measured
      // 26.08.2026 this answer was 55 words with no placeholder at all — identical under every
      // one of the 60,000 city pages, the same shape /wind-energy's height answer had.
      a: peakWet != null && peakWet < WET_BULB_LIMIT_C
        ? `${p("faqA2")} ${p("faqA2Site", { city: cityName, wet: deg(peakWet, 0), gap: deg(WET_BULB_LIMIT_C - peakWet, 0) })}`
        : p("faqA2"),
    },
    {
      q: p("faqQ3", { city: cityName }),
      a: reach
        ? `${p("faqA3", { city: cityName })} ${p("faqA3Site", { level: levelName(reach.level).toLowerCase(), hours: formatHours(reach.hours, bcp) })}`
        : p("faqA3", { city: cityName }),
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
      variables: dsVars(lang, ["Apparent temperature (°C)", "Wet-bulb temperature (°C)", "Relative humidity (%)", "Heat-stress level (0–4)", "UV index"]),
      dateModified: updatedIso,
      inLanguage: bcp,
    }) : null,
    faqLd(faqs),
  ]);

  // Evergreen, per-place context (place-sun-geometry.ts) — see city-vertical-context.ts.
  const sunContext = cityVerticalContext("heat", lang as never, city);
  // Deutscher Zusatzabsatz, nur für deutsche Orte auf der deutschen Fassung dieser Seite
  // (lib/seo/de-city-copy). Gibt überall sonst undefined zurück; ViewProse verwirft das.
  const deContext = deCityCopy("heat", lang, city);
  // Dansk afsnit, kun for danske steder paa den danske udgave af denne side
  // (lib/seo/da-city-copy). Overalt ellers undefined, og ViewProse kasserer det.
  const daContext = daCityCopy("heat", lang, city);
  // Alpenraum-Zusatzabsatz fuer die Schweiz, Oesterreich und Liechtenstein (lib/seo/alpine-city-copy):
  // Deutsch fuer alle drei, Franzoesisch nur fuer die Schweiz. Die drei fallen durch das deutsche
  // Tor (verlangt DE) wie durch das franzoesische (verlangt FR); hier bekommen sie ihren eigenen.
  // Ueberall sonst undefined, und ViewProse verwirft das.
  const alpineContext = alpineCityCopy("heat", lang, city);
  // English extra paragraph, only for US places on the English version of
  // this page (lib/seo/us-city-copy). Undefined everywhere else, and the
  // caller drops that, so at worst a paragraph is missing.
  const usContext = usCityCopy("heat", lang, city);
  // English paragraph for UK places on the English version of this page only
  // (lib/seo/gb-city-copy). It speaks this view's own MEASURED BRITISH product word, which is
  // not always the American one — "rain radar" rather than "radar", birch and grass rather
  // than ragweed, fourteen days rather than ten — and it names the county and the nation, which
  // every competitor title carries and ours carried nowhere. Undefined everywhere else,
  // including London, which capital-city-copy already owns, and the caller drops that.
  const gbContext = gbCityCopy("heat", lang, city);
  // English paragraph for the world's capitals and the curated world cities, on the English
  // version of this page only (lib/seo/capital-city-copy). It speaks this view's own measured
  // English product word and names the country, which Trends ranks as a primary query modifier
  // ("portugal lisbon weather" at 100). Undefined everywhere else — including US places, which
  // us-city-copy above already owns — and ViewProse drops that.
  const capContext = capitalCityCopy("heat", lang, city);
  // And the same for Egypt, Libya, Mauritania and Western Sahara, on the English page: the
  // paragraph names the governorate or district — which every competitor carries in its title
  // and which appears nowhere on our pages — and the word this view actually owns. The gate is
  // English PLUS one of those four countries, so it cannot fire anywhere else, and the capital
  // layer above keeps Cairo, Tripoli, Nouakchott and Laayoune. See lib/seo/nafrica-en-city-copy.
  const naContext = naCityCopy("heat", lang, city);
  // And the same for Australian places on the English version of this page
  // (lib/seo/au-city-copy). It speaks this view's own MEASURED AUSTRALIAN product word —
  // "bushfire" rather than "wildfire", "flood map", "rain radar" and its loop, "UV rating",
  // "rainfall totals" — and names the state, which every national competitor's title carries
  // and ours carried nowhere. Undefined everywhere else, including the capitals layer's own
  // places, which now refuses Australia; ViewProse drops undefined.
  const auContext = auCityCopy("heat", lang, city);
  // Paragraphe français, uniquement pour les communes françaises sur la version
  // française de cette page (lib/seo/fr-city-copy). undefined partout ailleurs, et
  // l'appelant l'écarte, donc au pire il manque un paragraphe.
  const frContext = frCityCopy("heat", lang, city);
  // Et le paragraphe français des villes du Maghreb, même porte et même raison : langue `fr`
  // ET Maroc, Algérie ou Tunisie. Il nomme la région, la wilaya ou le gouvernorat — l'entité
  // par laquelle ce marché trie ses lieux — et le mot propre à cette vue. Voir
  // lib/seo/maghreb-city-copy. Les deux portes françaises sont disjointes par construction :
  // fr-city-copy exige un territoire français, celle-ci les exclut.
  const maghrebContext = maghrebCityCopy("heat", lang, city);
  const ptContext = ptCityCopy("heat", lang, city);
  const brContext = brCityCopy("heat", lang, city);
  const lusoContext = lusoCityCopy("heat", lang, city);
  // E lo stesso per le localita italiane sulla versione italiana: il paragrafo nomina la
  // regione — l'entita con cui il mercato italiano ordina i luoghi — e parla la parola
  // italiana misurata di questa vista. Vedi lib/seo/it-city-copy.
  const itContext = itCityCopy("heat", lang, city);
  // Nederlandse alinea, uitsluitend voor plaatsen in Nederland op de Nederlandse versie
  // van deze pagina (lib/seo/nl-city-copy). Overal elders undefined, en de aanroeper laat
  // haar dan weg — in het slechtste geval ontbreekt er dus een alinea.
  const nlContext = nlCityCopy("heat", lang, city);
  // Polski akapit, wyłącznie dla polskich miejscowości na polskiej wersji tej strony
  // (lib/seo/pl-city-copy). Wszędzie indziej undefined, a wywołujący wtedy go pomija — w
  // najgorszym razie brakuje więc akapitu, nigdy nie pojawia się akapit błędny.
  const plContext = plCityCopy("heat", lang, city);
  // Finnischer Absatz, nur fuer finnische Orte auf der finnischen Fassung dieser Seite
  // (lib/seo/fi-city-copy). Die gemeinsame finnische Reihe sagt „16 päivän ennuste" — ein
  // Horizontwort, das in NULL von 199 gemessenen Autovervollstaendigungslisten vorkommt;
  // gesucht werden 10 vrk und 15 vrk. undefined ueberall sonst, und ViewProse verwirft das.
  const fiContext = fiCityCopy("heat", lang, city);
  // Y el párrafo español para los municipios españoles, con la misma puerta: lengua `es`
  // Y país ES. Fuera de ahí devuelve undefined y ViewProse lo descarta.
  const esContext = esCityCopy("heat", lang, city);
  // Japanischer Absatz, nur fuer japanische Orte auf der japanischen Fassung
  // (lib/seo/ja-city-copy). Die gemeinsame Vorlage sagte 16日間 — ein Fenster, das in
  // NULL von 132 gemessenen Autovervollstaendigungslisten vorkommt. undefined
  // ueberall sonst, und ViewProse verwirft das.
  const jaContext = jaCityCopy("heat", lang, city);
  // Και το ίδιο για τους ελληνικούς τόπους στην ελληνική έκδοση. Η παράγραφος ηλιακής
  // γεωμετρίας βγαίνει από το γεωγραφικό πλάτος ΜΟΝΟ, άρα δύο πόλεις στον ίδιο παράλληλο
  // έμπαιναν στα αποτελέσματα με την ίδια περίοδο και χωρίς καμία ελληνική λέξη του
  // αντικειμένου. Ο νομός, ο τύπος κλίματος και η λέξη της όψης μπαίνουν από εδώ.
  // undefined σε κάθε άλλη γλώσσα και κάθε άλλη χώρα. Δες lib/seo/el-city-copy.
  const elContext = elCityCopy("heat", lang, city);
  // Und der russische Absatz fuer russische Orte auf der russischen Fassung. Derselbe
  // Grund wie bei den Schwesterschichten und ein eigener dazu: der sonnengeometrische
  // Absatz kommt aus dem BREITENGRAD allein, und 767 von 813 russischen Seiten druckten
  // ihren Ortsnamen ueberdies LATEINISCH. Tor: Sprache `ru` UND Land RU. Siehe
  // lib/seo/ru-city-copy; ueberall sonst undefined, und ViewProse verwirft das.
  const ruContext = ruCityCopy("heat", lang, city);
  // Och den svenska paragrafen, för svenska orter på den svenska versionen av den här sidan
  // (lib/seo/sv-city-copy). Den talar vyns egna MÄTTA svenska produktord — `regnradar`,
  // `pollenprognos` med björkens årscykel i stället för en uppräkning av datalagren,
  // i stället för `klimat`, `soltimmar` med december som det ord marknaden faktiskt lägger
  // till — och den nämner LÄNET, som varje svensk konkurrent bär och som våra sidor inte
  // nämnde någonstans i löpande text. undefined överallt annars, Finland och Åland
  // inräknade, och ViewProse kastar bort det.
  const svContext = svCityCopy("heat", lang, city);
  // Ve Turk yerlerinin Turkce sayfasi. Bu gorunumler bugune kadar enlemden turetilmis
  // ORTAK bir paragrafi tasiyordu — iki sayisi degismis ayni cumle. undefined her baska
  // dil ve ulkede atlanir. Bkz. lib/seo/tr-city-copy.
  const trContext = trCityCopy("heat", lang, city);

  return (
    <AdsAllowedProvider value={secondaryIndexable}>
    <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="space-y-4 pb-6">
      <SetPagePlace name={city.name} countryCode={city.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="crumb-link">{ps(lang, "common.weatherForecast")}</Link>
        <span className="mx-1.5">/</span>
        <Link href={weatherHref} className="crumb-link">{cityName}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{p("breadcrumb")}</span>
      </nav>

      <ViewHero view="heatstress" title={p("h1", { city: cityLabel, country: h1Land })} summary={summary} />

      {/* ── Now: heat-stress status ─────────────────────────────────────────── */}
      <section className="rounded-3xl glass p-5" aria-labelledby="heat-stress-now-heading">
        <h2 id="heat-stress-now-heading" className="mb-4 text-sm font-semibold text-ink">{p("nowHeading")}</h2>
        {/* Zwei Spalten auch am Telefon, wie "Heute" auf Uebersicht und Wetterseite — vorher
            stand jede Kachel einzeln in voller Breite untereinander (22.09.2026). */}
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {/* Big status tile — heat-stress level, colour-coded. */}
          <div
            className="metric-tile col-span-2 flex flex-col justify-between px-4 py-3.5 lg:col-span-1"
            style={{ background: tint(accent, 14), boxShadow: `inset 0 0 0 1px ${tint(accent, 40)}` }}
          >
            <div className="text-[11px] font-medium text-ink-dim">{p("levelLabel")}</div>
            <div className="mt-1 text-2xl font-semibold leading-tight" style={{ color: accent }}>{levelName(level)}</div>
            <div className="mt-1 flex items-center gap-1.5" aria-hidden>
              {([0, 1, 2, 3, 4] as HeatStressLevel[]).map((lv) => (
                <span key={lv} className="h-1.5 flex-1 rounded-full" style={{ background: lv <= level ? LEVEL_ACCENT[lv] : tint(ACCENTS.good, 12) }} />
              ))}
            </div>
          </div>
          <HoverTip className="block" ariaLabel={`${p("apparent")}${labelSep(lang)}${deg(cur.apparentC, 0)} · ${p("airTemp")}${labelSep(lang)}${deg(cur.tempC, 0)}`} tip={{ label: p("apparent"), value: deg(cur.apparentC, 0), sub: p("apparentNote"), accent }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[11px] font-medium text-ink-dim">{p("apparent")}</div>
              <div className="tnum mt-1 text-2xl font-semibold text-ink">{n(cur.apparentC, 0)}<span className="text-sm">°</span></div>
              <div className="mt-0.5 text-[11px] text-ink-dim">{p("airTemp")}{labelSep(lang)}{deg(cur.tempC, 0)}</div>
            </div>
          </HoverTip>
          <HoverTip className="block" ariaLabel={`${p("wetBulb")}${labelSep(lang)}${deg(cur.wetBulbC, 0)} · ${p("wetBulbNote")}`} tip={{ label: p("wetBulb"), value: deg(cur.wetBulbC, 0), sub: p("wetBulbNote"), accent: ACCENTS.info }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[11px] font-medium text-ink-dim">{p("wetBulb")}</div>
              <div className="tnum mt-1 text-2xl font-semibold text-ink">{n(cur.wetBulbC, 0)}<span className="text-sm">°</span></div>
              <div className="mt-0.5 text-[11px] text-ink-dim">{p("wetBulbNote")}</div>
            </div>
          </HoverTip>
          <div className="metric-tile col-span-2 px-3.5 py-3 lg:col-span-1">
            <div className="text-[11px] font-medium text-ink-dim">{p("humidity")}</div>
            <div className="tnum mt-1 text-2xl font-semibold text-ink">{n(cur.humidity)} <span className="text-xs font-normal text-ink-dim">%</span></div>
            <div className="mt-0.5 text-[11px] text-ink-dim">{cur.windKmh != null ? `${p("wind")}${labelSep(lang)}${n(cur.windKmh)} ${speedUnit("metric", lang)}` : ""}</div>
          </div>
        </div>
        {/* Spitze und Entspannung als Chips: die Kacheln sagen, wie es JETZT ist — diese Zeile
            sagt, was der Tag noch vorhat. Die Spitze nur, wenn sie noch kommt; die Entspannung
            nur, wenn sie im Fenster liegt. */}
        {(pr.peak || pr.relief) && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {pr.peak && (
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
                style={{ background: tint(LEVEL_ACCENT[pr.peak.level], 14), color: LEVEL_ACCENT[pr.peak.level] }}
              >
                <TrendingUp className="size-3.5 shrink-0" aria-hidden="true" />
                {heatUi(lang, "peakToday")}
                <span className="tnum">{deg(pr.peak.apparentC, 0)}</span>
                <span className="font-medium opacity-80 tnum">{hm(pr.peak.time)}</span>
              </span>
            )}
            {pr.relief && (
              <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold" style={{ background: tint(LEVEL_ACCENT[pr.relief.level], 14), color: LEVEL_ACCENT[pr.relief.level] }}>
                <TrendingDown className="size-3.5 shrink-0" aria-hidden="true" />
                <span className="tnum">{heatUi(lang, "reliefFrom").replace("{time}", hm(pr.relief.time))}</span>
                <span className="font-medium opacity-80">{levelName(pr.relief.level)}</span>
              </span>
            )}
          </div>
        )}

        {/* Health advice for the current level. */}
        <p className="mt-4 rounded-2xl px-4 py-3 text-[13px] leading-relaxed text-ink-soft" style={{ background: tint(accent, 10) }}>
          <span className="font-semibold" style={{ color: accent }}>{levelName(level)}.</span>{" "}
          {p(`advice.${level}`)}
        </p>

        {/* "Was das heisst": die drei Fragen hinter dem Satz, einzeln beantwortet und einzeln
            abgestuft (lib/seo/heat-guidance). Dieselben Kacheln wie auf der Luftqualitaetsseite —
            und bewusst dieselben Woerter, die dort schon in 34 Sprachen stehen. */}
        <h3 className="mb-2 mt-4 text-[11px] font-medium text-ink-dim">{aqiUi(lang, "guidance")}</h3>
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {HEAT_GUIDANCE_ROWS.map(({ topic, label, Icon }) => {
            const v = heatVerdict(topic, level);
            const c = HEAT_VERDICT_COLOR[v];
            return (
              <li key={topic} className="metric-tile flex items-center gap-3 px-3.5 py-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-xl" style={{ background: tint(c, 13) }}>
                  <Icon className="size-4" style={{ color: c }} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[11px] font-medium text-ink-dim">{label(lang)}</span>
                  <span className="block text-sm font-semibold" style={{ color: c }}>{aqiUi(lang, HEAT_VERDICT_KEY[v])}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ── Hourly heat-stress timeline (the hero) ──────────────────────────── */}
      {win.length >= 4 && (apparentLine || wetBulbLine) && (
        <section className="rounded-3xl glass p-5" aria-labelledby="heat-stress-timeline-heading">
          <h2 id="heat-stress-timeline-heading" className="mb-1 text-sm font-semibold text-ink">{p("timelineHeading")}</h2>
          <p className="mb-4 text-[12px] leading-relaxed text-ink-dim">{p("timelineNote")}</p>
          <ScrubOverlay ariaLabel={p("timelineHeading")} cols={scrubCols}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="block h-40 w-full overflow-visible" role="presentation">
              {/* Wet-bulb line (secondary). */}
              {wetBulbLine && (
                <polyline points={wetBulbLine} fill="none" stroke={ACCENTS.info} strokeWidth="1.4" strokeDasharray="3 2.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" opacity="0.8" />
              )}
              {/* Apparent-temperature line (primary). */}
              {apparentLine && (
                <polyline points={apparentLine} fill="none" stroke={ACCENTS.hot} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              )}
            </svg>
            {/* Die Schwellenmarken liegen als HTML ueber der Zeichnung: das SVG skaliert
                ungleichmaessig (preserveAspectRatio="none"), ein Strichmuster darin waere in die
                Breite gezogen. Farbe und Beschriftung binden sie an die Nassthermometer-Linie. */}
            {refLines.map((r) => (
              <div key={r.c} aria-hidden="true" className="pointer-events-none absolute inset-x-0" style={{ top: `${r.y}%` }}>
                <div className="h-px w-full" style={{ background: `repeating-linear-gradient(to right, ${LEVEL_ACCENT[r.lv]} 0 4px, transparent 4px 9px)`, opacity: 0.5 }} />
                <span className="absolute -top-3.5 right-0 rounded-sm bg-menu px-1 text-[9px] font-bold tnum" style={{ color: LEVEL_ACCENT[r.lv] }}>{deg(r.c, 0)}</span>
              </div>
            ))}
          </ScrubOverlay>

          {/* Das Stundenband: die Stufe JEDER Stunde in ihrer Farbe, nach derselben Regel, die
              auch die Kachel oben einstuft. Es beantwortet die Frage, die die Linien offenlassen
              — wann kippt es, und wie lange bleibt es dort. Die aktuelle Stunde traegt einen
              Ring, die heisseste eine Marke. */}
          <div className="mt-2 flex gap-px overflow-hidden rounded-full" dir="ltr" aria-hidden="true">
            {win.map((hh, i) => (
              <span
                key={hh.time}
                className={`h-2 flex-1 ${i === 0 ? "ring-1 ring-ink/40" : ""}`}
                style={{ background: LEVEL_ACCENT[hh.level], opacity: hh.level === 0 ? 0.35 : 1 }}
                title={`${dtf(bcp, { hour: "2-digit", minute: "2-digit" }).format(new Date(hh.time))} · ${levelName(hh.level)}`}
              />
            ))}
          </div>
          {/* Dieselbe Auskunft als Satz — eine Farbreihe allein ist fuer einen Screenreader nichts. */}
          <p className="sr-only">{levelSpansText}</p>
          {/* Sky-context strip: WMO weather icon every 3rd hour, aligned under the timeline. */}
          <div className="mt-2 flex justify-between gap-0.5" dir="ltr" aria-hidden>
            {win.map((hh, i) => (
              <div key={hh.time} className="flex flex-1 flex-col items-center gap-0.5">
                {i % 3 === 0 && hh.weatherCode != null ? (
                  <>
                    <WeatherIcon code={hh.weatherCode} isDay={hh.isDay} className="size-3.5 text-ink-soft" strokeWidth={1.6} />
                    <span className="tnum text-[10px] text-ink-dim">{dtf(bcp, { hour: "2-digit" }).format(new Date(hh.time))}</span>
                  </>
                ) : null}
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-ink-dim">
            <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-4 rounded" style={{ background: ACCENTS.hot }} /> {p("apparent")}</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-4 rounded" style={{ background: ACCENTS.info }} /> {p("wetBulb")}</span>
            <span className="inline-flex items-center gap-1.5"><WeatherIcon code={0} isDay className="size-3 text-ink-dim" strokeWidth={1.6} /> {p("skyLabel")}</span>
            <span className="tnum">{wideRange(deg(yMin, 0), deg(yMax, 0), lang)}</span>
          </div>
        </section>
      )}

      <AdInArticle />

      {/* ── 5-day heat-stress outlook (daily maxima) ────────────────────────── */}
      {data.days.length >= 2 && (
        <section className="rounded-3xl glass p-5" aria-labelledby="heat-stress-outlook-heading">
          <h2 id="heat-stress-outlook-heading" className="mb-4 text-sm font-semibold text-ink">{p("outlookHeading")}</h2>
          <ScrubOverlay
            ariaLabel={p("outlookHeading")}
            cols={data.days.map((d, i) => ({
              xPct: ((i + 0.5) / data.days.length) * 100,
              accent: LEVEL_ACCENT[d.level],
              content: {
                label: dtf(bcp, { weekday: "short" }).format(new Date(`${d.date}T12:00:00`)),
                value: deg(d.apparentMaxC, 0),
                sub: `${levelName(d.level)}${(hoursAtDayLevel.get(d.date) ?? 0) > 1 ? ` · ${formatHours(hoursAtDayLevel.get(d.date) as number, bcp)}` : ""}${d.uvMax != null ? ` · UV ${n(d.uvMax, 0)}` : ""}`,
                accent: LEVEL_ACCENT[d.level],
              },
            }))}
          >
            <div className="flex items-end justify-between gap-2" dir="ltr">
              {data.days.map((d) => {
                const app = d.apparentMaxC ?? 0;
                const maxApp = Math.max(1, ...data.days.map((x) => x.apparentMaxC ?? 0));
                const acc = LEVEL_ACCENT[d.level];
                return (
                  <div key={d.date} className="flex flex-1 flex-col items-center gap-1.5">
                    <span className="tnum text-[11px] font-semibold text-ink">{n(d.apparentMaxC, 0)}°</span>
                    <div className="flex h-24 w-full items-end justify-center">
                      <div className="w-full max-w-[2.25rem] rounded-t-md" style={{ height: `${Math.max(6, (app / maxApp) * 100)}%`, background: `linear-gradient(to top, ${acc}, ${tint(acc, 45)})` }} />
                    </div>
                    <span className="text-[10px] font-medium capitalize text-ink-soft">{dayColumnLabel(d.date, bcp)}</span>
                    <span className="text-[10px]" style={{ color: acc }}>{levelName(d.level)}</span>
                    {/* Die Dauer nur, wo sie etwas aendert: bei Stufe 0 gibt es nichts zu
                        zaehlen, und eine einzelne Stunde nennt schon der Balken. */}
                    {d.level > 0 && (hoursAtDayLevel.get(d.date) ?? 0) > 1 && (
                      <span className="tnum text-[10px] text-ink-dim">{formatHours(hoursAtDayLevel.get(d.date) as number, bcp)}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </ScrubOverlay>
          <div className="mt-2 text-[10px] text-ink-dim">{p("outlookNote")}</div>
        </section>
      )}

      {/* ── Weiter erkunden: Ansichten dieser Stadt, dieselbe Ansicht anderswo ─── */}
      <ExploreMore heading={ps(lang, "common.exploreMore")}>
        <ExploreGroup label={ps(lang, "common.moreFor", { city: cityName })}>
          {cityMoreForLinks(city, lang, "heatstress").map((l) => (
            <Link key={l.view} href={l.href} className="chip">{l.label}</Link>
          ))}
        </ExploreGroup>
        {others.length > 0 && (
          <ExploreGroup label={`${p("breadcrumb")} · ${country}`}>
            {others.map((c) => (
              <Link key={c.name} href={`${prefix}${cityPath(c).replace("/weather/", "/heat-stress/")}`} className="chip-icon">
                <Flag code={city.countryCode} className="-ms-0.5" />
                {localizedCity(c.name, lang, c.countryCode)}
              </Link>
            ))}
          </ExploreGroup>
        )}
        <WorldViewStrip lang={lang} view="heat-stress" heading={ps(lang, "common.worldwide")} prefix={prefix} asGroup />
      </ExploreMore>



      {/* This place's own paragraphs, moved here from under the hero (v1.26.11): see ViewProse. */}
      <ViewProse paragraphs={[siteStory, sunContext, deContext, alpineContext, usContext, gbContext, frContext, maghrebContext, ptContext, brContext, lusoContext, capContext, naContext, auContext, nlContext, plContext, fiContext, itContext, esContext, jaContext, elContext, ruContext, svContext, trContext, daContext]} />
      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <p className="px-1 text-[11px] leading-relaxed text-ink-dim">{p("source")}</p>
      <Link href={`${prefix}/about`} className="block px-1 py-1 text-[11px] text-ink-dim transition hover:text-ink-soft">{ps(lang, "common.freshness")}</Link>
    </div>
    </AdsAllowedProvider>
  );
}
