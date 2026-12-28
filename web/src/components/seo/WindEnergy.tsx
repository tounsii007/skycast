// Locale-aware wind-energy weather page body — rendered by /wind-energy/<…> and its /<lang>/ twins.
// Server component, ISR. Built on the Open-Meteo forecast API's HUB-HEIGHT wind fields: wind speed
// and direction at 10/80/120/180 m. Wind grows with height (boundary-layer shear), which is why
// turbines are tall — so a vertical wind profile plus a generic onshore turbine power curve turns
// the raw wind into a capacity-factor estimate for a modern turbine. All copy localized.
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
import { getWindEnergyCached } from "@/lib/seo/wind-energy-cached";
import { capacityFactor } from "@/lib/wind-energy-server";
import { ArrowRight, Wind } from "lucide-react";
import { hasWindEnergyData } from "@/lib/seo/data-quality";
import { compass, fmtNum, speedUnit } from "@/lib/units";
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
import { aqiUi } from "@/lib/seo/seo-page-labels";
import { HourlyBarStrip, type HourBar } from "@/components/seo/HourlyBarStrip";
import { formatHours } from "@/lib/seo/tz-offset";
import { wideRange, labelSep } from "@/lib/i18n-punctuation";
import { ViewHero } from "@/components/seo/ViewHero";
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
import { BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { dayColumnLabel } from "@/lib/day-column";
import { windSiteParagraph } from "@/lib/seo/wind-site-facts";
import type { City } from "@/lib/world-cities";
import { placeLabels } from "@/lib/seo/ld-place-labels";
import { isRetiredView } from "@/lib/seo/retired-views";

// Die drei Kennpunkte der Leistungskurve, an ihren Windgeschwindigkeiten (m/s) — dieselben
// Werte, mit denen capacityFactor() rechnet (V_IN 3, V_RATED 12, V_OUT 25).
const CURVE_MARKS = [
  { v: 3, key: "powerCurveCutIn", color: ACCENTS.info },
  { v: 12, key: "powerCurveRated", color: ACCENTS.good },
  { v: 25, key: "powerCurveCutOut", color: ACCENTS.bad },
] as const;

/** Capacity-factor → generation-rating key + accent colour. Storm shutdown (wind ≥ cut-out) is its
 *  own state because the capacity factor there is 0 for the opposite reason to a calm. */
function genRating(cf: number | null, hubWindKmh: number | null): { key: string; accent: string } | null {
  if (hubWindKmh != null && hubWindKmh / 3.6 >= 25) return { key: "shutdown", accent: ACCENTS.bad };
  if (cf == null) return null;
  if (cf < 0.15) return { key: "low", accent: ACCENTS.info };
  if (cf < 0.45) return { key: "moderate", accent: ACCENTS.teal };
  if (cf < 0.8) return { key: "strong", accent: ACCENTS.good };
  return { key: "excellent", accent: ACCENTS.good };
}

// `slug` (the requested segments) is still accepted for route parity but deliberately NOT read:
// every URL this page publishes about itself is derived from the RESOLVED `city`.
export async function WindEnergy({ city, lang }: { city: City; lang: PageLang; slug: string[] }) {
  const bcp = BCP47[lang];
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  const cityName = localizedCity(city.name, lang, city.countryCode);
  // Same-name places carry their region in the HEADING here too, exactly as the /weather page
  // does — "UV Index in Friedberg" is as ambiguous as "Weather in Friedberg" was.
  const cityLabel = cityLabelWithRegion(cityName, city, lang);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, `windenergy.${k}`, vars);
  const n = (v: number | null, digits = 0) => (v == null ? "—" : fmtNum(v, bcp, { maximumFractionDigits: digits }));
  const pct = (v: number | null) => (v == null ? "—" : `${Math.round(v * 100)}%`);
  const kmh = (v: number | null) => (v == null ? "—" : `${fmtNum(v, bcp, { maximumFractionDigits: 0 })} ${speedUnit("metric", lang)}`);

  const data = await getWindEnergyCached(city.lat, city.lon);

  // ONE canonical path per render, built from the RESOLVED place: the breadcrumb leaf, the WebPage
  // @id/url and the Dataset url below all reuse this value. It was assembled from the REQUEST
  // segments before, so a superseded or mis-cased slug declared ITSELF canonical while the city
  // rung above it already named the resolved place. null ⇒ no publishable URL for this place in
  // this view; the url-bearing nodes are then dropped rather than aimed at a guess.
  const path = viewPagePath("wind-energy", city, prefix);

  if (!data || !hasWindEnergyData(data)) {
    return (
      <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="pb-6">
        <ViewTitle view="windenergy" title={p("h1", { city: cityLabel, country })} summary={p("unavailable")} examplePlace={{ latitude: city.lat, longitude: city.lon, timezone: city.timezone }} />
      </div>
    );
  }

  const cur = data.current;
  const rating = genRating(cur.capacityFactor, cur.hubWindKmh);
  const ratingLabel = rating ? p(`rating.${rating.key}`) : "—";

  // Vertical wind profile: ascending height. The bar length encodes wind speed so the shear
  // (faster with height) is obvious at a glance.
  const bands = data.levels.slice().sort((a, b) => a.heightM - b.heightM);
  const maxWind = Math.max(1, ...bands.map((b) => b.windKmh ?? 0));

  const summary = p("summary", {
    hub: kmh(cur.hubWindKmh),
    height: `${data.hubHeightM} m`,
    cf: pct(cur.capacityFactor),
  });

  // What is true of THIS site rather than of wind pages in general — shear against the 10 m wind,
  // elevation, whether the week has one wind or several, how far output swings. Measured
  // 26.08.2026, 82 % of a wind-energy page stood word for word on every other one; this is the
  // part that does not. See lib/seo/wind-site-facts.
  const siteStory = windSiteParagraph(lang as PageLang, {
    name: cityName,
    elevationM: data.elevationM,
    hubHeightM: data.hubHeightM,
    hubWindKmh: cur.hubWindKmh,
    surfaceWindKmh: cur.surfaceWindKmh,
    dayDirections: data.days.map((d) => d.windDirDominant),
    dayCapacity: data.days.map((d) => d.capacityFactorMean),
  });

  // Scherungsgewinn: was dieselbe Luft unten und auf Nabenhoehe hergibt.
  const shearGain = (() => {
    const low = bands.find((b) => b.heightM === 10) ?? bands[0];
    const hub = bands.find((b) => b.heightM === data.hubHeightM);
    if (!low || !hub || low.heightM === hub.heightM) return null;
    const lowCf = capacityFactor(low.windKmh);
    const hubCf = capacityFactor(hub.windKmh);
    if (lowCf == null || hubCf == null) return null;
    return {
      lowM: low.heightM, hubM: hub.heightM,
      lowCf: pct(lowCf), hubCf: pct(hubCf),
      lowColor: genRating(lowCf, low.windKmh)?.accent ?? ACCENTS.info,
      hubColor: genRating(hubCf, hub.windKmh)?.accent ?? ACCENTS.teal,
    };
  })();

  // ── Der Ertragsverlauf der naechsten 24 Stunden ─────────────────────────────────────────────
  // data.hours liegt seit jeher im Datensatz — mit fertigem Kapazitaetsfaktor je Stunde — und
  // wurde von dieser Ansicht NIE gezeichnet. Stattdessen war die Leistungskurve die
  // Heldengrafik, und die ist auf allen 60.000 Stadtseiten dieselbe Linie; ortsabhaengig war
  // daran nur der Punkt darauf. Der Verlauf hier ist das Gegenteil: er gehoert diesem Ort.
  const hourWin = data.hours.slice(data.nowIndex, data.nowIndex + 24);
  const hm = (iso: string) => dtf(bcp, { hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
  const hourBars: HourBar[] = hourWin.map((h) => {
    const cf = h.capacityFactor ?? 0;
    const r = genRating(h.capacityFactor, h.hubWindKmh);
    return {
      t: h.time,
      // Mindesthoehe 3 %: eine Flaute ist ein Wert, kein Loch in der Reihe.
      pct: Math.max(3, Math.round(cf * 100)),
      color: r?.accent ?? ACCENTS.info,
      label: `${hm(h.time)} · ${pct(h.capacityFactor)} · ${kmh(h.hubWindKmh)}`,
    };
  });
  // Die drei Zahlen, die einen Betreiber interessieren: wie viele Stunden tragen, wie viele
  // liegen brach, und steht eine Sturmabschaltung an. Alle drei aus derselben Reihe.
  const hoursStrong = hourWin.filter((h) => (h.capacityFactor ?? 0) >= 0.45).length;
  const hoursLow = hourWin.filter((h) => (h.capacityFactor ?? 0) < 0.15 && genRating(h.capacityFactor, h.hubWindKmh)?.key !== "shutdown").length;
  const hoursShutdown = hourWin.filter((h) => genRating(h.capacityFactor, h.hubWindKmh)?.key === "shutdown").length;
  // Und als Satz, damit die Farbreihe nicht die einzige Auskunft ist.
  const hourSpansText = (() => {
    const spans: Array<{ key: string; from: string; to: string }> = [];
    for (const h of hourWin) {
      const k = genRating(h.capacityFactor, h.hubWindKmh)?.key ?? "low";
      const last = spans[spans.length - 1];
      if (last && last.key === k) last.to = h.time;
      else spans.push({ key: k, from: h.time, to: h.time });
    }
    return spans.map((sp) => `${p(`rating.${sp.key}`)}${labelSep(lang)}${wideRange(hm(sp.from), hm(sp.to), lang)}`).join(". ");
  })();

  // ── Turbine power-curve samples (0 → 28 m/s). cf(v) via the shared model, so the illustration
  // can never drift from the numbers on the page. ────────────────────────────────────────────
  const V_MAX = 28;
  const W = 280;
  const H = 120;
  const x = (vMs: number) => (vMs / V_MAX) * W;
  const y = (cf: number) => H - cf * H;
  const curvePts: Array<{ v: number; cf: number }> = [];
  for (let v = 0; v <= V_MAX; v += 0.5) curvePts.push({ v, cf: capacityFactor(v * 3.6) ?? 0 });
  const curveD = curvePts.map((pt, i) => `${i === 0 ? "M" : "L"}${x(pt.v).toFixed(1)},${y(pt.cf).toFixed(1)}`).join(" ");
  const areaD = `${curveD} L${x(V_MAX).toFixed(1)},${H} L0,${H} Z`;
  // Wo liegt DIESER Ort auf der Kurve? Die kommenden 48 Stunden, in 1-m/s-Faecher sortiert und
  // als blasses Histogramm unter die Kurve gelegt. Genau so liest ein Standortgutachten sich:
  // die Leistungskurve ist die Anlage, die Verteilung ist der Ort — erst beide zusammen sagen,
  // was herauskommt. Ohne sie stand hier auf 60.000 Stadtseiten dieselbe Linie.
  const histo = (() => {
    const bins = new Array(V_MAX + 1).fill(0) as number[];
    let total = 0;
    for (const h of data.hours) {
      if (h.hubWindKmh == null) continue;
      const v = Math.min(V_MAX, Math.round(h.hubWindKmh / 3.6));
      bins[v] += 1;
      total += 1;
    }
    if (total < 12) return null;
    const max = Math.max(...bins);
    return { bins, total, max };
  })();

  const vCur = cur.hubWindKmh != null ? cur.hubWindKmh / 3.6 : null;
  const cfCur = cur.capacityFactor ?? 0;
  // One hover column per integer wind speed across the curve.
  const curveCols: ScrubCol[] = Array.from({ length: V_MAX + 1 }, (_, v) => {
    const cf = capacityFactor(v * 3.6) ?? 0;
    return {
      xPct: (v / V_MAX) * 100,
      yPct: (1 - cf) * 100,
      accent: ACCENTS.teal,
      content: {
        label: `${n(v * 3.6, 0)} ${speedUnit("metric", lang)}`,
        value: `${Math.round(cf * 100)}%`,
        sub: p("powerCurveTip", { ms: n(v, 0) }),
        accent: ACCENTS.teal,
      },
    };
  });

  // Cross-links: this country's other cities' wind-energy pages.
  // Only link siblings/cross-verticals that are indexable (50k gate); wider fetch keeps the
  // country strip full for small countries. Same predicate gates the same-city cross-vertical chips.
  const secondaryIndexable = citySecondaryIndexableLang(city, lang);
  const others = (await topCitiesOf(city.countryCode, 24)).filter((c) => c.name.toLowerCase() !== city.name.toLowerCase()).filter((c) => !isRetiredView("windenergy") && citySecondaryIndexableLang(c, lang)).slice(0, 12);
  // Built ONCE and reused by the breadcrumb crumb below, which rebuilt it: cityPath() costs
  // 13.1 us per call (a fresh Intl.DisplayNames per country slug; node 25, measured 30.08.2026).
  const weatherHref = `${prefix}${cityPath(city)}`;
  const updatedIso = new Date().toISOString();

  const faqs = [
    { q: p("faqQ1", { city: cityName }), a: p("faqA1", { city: cityName, hub: kmh(cur.hubWindKmh), height: `${data.hubHeightM} m`, cf: pct(cur.capacityFactor) }) },
    {
      q: p("faqQ2"),
      // The methodology half is the same for every site and stays so; the closing sentence is
      // this site's own two readings. Measured 26.08.2026 this answer carried 62 words and not
      // one placeholder — the same shape the comparison view's "how is this calculated" had.
      a: cur.hubWindKmh != null && cur.surfaceWindKmh != null
        ? `${p("faqA2")} ${p("faqA2Site", { city: cityName, surface: kmh(cur.surfaceWindKmh), hub: kmh(cur.hubWindKmh), height: `${data.hubHeightM} m`, ratio: fmtNum(Math.round((cur.hubWindKmh / Math.max(1, cur.surfaceWindKmh)) * 10) / 10, bcp, { maximumFractionDigits: 1 }) })}`
        : p("faqA2"),
    },
    { q: p("faqQ3", { city: cityName }), a: p("faqA3", { city: cityName }) },
  ];

  const ld = jsonLdScript([
    trailLd([
      { name: ps(lang, "common.weatherForecast"), url: prefix || "/" },
      { name: cityName, url: weatherHref },
      { name: p("breadcrumb"), url: path },
    ]),
    placeLd(city, prefix, placeLabels(city, lang)),
    path ? webPageLd({ path, name: p("h1", { city: cityLabel, country }), description: p("metaDesc", { city: cityName, country }), dateModified: updatedIso, inLanguage: bcp }) : null,
    path ? datasetLd({
      name: p("metaTitle", { city: cityLabel }),
      description: p("metaDesc", { city: cityName, country }),
      path,
      variables: dsVars(lang, ["Hub-height wind speed (km/h)", "Wind direction (°)", "Wind gusts (km/h)", "Capacity factor (%)"]),
      dateModified: updatedIso,
      inLanguage: bcp,
    }) : null,
    faqLd(faqs),
  ]);

  // Evergreen, per-place context (place-sun-geometry.ts) — see city-vertical-context.ts.
  const sunContext = cityVerticalContext("wind", lang as never, city);
  // Deutscher Zusatzabsatz, nur für deutsche Orte auf der deutschen Fassung dieser Seite
  // (lib/seo/de-city-copy). Gibt überall sonst undefined zurück; ViewProse verwirft das.
  const deContext = deCityCopy("wind", lang, city);
  // Dansk afsnit, kun for danske steder paa den danske udgave af denne side
  // (lib/seo/da-city-copy). Overalt ellers undefined, og ViewProse kasserer det.
  const daContext = daCityCopy("wind", lang, city);
  // English extra paragraph, only for US places on the English version of
  // this page (lib/seo/us-city-copy). Undefined everywhere else, and the
  // caller drops that, so at worst a paragraph is missing.
  const usContext = usCityCopy("wind", lang, city);
  // English paragraph for UK places on the English version of this page only
  // (lib/seo/gb-city-copy). It speaks this view's own MEASURED BRITISH product word, which is
  // not always the American one — "rain radar" rather than "radar", birch and grass rather
  // than ragweed, fourteen days rather than ten — and it names the county and the nation, which
  // every competitor title carries and ours carried nowhere. Undefined everywhere else,
  // including London, which capital-city-copy already owns, and the caller drops that.
  const gbContext = gbCityCopy("wind", lang, city);
  // English paragraph for the world's capitals and the curated world cities, on the English
  // version of this page only (lib/seo/capital-city-copy). It speaks this view's own measured
  // English product word and names the country, which Trends ranks as a primary query modifier
  // ("portugal lisbon weather" at 100). Undefined everywhere else — including US places, which
  // us-city-copy above already owns — and ViewProse drops that.
  const capContext = capitalCityCopy("wind", lang, city);
  // And the same for Egypt, Libya, Mauritania and Western Sahara, on the English page: the
  // paragraph names the governorate or district — which every competitor carries in its title
  // and which appears nowhere on our pages — and the word this view actually owns. The gate is
  // English PLUS one of those four countries, so it cannot fire anywhere else, and the capital
  // layer above keeps Cairo, Tripoli, Nouakchott and Laayoune. See lib/seo/nafrica-en-city-copy.
  const naContext = naCityCopy("wind", lang, city);
  // And the same for Australian places on the English version of this page
  // (lib/seo/au-city-copy). It speaks this view's own MEASURED AUSTRALIAN product word —
  // "bushfire" rather than "wildfire", "flood map", "rain radar" and its loop, "UV rating",
  // "rainfall totals" — and names the state, which every national competitor's title carries
  // and ours carried nowhere. Undefined everywhere else, including the capitals layer's own
  // places, which now refuses Australia; ViewProse drops undefined.
  const auContext = auCityCopy("wind", lang, city);
  // Paragraphe français, uniquement pour les communes françaises sur la version
  // française de cette page (lib/seo/fr-city-copy). undefined partout ailleurs, et
  // l'appelant l'écarte, donc au pire il manque un paragraphe.
  const frContext = frCityCopy("wind", lang, city);
  // Et le paragraphe français des villes du Maghreb, même porte et même raison : langue `fr`
  // ET Maroc, Algérie ou Tunisie. Il nomme la région, la wilaya ou le gouvernorat — l'entité
  // par laquelle ce marché trie ses lieux — et le mot propre à cette vue. Voir
  // lib/seo/maghreb-city-copy. Les deux portes françaises sont disjointes par construction :
  // fr-city-copy exige un territoire français, celle-ci les exclut.
  const maghrebContext = maghrebCityCopy("wind", lang, city);
  const ptContext = ptCityCopy("wind", lang, city);
  const brContext = brCityCopy("wind", lang, city);
  const lusoContext = lusoCityCopy("wind", lang, city);
  // E lo stesso per le localita italiane sulla versione italiana: il paragrafo nomina la
  // regione — l'entita con cui il mercato italiano ordina i luoghi — e parla la parola
  // italiana misurata di questa vista. Vedi lib/seo/it-city-copy.
  const itContext = itCityCopy("wind", lang, city);
  // Nederlandse alinea, uitsluitend voor plaatsen in Nederland op de Nederlandse versie
  // van deze pagina (lib/seo/nl-city-copy). Overal elders undefined, en de aanroeper laat
  // haar dan weg — in het slechtste geval ontbreekt er dus een alinea.
  const nlContext = nlCityCopy("wind", lang, city);
  // Polski akapit, wyłącznie dla polskich miejscowości na polskiej wersji tej strony
  // (lib/seo/pl-city-copy). Wszędzie indziej undefined, a wywołujący wtedy go pomija — w
  // najgorszym razie brakuje więc akapitu, nigdy nie pojawia się akapit błędny.
  const plContext = plCityCopy("wind", lang, city);
  // Finnischer Absatz, nur fuer finnische Orte auf der finnischen Fassung dieser Seite
  // (lib/seo/fi-city-copy). Die gemeinsame finnische Reihe sagt „16 päivän ennuste" — ein
  // Horizontwort, das in NULL von 199 gemessenen Autovervollstaendigungslisten vorkommt;
  // gesucht werden 10 vrk und 15 vrk. undefined ueberall sonst, und ViewProse verwirft das.
  const fiContext = fiCityCopy("wind", lang, city);
  // Y el párrafo español para los municipios españoles, con la misma puerta: lengua `es`
  // Y país ES. Fuera de ahí devuelve undefined y ViewProse lo descarta.
  const esContext = esCityCopy("wind", lang, city);
  // Japanischer Absatz, nur fuer japanische Orte auf der japanischen Fassung
  // (lib/seo/ja-city-copy). Die gemeinsame Vorlage sagte 16日間 — ein Fenster, das in
  // NULL von 132 gemessenen Autovervollstaendigungslisten vorkommt. undefined
  // ueberall sonst, und ViewProse verwirft das.
  const jaContext = jaCityCopy("wind", lang, city);
  // Και το ίδιο για τους ελληνικούς τόπους στην ελληνική έκδοση. Η παράγραφος ηλιακής
  // γεωμετρίας βγαίνει από το γεωγραφικό πλάτος ΜΟΝΟ, άρα δύο πόλεις στον ίδιο παράλληλο
  // έμπαιναν στα αποτελέσματα με την ίδια περίοδο και χωρίς καμία ελληνική λέξη του
  // αντικειμένου. Ο νομός, ο τύπος κλίματος και η λέξη της όψης μπαίνουν από εδώ.
  // undefined σε κάθε άλλη γλώσσα και κάθε άλλη χώρα. Δες lib/seo/el-city-copy.
  const elContext = elCityCopy("wind", lang, city);
  // Und der russische Absatz fuer russische Orte auf der russischen Fassung. Derselbe
  // Grund wie bei den Schwesterschichten und ein eigener dazu: der sonnengeometrische
  // Absatz kommt aus dem BREITENGRAD allein, und 767 von 813 russischen Seiten druckten
  // ihren Ortsnamen ueberdies LATEINISCH. Tor: Sprache `ru` UND Land RU. Siehe
  // lib/seo/ru-city-copy; ueberall sonst undefined, und ViewProse verwirft das.
  const ruContext = ruCityCopy("wind", lang, city);
  // Och den svenska paragrafen, för svenska orter på den svenska versionen av den här sidan
  // (lib/seo/sv-city-copy). Den talar vyns egna MÄTTA svenska produktord — `regnradar`,
  // `pollenprognos` med björkens årscykel i stället för en uppräkning av datalagren,
  // i stället för `klimat`, `soltimmar` med december som det ord marknaden faktiskt lägger
  // till — och den nämner LÄNET, som varje svensk konkurrent bär och som våra sidor inte
  // nämnde någonstans i löpande text. undefined överallt annars, Finland och Åland
  // inräknade, och ViewProse kastar bort det.
  const svContext = svCityCopy("wind", lang, city);
  // Ve Turk yerlerinin Turkce sayfasi. Bu gorunumler bugune kadar enlemden turetilmis
  // ORTAK bir paragrafi tasiyordu — iki sayisi degismis ayni cumle. undefined her baska
  // dil ve ulkede atlanir. Bkz. lib/seo/tr-city-copy.
  const trContext = trCityCopy("wind", lang, city);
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

      <ViewHero view="windenergy" title={p("h1", { city: cityLabel, country })} summary={summary} />

      {/* ── Now: hub-height wind, capacity factor, gusts, direction ──────────── */}
      <section className="rounded-3xl glass p-5" aria-labelledby="wind-energy-now-heading">
        <h2 id="wind-energy-now-heading" className="mb-4 text-sm font-semibold text-ink">{p("nowHeading")}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* MIT der Hoehe — `p("hubWind")` ohne Variable hiess hier woertlich „Wind at {height}",
              und das war der zugaengliche Name der Kachel, nicht nur ein Tooltip-Text. Dieselbe
              Falle wie bei `summit.outlookHeading` (v1.36.93); seit v1.37.0 haelt
              aria-label-placeholder.guard.test.ts sie app-weit fest.
              UND mit dem WERT: `role="img"` macht den Inhalt der Kachel praesentationell, also
              blieb auch nach dem Einsetzen der Hoehe nur „Wind in 100 m" zu hoeren — ohne Zahl,
              ohne Einheit, ohne die zweite Zeile. Siehe hovertip-speech.guard.test.ts. */}
          <HoverTip className="block" ariaLabel={`${p("hubWind", { height: `${data.hubHeightM} m` })}${labelSep(lang)}${kmh(cur.hubWindKmh)} · ${cur.windDir != null ? compass(cur.windDir, lang) : "—"} · ${p("surface")} ${kmh(cur.surfaceWindKmh)}`} tip={{ label: p("hubWind", { height: `${data.hubHeightM} m` }), value: kmh(cur.hubWindKmh), sub: p("hubWindNote", { height: `${data.hubHeightM} m` }), accent: ACCENTS.teal }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[11px] font-medium text-ink-dim">{p("hubWind", { height: `${data.hubHeightM} m` })}</div>
              <div className="tnum mt-1 text-2xl font-semibold text-ink">{n(cur.hubWindKmh)} <span className="text-xs font-normal text-ink-dim">{speedUnit("metric", lang)}</span></div>
              <div className="mt-0.5 text-[11px] text-ink-dim">{cur.windDir != null ? compass(cur.windDir, lang) : "—"} · {p("surface")} {n(cur.surfaceWindKmh)}</div>
            </div>
          </HoverTip>
          <HoverTip className="block" ariaLabel={`${p("capacityFactor")}${labelSep(lang)}${pct(cur.capacityFactor)} · ${ratingLabel}`} tip={{ label: p("capacityFactor"), value: pct(cur.capacityFactor), sub: p("capacityFactorNote"), accent: rating?.accent ?? ACCENTS.teal }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[11px] font-medium text-ink-dim">{p("capacityFactor")}</div>
              <div className="tnum mt-1 text-2xl font-semibold" style={{ color: rating?.accent ?? undefined }}>{pct(cur.capacityFactor)}</div>
              <div className="mt-0.5 text-[11px] font-medium" style={{ color: rating?.accent ?? undefined }}>{ratingLabel}</div>
            </div>
          </HoverTip>
          <HoverTip className="block" ariaLabel={`${p("gusts")}${labelSep(lang)}${kmh(cur.gustKmh)}`} tip={{ label: p("gusts"), value: kmh(cur.gustKmh), sub: p("gustsNote"), accent: ACCENTS.info }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[11px] font-medium text-ink-dim">{p("gusts")}</div>
              <div className="tnum mt-1 text-2xl font-semibold text-ink">{n(cur.gustKmh)} <span className="text-xs font-normal text-ink-dim">{speedUnit("metric", lang)}</span></div>
            </div>
          </HoverTip>
          <div className="metric-tile px-3.5 py-3">
            <div className="text-[11px] font-medium text-ink-dim">{p("direction")}</div>
            <div className="tnum mt-1 text-2xl font-semibold text-ink">{cur.windDir != null ? `${n(cur.windDir)}°` : "—"}</div>
            <div className="mt-0.5 text-[11px] text-ink-dim">{cur.windDir != null ? compass(cur.windDir, lang) : "—"}</div>
          </div>
        </div>
      </section>

      {/* ── Wind profile by height (the shear hero) ─────────────────────────── */}
      <section className="rounded-3xl glass p-5" aria-labelledby="wind-energy-profile-heading">
        <h2 id="wind-energy-profile-heading" className="mb-1 text-sm font-semibold text-ink">{p("profileHeading")}</h2>
        <p className="mb-4 text-[12px] leading-relaxed text-ink-dim">{p("profileNote")}</p>
        <ul className="space-y-2.5" dir="ltr">
          {bands.slice().reverse().map((b) => {
            const widthPct = Math.max(6, ((b.windKmh ?? 0) / maxWind) * 100);
            const isHub = b.heightM === data.hubHeightM;
            // Jede Hoehe traegt ihren EIGENEN Ertrag: das Leistungsmodell liegt daneben, und
            // erst damit wird aus "27 gegen 50 km/h" die Aussage, um die es hier geht — unten
            // steht die Anlage still, oben laeuft sie voll. Die Farbe ist die der Bewertung,
            // dieselbe wie in der Kachel und in der Stundenreihe.
            const cfHere = capacityFactor(b.windKmh);
            const rHere = genRating(cfHere, b.windKmh);
            const accent = rHere?.accent ?? (isHub ? ACCENTS.teal : ACCENTS.info);
            return (
              <li key={b.heightM}>
                <HoverTip
                  className="block"
                  ariaLabel={`${b.heightM} m · ${kmh(b.windKmh)} · ${pct(cfHere)}`}
                  tip={{ label: `${b.heightM} m`, value: kmh(b.windKmh), sub: `${p("capacityFactor")} ${pct(cfHere)}${rHere ? ` · ${p(`rating.${rHere.key}`)}` : ""}${b.windDir != null ? ` · ${compass(b.windDir, lang)}` : ""}${isHub ? ` · ${p("hubShort")}` : ""}`, accent }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-16 shrink-0 text-end text-[11px] font-semibold tabular-nums text-ink-soft">{b.heightM} m{isHub && <span className="ms-1 text-[10px] font-normal text-ink-dim">·{p("hubShort")}</span>}</div>
                    <div className="h-6 flex-1 overflow-hidden rounded-md" style={{ background: tint(accent, 10) }}>
                      <div className="flex h-full min-w-fit items-center rounded-md px-2" style={{ width: `${widthPct}%`, background: `linear-gradient(to right, ${tint(accent, 40)}, ${accent})` }}>
                        <span className="tnum text-[11px] font-bold text-white/95 [text-shadow:0_1px_2px_rgba(0,0,0,0.4)]">{n(b.windKmh)}</span>
                      </div>
                    </div>
                    {/* Statt der Himmelsrichtung, die in jeder Zeile dieselbe ist (sie steht im
                        Tooltip und in der Kachel oben): der Ertrag dieser Hoehe. */}
                    <div className="w-16 shrink-0 tnum text-[11px] font-semibold" style={{ color: accent }}>{pct(cfHere)}</div>
                  </div>
                </HoverTip>
              </li>
            );
          })}
        </ul>
        {/* Das Fazit des Profils in einem Satz: was die Hoehe bringt. Ohne ihn muss der Leser
            zwei Balken vergleichen und das Leistungsmodell im Kopf haben. */}
        {shearGain && (
          <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-ink-soft">
            <span className="tnum">{shearGain.lowM} m: <span className="font-semibold" style={{ color: shearGain.lowColor }}>{shearGain.lowCf}</span></span>
            <ArrowRight className="size-3.5 shrink-0 text-ink-dim" aria-hidden="true" />
            <span className="tnum">{shearGain.hubM} m: <span className="font-semibold" style={{ color: shearGain.hubColor }}>{shearGain.hubCf}</span></span>
            <span className="text-ink-dim">· {p("capacityFactor")}</span>
          </p>
        )}
      </section>

      {/* ── Ertragsverlauf der naechsten 24 Stunden (die eigentliche Heldengrafik) ───── */}
      {hourBars.length >= 4 && (
        <section className="rounded-3xl glass p-5" aria-labelledby="wind-energy-next24h">
          <h2 id="wind-energy-next24h" className="mb-1 text-sm font-semibold text-ink">{aqiUi(lang, "next24h")}</h2>
          <p className="mb-3 text-[12px] leading-relaxed text-ink-dim">{p("capacityFactorNote")}</p>
          {/* Drei Chips aus derselben Reihe: tragende Stunden, Flaute, Sturmabschaltung. Jeder
              nur, wenn er etwas zu melden hat — eine "0 h Sturmabschaltung" ist keine Auskunft. */}
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {hoursStrong > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold" style={{ background: tint(ACCENTS.good, 14), color: ACCENTS.good }}>
                {p("rating.strong")}<span className="tnum font-medium opacity-80">{formatHours(hoursStrong, bcp)}</span>
              </span>
            )}
            {hoursLow > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold" style={{ background: tint(ACCENTS.info, 14), color: ACCENTS.info }}>
                {p("rating.low")}<span className="tnum font-medium opacity-80">{formatHours(hoursLow, bcp)}</span>
              </span>
            )}
            {hoursShutdown > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold weathervio-alarm" style={{ background: tint(ACCENTS.bad, 14), color: ACCENTS.bad }}>
                {p("rating.shutdown")}<span className="tnum font-medium opacity-80">{formatHours(hoursShutdown, bcp)}</span>
              </span>
            )}
          </div>
          <HourlyBarStrip
            heading={p("capacityFactor")}
            bars={hourBars}
            markFirst
            refs={[
              { pct: 45, label: "45%", color: ACCENTS.good },
              { pct: 80, label: "80%", color: ACCENTS.good },
            ]}
          />
          <p className="sr-only">{hourSpansText}</p>
        </section>
      )}

      {/* ── Turbine power curve, with the current wind marked ───────────────── */}
      <section className="rounded-3xl glass p-5" aria-labelledby="wind-energy-power-curve-heading">
        <h2 id="wind-energy-power-curve-heading" className="mb-1 text-sm font-semibold text-ink">{p("powerCurveHeading")}</h2>
        <p className="mb-4 text-[12px] leading-relaxed text-ink-dim">{p("powerCurveNote")}</p>
        <ScrubOverlay ariaLabel={p("powerCurveHeading")} cols={curveCols}>
          <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" style={{ height: "9rem" }} preserveAspectRatio="none" role="img" aria-hidden="true">
            <defs>
              <linearGradient id="we-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={ACCENTS.teal} stopOpacity="0.35" />
                <stop offset="100%" stopColor={ACCENTS.teal} stopOpacity="0.03" />
              </linearGradient>
            </defs>
            {/* rated plateau band (12–25 m/s) */}
            <rect x={x(12)} y={0} width={x(25) - x(12)} height={H} fill={tint(ACCENTS.good, 8)} />
            {/* Die Windverteilung dieses Ortes, blass hinter der Kurve: hoechstens 55 % der
                Hoehe, damit sie die Kurve stuetzt statt sie zu ueberlagern. */}
            {histo?.bins.map((c, v) => (c > 0 ? (
              <rect
                key={v}
                x={x(v) - (W / V_MAX) * 0.42}
                width={(W / V_MAX) * 0.84}
                y={H - (c / histo.max) * H * 0.55}
                height={(c / histo.max) * H * 0.55}
                fill={tint(ACCENTS.info, 30)}
              />
            ) : null))}
            <path d={areaD} fill="url(#we-fill)" />
            <path d={curveD} fill="none" stroke={ACCENTS.teal} strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            {vCur != null && vCur <= V_MAX && (
              <g>
                <line x1={x(vCur)} y1={0} x2={x(vCur)} y2={H} stroke={ACCENTS.good} strokeWidth={1.5} strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
                <circle cx={x(vCur)} cy={y(cfCur)} r={4} fill={ACCENTS.good} stroke="#fff" strokeWidth={1.5} />
              </g>
            )}
          </svg>
        </ScrubOverlay>
        {/* Die drei Schwellen SITZEN jetzt, wo sie gelten: Einschalten bei 3, Nennleistung bei 12,
            Abschalten bei 25 von 28 m/s. Vorher standen dieselben drei Beschriftungen mit
            justify-between gleichverteilt — "Nennleistung ~12 m/s" also bei 50 % statt bei 43 %,
            und "Abschalten ~25 m/s" am rechten Rand statt bei 89 %. Die aeusseren beiden haengen
            an ihrer Kante, damit sie nicht aus der Karte laufen. */}
        <div className="relative mt-2 h-8 text-[10px] text-ink-dim" dir="ltr">
          {CURVE_MARKS.map((m, i) => {
            const leftPct = (m.v / V_MAX) * 100;
            const isFirst = i === 0;
            const isLast = i === CURVE_MARKS.length - 1;
            return (
              <span
                key={m.v}
                className={`absolute top-0 flex flex-col ${isFirst ? "items-start" : isLast ? "items-end" : "-translate-x-1/2 items-center"}`}
                style={isLast ? { right: `${100 - leftPct}%` } : { left: `${leftPct}%` }}
              >
                <span className="h-2 w-px" style={{ background: m.color, opacity: 0.6 }} aria-hidden="true" />
                <span className="mt-0.5 whitespace-nowrap">{p(m.key)}</span>
              </span>
            );
          })}
        </div>
      </section>

      <AdInArticle />

      {/* ── 7-day generation outlook ────────────────────────────────────────── */}
      {data.days.length >= 2 && (
        <section className="rounded-3xl glass p-5" aria-labelledby="wind-energy-outlook-heading">
          <h2 id="wind-energy-outlook-heading" className="mb-4 text-sm font-semibold text-ink">{p("outlookHeading")}</h2>
          <ScrubOverlay
            ariaLabel={p("outlookHeading")}
            cols={data.days.map((d, i) => ({
              xPct: ((i + 0.5) / data.days.length) * 100,
              accent: ACCENTS.teal,
              content: {
                label: dtf(bcp, { weekday: "short" }).format(new Date(`${d.date}T12:00:00`)),
                value: pct(d.capacityFactorMean),
                sub: `${p("meanWind")}${labelSep(lang)}${kmh(d.hubWindMeanKmh)}${d.windDirDominant != null ? ` ${compass(d.windDirDominant, lang)}` : ""}${(d.gustMaxKmh ?? 0) / 3.6 >= 25 ? ` · ${p("rating.shutdown")} (${p("gusts")} ${kmh(d.gustMaxKmh)})` : ""}`,
                accent: ACCENTS.teal,
              },
            }))}
          >
            <div className="flex items-end justify-between gap-2" dir="ltr">
              {data.days.map((d) => {
                const cf = d.capacityFactorMean ?? 0;
                const r = genRating(d.capacityFactorMean, d.hubWindMeanKmh);
                // Eine Boee ueber der Abschaltgrenze ist die Nachricht des Tages: die Anlage
                // steht dann, egal wie gut der Mittelwert aussieht. Sie stand bisher nirgends,
                // obwohl gustMaxKmh je Tag vorliegt.
                const stormy = (d.gustMaxKmh ?? 0) / 3.6 >= 25;
                return (
                  <div key={d.date} className="flex flex-1 flex-col items-center gap-1.5">
                    <span className="tnum text-[11px] font-semibold text-ink">{pct(d.capacityFactorMean)}</span>
                    <div className="relative flex h-24 w-full items-end justify-center">
                      {/* Dieselben Schwellen wie in der Stundenreihe, damit beide Bilder
                          dieselbe Hoehe dasselbe bedeuten lassen. Je Spalte gezeichnet — ueber
                          die Luecken hinweg liest sich daraus eine Linie. */}
                      {[45, 80].map((t) => (
                        <span key={t} aria-hidden="true" className="pointer-events-none absolute inset-x-0 h-px" style={{ bottom: `${t}%`, background: "var(--color-ink)", opacity: 0.16 }} />
                      ))}
                      <div className="w-full max-w-[2.25rem] rounded-t-md" style={{ height: `${Math.max(4, cf * 100)}%`, background: `linear-gradient(to top, ${r?.accent ?? ACCENTS.teal}, ${tint(r?.accent ?? ACCENTS.teal, 55)})` }} />
                    </div>
                    <span className="text-[10px] font-medium capitalize text-ink-soft">{dayColumnLabel(d.date, bcp)}</span>
                    <span className="tnum text-[10px] text-ink-dim">{n(d.hubWindMeanKmh)}</span>
                    {stormy && (
                      <span className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[9px] font-semibold" style={{ background: tint(ACCENTS.bad, 14), color: ACCENTS.bad }} title={p("rating.shutdown")}>
                        <Wind className="size-2.5 shrink-0" aria-hidden="true" />
                        <span className="tnum">{n(d.gustMaxKmh)}</span>
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </ScrubOverlay>
          <div className="mt-2 text-[10px] text-ink-dim">{p("capacityFactor")} · {p("meanWind")} ({speedUnit("metric", lang)})</div>
        </section>
      )}

      {/* ── Weiter erkunden: Ansichten dieser Stadt, dieselbe Ansicht anderswo ─── */}
      <ExploreMore heading={ps(lang, "common.exploreMore")}>
        <ExploreGroup label={ps(lang, "common.moreFor", { city: cityName })}>
          {cityMoreForLinks(city, lang, "windenergy").map((l) => (
            <Link key={l.view} href={l.href} className="chip">{l.label}</Link>
          ))}
        </ExploreGroup>
        {others.length > 0 && (
          <ExploreGroup label={`${p("breadcrumb")} · ${country}`}>
            {others.map((c) => (
              <Link key={c.name} href={`${prefix}${cityPath(c).replace("/weather/", "/wind-energy/")}`} className="chip-icon">
                <Flag code={city.countryCode} className="-ms-0.5" />
                {localizedCity(c.name, lang, c.countryCode)}
              </Link>
            ))}
          </ExploreGroup>
        )}
        <WorldViewStrip lang={lang} view="wind-energy" heading={ps(lang, "common.worldwide")} prefix={prefix} asGroup />
      </ExploreMore>


      {/* Second native unit before the FAQ — a 3rd ad on desktop AND mobile for this long,
          high-intent page, well separated from the first in-article unit up by the live data. */}
      <AdInArticle />

      {/* This place's own paragraphs, moved here from under the hero (v1.26.11): see ViewProse. */}
      <ViewProse paragraphs={[siteStory, sunContext, deContext, usContext, gbContext, frContext, maghrebContext, ptContext, brContext, lusoContext, capContext, naContext, auContext, nlContext, plContext, fiContext, itContext, esContext, jaContext, elContext, ruContext, svContext, trContext, daContext]} />
      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <p className="px-1 text-[11px] leading-relaxed text-ink-dim">{p("source")}</p>
      <Link href={`${prefix}/about`} className="block px-1 py-1 text-[11px] text-ink-dim transition hover:text-ink-soft">{ps(lang, "common.freshness")}</Link>
    </div>
    </AdsAllowedProvider>
  );
}
