// Locale-aware agricultural / farming weather page body — rendered by /farming-weather/<…> and its
// /<lang>/ twins. Server component, ISR. Built on the Open-Meteo soil fields (temperature and
// moisture at several depths), reference evapotranspiration (ET0 FAO) and precipitation: the root-
// zone state right now, the 7-day water balance (rain minus crop demand), a rough spray/irrigation
// window and a frost watch — the numbers a grower plans around. All copy localized via `ps`.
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
import { getFarmingCached } from "@/lib/seo/farming-cached";
import { hasFarmingData } from "@/lib/seo/data-quality";
import { fmtNum, speedUnit } from "@/lib/units";
import { ACCENTS, tint } from "@/lib/colors";
import { numRange, labelSep } from "@/lib/i18n-punctuation";
import { HoverTip } from "@/components/ui/chart-tooltip";
import { ScrubOverlay } from "@/components/ui/ScrubOverlay";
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
import { sprayVerdict, nextSprayWindow } from "@/lib/seo/spray-window";
import { HourlyBarStrip, type HourBar } from "@/components/seo/HourlyBarStrip";
import { formatHours } from "@/lib/seo/tz-offset";
import { Clock3, Snowflake } from "lucide-react";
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
import { farmingSiteParagraph } from "@/lib/seo/farming-site-facts";
import { BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { dayColumnLabel } from "@/lib/day-column";
import type { City } from "@/lib/world-cities";
import { placeLabels } from "@/lib/seo/ld-place-labels";

// Soil-temperature accent (warm earth) and soil-moisture accent (water blue).
// Die drei Urteile des Spritzfensters als Farben — dieselbe Rampe wie ueberall.
const SPRAY_COLOR: Record<string, string> = { good: ACCENTS.good, marginal: ACCENTS.warn, poor: ACCENTS.bad };

const SOIL = "#c08a5a";
const WATER = "#4aa3e0";
const FROST = "#7fb2ff";

// Die drei Bewaesserungslagen als Farben: Defizit warnt, Ausgleich ist neutral, Ueberschuss
// ist Wasser.
const IRRIGATION_COLOR: Record<string, string> = { deficit: ACCENTS.warn, balanced: ACCENTS.good, surplus: WATER };

// Feste Achse fuer die Bodentemperatur (°C) und die zwei Schwellen, die in der Praxis zaehlen:
// unter 5 °C ruht der Boden, ab 8 °C keimt Mais. Beide als Marken auf derselben Achse.
const SOIL_TEMP_SCALE = 30;
const SOIL_TEMP_MARKS = [5, 8] as const;

// `slug` (the requested segments) is still accepted for route parity but deliberately NOT read:
// every URL this page publishes about itself is derived from the RESOLVED `city`.
export async function FarmingWeather({ city, lang }: { city: City; lang: PageLang; slug: string[] }) {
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
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, `farming.${k}`, vars);
  const n = (v: number | null | undefined, digits = 0) => (v == null ? "—" : fmtNum(v, bcp, { maximumFractionDigits: digits, minimumFractionDigits: digits }));
  const mm = (v: number | null | undefined) => (v == null ? "—" : `${n(v, 1)} mm`);
  const vwc = (v: number | null | undefined) => (v == null ? "—" : n(v, 3)); // m³/m³
  const depth = (cm: number) => `${n(cm)} cm`;
  const band = (top: number, bottom: number) => `${numRange(n(top), n(bottom), lang)} cm`;

  const data = await getFarmingCached(city.lat, city.lon);

  // ONE canonical path per render, built from the RESOLVED place: the breadcrumb leaf, the WebPage
  // @id/url and the Dataset url below all reuse this value. It was assembled from the REQUEST
  // segments before, so a superseded or mis-cased slug declared ITSELF canonical while the city
  // rung above it already named the resolved place. null ⇒ no publishable URL for this place in
  // this view; the url-bearing nodes are then dropped rather than aimed at a guess.
  const path = viewPagePath("farming-weather", city, prefix);

  if (!data || !hasFarmingData(data)) {
    return (
      <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="pb-6">
        <ViewTitle view="farming" title={p("h1", { city: cityLabel, country: h1Land })} summary={p("unavailable")} />
      </div>
    );
  }

  const cur = data.current;
  const balance = data.waterBalanceMm;
  const balanceLabel = data.irrigationHint ? p(`irrigation.${data.irrigationHint}`) : "—";
  const soilStateLabel =
    cur.soilMoistureSurface == null
      ? "—"
      : cur.soilMoistureSurface < 0.15
        ? p("soilState.dry")
        : cur.soilMoistureSurface > 0.35
          ? p("soilState.wet")
          : p("soilState.moist");

  // Derselbe Zustand fuer JEDE Schicht des Profils, nicht nur fuer die Oberflaeche — mit
  // denselben Grenzen (0,15 / 0,35), nach denen der Kopf ihn benennt.
  const moistStateLabel = (v: number | null): string =>
    v == null ? "—" : v < 0.15 ? p("soilState.dry") : v > 0.35 ? p("soilState.wet") : p("soilState.moist");

  const summary = p("summary", {
    city: cityName,
    balance: balance != null ? `${balance > 0 ? "+" : ""}${mm(balance)}` : "—",
    state: soilStateLabel,
    hint: balanceLabel,
  });

  // Cross-links: this country's other cities' farming-weather pages.
  // Only link siblings/cross-verticals that are indexable (50k gate); wider fetch keeps the
  // country strip full for small countries. Same predicate gates the same-city cross-vertical chips.
  const secondaryIndexable = citySecondaryIndexableLang(city, lang);
  const others = (await topCitiesOf(city.countryCode, 24)).filter((c) => c.name.toLowerCase() !== city.name.toLowerCase()).filter((c) => citySecondaryIndexableLang(c, lang)).slice(0, 12);
  // Built ONCE and reused by the breadcrumb crumb below, which rebuilt it: cityPath() costs
  // 13.1 us per call (a fresh Intl.DisplayNames per country slug; node 25, measured 30.08.2026).
  const weatherHref = `${prefix}${cityPath(city)}`;
  const updatedIso = new Date().toISOString();

  // The two halves the balance is made of, summed over the same outlook the answer talks about.
  // `data` is narrowed to non-null above, but a TYPE position (`typeof data.days`) reads the
  // DECLARED type, not the narrowed one — hence the local binding.
  const outlookDays = data.days;
  const sumOf = (pick: (d: (typeof outlookDays)[number]) => number | null | undefined) => {
    const vals = outlookDays.map(pick).filter((v): v is number => typeof v === "number" && Number.isFinite(v));
    return vals.length ? vals.reduce((a, b) => a + b, 0) : null;
  };
  const rainSum = sumOf((d) => d.precipSum);
  const et0Sum = sumOf((d) => d.et0);

  const faqs = [
    { q: p("faqQ1", { city: cityName }), a: p("faqA1", { city: cityName, temp: `${n(cur.soilTempSurfaceC, 1)} °C`, moisture: vwc(cur.soilMoistureSurface) }) },
    {
      q: p("faqQ2"),
      // The definition of the water balance is universal and stays; the NUMBER it defines is on
      // this very page and was not in the answer. Measured 26.08.2026 this was 47 words with no
      // placeholder at all, identical under every one of the 60,000 city pages.
      a: balance != null && rainSum != null && et0Sum != null
        ? `${p("faqA2")} ${p("faqA2Site", { city: cityName, balance: mm(balance), rain: mm(rainSum), et0: mm(et0Sum) })}`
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
    path ? webPageLd({ path, name: p("h1", { city: cityLabel, country: h1Land }), description: p("metaDesc", { city: cityName, country }), dateModified: updatedIso, inLanguage: bcp }) : null,
    path ? datasetLd({
      name: p("metaTitle", { city: cityLabel }),
      description: p("metaDesc", { city: cityName, country }),
      path,
      variables: dsVars(lang, ["Soil temperature by depth (°C)", "Soil moisture by depth (m³/m³)", "Reference ET0 (mm)", "Precipitation (mm)", "Water balance (mm)"]),
      dateModified: updatedIso,
      inLanguage: bcp,
    }) : null,
    faqLd(faqs),
  ]);

  // (Die frueheren Tiefen-Maxima sind weg: die Balken messen jetzt ihren eigenen Wert, nicht
  // die Tiefe ihrer Zeile.)
  // Moisture is normalised against ~0.45 m³/m³ saturation for the bar fill.
  const MOIST_FULL = 0.45;

  // ── Spritzfenster je Stunde ─────────────────────────────────────────────────────────────
  // Die Seite trug EIN Pauschalurteil, gerechnet aus dem Wind der aktuellen Stunde und dem
  // Regen des ganzen Tages. Fuer "wann fahre ich raus" ist das die falsche Aufloesung: ein Tag
  // mit 6 mm Regen am Abend hat vormittags oft vier ruhige Stunden. Die Stundenreihe liegt
  // seit v1.34.25 vor (siehe farming-server).
  const sprayWin = data.hours.slice(data.nowIndex, data.nowIndex + 24);
  const hm = (iso: string) => dtf(bcp, { hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
  const maxSprayWind = Math.max(20, ...sprayWin.map((h) => h.windKmh ?? 0));
  const sprayBars: HourBar[] = sprayWin.map((h) => {
    const v = sprayVerdict(h);
    return {
      t: h.time,
      pct: Math.max(4, Math.round(((h.windKmh ?? 0) / maxSprayWind) * 100)),
      color: v ? SPRAY_COLOR[v] : ACCENTS.info,
      label: `${hm(h.time)} · ${n(h.windKmh)} ${speedUnit("metric", lang)}${(h.precipMm ?? 0) > 0 ? ` · ${mm(h.precipMm)}` : ""}${v ? ` · ${p(`spray.${v}`)}` : ""}`,
    };
  });
  // "Wind" gibt es als Wort schon — in der Hitzestress-Tabelle, in allen 34 Sprachen. Die
  // Ueberschrift der Reihe beschreibt, was die Balken zeigen; sprayLead ist eine Satzvorlage
  // mit {window} und gehoert nicht als Titel darueber.
  const windLabel = ps(lang, "heatstress.wind");
  // Froststunden im Fenster: data.frost zaehlt NAECHTE, die Stundenreihe kennt die Uhrzeit.
  // Fuer eine Spaetfrostentscheidung ist genau die der Unterschied — "eine Frostnacht" heisst
  // einmal 23:00 bis 07:00 und einmal 05:00 bis 06:00.
  // Heutige Bilanz aus den beiden Zahlen, die ohnehin nebeneinander stehen.
  const todayBalance = data.precipToday != null && data.et0Today != null
    ? Math.round((data.precipToday - data.et0Today) * 10) / 10
    : null;
  const sprayColorNow = data.sprayWindow ? SPRAY_COLOR[data.sprayWindow] : null;
  const frostHours = sprayWin.filter((h) => (h.tempC ?? 99) <= 0);
  const frostSpan = frostHours.length
    ? { from: frostHours[0].time, to: frostHours[frostHours.length - 1].time, min: Math.min(...frostHours.map((h) => h.tempC as number)) }
    : null;
  // Regenstunden als Punkte auf derselben Achse: der Balken zeigt den Wind, aber es ist der
  // Regen, der das Fenster schliesst — und die beiden fallen selten zusammen.
  // Tagesspanne der Bodentemperatur in 6 cm — die Tiefe, auf die sich Saatempfehlungen
  // beziehen. Der Momentwert allein taeuscht: um 06:00 liegt sie zwei Grad unter dem
  // Nachmittagswert, und an dieser Differenz haengt, ob eine Saat "ueber 8 Grad" liegt.
  const soil6 = data.hours.slice(data.nowIndex, data.nowIndex + 24).map((h) => h.soilTemp6C).filter((v): v is number => v != null);
  const soil6Range = soil6.length >= 6 ? { min: Math.min(...soil6), max: Math.max(...soil6) } : null;

  const rainMarks = sprayWin
    .map((h, i) => ((h.precipMm ?? 0) >= 0.2 ? { index: i, color: WATER, label: `${hm(h.time)} · ${mm(h.precipMm)}` } : null))
    .filter((x): x is { index: number; color: string; label: string } => x != null);
  const nextWin = nextSprayWindow(sprayWin);
  const sprayGoodHours = sprayWin.filter((h) => sprayVerdict(h) === "good").length;
  const spraySpansText = (() => {
    const spans: Array<{ k: string; from: string; to: string }> = [];
    for (const h of sprayWin) {
      const k = sprayVerdict(h) ?? "poor";
      const last = spans[spans.length - 1];
      if (last && last.k === k) last.to = h.time;
      else spans.push({ k, from: h.time, to: h.time });
    }
    return spans.map((sp) => `${p(`spray.${sp.k}`)}${labelSep(lang)}${numRange(hm(sp.from), hm(sp.to), lang)}`).join(". ");
  })();

  const et0Days = data.days.filter((d) => d.et0 != null || d.precipSum != null);
  const maxFlow = Math.max(1, ...et0Days.map((d) => Math.max(d.et0 ?? 0, d.precipSum ?? 0)));

  // What is true of THIS soil rather than of farming pages in general — the seasonal heat front
  // between 18 and 54 cm, where in the profile the water sits, what the 81 cm column holds, the
  // week's degree days, and whether the rain arrives all at once. Measured 29.08.2026, 79 % of a
  // farming page stood word for word on every other one; this is the part that does not.
  // Deliberately silent on ET0 and the water balance — those already appear three times on this
  // page. See lib/seo/farming-site-facts.
  const siteStory = farmingSiteParagraph(lang as PageLang, {
    name: cityName,
    soilTemps: data.soilTemps,
    soilMoisture: data.soilMoisture,
    days: data.days,
  });

  // Evergreen, per-place context (place-sun-geometry.ts) — see city-vertical-context.ts.
  const sunContext = cityVerticalContext("farming", lang as never, city);
  // Deutscher Zusatzabsatz, nur für deutsche Orte auf der deutschen Fassung dieser Seite
  // (lib/seo/de-city-copy). Gibt überall sonst undefined zurück; ViewProse verwirft das.
  const deContext = deCityCopy("farming", lang, city);
  // Dansk afsnit, kun for danske steder paa den danske udgave af denne side
  // (lib/seo/da-city-copy). Overalt ellers undefined, og ViewProse kasserer det.
  const daContext = daCityCopy("farming", lang, city);
  // Alpenraum-Zusatzabsatz fuer die Schweiz, Oesterreich und Liechtenstein (lib/seo/alpine-city-copy):
  // Deutsch fuer alle drei, Franzoesisch nur fuer die Schweiz. Die drei fallen durch das deutsche
  // Tor (verlangt DE) wie durch das franzoesische (verlangt FR); hier bekommen sie ihren eigenen.
  // Ueberall sonst undefined, und ViewProse verwirft das.
  const alpineContext = alpineCityCopy("farming", lang, city);
  // English extra paragraph, only for US places on the English version of
  // this page (lib/seo/us-city-copy). Undefined everywhere else, and the
  // caller drops that, so at worst a paragraph is missing.
  const usContext = usCityCopy("farming", lang, city);
  // English paragraph for UK places on the English version of this page only
  // (lib/seo/gb-city-copy). It speaks this view's own MEASURED BRITISH product word, which is
  // not always the American one — "rain radar" rather than "radar", birch and grass rather
  // than ragweed, fourteen days rather than ten — and it names the county and the nation, which
  // every competitor title carries and ours carried nowhere. Undefined everywhere else,
  // including London, which capital-city-copy already owns, and the caller drops that.
  const gbContext = gbCityCopy("farming", lang, city);
  // English paragraph for the world's capitals and the curated world cities, on the English
  // version of this page only (lib/seo/capital-city-copy). It speaks this view's own measured
  // English product word and names the country, which Trends ranks as a primary query modifier
  // ("portugal lisbon weather" at 100). Undefined everywhere else — including US places, which
  // us-city-copy above already owns — and ViewProse drops that.
  const capContext = capitalCityCopy("farming", lang, city);
  // And the same for Egypt, Libya, Mauritania and Western Sahara, on the English page: the
  // paragraph names the governorate or district — which every competitor carries in its title
  // and which appears nowhere on our pages — and the word this view actually owns. The gate is
  // English PLUS one of those four countries, so it cannot fire anywhere else, and the capital
  // layer above keeps Cairo, Tripoli, Nouakchott and Laayoune. See lib/seo/nafrica-en-city-copy.
  const naContext = naCityCopy("farming", lang, city);
  // And the same for Australian places on the English version of this page
  // (lib/seo/au-city-copy). It speaks this view's own MEASURED AUSTRALIAN product word —
  // "bushfire" rather than "wildfire", "flood map", "rain radar" and its loop, "UV rating",
  // "rainfall totals" — and names the state, which every national competitor's title carries
  // and ours carried nowhere. Undefined everywhere else, including the capitals layer's own
  // places, which now refuses Australia; ViewProse drops undefined.
  const auContext = auCityCopy("farming", lang, city);
  // Paragraphe français, uniquement pour les communes françaises sur la version
  // française de cette page (lib/seo/fr-city-copy). undefined partout ailleurs, et
  // l'appelant l'écarte, donc au pire il manque un paragraphe.
  const frContext = frCityCopy("farming", lang, city);
  // Et le paragraphe français des villes du Maghreb, même porte et même raison : langue `fr`
  // ET Maroc, Algérie ou Tunisie. Il nomme la région, la wilaya ou le gouvernorat — l'entité
  // par laquelle ce marché trie ses lieux — et le mot propre à cette vue. Voir
  // lib/seo/maghreb-city-copy. Les deux portes françaises sont disjointes par construction :
  // fr-city-copy exige un territoire français, celle-ci les exclut.
  const maghrebContext = maghrebCityCopy("farming", lang, city);
  const ptContext = ptCityCopy("farming", lang, city);
  const brContext = brCityCopy("farming", lang, city);
  const lusoContext = lusoCityCopy("farming", lang, city);
  // E lo stesso per le localita italiane sulla versione italiana: il paragrafo nomina la
  // regione — l'entita con cui il mercato italiano ordina i luoghi — e parla la parola
  // italiana misurata di questa vista. Vedi lib/seo/it-city-copy.
  const itContext = itCityCopy("farming", lang, city);
  // Nederlandse alinea, uitsluitend voor plaatsen in Nederland op de Nederlandse versie
  // van deze pagina (lib/seo/nl-city-copy). Overal elders undefined, en de aanroeper laat
  // haar dan weg — in het slechtste geval ontbreekt er dus een alinea.
  const nlContext = nlCityCopy("farming", lang, city);
  // Polski akapit, wyłącznie dla polskich miejscowości na polskiej wersji tej strony
  // (lib/seo/pl-city-copy). Wszędzie indziej undefined, a wywołujący wtedy go pomija — w
  // najgorszym razie brakuje więc akapitu, nigdy nie pojawia się akapit błędny.
  const plContext = plCityCopy("farming", lang, city);
  // Finnischer Absatz, nur fuer finnische Orte auf der finnischen Fassung dieser Seite
  // (lib/seo/fi-city-copy). Die gemeinsame finnische Reihe sagt „16 päivän ennuste" — ein
  // Horizontwort, das in NULL von 199 gemessenen Autovervollstaendigungslisten vorkommt;
  // gesucht werden 10 vrk und 15 vrk. undefined ueberall sonst, und ViewProse verwirft das.
  const fiContext = fiCityCopy("farming", lang, city);
  // Y el párrafo español para los municipios españoles, con la misma puerta: lengua `es`
  // Y país ES. Fuera de ahí devuelve undefined y ViewProse lo descarta.
  const esContext = esCityCopy("farming", lang, city);
  // Japanischer Absatz, nur fuer japanische Orte auf der japanischen Fassung
  // (lib/seo/ja-city-copy). Die gemeinsame Vorlage sagte 16日間 — ein Fenster, das in
  // NULL von 132 gemessenen Autovervollstaendigungslisten vorkommt. undefined
  // ueberall sonst, und ViewProse verwirft das.
  const jaContext = jaCityCopy("farming", lang, city);
  // Και το ίδιο για τους ελληνικούς τόπους στην ελληνική έκδοση. Η παράγραφος ηλιακής
  // γεωμετρίας βγαίνει από το γεωγραφικό πλάτος ΜΟΝΟ, άρα δύο πόλεις στον ίδιο παράλληλο
  // έμπαιναν στα αποτελέσματα με την ίδια περίοδο και χωρίς καμία ελληνική λέξη του
  // αντικειμένου. Ο νομός, ο τύπος κλίματος και η λέξη της όψης μπαίνουν από εδώ.
  // undefined σε κάθε άλλη γλώσσα και κάθε άλλη χώρα. Δες lib/seo/el-city-copy.
  const elContext = elCityCopy("farming", lang, city);
  // Und der russische Absatz fuer russische Orte auf der russischen Fassung. Derselbe
  // Grund wie bei den Schwesterschichten und ein eigener dazu: der sonnengeometrische
  // Absatz kommt aus dem BREITENGRAD allein, und 767 von 813 russischen Seiten druckten
  // ihren Ortsnamen ueberdies LATEINISCH. Tor: Sprache `ru` UND Land RU. Siehe
  // lib/seo/ru-city-copy; ueberall sonst undefined, und ViewProse verwirft das.
  const ruContext = ruCityCopy("farming", lang, city);
  // Och den svenska paragrafen, för svenska orter på den svenska versionen av den här sidan
  // (lib/seo/sv-city-copy). Den talar vyns egna MÄTTA svenska produktord — `regnradar`,
  // `pollenprognos` med björkens årscykel i stället för en uppräkning av datalagren,
  // i stället för `klimat`, `soltimmar` med december som det ord marknaden faktiskt lägger
  // till — och den nämner LÄNET, som varje svensk konkurrent bär och som våra sidor inte
  // nämnde någonstans i löpande text. undefined överallt annars, Finland och Åland
  // inräknade, och ViewProse kastar bort det.
  const svContext = svCityCopy("farming", lang, city);
  // Ve Turk yerlerinin Turkce sayfasi. Bu gorunumler bugune kadar enlemden turetilmis
  // ORTAK bir paragrafi tasiyordu — iki sayisi degismis ayni cumle. undefined her baska
  // dil ve ulkede atlanir. Bkz. lib/seo/tr-city-copy.
  const trContext = trCityCopy("farming", lang, city);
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

      <ViewHero view="farming" title={p("h1", { city: cityLabel, country: h1Land })} summary={summary} />

      {/* ── Now: soil temp, soil moisture, ET0 & rain today ─────────────────── */}
      {/* Die Karte traegt die Bewertung der Feldarbeit: ein Schleier in der Farbe des
          Spritzurteils. "gut" und "schlecht" unterschieden sich vorher nur in einem
          Nebensatz unter den Kacheln. */}
      <section className="relative overflow-hidden rounded-3xl glass p-5" aria-labelledby="farming-weather-now-heading">
        {sprayColorNow && (
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-32" style={{ background: `linear-gradient(to bottom, ${tint(sprayColorNow, 12)}, transparent)` }} />
        )}
        <h2 id="farming-weather-now-heading" className="relative mb-4 text-sm font-semibold text-ink">{p("nowHeading")}</h2>
        <div className="relative grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <HoverTip className="block" ariaLabel={`${p("soilTempSurface")}${labelSep(lang)}${n(cur.soilTempSurfaceC, 1)} °C`} tip={{ label: p("soilTempSurface"), value: `${n(cur.soilTempSurfaceC, 1)} °C`, sub: p("soilTempSurfaceNote"), accent: SOIL }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[11px] font-medium text-ink-dim">{p("soilTempSurface")}</div>
              {/* Dieselbe Schwellenfarbe wie im Profil darunter: kalt, Uebergang, warm genug. */}
              <div className="tnum mt-1 text-2xl font-semibold" style={{ color: soilTempColor(cur.soilTempSurfaceC) }}>{n(cur.soilTempSurfaceC, 1)}<span className="text-sm">°</span></div>
            </div>
          </HoverTip>
          <HoverTip className="block" ariaLabel={`${p("soilMoistureSurface")}${labelSep(lang)}${vwc(cur.soilMoistureSurface)} m³/m³ · ${soilStateLabel}`} tip={{ label: p("soilMoistureSurface"), value: `${vwc(cur.soilMoistureSurface)} m³/m³`, sub: soilStateLabel, accent: WATER }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[11px] font-medium text-ink-dim">{p("soilMoistureSurface")}</div>
              <div className="tnum mt-1 text-2xl font-semibold" style={{ color: moistColor(cur.soilMoistureSurface) }}>{vwc(cur.soilMoistureSurface)}</div>
              <div className="mt-0.5 text-[11px] font-medium" style={{ color: moistColor(cur.soilMoistureSurface) }}>{soilStateLabel}</div>
            </div>
          </HoverTip>
          <HoverTip className="block" ariaLabel={`${p("et0Today")}${labelSep(lang)}${mm(data.et0Today)}`} tip={{ label: p("et0Today"), value: mm(data.et0Today), sub: p("et0Note"), accent: ACCENTS.hot }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[11px] font-medium text-ink-dim">{p("et0Today")}</div>
              <div className="tnum mt-1 text-2xl font-semibold " style={{ color: et0Color(data.et0Today) }}>{n(data.et0Today, 1)} <span className="text-xs font-normal text-ink-dim">mm</span></div>
            </div>
          </HoverTip>
          <HoverTip className="block" ariaLabel={[`${p("rainToday")}${labelSep(lang)}${mm(data.precipToday)}`, todayBalance != null ? `${todayBalance > 0 ? "+" : ""}${mm(todayBalance)}` : null].filter(Boolean).join(" · ")} tip={{ label: p("rainToday"), value: mm(data.precipToday), sub: todayBalance != null ? `${todayBalance > 0 ? "+" : ""}${mm(todayBalance)}` : p("rainNote"), accent: WATER }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[11px] font-medium text-ink-dim">{p("rainToday")}</div>
              <div className="tnum mt-1 text-2xl font-semibold text-ink">{n(data.precipToday, 1)} <span className="text-xs font-normal text-ink-dim">mm</span></div>
              {/* Heute unterm Strich: Regen minus Verdunstung. Beide Zahlen stehen in der Zeile
                  nebeneinander, geteilt hat sie bisher niemand — dabei ist das die Frage der
                  Seite, und die Wochensumme daneben beantwortet sie erst fuer sieben Tage. */}
              {todayBalance != null && (
                <div className="mt-0.5 text-[11px] font-medium" style={{ color: todayBalance > 0 ? WATER : ACCENTS.warn }}>
                  {todayBalance > 0 ? "+" : ""}{mm(todayBalance)}
                </div>
              )}
            </div>
          </HoverTip>
        </div>
        {data.sprayWindow && (
          <p className="relative mt-3 text-[12px] text-ink-dim">
            <span className="me-1.5 inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ background: tint(SPRAY_COLOR[data.sprayWindow], 14), color: SPRAY_COLOR[data.sprayWindow] }}>
              {p(`spray.${data.sprayWindow}`)}
            </span>
            {p("sprayLead", { window: p(`spray.${data.sprayWindow}`) })}
          </p>
        )}
        {data.frost.anyFrost && (
          <p className="relative mt-1.5 text-[12px] font-medium" style={{ color: FROST }}>{p("frostLead", { nights: data.frost.nights, min: `${n(data.frost.minTMinC, 1)} °C` })}</p>
        )}
      </section>

      {/* ── Spritzfenster der naechsten 24 Stunden ─────────────────────────── */}
      {sprayBars.length >= 4 && (
        <section className="rounded-3xl glass p-5" aria-labelledby="farming-weather-next24h">
          <h2 id="farming-weather-next24h" className="mb-3 text-sm font-semibold text-ink">{aqiUi(lang, "next24h")}</h2>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {nextWin && (
              <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold" style={{ background: tint(SPRAY_COLOR.good, 14), color: SPRAY_COLOR.good }}>
                <Clock3 className="size-3.5 shrink-0" aria-hidden="true" />
                {p("spray.good")}
                <span className="tnum font-medium opacity-80">{numRange(hm(nextWin.from), hm(nextWin.to), lang)}</span>
              </span>
            )}
            {/* Frost im Fenster: Uhrzeit und Tiefstwert, ohne ein neues Wort — das Symbol und
                die Zahlen sagen es, die vorgelesene Beschriftung nennt es beim Namen. */}
            {frostSpan && (
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold weathervio-alarm"
                style={{ background: tint(FROST, 14), color: FROST }}
                aria-label={p("frostLead", { nights: data.frost.nights, min: `${n(data.frost.minTMinC, 1)} °C` })}
              >
                <Snowflake className="size-3.5 shrink-0" aria-hidden="true" />
                <span className="tnum">{numRange(hm(frostSpan.from), hm(frostSpan.to), lang)}</span>
                <span className="tnum font-medium opacity-80">{n(frostSpan.min, 1)} °C</span>
              </span>
            )}
            {sprayGoodHours > 0 && sprayGoodHours < sprayWin.length && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1 text-xs text-ink-soft">
                <span className="tnum">{formatHours(sprayGoodHours, bcp)}</span>
              </span>
            )}
          </div>
          {/* Die Balken zeigen den WIND, die Farbe das Urteil — und die beiden Marken sind die
              Grenzen, um die es geht: ab 15 km/h wird es eng, ab 20 ist Schluss. */}
          <HourlyBarStrip
            heading={windLabel}
            bars={sprayBars}
            markFirst
            refs={[
              { pct: (15 / maxSprayWind) * 100, label: "15", color: SPRAY_COLOR.marginal },
              { pct: (20 / maxSprayWind) * 100, label: "20", color: SPRAY_COLOR.poor },
            ]}
            marks={rainMarks}
          />
          <p className="sr-only">{spraySpansText}</p>
        </section>
      )}

      {/* ── Soil profile (the farming hero): temperature & moisture by depth ── */}
      <section className="rounded-3xl glass p-5" aria-labelledby="farming-weather-profile-heading">
        <h2 id="farming-weather-profile-heading" className="mb-1 text-sm font-semibold text-ink">{p("profileHeading")}</h2>
        <p className="mb-4 text-[12px] leading-relaxed text-ink-dim">{p("profileNote")}</p>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Soil temperature by depth */}
          <div>
            <h3 className="mb-3 text-xs font-semibold text-ink-soft">{p("soilTempProfile")}</h3>
            <ul className="space-y-2.5" dir="ltr">
              {data.soilTemps.map((l) => {
                // Die Balkenlaenge zeigt die TEMPERATUR, nicht die Tiefe.
                //
                // Vorher war sie `depthCm / maxDepth`: der 54-cm-Balken war immer der laengste,
                // egal was an ihm stand. Ein Balken, dessen Laenge nichts ueber die Zahl daneben
                // sagt, ist Dekoration mit Messanspruch. Die Tiefe steht als Beschriftung links
                // und braucht keine zweite Darstellung.
                //
                // Feste Achse 0–30 °C statt Maximum der Reihe: sonst sieht ein Boden mit 6 bis
                // 8 °C genauso "voll" aus wie einer mit 24 bis 28 — und die Saatschwelle, um
                // die es geht, waere nicht ablesbar.
                const widthPct = l.tempC == null ? 4 : Math.max(4, Math.min(100, (l.tempC / SOIL_TEMP_SCALE) * 100));
                const c = soilTempColor(l.tempC);
                return (
                  <li key={l.depthCm}>
                    <HoverTip className="block" ariaLabel={`${depth(l.depthCm)} · ${n(l.tempC, 1)} °C`} tip={{ label: depth(l.depthCm), value: `${n(l.tempC, 1)} °C`, sub: p("soilTempProfile"), accent: c }}>
                      <div className="flex items-center gap-3">
                        <div className="w-14 shrink-0 text-end text-[11px] font-semibold tabular-nums text-ink-soft">{depth(l.depthCm)}</div>
                        <div className="relative h-6 flex-1 overflow-hidden rounded-md" style={{ background: tint(c, 10) }}>
                          {/* Die Saatschwelle: unter 8 °C keimt Mais nicht, unter 5 °C ruht der
                              Boden praktisch. Als Marke auf derselben Achse. */}
                          {SOIL_TEMP_MARKS.map((t) => (
                            <span key={t} aria-hidden="true" className="absolute inset-y-0 w-px" style={{ left: `${(t / SOIL_TEMP_SCALE) * 100}%`, background: "var(--color-ink)", opacity: 0.22 }} />
                          ))}
                          <div className="relative flex h-full min-w-fit items-center rounded-md px-2" style={{ width: `${widthPct}%`, background: `linear-gradient(to right, ${tint(c, 40)}, ${c})` }}>
                            <span className="tnum text-[11px] font-bold text-white/95 [text-shadow:0_1px_2px_rgba(0,0,0,0.4)]">{n(l.tempC, 1)}°</span>
                          </div>
                        </div>
                      </div>
                    </HoverTip>
                    {/* Nur bei 6 cm: die Spanne des Tages. Fuer die Saatentscheidung zaehlt
                        nicht der Augenblick, sondern ob der Boden ueber Tag ueber die Schwelle
                        kommt — die Stundenreihe weiss das, die Momentaufnahme nicht. */}
                    {l.depthCm === 6 && soil6Range && (
                      <div className="ms-[4.25rem] mt-1 tnum text-[10px] text-ink-dim">
                        {numRange(`${n(soil6Range.min, 1)}°`, `${n(soil6Range.max, 1)}°`, lang)}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Soil moisture by depth */}
          <div>
            <h3 className="mb-3 text-xs font-semibold text-ink-soft">{p("soilMoistureProfile")}</h3>
            <ul className="space-y-2.5" dir="ltr">
              {data.soilMoisture.map((l) => {
                const frac = l.value != null ? Math.min(1, l.value / MOIST_FULL) : 0;
                const widthPct = Math.max(8, frac * 100);
                // Farbe nach ZUSTAND, mit denselben Grenzen, nach denen der Kopf "trocken /
                // feucht / nass" sagt (0,15 und 0,35). Vorher war jede Schicht gleich blau —
                // eine staubtrockene Krume sah aus wie ein gesaettigter Unterboden.
                const mc = moistColor(l.value);
                return (
                  <li key={`${l.topCm}-${l.bottomCm}`}>
                    <HoverTip className="block" ariaLabel={`${band(l.topCm, l.bottomCm)} · ${vwc(l.value)} m³/m³`} tip={{ label: band(l.topCm, l.bottomCm), value: `${vwc(l.value)} m³/m³`, sub: moistStateLabel(l.value), accent: mc }}>
                      <div className="flex items-center gap-3">
                        <div className="w-16 shrink-0 text-end text-[11px] font-semibold tabular-nums text-ink-soft">{band(l.topCm, l.bottomCm)}</div>
                        <div className="h-6 flex-1 overflow-hidden rounded-md" style={{ background: tint(mc, 10) }}>
                          <div className="flex h-full min-w-fit items-center rounded-md px-2" style={{ width: `${widthPct}%`, background: `linear-gradient(to right, ${tint(mc, 40)}, ${mc})` }}>
                            <span className="tnum text-[11px] font-bold text-white/95 [text-shadow:0_1px_2px_rgba(0,0,0,0.4)]">{vwc(l.value)}</span>
                          </div>
                        </div>
                      </div>
                    </HoverTip>
                  </li>
                );
              })}
            </ul>
            <p className="mt-2 text-[10px] text-ink-dim">{p("moistureScaleNote")}</p>
          </div>
        </div>
        {/* Beide Profile als Satz — Balkenlaengen und Farben sind fuer einen Screenreader
            nichts, und die Zahlen stehen ohnehin schon fest. */}
        <p className="sr-only">
          {data.soilTemps.map((l) => `${depth(l.depthCm)}${labelSep(lang)}${n(l.tempC, 1)} °C`).join(". ")}
          {". "}
          {data.soilMoisture.map((l) => `${band(l.topCm, l.bottomCm)}${labelSep(lang)}${vwc(l.value)} m³/m³, ${moistStateLabel(l.value)}`).join(". ")}
        </p>
      </section>

      <AdInArticle />

      {/* ── 7-day water balance: ET0 vs precipitation ───────────────────────── */}
      {et0Days.length >= 2 && (
        <section className="rounded-3xl glass p-5" aria-labelledby="farming-weather-balance-heading">
          <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="farming-weather-balance-heading" className="text-sm font-semibold text-ink">{p("balanceHeading")}</h2>
            {/* Der Bewaesserungshinweis stand nur im Einleitungssatz ganz oben. Er ist das
                Ergebnis dieser Karte und gehoert an sie — in der Farbe seiner Richtung. */}
            {data.irrigationHint && (
              <span className="rounded-full px-2.5 py-1 text-[11px] font-semibold" style={{ background: tint(IRRIGATION_COLOR[data.irrigationHint], 14), color: IRRIGATION_COLOR[data.irrigationHint] }}>
                {balanceLabel}
                {balance != null && <span className="ms-1.5 tnum font-medium opacity-80">{balance > 0 ? "+" : ""}{mm(balance)}</span>}
              </span>
            )}
          </div>
          <p className="mb-4 text-[12px] leading-relaxed text-ink-dim">
            {p("balanceNote", { et0: mm(data.et0SumMm), rain: mm(data.precipSumMm), balance: balance != null ? `${balance > 0 ? "+" : ""}${mm(balance)}` : "—" })}
          </p>
          <ScrubOverlay
            ariaLabel={p("balanceHeading")}
            cols={et0Days.map((dgc, i) => ({
              xPct: ((i + 0.5) / et0Days.length) * 100,
              accent: WATER,
              content: {
                label: dtf(bcp, { weekday: "short" }).format(new Date(`${dgc.date}T12:00:00`)),
                value: `${p("rainShort")}${labelSep(lang)}${mm(dgc.precipSum)}`,
                sub: `${p("et0Short")}${labelSep(lang)}${mm(dgc.et0)}${dgc.precipSum != null && dgc.et0 != null ? ` · ${dgc.precipSum - dgc.et0 > 0 ? "+" : ""}${mm(Math.round((dgc.precipSum - dgc.et0) * 10) / 10)}` : ""}`,
                accent: WATER,
              },
            }))}
          >
            <div className="flex items-end justify-between gap-2" dir="ltr">
              {et0Days.map((dgc) => {
                const rainH = Math.max(3, ((dgc.precipSum ?? 0) / maxFlow) * 100);
                const et0H = Math.max(3, ((dgc.et0 ?? 0) / maxFlow) * 100);
                // Die TAGESBILANZ stand nirgends — nur die Wochensumme im Satz darueber. Dabei
                // ist sie die Aussage der beiden Saeulen: was an diesem Tag unterm Strich in den
                // Boden geht oder ihm fehlt. Vorzeichen und Farbe sagen es auf einen Blick.
                const bal = dgc.precipSum != null && dgc.et0 != null ? Math.round((dgc.precipSum - dgc.et0) * 10) / 10 : null;
                const balColor = bal == null ? undefined : bal > 0 ? WATER : bal < -1 ? ACCENTS.warn : ACCENTS.mod;
                const frostNight = (dgc.tMin ?? 99) <= 0;
                return (
                  <div key={dgc.date} className="flex flex-1 flex-col items-center gap-1.5">
                    <div className="flex h-24 w-full items-end justify-center gap-1">
                      <div className="w-1/2 max-w-[1.1rem] rounded-t-md" title={p("rainShort")} style={{ height: `${rainH}%`, background: `linear-gradient(to top, ${WATER}, ${tint(WATER, 55)})` }} />
                      <div className="w-1/2 max-w-[1.1rem] rounded-t-md" title={p("et0Short")} style={{ height: `${et0H}%`, background: `linear-gradient(to top, ${ACCENTS.hot}, ${tint(ACCENTS.hot, 55)})` }} />
                    </div>
                    <span className="text-[10px] font-medium capitalize text-ink-soft">{dayColumnLabel(dgc.date, bcp)}</span>
                    {bal != null && (
                      <span className="tnum text-[10px] font-semibold" style={{ color: balColor }}>{bal > 0 ? "+" : ""}{mm(bal)}</span>
                    )}
                    {/* Eine Frostnacht gehoert in den einzigen Wochenblick der Seite — tMin
                        liegt je Tag vor und wurde nur fuer die Nachtzaehlung im Satz benutzt. */}
                    {frostNight && (
                      <Snowflake className="size-3 shrink-0" style={{ color: FROST }} aria-label={p("frostLead", { nights: 1, min: `${n(dgc.tMin, 1)} °C` })} />
                    )}
                  </div>
                );
              })}
            </div>
          </ScrubOverlay>
          {/* Die Saeulen als Satz: eine Farbreihe ist fuer einen Screenreader keine Auskunft. */}
          <p className="sr-only">
            {et0Days
              .map((dgc) => `${dayColumnLabel(dgc.date, bcp)}${labelSep(lang)}${p("rainShort")} ${mm(dgc.precipSum)}, ${p("et0Short")} ${mm(dgc.et0)}`)
              .join(". ")}
          </p>
          <div className="mt-2 flex items-center gap-4 text-[10px] text-ink-dim">
            <span className="inline-flex items-center gap-1.5"><span className="inline-block h-2 w-2 rounded-full" style={{ background: WATER }} />{p("rainShort")}</span>
            <span className="inline-flex items-center gap-1.5"><span className="inline-block h-2 w-2 rounded-full" style={{ background: ACCENTS.hot }} />{p("et0Short")}</span>
          </div>
        </section>
      )}

      {/* ── Weiter erkunden: Ansichten dieser Stadt, dieselbe Ansicht anderswo ─── */}
      <ExploreMore heading={ps(lang, "common.exploreMore")}>
        <ExploreGroup label={ps(lang, "common.moreFor", { city: cityName })}>
          {cityMoreForLinks(city, lang, "farming").map((l) => (
            <Link key={l.view} href={l.href} className="chip">{l.label}</Link>
          ))}
        </ExploreGroup>
        {others.length > 0 && (
          <ExploreGroup label={`${p("breadcrumb")} · ${country}`}>
            {others.map((c) => (
              <Link key={c.name} href={`${prefix}${cityPath(c).replace("/weather/", "/farming-weather/")}`} className="chip-icon">
                <Flag code={city.countryCode} className="-ms-0.5" />
                {localizedCity(c.name, lang, c.countryCode)}
              </Link>
            ))}
          </ExploreGroup>
        )}
        <WorldViewStrip lang={lang} view="farming-weather" heading={ps(lang, "common.worldwide")} prefix={prefix} asGroup />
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

/** Farbe einer Bodentemperatur nach den Saatschwellen: kalt, Uebergang, warm genug. */
function soilTempColor(tempC: number | null): string {
  if (tempC == null) return ACCENTS.info;
  if (tempC < 5) return "#7fb2ff";
  if (tempC < 8) return ACCENTS.mod;
  return SOIL;
}

/** Farbe einer Bodenfeuchte nach denselben Grenzen, nach denen der Kopf ihren Zustand benennt. */
function moistColor(v: number | null): string {
  if (v == null) return WATER;
  if (v < 0.15) return ACCENTS.mod;
  if (v > 0.35) return ACCENTS.info;
  return WATER;
}

/** Farbe der Referenzverdunstung: ab 4 mm am Tag zieht der Bestand spuerbar Wasser, ab 6 mm
 *  ist es ein Verdunstungstag, an dem eine Gabe schnell verpufft. */
function et0Color(mmDay: number | null): string {
  if (mmDay == null) return "var(--color-ink)";
  if (mmDay >= 6) return ACCENTS.warn;
  if (mmDay >= 4) return ACCENTS.mod;
  return "var(--color-ink)";
}
