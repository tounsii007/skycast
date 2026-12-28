// Locale-aware mountain / altitude weather page body — rendered by /mountain-weather/<…> and its
// /<lang>/ twins. Server component, ISR. Built on the Open-Meteo pressure-level fields: the
// freezing-level height (Nullgradgrenze), a modelled snow line, and winds + temperature ALOFT at
// standard altitude bands (each band's real height from geopotential_height) — the numbers that
// change sharply with elevation and matter for hikers, alpinists and skiers. All copy localized.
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
import { getMountainCached } from "@/lib/seo/mountain-cached";
import { hasMountainData } from "@/lib/seo/data-quality";
import { compass, fmtNum, speedUnit } from "@/lib/units";
import { ACCENTS, tint } from "@/lib/colors";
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
import { HourlyBarStrip, type HourBar } from "@/components/seo/HourlyBarStrip";
import { numRange, labelSep } from "@/lib/i18n-punctuation";
import { Mountain, Wind } from "lucide-react";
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
import { mountainSiteParagraph } from "@/lib/seo/mountain-site-facts";
import { BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { dayColumnLabel } from "@/lib/day-column";
import type { City } from "@/lib/world-cities";
import { placeLabels } from "@/lib/seo/ld-place-labels";
import { isRetiredView } from "@/lib/seo/retired-views";
import { windAloftColor, snowColor, FROST, TEMP_SCALE_C } from "@/lib/seo/mountain-bands";

// `slug` (the requested segments) is still accepted for route parity but deliberately NOT read:
// every URL this page publishes about itself is derived from the RESOLVED `city`.

export async function MountainWeather({ city, lang }: { city: City; lang: PageLang; slug: string[] }) {
  const bcp = BCP47[lang];
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  const cityName = localizedCity(city.name, lang, city.countryCode);
  // Same-name places carry their region in the HEADING here too, exactly as the /weather page
  // does — "UV Index in Friedberg" is as ambiguous as "Weather in Friedberg" was.
  const cityLabel = cityLabelWithRegion(cityName, city, lang);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, `mountain.${k}`, vars);
  const n = (v: number | null, digits = 0) => (v == null ? "—" : fmtNum(v, bcp, { maximumFractionDigits: digits }));
  /** Hoehe in Metern, mit Tausendertrennung und geschuetztem Leerzeichen vor der Einheit —
   *  `fmtNum` hat `useGrouping` standardmaessig AUS, und "4.806" darf nicht von seinem "m"
   *  getrennt umbrechen. */
  const m = (v: number | null) => (v == null ? "—" : `${fmtNum(v, bcp, { maximumFractionDigits: 0, useGrouping: true })} m`);

  const data = await getMountainCached(city.lat, city.lon);

  // ONE canonical path per render, built from the RESOLVED place: the breadcrumb leaf, the WebPage
  // @id/url and the Dataset url below all reuse this value. It was assembled from the REQUEST
  // segments before, so a superseded or mis-cased slug declared ITSELF canonical while the city
  // rung above it already named the resolved place. null ⇒ no publishable URL for this place in
  // this view; the url-bearing nodes are then dropped rather than aimed at a guess.
  const path = viewPagePath("mountain-weather", city, prefix);

  if (!data || !hasMountainData(data)) {
    return (
      <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="pb-6">
        <ViewTitle view="mountain" title={p("h1", { city: cityLabel, country })} summary={p("unavailable")} examplePlace={{ latitude: city.lat, longitude: city.lon, timezone: city.timezone }} />
      </div>
    );
  }

  const cur = data.current;
  const freezing = data.freezingLevelM;
  const snowLine = data.snowLineM;
  // Altitude bands: the location's own elevation as the base, then each pressure level above it.
  const bands = [
    { altitudeM: data.elevationM, tempC: cur.tempC, windKmh: cur.windKmh, windDir: cur.windDir, base: true as const },
    ...data.levels
      .filter((L) => L.altitudeM != null && (data.elevationM == null || L.altitudeM > data.elevationM + 100))
      .map((L) => ({ altitudeM: L.altitudeM, tempC: L.tempC, windKmh: L.windKmh, windDir: L.windDir, base: false as const })),
  ];

  const summary = p("summary", {
    freezing: freezing != null ? m(freezing) : "—",
    base: data.elevationM != null ? m(data.elevationM) : "—",
  });

  // Cross-links: this country's other cities' mountain-weather pages.
  // Only link siblings/cross-verticals that are indexable (50k gate); wider fetch keeps the
  // country strip full for small countries. Same predicate gates the same-city cross-vertical chips.
  const secondaryIndexable = citySecondaryIndexableLang(city, lang);
  const others = (await topCitiesOf(city.countryCode, 24)).filter((c) => c.name.toLowerCase() !== city.name.toLowerCase()).filter((c) => !isRetiredView("mountain") && citySecondaryIndexableLang(c, lang)).slice(0, 12);
  // Built ONCE and reused by the breadcrumb crumb below, which rebuilt it: cityPath() costs
  // 13.1 us per call (a fresh Intl.DisplayNames per country slug; node 25, measured 30.08.2026).
  const weatherHref = `${prefix}${cityPath(city)}`;
  const updatedIso = new Date().toISOString();

  // The top of the ladder the answer below describes, as this location's model actually reports it.
  const bandAlts = bands.map((b) => b.altitudeM).filter((v): v is number => typeof v === "number");
  const topBandM = bandAlts.length ? Math.max(...bandAlts) : null;

  // What is true of THIS place rather than of mountain pages in general — the freezing level
  // measured against the GROUND rather than sea level, how fast the column actually cools,
  // whether the surface wind belongs to the flow above it, where the zero line travels across the
  // whole week, and how far the days swing. Measured 29.08.2026, 79 % of a mountain page stood
  // word for word on every other one.
  //
  // Silent on every printed value — the freezing level and the elevation each appear three times
  // already, and every band's height, temperature and wind is in the ladder. Silent too on the
  // textbook lapse rate, which one variant of the evergreen paragraph below already states.
  // See lib/seo/mountain-site-facts.
  const siteStory = mountainSiteParagraph(lang as PageLang, {
    name: cityName,
    elevationM: data.elevationM,
    freezingLevelM: data.freezingLevelM,
    baseWindKmh: cur.windKmh,
    baseWindDir: cur.windDir,
    bands,
    hourlyFreezingM: data.hours.map((h) => h.freezingLevelM),
    days: data.days.map((d) => ({ tMaxC: d.tMaxC, tMinC: d.tMinC })),
  });

  const faqs = [
    { q: p("faqQ1", { city: cityName }), a: p("faqA1", { city: cityName, base: m(data.elevationM), freezing: m(freezing) }) },
    {
      q: p("faqQ2"),
      // The answer explains that each band's height is the model's own geopotential height rather
      // than a fixed lapse-rate ladder — and the heights it is talking about are in the table
      // right above. Measured 26.08.2026 this was 41 words with no placeholder at all, identical
      // under every one of the 60,000 city pages.
      a: topBandM != null && data.elevationM != null
        ? `${p("faqA2")} ${p("faqA2Site", { topBand: m(topBandM), siteAlt: m(data.elevationM) })}`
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
      variables: dsVars(lang, ["Freezing-level height (m)", "Snow line (m)", "Temperature aloft (°C)", "Wind aloft (km/h)", "Snowfall (cm)"]),
      dateModified: updatedIso,
      inLanguage: bcp,
    }) : null,
    faqLd(faqs),
  ]);

  // (Die frueheren Scrub-Spalten fuer ein Temperatur-Hoehen-Diagramm sind weg: das Diagramm
  // gibt es auf dieser Seite nicht mehr, die Spalten wurden trotzdem bei jedem Render gebaut.)

  // ── Die Nullgradgrenze im Tagesverlauf ──────────────────────────────────────────────────
  // Sie ist die Kernzahl dieser Seite und stand nur als Momentwert da. hours[].freezingLevelM
  // liegt seit jeher vor — benutzt hat es bisher allein der Fliesstext-Baustein. Fuer eine
  // Tourenplanung entscheidet aber, ob die Null ueber Tag steigt oder auf die eigene Hoehe
  // faellt: dieselbe Zahl, eine andere Frage.
  // Abstand der Nullgradgrenze zur eigenen Hoehe. Positiv = die Null liegt ueber mir.
  const aboveBase = freezing != null && data.elevationM != null ? Math.round(freezing - data.elevationM) : null;
  // Und die Farbe daraus: unter der eigenen Hoehe friert es hier, knapp darueber ist die
  // Grenze in Reichweite einer Tour, weit darueber ist der Tag mild.
  const freezeColor = aboveBase == null ? ACCENTS.info : aboveBase <= 0 ? FROST : aboveBase < 800 ? ACCENTS.mod : ACCENTS.info;

  const fzWin = data.hours.slice(data.nowIndex, data.nowIndex + 24).filter((h) => h.freezingLevelM != null);
  const hm = (iso: string) => dtf(bcp, { hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
  // Die Achse laeuft NICHT ab 0: eine Null um 4000 m staucht den Tagesgang zu einer geraden
  // Wand — 3590 bis 4030 m sind dann vier Prozent Unterschied. Der Boden liegt stattdessen
  // knapp unter dem tieferen von beidem: Tagestief und eigener Hoehe. Damit bleibt die
  // Hoehenmarke im Bild UND der Gang sichtbar.
  const fzValues = fzWin.map((h) => h.freezingLevelM as number);
  const fzMax = Math.max(1, ...fzValues, data.elevationM ?? 0);
  const fzFloor = Math.max(0, Math.min(...fzValues, data.elevationM ?? Number.POSITIVE_INFINITY) - 300);
  const fzSpan = Math.max(1, fzMax - fzFloor);
  const fzPct = (v: number) => Math.max(4, Math.round(((v - fzFloor) / fzSpan) * 100));
  const fzBars: HourBar[] = fzWin.map((h) => {
    const v = h.freezingLevelM as number;
    // Unter der eigenen Hoehe heisst: es friert HIER. Das ist die Farbe, die zaehlt.
    const below = data.elevationM != null && v <= data.elevationM;
    return {
      t: h.time,
      pct: fzPct(v),
      color: below ? FROST : ACCENTS.info,
      label: `${hm(h.time)} · ${m(v)}${h.snowfallCm != null && h.snowfallCm > 0 ? ` · ${p("snowfall")} ${n(h.snowfallCm, 1)} cm` : ""}`,
    };
  });
  // Schneefallstunden als Punkte auf derselben Achse. Die Balken zeigen, WO die Null liegt;
  // der Punkt zeigt, WANN es faellt — und beides zusammen sagt, ob es als Schnee ankommt.
  const snowMarks = fzWin
    .map((h, i) => ((h.snowfallCm ?? 0) > 0 ? { index: i, color: "#dbe7ff", label: `${hm(h.time)} · ${p("snowfall")} ${n(h.snowfallCm, 1)} cm` } : null))
    .filter((x): x is { index: number; color: string; label: string } => x != null);
  const fzMin = fzWin.length ? Math.min(...fzWin.map((h) => h.freezingLevelM as number)) : null;
  const fzPeak = fzWin.length ? Math.max(...fzWin.map((h) => h.freezingLevelM as number)) : null;
  const fzText = fzWin.length
    ? fzWin.map((h) => `${hm(h.time)}${labelSep(lang)}${m(h.freezingLevelM)}`).filter((_, i) => i % 3 === 0).join(". ")
    : "";

  // Evergreen, per-place context (place-sun-geometry.ts) — see city-vertical-context.ts.
  const sunContext = cityVerticalContext("mountain", lang as never, city);
  // Deutscher Zusatzabsatz, nur für deutsche Orte auf der deutschen Fassung dieser Seite
  // (lib/seo/de-city-copy). Gibt überall sonst undefined zurück; ViewProse verwirft das.
  const deContext = deCityCopy("mountain", lang, city);
  // Dansk afsnit, kun for danske steder paa den danske udgave af denne side
  // (lib/seo/da-city-copy). Overalt ellers undefined, og ViewProse kasserer det.
  const daContext = daCityCopy("mountain", lang, city);
  // English extra paragraph, only for US places on the English version of
  // this page (lib/seo/us-city-copy). Undefined everywhere else, and the
  // caller drops that, so at worst a paragraph is missing.
  const usContext = usCityCopy("mountain", lang, city);
  // English paragraph for UK places on the English version of this page only
  // (lib/seo/gb-city-copy). It speaks this view's own MEASURED BRITISH product word, which is
  // not always the American one — "rain radar" rather than "radar", birch and grass rather
  // than ragweed, fourteen days rather than ten — and it names the county and the nation, which
  // every competitor title carries and ours carried nowhere. Undefined everywhere else,
  // including London, which capital-city-copy already owns, and the caller drops that.
  const gbContext = gbCityCopy("mountain", lang, city);
  // English paragraph for the world's capitals and the curated world cities, on the English
  // version of this page only (lib/seo/capital-city-copy). It speaks this view's own measured
  // English product word and names the country, which Trends ranks as a primary query modifier
  // ("portugal lisbon weather" at 100). Undefined everywhere else — including US places, which
  // us-city-copy above already owns — and ViewProse drops that.
  const capContext = capitalCityCopy("mountain", lang, city);
  // And the same for Egypt, Libya, Mauritania and Western Sahara, on the English page: the
  // paragraph names the governorate or district — which every competitor carries in its title
  // and which appears nowhere on our pages — and the word this view actually owns. The gate is
  // English PLUS one of those four countries, so it cannot fire anywhere else, and the capital
  // layer above keeps Cairo, Tripoli, Nouakchott and Laayoune. See lib/seo/nafrica-en-city-copy.
  const naContext = naCityCopy("mountain", lang, city);
  // And the same for Australian places on the English version of this page
  // (lib/seo/au-city-copy). It speaks this view's own MEASURED AUSTRALIAN product word —
  // "bushfire" rather than "wildfire", "flood map", "rain radar" and its loop, "UV rating",
  // "rainfall totals" — and names the state, which every national competitor's title carries
  // and ours carried nowhere. Undefined everywhere else, including the capitals layer's own
  // places, which now refuses Australia; ViewProse drops undefined.
  const auContext = auCityCopy("mountain", lang, city);
  // Paragraphe français, uniquement pour les communes françaises sur la version
  // française de cette page (lib/seo/fr-city-copy). undefined partout ailleurs, et
  // l'appelant l'écarte, donc au pire il manque un paragraphe.
  const frContext = frCityCopy("mountain", lang, city);
  // Et le paragraphe français des villes du Maghreb, même porte et même raison : langue `fr`
  // ET Maroc, Algérie ou Tunisie. Il nomme la région, la wilaya ou le gouvernorat — l'entité
  // par laquelle ce marché trie ses lieux — et le mot propre à cette vue. Voir
  // lib/seo/maghreb-city-copy. Les deux portes françaises sont disjointes par construction :
  // fr-city-copy exige un territoire français, celle-ci les exclut.
  const maghrebContext = maghrebCityCopy("mountain", lang, city);
  const ptContext = ptCityCopy("mountain", lang, city);
  const brContext = brCityCopy("mountain", lang, city);
  const lusoContext = lusoCityCopy("mountain", lang, city);
  // E lo stesso per le localita italiane sulla versione italiana: il paragrafo nomina la
  // regione — l'entita con cui il mercato italiano ordina i luoghi — e parla la parola
  // italiana misurata di questa vista. Vedi lib/seo/it-city-copy.
  const itContext = itCityCopy("mountain", lang, city);
  // Nederlandse alinea, uitsluitend voor plaatsen in Nederland op de Nederlandse versie
  // van deze pagina (lib/seo/nl-city-copy). Overal elders undefined, en de aanroeper laat
  // haar dan weg — in het slechtste geval ontbreekt er dus een alinea.
  const nlContext = nlCityCopy("mountain", lang, city);
  // Polski akapit, wyłącznie dla polskich miejscowości na polskiej wersji tej strony
  // (lib/seo/pl-city-copy). Wszędzie indziej undefined, a wywołujący wtedy go pomija — w
  // najgorszym razie brakuje więc akapitu, nigdy nie pojawia się akapit błędny.
  const plContext = plCityCopy("mountain", lang, city);
  // Finnischer Absatz, nur fuer finnische Orte auf der finnischen Fassung dieser Seite
  // (lib/seo/fi-city-copy). Die gemeinsame finnische Reihe sagt „16 päivän ennuste" — ein
  // Horizontwort, das in NULL von 199 gemessenen Autovervollstaendigungslisten vorkommt;
  // gesucht werden 10 vrk und 15 vrk. undefined ueberall sonst, und ViewProse verwirft das.
  const fiContext = fiCityCopy("mountain", lang, city);
  // Y el párrafo español para los municipios españoles, con la misma puerta: lengua `es`
  // Y país ES. Fuera de ahí devuelve undefined y ViewProse lo descarta.
  const esContext = esCityCopy("mountain", lang, city);
  // Japanischer Absatz, nur fuer japanische Orte auf der japanischen Fassung
  // (lib/seo/ja-city-copy). Die gemeinsame Vorlage sagte 16日間 — ein Fenster, das in
  // NULL von 132 gemessenen Autovervollstaendigungslisten vorkommt. undefined
  // ueberall sonst, und ViewProse verwirft das.
  const jaContext = jaCityCopy("mountain", lang, city);
  // Και το ίδιο για τους ελληνικούς τόπους στην ελληνική έκδοση. Η παράγραφος ηλιακής
  // γεωμετρίας βγαίνει από το γεωγραφικό πλάτος ΜΟΝΟ, άρα δύο πόλεις στον ίδιο παράλληλο
  // έμπαιναν στα αποτελέσματα με την ίδια περίοδο και χωρίς καμία ελληνική λέξη του
  // αντικειμένου. Ο νομός, ο τύπος κλίματος και η λέξη της όψης μπαίνουν από εδώ.
  // undefined σε κάθε άλλη γλώσσα και κάθε άλλη χώρα. Δες lib/seo/el-city-copy.
  const elContext = elCityCopy("mountain", lang, city);
  // Und der russische Absatz fuer russische Orte auf der russischen Fassung. Derselbe
  // Grund wie bei den Schwesterschichten und ein eigener dazu: der sonnengeometrische
  // Absatz kommt aus dem BREITENGRAD allein, und 767 von 813 russischen Seiten druckten
  // ihren Ortsnamen ueberdies LATEINISCH. Tor: Sprache `ru` UND Land RU. Siehe
  // lib/seo/ru-city-copy; ueberall sonst undefined, und ViewProse verwirft das.
  const ruContext = ruCityCopy("mountain", lang, city);
  // Och den svenska paragrafen, för svenska orter på den svenska versionen av den här sidan
  // (lib/seo/sv-city-copy). Den talar vyns egna MÄTTA svenska produktord — `regnradar`,
  // `pollenprognos` med björkens årscykel i stället för en uppräkning av datalagren,
  // i stället för `klimat`, `soltimmar` med december som det ord marknaden faktiskt lägger
  // till — och den nämner LÄNET, som varje svensk konkurrent bär och som våra sidor inte
  // nämnde någonstans i löpande text. undefined överallt annars, Finland och Åland
  // inräknade, och ViewProse kastar bort det.
  const svContext = svCityCopy("mountain", lang, city);
  // Ve Turk yerlerinin Turkce sayfasi. Bu gorunumler bugune kadar enlemden turetilmis
  // ORTAK bir paragrafi tasiyordu — iki sayisi degismis ayni cumle. undefined her baska
  // dil ve ulkede atlanir. Bkz. lib/seo/tr-city-copy.
  const trContext = trCityCopy("mountain", lang, city);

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

      <ViewHero view="mountain" title={p("h1", { city: cityLabel, country })} summary={summary} />

      {/* ── Now: freezing level, snow line, base conditions ─────────────────── */}
      {/* Die Karte traegt die eine Bewertung, die am Berg zaehlt: liegt die Null ueber oder
          unter mir? Vorher waren alle vier Kacheln gleich grau, egal ob die Grenze 2000 m
          ueber dem Ort lag oder 300 m darunter. */}
      <section className="relative overflow-hidden rounded-3xl glass p-5" aria-labelledby="mtn-now">
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-32" style={{ background: `linear-gradient(to bottom, ${tint(freezeColor, 12)}, transparent)` }} />
        <h2 id="mtn-now" className="relative mb-4 text-sm font-semibold text-ink">{p("nowHeading")}</h2>
        <div className="relative grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* `HoverTip` setzt `role="img"`: der Inhalt der Kachel ist damit fuer einen
              Screenreader praesentationell, gelesen wird nur dieses Etikett. Es nannte den
              NAMEN der Groesse und nicht ihren Wert — "Nullgradgrenze", und dann nichts. */}
          <HoverTip className="block" ariaLabel={[`${p("freezingLevel")}${labelSep(lang)}${m(freezing)}`, aboveBase != null ? `${aboveBase > 0 ? "+" : ""}${m(aboveBase)}` : null].filter(Boolean).join(" · ")} tip={{ label: p("freezingLevel"), value: m(freezing), sub: p("freezingLevelNote"), accent: ACCENTS.info }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[11px] font-medium text-ink-dim">{p("freezingLevel")}</div>
              <div className="tnum mt-1 text-2xl font-semibold" style={{ color: freezeColor }}>{m(freezing)}</div>
              {/* Der Abstand zur eigenen Hoehe — die Zahl, die aus zwei Zahlen erst entsteht. */}
              {aboveBase != null && (
                <div className="mt-0.5 tnum text-[11px] font-medium" style={{ color: freezeColor }}>
                  {aboveBase > 0 ? "+" : ""}{m(aboveBase)}
                </div>
              )}
            </div>
          </HoverTip>
          <HoverTip className="block" ariaLabel={`${p("snowLine")}${labelSep(lang)}${m(snowLine)}`} tip={{ label: p("snowLine"), value: m(snowLine), sub: p("snowLineNote"), accent: "#dbe7ff" }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[11px] font-medium text-ink-dim">{p("snowLine")}</div>
              <div className="tnum mt-1 text-2xl font-semibold text-ink">{m(snowLine)}</div>
            </div>
          </HoverTip>
          <div className="metric-tile px-3.5 py-3">
            <div className="text-[11px] font-medium text-ink-dim">{p("baseTemp")}</div>
            <div className="tnum mt-1 text-2xl font-semibold text-ink">{n(cur.tempC, 0)}<span className="text-sm">°</span></div>
            <div className="mt-0.5 text-[11px] text-ink-dim">{p("baseElevation")}{labelSep(lang)}{m(data.elevationM)}</div>
          </div>
          <div className="metric-tile px-3.5 py-3">
            <div className="text-[11px] font-medium text-ink-dim">{p("wind")}</div>
            {/* Dieselbe Schwellenfarbe wie in der Hoehenleiter darunter — am Berg ist der Wind
                keine Zierzahl. Die Boee traegt sie ebenfalls, denn sie ist die groessere. */}
            <div className="tnum mt-1 text-2xl font-semibold" style={{ color: windAloftColor(cur.windKmh) }}>{n(cur.windKmh)} <span className="text-xs font-normal text-ink-dim">{speedUnit("metric", lang)}</span></div>
            <div className="mt-0.5 text-[11px] text-ink-dim">
              {cur.windDir != null ? compass(cur.windDir, lang) : "—"} · {p("gusts")}{" "}
              <span className="tnum font-medium" style={{ color: windAloftColor(cur.gustKmh) }}>{n(cur.gustKmh)}</span>
            </div>
          </div>
        </div>
        {cur.snowDepthCm != null && cur.snowDepthCm > 0 && (
          <p className="relative mt-3 text-[12px]" style={{ color: snowColor(cur.snowDepthCm) }}>
            {p("snowDepthLead", { depth: `${n(cur.snowDepthCm)} cm` })}
          </p>
        )}
      </section>

      {/* ── Conditions by altitude (the mountain hero) ──────────────────────── */}
      <section className="rounded-3xl glass p-5" aria-labelledby="mtn-altitude">
        <h2 id="mtn-altitude" className="mb-1 text-sm font-semibold text-ink">{p("altitudeHeading")}</h2>
        <p className="mb-4 text-[12px] leading-relaxed text-ink-dim">{p("altitudeNote")}</p>
        <ul className="space-y-2.5" dir="ltr">
          {bands.slice().reverse().map((b, i) => {
            // Der Balken misst die TEMPERATUR, nicht die Hoehe.
            //
            // Vorher war seine Laenge `altitudeM / maxAlt`: der oberste Balken war immer der
            // laengste, egal ob −12 °C oder +3 °C an ihm standen. Die Hoehe steht als
            // Beschriftung links und braucht keine zweite Darstellung.
            //
            // Und weil die Frage am Berg die Null ist, waechst der Balken VON DER NULLLINIE:
            // nach rechts ueber null, nach links darunter. Damit sieht man die Frostgrenze im
            // Profil, statt sie aus vier Zahlen zu erschliessen.
            const t = b.tempC;
            const cold = t != null && t <= 0;
            const frac = t == null ? 0 : Math.min(1, Math.abs(t) / TEMP_SCALE_C);
            const half = frac * 50;
            const c = cold ? FROST : ACCENTS.info;
            return (
              <li key={i}>
                <HoverTip
                  className="block"
                  ariaLabel={[`${m(b.altitudeM)}${b.base ? ` · ${p("baseShort")}` : ""}`, `${n(b.tempC, 1)} °C`, b.windKmh != null ? `${p("wind")} ${n(b.windKmh)} ${speedUnit("metric", lang)}` : null].filter(Boolean).join(" · ")}
                  tip={{ label: m(b.altitudeM), value: `${n(b.tempC, 1)} °C`, sub: b.windKmh != null ? `${p("wind")} ${n(b.windKmh)} ${speedUnit("metric", lang)} ${b.windDir != null ? compass(b.windDir, lang) : ""}`.trim() : undefined, accent: cold ? FROST : ACCENTS.info }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-16 shrink-0 text-end text-[11px] font-semibold tabular-nums text-ink-soft">{m(b.altitudeM)}{b.base && <span className="ms-1 text-[10px] font-normal text-ink-dim">·{p("baseShort")}</span>}</div>
                    <div className="relative h-6 flex-1 overflow-hidden rounded-md" style={{ background: tint(c, 8) }}>
                      {/* Die Nulllinie in der Mitte — die einzige Grenze, die am Berg zaehlt. */}
                      <span aria-hidden="true" className="absolute inset-y-0 left-1/2 w-px" style={{ background: "var(--color-ink)", opacity: 0.3 }} />
                      <div
                        className="absolute inset-y-0 rounded-md"
                        style={{
                          left: cold ? `${50 - half}%` : "50%",
                          width: `${Math.max(1.5, half)}%`,
                          background: `linear-gradient(to ${cold ? "left" : "right"}, ${tint(c, 45)}, ${c})`,
                        }}
                      />
                      <span
                        className="absolute top-1/2 -translate-y-1/2 tnum text-[11px] font-bold text-ink"
                        style={cold ? { right: `${50 + 1}%`, paddingRight: "0.35rem" } : { left: `${50 + 1}%`, paddingLeft: "0.35rem" }}
                      >
                        {n(b.tempC, 1)}°
                      </span>
                    </div>
                    {/* Der Wind auf Hoehe stand als graue Zahl da. Am Grat entscheidet er
                        ueber Umkehr oder Weitergehen: ab 40 km/h wird Gehen anstrengend, ab
                        60 km/h ist ein ausgesetzter Grat kein Ort mehr zum Sein. Die Farbe
                        sagt das, die Zahl bleibt. */}
                    <div className="w-24 shrink-0 text-[11px] font-medium tabular-nums" style={{ color: windAloftColor(b.windKmh) }}>
                      {b.windKmh != null ? `${n(b.windKmh)} ${speedUnit("metric", lang)} ${b.windDir != null ? compass(b.windDir, lang) : ""}` : "—"}
                    </div>
                  </div>
                </HoverTip>
              </li>
            );
          })}
        </ul>
        {/* Die Leiter als Satz: Balkenlaengen und Farben sind fuer einen Screenreader nichts. */}
        <p className="sr-only">
          {bands
            .slice()
            .reverse()
            .map((b) => `${m(b.altitudeM)}${labelSep(lang)}${n(b.tempC, 1)} °C${b.windKmh != null ? `, ${p("wind")} ${n(b.windKmh)} ${speedUnit("metric", lang)}` : ""}`)
            .join(". ")}
        </p>
      </section>

      {/* ── Die Nullgradgrenze der naechsten 24 Stunden ────────────────────── */}
      {fzBars.length >= 4 && (
        <section className="rounded-3xl glass p-5" aria-labelledby="mtn-freezing">
          <h2 id="mtn-freezing" className="mb-1 text-sm font-semibold text-ink">{p("freezingLevel")}</h2>
          <p className="mb-3 text-[12px] leading-relaxed text-ink-dim">{p("freezingLevelNote")}</p>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {fzMin != null && fzPeak != null && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1 text-xs text-ink-soft">
                <span className="tnum">{numRange(m(fzMin), m(fzPeak), lang)}</span>
              </span>
            )}
            {data.elevationM != null && (
              <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold" style={{ background: tint(FROST, 14), color: FROST }}>
                <Mountain className="size-3.5 shrink-0" aria-hidden="true" />
                {p("baseElevation")}<span className="tnum font-medium opacity-80">{m(data.elevationM)}</span>
              </span>
            )}
          </div>
          {/* Die Marke ist die EIGENE Hoehe: wo der Balken sie unterschreitet, friert es hier. */}
          <HourlyBarStrip
            heading={p("freezingLevel")}
            bars={fzBars}
            markFirst
            refs={data.elevationM != null ? [{ pct: fzPct(data.elevationM), label: m(data.elevationM), color: FROST }] : []}
            marks={snowMarks}
          />
          <p className="mt-1 text-[10px] text-ink-dim tnum">{numRange(m(Math.round(fzFloor)), m(Math.round(fzMax)), lang)}</p>
          <p className="sr-only">{fzText}</p>
        </section>
      )}

      <AdInArticle />

      {/* ── 7-day snowfall + temperature outlook ────────────────────────────── */}
      {data.days.length >= 2 && (
        <section className="rounded-3xl glass p-5" aria-labelledby="mtn-outlook">
          <h2 id="mtn-outlook" className="mb-4 text-sm font-semibold text-ink">{p("outlookHeading")}</h2>
          <ScrubOverlay
            ariaLabel={p("outlookHeading")}
            cols={data.days.map((d, i) => ({
              xPct: ((i + 0.5) / data.days.length) * 100,
              accent: ACCENTS.info,
              content: {
                label: dtf(bcp, { weekday: "short" }).format(new Date(`${d.date}T12:00:00`)),
                value: `${n(d.tMaxC, 0)}° / ${n(d.tMinC, 0)}°`,
                sub: [d.snowfallCm != null && d.snowfallCm > 0 ? `${p("snowfall")}${labelSep(lang)}${n(d.snowfallCm, 1)} cm` : null, d.gustMaxKmh != null ? `${p("gusts")}${labelSep(lang)}${n(d.gustMaxKmh)} ${speedUnit("metric", lang)}` : null].filter(Boolean).join(" · ") || undefined,
                accent: ACCENTS.info,
              },
            }))}
          >
            <div className="flex items-end justify-between gap-2" dir="ltr">
              {data.days.map((d) => {
                const snow = d.snowfallCm ?? 0;
                const maxSnow = Math.max(1, ...data.days.map((x) => x.snowfallCm ?? 0));
                // Eine Boee ab 60 km/h ist die Nachricht des Tages — gustMaxKmh liegt je Tag
                // vor und stand nirgends. Und das Tagestief entscheidet, ob der Neuschnee
                // liegen bleibt; es stand bisher nur im Tooltip.
                const gusty = (d.gustMaxKmh ?? 0) >= 60;
                return (
                  <div key={d.date} className="flex flex-1 flex-col items-center gap-1.5">
                    <span className="tnum text-[11px] font-semibold text-ink">{n(d.tMaxC, 0)}°</span>
                    <div className="flex h-24 w-full items-end justify-center">
                      <div className="w-full max-w-[2.25rem] rounded-t-md" style={{ height: `${Math.max(4, (snow / maxSnow) * 100)}%`, background: snow > 0 ? `linear-gradient(to top, ${snowColor(snow)}, ${tint(snowColor(snow), 45)})` : tint(ACCENTS.info, 30) }} />
                    </div>
                    <span className="text-[10px] font-medium capitalize text-ink-soft">{dayColumnLabel(d.date, bcp)}</span>
                    <span className="tnum text-[10px] text-ink-dim">{snow > 0 ? `${n(snow, 1)}cm` : "—"}</span>
                    <span className="tnum text-[10px]" style={{ color: (d.tMinC ?? 99) <= 0 ? FROST : "var(--color-ink-dim)" }}>{n(d.tMinC, 0)}°</span>
                    {gusty && (
                      <span className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[9px] font-semibold tnum" style={{ background: tint(ACCENTS.bad, 14), color: ACCENTS.bad }} title={p("gusts")}>
                        <Wind className="size-2.5 shrink-0" aria-hidden="true" />{n(d.gustMaxKmh)}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </ScrubOverlay>
          {/* Die Woche als Satz: Hoechst- und Tiefstwert, Neuschnee, Boee. */}
          <p className="sr-only">
            {data.days
              .map((d) => `${dayColumnLabel(d.date, bcp)}${labelSep(lang)}${n(d.tMaxC, 0)}° / ${n(d.tMinC, 0)}°${d.snowfallCm != null && d.snowfallCm > 0 ? `, ${p("snowfall")} ${n(d.snowfallCm, 1)} cm` : ""}${d.gustMaxKmh != null ? `, ${p("gusts")} ${n(d.gustMaxKmh)} ${speedUnit("metric", lang)}` : ""}`)
              .join(". ")}
          </p>
          <div className="mt-2 text-[10px] text-ink-dim">{p("snowfall")} · °C</div>
        </section>
      )}

      {/* ── Weiter erkunden: Ansichten dieser Stadt, dieselbe Ansicht anderswo ─── */}
      <ExploreMore heading={ps(lang, "common.exploreMore")}>
        <ExploreGroup label={ps(lang, "common.moreFor", { city: cityName })}>
          {cityMoreForLinks(city, lang, "mountain").map((l) => (
            <Link key={l.view} href={l.href} className="chip">{l.label}</Link>
          ))}
        </ExploreGroup>
        {others.length > 0 && (
          <ExploreGroup label={`${p("breadcrumb")} · ${country}`}>
            {others.map((c) => (
              <Link key={c.name} href={`${prefix}${cityPath(c).replace("/weather/", "/mountain-weather/")}`} className="chip-icon">
                <Flag code={city.countryCode} className="-ms-0.5" />
                {localizedCity(c.name, lang, c.countryCode)}
              </Link>
            ))}
          </ExploreGroup>
        )}
        <WorldViewStrip lang={lang} view="mountain-weather" heading={ps(lang, "common.worldwide")} prefix={prefix} asGroup />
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
