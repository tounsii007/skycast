// Locale-aware forecast-confidence page body — rendered by /forecast-confidence/<…> and its
// /<lang>/ twins. Server component, ISR. Built on the Open-Meteo ENSEMBLE API: the spread across
// ensemble members measures how much the models agree, i.e. how reliable the forecast is. Shows a
// temperature uncertainty cone (median high with the p10–p90 band), rain probability from member
// agreement, and a per-day confidence table. All copy localized.
import { svCityCopy } from "@/lib/seo/sv-city-copy";
import { ViewTitle } from "@/components/shell/ViewTitle";
import { dtf } from "@/lib/intl-cache";
import { weekdayShortInPhrase } from "@/lib/weekday-in-phrase";
import Link from "next/link";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { topCitiesOf } from "@/lib/db/seo";
import { cityMicroNicheIndexableLang } from "@/lib/seo/robots";
import { cityMoreForLinks } from "@/lib/seo/city-vertical-links";
import { localizedCountry, localizedCity } from "@/lib/place-i18n";
import { getEnsembleCached } from "@/lib/seo/ensemble-cached";
import { hasEnsembleData } from "@/lib/seo/data-quality";
import type { ConfidenceLevel, EnsembleDay } from "@/lib/ensemble-server";
import { fmtNum } from "@/lib/units";
import { ACCENTS, tint } from "@/lib/colors";
import { HoverTip } from "@/components/ui/chart-tooltip";
import { ScrubOverlay, type ScrubCol } from "@/components/ui/ScrubOverlay";
import { trailLd, placeLd, webPageLd, datasetLd, faqLd, jsonLdScript, viewPagePath } from "@/lib/seo/jsonld";
import { dsVars } from "@/lib/seo/dataset-variables";
import { FaqList } from "@/components/seo/FaqList";
import { ViewProse } from "@/components/seo/ViewProse";
import { WorldViewStrip } from "@/components/seo/WorldViewStrip";
import { ExploreMore, ExploreGroup } from "./ExploreMore";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { AdsAllowedProvider } from "@/lib/ads/AdsAllowedContext";
import { ps } from "@/lib/seo/i18n-seo-pages";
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
import type { City } from "@/lib/world-cities";
import { placeLabels } from "@/lib/seo/ld-place-labels";
import { numRange, labelSep } from "@/lib/i18n-punctuation";

const CONF_ACCENT: Record<ConfidenceLevel, string> = { high: ACCENTS.good, medium: ACCENTS.mod, low: ACCENTS.bad };

// `slug` (the requested segments) is still accepted for route parity but deliberately NOT read:
// every URL this page publishes about itself is derived from the RESOLVED `city`.
export async function ForecastConfidence({ city, lang }: { city: City; lang: PageLang; slug: string[] }) {
  const bcp = BCP47[lang];
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  const cityName = localizedCity(city.name, lang, city.countryCode);
  // Same-name places carry their region in the HEADING here too, exactly as the /weather page
  // does — "UV Index in Friedberg" is as ambiguous as "Weather in Friedberg" was.
  const cityLabel = cityLabelWithRegion(cityName, city, lang);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, `confidence.${k}`, vars);
  const n = (v: number | null, digits = 0) => (v == null ? "—" : fmtNum(v, bcp, { maximumFractionDigits: digits }));
  const deg = (v: number | null) => (v == null ? "—" : `${fmtNum(v, bcp, { maximumFractionDigits: 0 })}°`);
  const pctOf = (v: number | null) => (v == null ? "—" : `${Math.round(v * 100)}%`);
  // `weekdayShortInPhrase`, nicht `dtf(..., {weekday:"short"})`: der Tag steht hier HINTER
  // einem Etikett bzw. einer Praeposition, also in Satzstellung. CLDR haelt dafuer eine
  // eigene Form, und in Lettisch unterscheidet sie sich in der Grossschreibung
  // („ceturtd." statt „Ceturtd."). Siehe lib/weekday-in-phrase.ts.
  const wd = (date: string) => weekdayShortInPhrase(new Date(`${date}T12:00:00`), bcp);
  // Der AUSGESCHRIEBENE Tag fuer die nur VORGELESENEN Saetze. `wd` ist die Abkuerzung,
  // weil eine Spalte oder Pille schmal ist — ein sr-only-Absatz hat keine Breite. ICU
  // liefert fuer Japanisch 「木」 und Koreanisch 「목」, je ein einzelnes Zeichen, und eine
  // Vorlesestimme liest das isolierte 木 als „ki": „Baum". Estnisch bekommt den blanken
  // Buchstaben „N", Litauisch „kt". Siehe v1.37.34, wo dasselbe fuer SkiView behoben wurde.
  const spokenDay = (date: string) => dtf(bcp, { weekday: "long" }).format(new Date(`${date}T12:00:00`));

  const data = await getEnsembleCached(city.lat, city.lon);
  // ONE canonical path per render, built from the RESOLVED place: the breadcrumb leaf, the WebPage
  // @id/url and the Dataset url below all reuse this value. It was assembled from the REQUEST
  // segments before, so a superseded or mis-cased slug declared ITSELF canonical while the city
  // rung above it already named the resolved place. null ⇒ no publishable URL for this place in
  // this view; the url-bearing nodes are then dropped rather than aimed at a guess.
  const path = viewPagePath("forecast-confidence", city, prefix);

  if (!data || !hasEnsembleData(data)) {
    return (
      <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="pb-6">
        <ViewTitle view="confidence" title={p("h1", { city: cityLabel, country })} summary={p("unavailable")} examplePlace={{ latitude: city.lat, longitude: city.lon, timezone: city.timezone }} />
      </div>
    );
  }

  const level = data.nearTermConfidence;
  const levelAccent = level ? CONF_ACCENT[level] : ACCENTS.info;
  const levelLabel = level ? p(`level.${level}`) : "—";
  const days = data.days.slice(0, 14);

  const summary = p("summary", {
    level: levelLabel.toLowerCase(),
    spread: data.nearTermSpread != null ? `${n(data.nearTermSpread, 1)} °C` : "—",
    count: data.memberCount,
  });

  // ── Temperature uncertainty cone geometry ───────────────────────────────
  const W = 320;
  const H = 130;
  const temps: number[] = [];
  for (const d of days) for (const v of [d.tHighP10, d.tHighP90, d.tHighMedian, d.tLowMedian]) if (v != null) temps.push(v);
  const tMin = Math.min(...temps);
  const tMax = Math.max(...temps);
  const pad = Math.max(1, (tMax - tMin) * 0.12);
  const lo = tMin - pad;
  const hi = tMax + pad;
  const x = (i: number) => (days.length > 1 ? (i / (days.length - 1)) * W : W / 2);
  const y = (t: number) => H - ((t - lo) / Math.max(0.1, hi - lo)) * H;
  const medHighPts = days.map((d, i) => (d.tHighMedian != null ? `${x(i).toFixed(1)},${y(d.tHighMedian).toFixed(1)}` : null)).filter(Boolean).join(" ");
  const medLowPts = days.map((d, i) => (d.tLowMedian != null ? `${x(i).toFixed(1)},${y(d.tLowMedian).toFixed(1)}` : null)).filter(Boolean).join(" ");
  // Shaded p10–p90 band as a closed polygon (upper edge forward, lower edge back).
  const bandTop = days.map((d, i) => (d.tHighP90 != null ? { x: x(i), y: y(d.tHighP90) } : null)).filter(Boolean) as Array<{ x: number; y: number }>;
  const bandBot = days.map((d, i) => (d.tHighP10 != null ? { x: x(i), y: y(d.tHighP10) } : null)).filter(Boolean) as Array<{ x: number; y: number }>;
  const bandD = bandTop.length >= 2
    ? `M${bandTop.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(" L")} L${bandBot.slice().reverse().map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(" L")} Z`
    : "";

  const coneCols: ScrubCol[] = days.map((d, i) => ({
    xPct: days.length > 1 ? (i / (days.length - 1)) * 100 : 50,
    yPct: d.tHighMedian != null ? ((hi - d.tHighMedian) / Math.max(0.1, hi - lo)) * 100 : undefined,
    accent: d.confidence ? CONF_ACCENT[d.confidence] : ACCENTS.info,
    content: {
      label: wd(d.date),
      value: `${deg(d.tHighMedian)} / ${deg(d.tLowMedian)}`,
      sub: `${p("range")} ${numRange(deg(d.tHighP10), deg(d.tHighP90), lang)} · ${p("spread")} ${n(d.tSpread, 1)} °C`,
      accent: d.confidence ? CONF_ACCENT[d.confidence] : ACCENTS.info,
    },
  }));

  // ── Wie weit traegt die Vorhersage ueberhaupt? ────────────────────────────────────────
  // Das ist die eine Auskunft, wegen der man auf diese Seite kommt, und sie stand nirgends: die
  // Tabelle listet je Tag eine Stufe, aber WO die Reihe kippt, musste man sich selbst
  // heraussuchen. Gesucht wird der letzte Tag, bis zu dem die Stufe durchgehend traegt - die
  // erste Luecke beendet die Strecke, spaetere gute Tage zaehlen nicht mehr dazu. Eine
  // Vorhersage, die Dienstag verlaesslich ist, Mittwoch nicht und Donnerstag wieder, traegt
  // bis Dienstag; alles andere waere Rosinenpickerei.
  const lastReliableIdx = (() => {
    let i = -1;
    for (const d of days) {
      if (d.confidence === "high" || d.confidence === "medium") i++;
      else break;
    }
    return i;
  })();
  const reliableThrough = lastReliableIdx >= 0 ? days[lastReliableIdx] : null;

  // ── Was die beiden Kurven sagen, in Worten ────────────────────────────────────────────
  // Der Kegel ist aria-hidden und war damit vollstaendig stumm. Vorgelesen wird sein EIGENER
  // Inhalt - das p10-p90-Band je Tag. Die Mediane und die Stufe stehen schon in der Tabelle
  // darunter, und die ist ihre vorgelesene Fassung; sie hier zu wiederholen waere Doppelung.
  const coneText = days.some((d) => d.tHighP10 != null && d.tHighP90 != null)
    ? days
        .map((d) => `${spokenDay(d.date)}${labelSep(lang)}${deg(d.tHighMedian)}${d.tHighP10 != null && d.tHighP90 != null ? ` (${p("range")} ${numRange(deg(d.tHighP10), deg(d.tHighP90), lang)})` : ""}`)
        .join(". ")
    : null;
  // Die Regenreihe: die Wahrscheinlichkeit steht zwar in der Tabelle, die MENGE aber nicht -
  // die lag ausschliesslich im Tooltip der Balken.
  const rainText = days.some((d) => d.rainProb != null)
    ? days.map((d) => `${spokenDay(d.date)}${labelSep(lang)}${pctOf(d.rainProb)}, ${p("rainMedian")} ${n(d.rainMedianMm, 1)} mm`).join(". ")
    : null;

  // Cross-links: this country's other cities' confidence pages.
  // The sibling mesh is a micro-niche vertical (300k gate). The same-city cross-vertical chips
  // live in cityMoreForLinks now, where each entry carries its own target's gate. Wider fetch
  // keeps the country strip full for small countries.
  const others = (await topCitiesOf(city.countryCode, 24)).filter((c) => c.name.toLowerCase() !== city.name.toLowerCase()).filter((c) => cityMicroNicheIndexableLang(c, lang)).slice(0, 12);
  // Built ONCE and reused by the breadcrumb crumb below, which rebuilt it: cityPath() costs
  // 13.1 us per call (a fresh Intl.DisplayNames per country slug; node 25, measured 30.08.2026).
  const weatherHref = `${prefix}${cityPath(city)}`;
  const updatedIso = new Date().toISOString();

  const faqs = [
    { q: p("faqQ1", { city: cityName }), a: p("faqA1", { city: cityName, level: levelLabel.toLowerCase(), spread: data.nearTermSpread != null ? `${n(data.nearTermSpread, 1)} °C` : "—" }) },
    { q: p("faqQ2"), a: p("faqA2", { count: data.memberCount }) },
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
      variables: dsVars(lang, ["Median daily high (°C)", "Temperature spread p10–p90 (°C)", "Rain probability (%)", "Confidence level"]),
      dateModified: updatedIso,
      inLanguage: bcp,
    }) : null,
    faqLd(faqs),
  ]);

  // Evergreen, per-place context (place-sun-geometry.ts) — see city-vertical-context.ts.
  const sunContext = cityVerticalContext("confidence", lang as never, city);
  // Deutscher Zusatzabsatz, nur für deutsche Orte auf der deutschen Fassung dieser Seite
  // (lib/seo/de-city-copy). Gibt überall sonst undefined zurück; ViewProse verwirft das.
  const deContext = deCityCopy("confidence", lang, city);
  // Dansk afsnit, kun for danske steder paa den danske udgave af denne side
  // (lib/seo/da-city-copy). Overalt ellers undefined, og ViewProse kasserer det.
  const daContext = daCityCopy("confidence", lang, city);
  // English extra paragraph, only for US places on the English version of
  // this page (lib/seo/us-city-copy). Undefined everywhere else, and the
  // caller drops that, so at worst a paragraph is missing.
  const usContext = usCityCopy("confidence", lang, city);
  // English paragraph for UK places on the English version of this page only
  // (lib/seo/gb-city-copy). It speaks this view's own MEASURED BRITISH product word, which is
  // not always the American one — "rain radar" rather than "radar", birch and grass rather
  // than ragweed, fourteen days rather than ten — and it names the county and the nation, which
  // every competitor title carries and ours carried nowhere. Undefined everywhere else,
  // including London, which capital-city-copy already owns, and the caller drops that.
  const gbContext = gbCityCopy("confidence", lang, city);
  // English paragraph for the world's capitals and the curated world cities, on the English
  // version of this page only (lib/seo/capital-city-copy). It speaks this view's own measured
  // English product word and names the country, which Trends ranks as a primary query modifier
  // ("portugal lisbon weather" at 100). Undefined everywhere else — including US places, which
  // us-city-copy above already owns — and ViewProse drops that.
  const capContext = capitalCityCopy("confidence", lang, city);
  // And the same for Egypt, Libya, Mauritania and Western Sahara, on the English page: the
  // paragraph names the governorate or district — which every competitor carries in its title
  // and which appears nowhere on our pages — and the word this view actually owns. The gate is
  // English PLUS one of those four countries, so it cannot fire anywhere else, and the capital
  // layer above keeps Cairo, Tripoli, Nouakchott and Laayoune. See lib/seo/nafrica-en-city-copy.
  const naContext = naCityCopy("confidence", lang, city);
  // And the same for Australian places on the English version of this page
  // (lib/seo/au-city-copy). It speaks this view's own MEASURED AUSTRALIAN product word —
  // "bushfire" rather than "wildfire", "flood map", "rain radar" and its loop, "UV rating",
  // "rainfall totals" — and names the state, which every national competitor's title carries
  // and ours carried nowhere. Undefined everywhere else, including the capitals layer's own
  // places, which now refuses Australia; ViewProse drops undefined.
  const auContext = auCityCopy("confidence", lang, city);
  // Paragraphe français, uniquement pour les communes françaises sur la version
  // française de cette page (lib/seo/fr-city-copy). undefined partout ailleurs, et
  // l'appelant l'écarte, donc au pire il manque un paragraphe.
  const frContext = frCityCopy("confidence", lang, city);
  // Et le paragraphe français des villes du Maghreb, même porte et même raison : langue `fr`
  // ET Maroc, Algérie ou Tunisie. Il nomme la région, la wilaya ou le gouvernorat — l'entité
  // par laquelle ce marché trie ses lieux — et le mot propre à cette vue. Voir
  // lib/seo/maghreb-city-copy. Les deux portes françaises sont disjointes par construction :
  // fr-city-copy exige un territoire français, celle-ci les exclut.
  const maghrebContext = maghrebCityCopy("confidence", lang, city);
  const ptContext = ptCityCopy("confidence", lang, city);
  const brContext = brCityCopy("confidence", lang, city);
  const lusoContext = lusoCityCopy("confidence", lang, city);
  // E lo stesso per le localita italiane sulla versione italiana: il paragrafo nomina la
  // regione — l'entita con cui il mercato italiano ordina i luoghi — e parla la parola
  // italiana misurata di questa vista. Vedi lib/seo/it-city-copy.
  const itContext = itCityCopy("confidence", lang, city);
  // Nederlandse alinea, uitsluitend voor plaatsen in Nederland op de Nederlandse versie
  // van deze pagina (lib/seo/nl-city-copy). Overal elders undefined, en de aanroeper laat
  // haar dan weg — in het slechtste geval ontbreekt er dus een alinea.
  const nlContext = nlCityCopy("confidence", lang, city);
  // Polski akapit, wyłącznie dla polskich miejscowości na polskiej wersji tej strony
  // (lib/seo/pl-city-copy). Wszędzie indziej undefined, a wywołujący wtedy go pomija — w
  // najgorszym razie brakuje więc akapitu, nigdy nie pojawia się akapit błędny.
  const plContext = plCityCopy("confidence", lang, city);
  // Finnischer Absatz, nur fuer finnische Orte auf der finnischen Fassung dieser Seite
  // (lib/seo/fi-city-copy). Die gemeinsame finnische Reihe sagt „16 päivän ennuste" — ein
  // Horizontwort, das in NULL von 199 gemessenen Autovervollstaendigungslisten vorkommt;
  // gesucht werden 10 vrk und 15 vrk. undefined ueberall sonst, und ViewProse verwirft das.
  const fiContext = fiCityCopy("confidence", lang, city);
  // Y el párrafo español para los municipios españoles, con la misma puerta: lengua `es`
  // Y país ES. Fuera de ahí devuelve undefined y ViewProse lo descarta.
  const esContext = esCityCopy("confidence", lang, city);
  // Japanischer Absatz, nur fuer japanische Orte auf der japanischen Fassung
  // (lib/seo/ja-city-copy). Die gemeinsame Vorlage sagte 16日間 — ein Fenster, das in
  // NULL von 132 gemessenen Autovervollstaendigungslisten vorkommt. undefined
  // ueberall sonst, und ViewProse verwirft das.
  const jaContext = jaCityCopy("confidence", lang, city);
  // Και το ίδιο για τους ελληνικούς τόπους στην ελληνική έκδοση. Η παράγραφος ηλιακής
  // γεωμετρίας βγαίνει από το γεωγραφικό πλάτος ΜΟΝΟ, άρα δύο πόλεις στον ίδιο παράλληλο
  // έμπαιναν στα αποτελέσματα με την ίδια περίοδο και χωρίς καμία ελληνική λέξη του
  // αντικειμένου. Ο νομός, ο τύπος κλίματος και η λέξη της όψης μπαίνουν από εδώ.
  // undefined σε κάθε άλλη γλώσσα και κάθε άλλη χώρα. Δες lib/seo/el-city-copy.
  const elContext = elCityCopy("confidence", lang, city);
  // Und der russische Absatz fuer russische Orte auf der russischen Fassung. Derselbe
  // Grund wie bei den Schwesterschichten und ein eigener dazu: der sonnengeometrische
  // Absatz kommt aus dem BREITENGRAD allein, und 767 von 813 russischen Seiten druckten
  // ihren Ortsnamen ueberdies LATEINISCH. Tor: Sprache `ru` UND Land RU. Siehe
  // lib/seo/ru-city-copy; ueberall sonst undefined, und ViewProse verwirft das.
  const ruContext = ruCityCopy("confidence", lang, city);
  // Och den svenska paragrafen, för svenska orter på den svenska versionen av den här sidan
  // (lib/seo/sv-city-copy). Den talar vyns egna MÄTTA svenska produktord — `regnradar`,
  // `pollenprognos` med björkens årscykel i stället för en uppräkning av datalagren,
  // i stället för `klimat`, `soltimmar` med december som det ord marknaden faktiskt lägger
  // till — och den nämner LÄNET, som varje svensk konkurrent bär och som våra sidor inte
  // nämnde någonstans i löpande text. undefined överallt annars, Finland och Åland
  // inräknade, och ViewProse kastar bort det.
  const svContext = svCityCopy("confidence", lang, city);
  // Ve Turk yerlerinin Turkce sayfasi. Bu gorunumler bugune kadar enlemden turetilmis
  // ORTAK bir paragrafi tasiyordu — iki sayisi degismis ayni cumle. undefined her baska
  // dil ve ulkede atlanir. Bkz. lib/seo/tr-city-copy.
  const trContext = trCityCopy("confidence", lang, city);
  return (
    <AdsAllowedProvider value={cityMicroNicheIndexableLang(city, lang)}>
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

      <ViewHero view="confidence" title={p("h1", { city: cityLabel, country })} summary={summary} />

      {/* ── Now: near-term confidence headline ──────────────────────────────── */}
      <section className="rounded-3xl glass p-5" aria-labelledby="forecast-confidence-now-heading">
        <h2 id="forecast-confidence-now-heading" className="mb-4 text-sm font-semibold text-ink">{p("nowHeading")}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <HoverTip className="block" ariaLabel={`${p("confidenceLevel")}${labelSep(lang)}${levelLabel} · ${p("nearTermLabel")}`} tip={{ label: p("confidenceLevel"), value: levelLabel, sub: level ? p(`levelNote.${level}`) : undefined, accent: levelAccent }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[11px] font-medium text-ink-dim">{p("confidenceLevel")}</div>
              <div className="mt-1 text-2xl font-semibold" style={{ color: levelAccent }}>{levelLabel}</div>
              <div className="mt-0.5 text-[11px] text-ink-dim">{p("nearTermLabel")}</div>
            </div>
          </HoverTip>
          <HoverTip className="block" ariaLabel={`${p("spreadLabel")}: ±${n(data.nearTermSpread != null ? data.nearTermSpread / 2 : null, 1)} °C · ${p("spreadRange", { spread: `${n(data.nearTermSpread, 1)} °C` })}`} tip={{ label: p("spreadLabel"), value: data.nearTermSpread != null ? `${n(data.nearTermSpread, 1)} °C` : "—", sub: p("spreadNote"), accent: levelAccent }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[11px] font-medium text-ink-dim">{p("spreadLabel")}</div>
              <div className="tnum mt-1 text-2xl font-semibold text-ink">±{n(data.nearTermSpread != null ? data.nearTermSpread / 2 : null, 1)}<span className="text-sm"> °C</span></div>
              <div className="mt-0.5 text-[11px] text-ink-dim">{p("spreadRange", { spread: `${n(data.nearTermSpread, 1)} °C` })}</div>
            </div>
          </HoverTip>
          <div className="metric-tile px-3.5 py-3">
            <div className="text-[11px] font-medium text-ink-dim">{p("membersLabel")}</div>
            <div className="tnum mt-1 text-2xl font-semibold text-ink">{n(data.memberCount)}</div>
            <div className="mt-0.5 text-[11px] text-ink-dim">{p("membersNote", { model: data.model })}</div>
          </div>
        </div>
      </section>

      {/* ── Temperature uncertainty cone ────────────────────────────────────── */}
      <section className="rounded-3xl glass p-5" aria-labelledby="forecast-confidence-cone-heading">
        <h2 id="forecast-confidence-cone-heading" className="mb-1 text-sm font-semibold text-ink">{p("coneHeading")}</h2>
        <p className="mb-3 text-[12px] leading-relaxed text-ink-dim">{p("coneNote")}</p>
        {/* Die eine Auskunft, wegen der man auf diese Seite kommt: wie weit die Vorhersage traegt.
            Sie liess sich aus der Tabelle herauslesen - jetzt steht sie da. */}
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {reliableThrough ? (
            <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold" style={{ background: tint(ACCENTS.good, 14), color: ACCENTS.good }}>
              {/* KEIN `capitalize` am Wochentag. Die Klasse veraendert genau die 21 Sprachen,
                  in denen ICU die Abkuerzung kleinschreibt — und Englisch und Deutsch, die
                  beiden, deren Rechtschreibung den Grossbuchstaben WILL, bekommen ihn schon von
                  ICU und sind unberuehrt. Sie wirkte also ausschliesslich dort, wo sie falsch
                  ist: „Fiable jusqu'a Jeu.", „Spolehlive do Ct", „Tillforlitligt till Tors".
                  Hier steht der Wochentag mitten in der Phrase, hinter einer Praeposition.
                  Fuenf der sechs Gegenleser-Gruppen haben es unabhaengig gemeldet (04.10.2026).
                  Die Spaltenkoepfe weiter unten behalten `capitalize`: dort steht der Tag ALLEIN
                  in einer Zelle, und eine Zelle darf satzinitial sein. */}
              {p("reliableThrough")}
              <span className="font-medium opacity-80">{wd(reliableThrough.date)}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold" style={{ background: tint(ACCENTS.bad, 14), color: ACCENTS.bad }}>
              {p("reliableNone")}
            </span>
          )}
        </div>
        <ScrubOverlay ariaLabel={p("coneHeading")} cols={coneCols}>
          <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" style={{ height: "9.5rem" }} preserveAspectRatio="none" role="img" aria-hidden="true">
            {bandD && <path d={bandD} fill={tint(ACCENTS.info, 22)} stroke="none" />}
            {medLowPts && <polyline points={medLowPts} fill="none" stroke={ACCENTS.info} strokeWidth={1.5} strokeDasharray="3 3" strokeLinejoin="round" vectorEffect="non-scaling-stroke" opacity={0.7} />}
            {medHighPts && <polyline points={medHighPts} fill="none" stroke={ACCENTS.hot} strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />}
            {days.map((d, i) => d.tHighMedian != null && (
              <circle key={d.date} cx={x(i)} cy={y(d.tHighMedian)} r={2.5} fill={d.confidence ? CONF_ACCENT[d.confidence] : ACCENTS.hot} stroke="#fff" strokeWidth={1} />
            ))}
          </svg>
        </ScrubOverlay>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-ink-dim">
          <span className="inline-flex items-center gap-1"><span className="inline-block h-2 w-3 rounded-sm" style={{ background: ACCENTS.hot }} />{p("legendHigh")}</span>
          <span className="inline-flex items-center gap-1"><span className="inline-block h-2 w-3 rounded-sm" style={{ background: tint(ACCENTS.info, 40) }} />{p("legendBand")}</span>
          <span className="inline-flex items-center gap-1"><span className="inline-block h-2 w-3 rounded-sm border border-dashed" style={{ borderColor: ACCENTS.info }} />{p("legendLow")}</span>
        </div>
        {/* Der Kegel ist aria-hidden - ohne diesen Satz sagt er einem Screenreader nichts. */}
        {coneText && <p className="sr-only">{coneText}</p>}
      </section>

      <AdInArticle />

      {/* ── Rain agreement ──────────────────────────────────────────────────── */}
      <section className="rounded-3xl glass p-5" aria-labelledby="forecast-confidence-rain-heading">
        <h2 id="forecast-confidence-rain-heading" className="mb-1 text-sm font-semibold text-ink">{p("rainHeading")}</h2>
        <p className="mb-4 text-[12px] leading-relaxed text-ink-dim">{p("rainNote")}</p>
        <ScrubOverlay
          ariaLabel={p("rainHeading")}
          cols={days.map((d, i) => ({
            xPct: ((i + 0.5) / days.length) * 100,
            accent: ACCENTS.info,
            content: {
              label: wd(d.date),
              value: pctOf(d.rainProb),
              sub: `${p("rainMedian")}${labelSep(lang)}${n(d.rainMedianMm, 1)} mm`,
              accent: ACCENTS.info,
            },
          }))}
        >
          {/* 16 columns on a phone leave ~14 px each; "90%" needs ~20 and a flex item never shrinks
              below its content, so the strip ran 26 px out of the card (342 in 316, 15.09.2026).
              Same cure as the mountain outlook: `dense-cols` (globals.css) lets columns shrink and,
              below sm, prints every other day's `col-val` only — every value stays one tap away in
              the scrub tooltip. Die Beschriftung darunter traegt dieselbe Marke: 16 px Spalte gegen
              ein 21 px breites "Mon" lasen sich als "Sat SunMon Tue Wed" (390 px, 04.10.2026), und
              `col-day` laesst in `dense-cols` jede zweite weichen — je 36 px, Achse in
              Zweitagesschritten, in derselben Paritaet wie die Werte darueber. */}
          <div className={`flex items-end justify-between gap-1.5${days.length > 10 ? " dense-cols" : ""}`} dir="ltr">
            {days.map((d) => {
              const prob = d.rainProb ?? 0;
              const strong = prob >= 0.6;
              return (
                <div key={d.date} className="flex flex-1 flex-col items-center gap-1.5">
                  <span className="col-val tnum whitespace-nowrap text-[10px] font-semibold text-ink">{pctOf(d.rainProb)}</span>
                  <div className="flex h-20 w-full items-end justify-center">
                    <div className="w-full max-w-[1.75rem] rounded-t-md" style={{ height: `${Math.max(3, prob * 100)}%`, background: `linear-gradient(to top, ${strong ? ACCENTS.info : tint(ACCENTS.info, 45)}, ${tint(ACCENTS.info, 70)})` }} />
                  </div>
                  <span className="col-day text-[10px] font-medium capitalize text-ink-soft">{dayColumnLabel(d.date, bcp)}</span>
                </div>
              );
            })}
          </div>
        </ScrubOverlay>
        {/* Die Wahrscheinlichkeit steht auch in der Tabelle, die MENGE lag nur im Tooltip. */}
        {rainText && <p className="sr-only">{rainText}</p>}
        <div className="mt-2 text-[10px] text-ink-dim">{p("rainProb")} · {p("rainMedian")} (mm)</div>
      </section>

      {/* ── Per-day confidence table ────────────────────────────────────────── */}
      <section className="rounded-3xl glass p-5" aria-labelledby="forecast-confidence-table-heading">
        <h2 id="forecast-confidence-table-heading" className="mb-4 text-sm font-semibold text-ink">{p("tableHeading")}</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[30rem] text-start text-[12px]">
            <thead>
              <tr className="text-[11px] font-medium text-ink-dim">
                <th className="pb-2 pe-3 font-semibold">{p("colDay")}</th>
                <th className="pb-2 pe-3 font-semibold">{p("colHighLow")}</th>
                <th className="pb-2 pe-3 font-semibold">{p("colSpread")}</th>
                <th className="pb-2 pe-3 font-semibold">{p("colRain")}</th>
                <th className="pb-2 font-semibold">{p("colConfidence")}</th>
              </tr>
            </thead>
            <tbody className="tnum">
              {days.map((d: EnsembleDay) => (
                <tr key={d.date} className="border-t border-white/5">
                  <td className="py-1.5 pe-3 capitalize text-ink-soft">{wd(d.date)}</td>
                  <td className="py-1.5 pe-3 text-ink">{deg(d.tHighMedian)} / {deg(d.tLowMedian)}</td>
                  <td className="py-1.5 pe-3 text-ink-dim">{n(d.tSpread, 1)} °C</td>
                  <td className="py-1.5 pe-3 text-ink-dim">{pctOf(d.rainProb)}</td>
                  <td className="py-1.5">
                    {d.confidence && (
                      <span className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ background: tint(CONF_ACCENT[d.confidence], 14), color: CONF_ACCENT[d.confidence] }}>
                        <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: CONF_ACCENT[d.confidence] }} />
                        {p(`level.${d.confidence}`)}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ── Weiter erkunden: Ansichten dieser Stadt, dieselbe Ansicht anderswo ─── */}
      <ExploreMore heading={ps(lang, "common.exploreMore")}>
        <ExploreGroup label={ps(lang, "common.moreFor", { city: cityName })}>
          {cityMoreForLinks(city, lang, "confidence").map((l) => (
            <Link key={l.view} href={l.href} className="chip">{l.label}</Link>
          ))}
        </ExploreGroup>
        {others.length > 0 && (
          <ExploreGroup label={`${p("breadcrumb")} · ${country}`}>
            {others.map((c) => (
              <Link key={c.name} href={`${prefix}${cityPath(c).replace("/weather/", "/forecast-confidence/")}`} className="chip">
                {localizedCity(c.name, lang, c.countryCode)}
              </Link>
            ))}
          </ExploreGroup>
        )}
        <WorldViewStrip lang={lang} view="forecast-confidence" heading={ps(lang, "common.worldwide")} prefix={prefix} asGroup />
      </ExploreMore>



      {/* This place's own paragraphs, moved here from under the hero (v1.26.11): see ViewProse. */}
      <ViewProse paragraphs={[sunContext, deContext, usContext, gbContext, frContext, maghrebContext, ptContext, brContext, lusoContext, capContext, naContext, auContext, nlContext, plContext, fiContext, itContext, esContext, jaContext, elContext, ruContext, svContext, trContext, daContext]} />
      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <p className="px-1 text-[11px] leading-relaxed text-ink-dim">{p("source")}</p>
      <Link href={`${prefix}/about`} className="block px-1 py-1 text-[11px] text-ink-dim transition hover:text-ink-soft">{ps(lang, "common.freshness")}</Link>
    </div>
    </AdsAllowedProvider>
  );
}
