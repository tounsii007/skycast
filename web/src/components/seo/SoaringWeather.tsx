// Locale-aware thermal / soaring (paragliding & gliding) weather page body — rendered by
// /soaring-weather/<…> and its /<lang>/ twins. Server component, ISR. Built on the Open-Meteo
// forecast fields that matter to a free-flying pilot: the convective boundary-layer height (the
// "thermal top" a thermal can climb to), instability (CAPE, lifted index), the day's best thermal
// window, and wind at the 10 m / 925 hPa / 850 hPa flight levels. All copy localized.
import { svCityCopy } from "@/lib/seo/sv-city-copy";
import { ViewTitle } from "@/components/shell/ViewTitle";
import { dtf } from "@/lib/intl-cache";
import Link from "next/link";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { topCitiesOf } from "@/lib/db/seo";
import { cityMicroNicheIndexableLang } from "@/lib/seo/robots";
import { cityMoreForLinks } from "@/lib/seo/city-vertical-links";
import { localizedCountry, localizedCity } from "@/lib/place-i18n";
import { getSoaringCached } from "@/lib/seo/soaring-cached";
import { hasSoaringData } from "@/lib/seo/data-quality";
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
import type { City } from "@/lib/world-cities";
import { strengthOf, type SoaringHour } from "@/lib/soaring-server";
import { soarUi, aqiUi } from "@/lib/seo/seo-page-labels";
import { flightWindVerdict, strongShear } from "@/lib/seo/soaring-wind";
import type { AirVerdict } from "@/lib/seo/air-guidance";
import { Clock3, TrendingUp, ArrowRight } from "lucide-react";
import { placeLabels } from "@/lib/seo/ld-place-labels";
import { numRange, labelSep } from "@/lib/i18n-punctuation";

const SOAR = "#f0a04b"; // warm thermal accent

// `slug` (the requested segments) is still accepted for route parity but deliberately NOT read:
// every URL this page publishes about itself is derived from the RESOLVED `city`.
export async function SoaringWeather({ city, lang }: { city: City; lang: PageLang; slug: string[] }) {
  const bcp = BCP47[lang];
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  const cityName = localizedCity(city.name, lang, city.countryCode);
  // Same-name places carry their region in the HEADING here too, exactly as the /weather page
  // does — "UV Index in Friedberg" is as ambiguous as "Weather in Friedberg" was.
  const cityLabel = cityLabelWithRegion(cityName, city, lang);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, `soaring.${k}`, vars);
  const n = (v: number | null, digits = 0) => (v == null ? "—" : fmtNum(v, bcp, { maximumFractionDigits: digits }));
  const m = (v: number | null) => (v == null ? "—" : `${fmtNum(v, bcp, { maximumFractionDigits: 0 })} m`);
  const hhmm = (iso: string | null) =>
    iso ? dtf(bcp, { hour: "2-digit", minute: "2-digit" }).format(new Date(iso.length <= 16 ? `${iso}:00` : iso)) : "—";
  const strengthLabel = (s: string | null) => (s ? p(`strength.${s}`) : "—");

  const data = await getSoaringCached(city.lat, city.lon);

  // ONE canonical path per render, built from the RESOLVED place: the breadcrumb leaf, the WebPage
  // @id/url and the Dataset url below all reuse this value. It was assembled from the REQUEST
  // segments before, so a superseded or mis-cased slug declared ITSELF canonical while the city
  // rung above it already named the resolved place. null ⇒ no publishable URL for this place in
  // this view; the url-bearing nodes are then dropped rather than aimed at a guess.
  const path = viewPagePath("soaring-weather", city, prefix);

  if (!data || !hasSoaringData(data)) {
    return (
      <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="pb-6">
        <ViewTitle view="soaring" title={p("h1", { city: cityLabel, country })} summary={p("unavailable")} examplePlace={{ latitude: city.lat, longitude: city.lon, timezone: city.timezone }} />
      </div>
    );
  }

  const cur = data.current;
  const win = data.bestWindow;

  // Hourly thermal profile: the first forecast day's daylight hours (fall back to the first 14
  // hours if the model reports no daytime slot, so the chart is never empty).
  const day0 = data.hours[0]?.time.slice(0, 10);
  const daylight = data.hours.filter((h) => h.time.slice(0, 10) === day0 && h.isDay && h.blHeightM != null);
  const chartHours: SoaringHour[] = (daylight.length >= 4 ? daylight : data.hours.slice(0, 14)).filter((h) => h.blHeightM != null);
  const maxBL = Math.max(1, ...chartHours.map((h) => h.blHeightM ?? 0));

  // The day's DEEPENING, for the "what is the boundary layer height?" answer. The peak is already
  // on this page twice — the best-window lead and the chart caption — so naming it a third time
  // would be noise. What no sentence says is where the layer starts and how much it gains, which
  // is the part that answers why a dead morning turns into a flyable afternoon. Only from a real
  // daylight profile: the 14-hour fallback starts at the current hour, so its first reading is not
  // a morning reading.
  const morningBL = daylight.length >= 4 ? (chartHours[0]?.blHeightM ?? null) : null;
  const blGain = morningBL != null && maxBL > morningBL ? maxBL - morningBL : null;

  const summary = p("summary", {
    top: cur.thermalTopM != null ? m(cur.thermalTopM) : "—",
    strength: strengthLabel(cur.strength),
    window: win ? numRange(hhmm(win.startTime), hhmm(win.endTime), lang) : "—",
  });

  // Cross-links: this country's other cities' soaring-weather pages.
  // The sibling mesh is a micro-niche vertical (300k gate). The same-city cross-vertical chips
  // live in cityMoreForLinks now, where each entry carries its own target's gate. Wider fetch
  // keeps the country strip full for small countries.
  const others = (await topCitiesOf(city.countryCode, 24)).filter((c) => c.name.toLowerCase() !== city.name.toLowerCase()).filter((c) => cityMicroNicheIndexableLang(c, lang)).slice(0, 12);
  // Built ONCE and reused by the breadcrumb crumb below, which rebuilt it: cityPath() costs
  // 13.1 us per call (a fresh Intl.DisplayNames per country slug; node 25, measured 30.08.2026).
  const weatherHref = `${prefix}${cityPath(city)}`;
  const updatedIso = new Date().toISOString();

  const faqs = [
    { q: p("faqQ1", { city: cityName }), a: p("faqA1", { city: cityName, top: m(cur.thermalTopM), strength: strengthLabel(cur.strength) }) },
    {
      q: p("faqQ2"),
      a: blGain != null && blGain >= 300
        ? `${p("faqA2")} ${p("faqA2Site", { morning: m(morningBL), gain: m(blGain) })}`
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
      variables: dsVars(lang, ["Boundary-layer height (m)", "CAPE (J/kg)", "Lifted index", "Cloud base (m)", "Wind aloft (km/h)"]),
      dateModified: updatedIso,
      inLanguage: bcp,
    }) : null,
    faqLd(faqs),
  ]);

  // Line-chart geometry for the thermal profile (SVG 0–100 viewBox space).
  const W = 100;
  const H = 100;
  const px = (i: number) => (chartHours.length > 1 ? (i / (chartHours.length - 1)) * W : W / 2);
  const py = (v: number | null) => H - ((v ?? 0) / maxBL) * (H - 8) - 4;
  const linePts = chartHours.map((h, i) => `${px(i).toFixed(2)},${py(h.blHeightM).toFixed(2)}`).join(" ");
  const areaPts = `0,${H} ${linePts} ${W},${H}`;

  const WIND_VERDICT_COLOR: Record<AirVerdict, string> = { ok: ACCENTS.good, limit: ACCENTS.warn, avoid: ACCENTS.bad };
  const WIND_VERDICT_KEY: Record<AirVerdict, "verdictOk" | "verdictLimit" | "verdictAvoid"> = { ok: "verdictOk", limit: "verdictLimit", avoid: "verdictAvoid" };

  // Farbe der aktuellen Thermikstufe — dieselbe Rampe, die das Stundenband benutzt.
  const curColor = cur.strength ? ({ weak: ACCENTS.info, moderate: ACCENTS.teal, good: ACCENTS.good, strong: SOAR } as Record<string, string>)[cur.strength] : ACCENTS.info;
  // Der Deckel der aktuellen Stunde.
  const cinNow = data.hours[data.nowIndex]?.cin ?? null;

  // Die Wolkenbasis als zweite Linie. Sie liegt je Stunde im Datensatz (Espy aus Temperatur und
  // Taupunkt) und stand bisher nur als Zahl in der Kachel "jetzt". Fuer einen Piloten ist aber
  // genau der Abstand zwischen beiden Linien der nutzbare Steigbereich: liegt die Basis unter
  // dem Grenzschichtdeckel, entstehen Cumulus und darueber geht nichts mehr.
  const baseLine = chartHours.some((h) => h.cloudBaseM != null)
    ? chartHours.map((h, i) => (h.cloudBaseM == null ? null : `${px(i).toFixed(2)},${py(Math.min(h.cloudBaseM, maxBL)).toFixed(2)}`)).filter(Boolean).join(" ")
    : "";

  // Das beste Fenster liegt als Datensatz vor (data.bestWindow) und stand bisher nur im
  // Fliesstext. Als Spanne ueber der Kurve zeigt es, WELCHE Stunden gemeint sind.
  const idxOfTime = (t: string | null) => (t == null ? -1 : chartHours.findIndex((h) => h.time === t));
  const winSpan = (() => {
    if (!win) return null;
    const a = idxOfTime(win.startTime);
    const b = idxOfTime(win.endTime);
    if (a < 0 || b < a || chartHours.length < 2) return null;
    const step = 100 / (chartHours.length - 1);
    return { left: a * step, width: Math.max(step, (b - a) * step) };
  })();

  // Die aktuelle Stunde auf der Kurve — nur, wenn sie im gezeigten Tag ueberhaupt vorkommt.
  const nowIdx = chartHours.findIndex((h) => h.time === data.hours[data.nowIndex]?.time);

  // Und die Stufe JEDER Stunde, nach derselben Regel wie die Kachel "jetzt" (strengthOf).
  const STRENGTH_COLOR: Record<string, string> = { weak: ACCENTS.info, moderate: ACCENTS.teal, good: ACCENTS.good, strong: SOAR };
  const hourStrength = chartHours.map((h) => strengthOf(h.blHeightM, h.cape));
  const strengthSpansText = (() => {
    const spans: Array<{ k: string; from: string; to: string }> = [];
    chartHours.forEach((h, i) => {
      const k = hourStrength[i] ?? "weak";
      const last = spans[spans.length - 1];
      if (last && last.k === k) last.to = h.time;
      else spans.push({ k, from: h.time, to: h.time });
    });
    return spans.map((sp) => `${p(`strength.${sp.k}`)}${labelSep(lang)}${numRange(hhmm(sp.from), hhmm(sp.to), lang)}`).join(". ");
  })();

  const profileCols: ScrubCol[] = chartHours.map((h, i) => ({
    xPct: chartHours.length > 1 ? (i / (chartHours.length - 1)) * 100 : 50,
    yPct: (py(h.blHeightM) / H) * 100,
    accent: SOAR,
    content: {
      label: hhmm(h.time),
      value: m(h.blHeightM),
      sub: [
        h.cape != null ? `CAPE ${n(h.cape)}` : null,
        h.wind10 != null ? `${p("wind")} ${n(h.wind10)} ${speedUnit("metric", lang)}` : null,
      ]
        .filter(Boolean)
        .join(" · ") || undefined,
      accent: SOAR,
    },
  }));

  const windBands = [
    { key: "surface", label: p("windSurface"), v: cur.wind10, note: "10 m" },
    { key: "l925", label: p("wind925"), v: chartHours.length ? avg(chartHours.map((h) => h.wind925)) : null, note: "925 hPa · ~750 m" },
    { key: "l850", label: p("wind850"), v: chartHours.length ? avg(chartHours.map((h) => h.wind850)) : null, note: "850 hPa · ~1500 m" },
  ];

  // Evergreen, per-place context (place-sun-geometry.ts) — see city-vertical-context.ts.
  const shearWarn = strongShear(windBands[0]?.v ?? null, windBands[2]?.v ?? null);
  const sunContext = cityVerticalContext("soaring", lang as never, city);
  // Deutscher Zusatzabsatz, nur für deutsche Orte auf der deutschen Fassung dieser Seite
  // (lib/seo/de-city-copy). Gibt überall sonst undefined zurück; ViewProse verwirft das.
  const deContext = deCityCopy("soaring", lang, city);
  // Dansk afsnit, kun for danske steder paa den danske udgave af denne side
  // (lib/seo/da-city-copy). Overalt ellers undefined, og ViewProse kasserer det.
  const daContext = daCityCopy("soaring", lang, city);
  // English extra paragraph, only for US places on the English version of
  // this page (lib/seo/us-city-copy). Undefined everywhere else, and the
  // caller drops that, so at worst a paragraph is missing.
  const usContext = usCityCopy("soaring", lang, city);
  // English paragraph for UK places on the English version of this page only
  // (lib/seo/gb-city-copy). It speaks this view's own MEASURED BRITISH product word, which is
  // not always the American one — "rain radar" rather than "radar", birch and grass rather
  // than ragweed, fourteen days rather than ten — and it names the county and the nation, which
  // every competitor title carries and ours carried nowhere. Undefined everywhere else,
  // including London, which capital-city-copy already owns, and the caller drops that.
  const gbContext = gbCityCopy("soaring", lang, city);
  // English paragraph for the world's capitals and the curated world cities, on the English
  // version of this page only (lib/seo/capital-city-copy). It speaks this view's own measured
  // English product word and names the country, which Trends ranks as a primary query modifier
  // ("portugal lisbon weather" at 100). Undefined everywhere else — including US places, which
  // us-city-copy above already owns — and ViewProse drops that.
  const capContext = capitalCityCopy("soaring", lang, city);
  // And the same for Egypt, Libya, Mauritania and Western Sahara, on the English page: the
  // paragraph names the governorate or district — which every competitor carries in its title
  // and which appears nowhere on our pages — and the word this view actually owns. The gate is
  // English PLUS one of those four countries, so it cannot fire anywhere else, and the capital
  // layer above keeps Cairo, Tripoli, Nouakchott and Laayoune. See lib/seo/nafrica-en-city-copy.
  const naContext = naCityCopy("soaring", lang, city);
  // And the same for Australian places on the English version of this page
  // (lib/seo/au-city-copy). It speaks this view's own MEASURED AUSTRALIAN product word —
  // "bushfire" rather than "wildfire", "flood map", "rain radar" and its loop, "UV rating",
  // "rainfall totals" — and names the state, which every national competitor's title carries
  // and ours carried nowhere. Undefined everywhere else, including the capitals layer's own
  // places, which now refuses Australia; ViewProse drops undefined.
  const auContext = auCityCopy("soaring", lang, city);
  // Paragraphe français, uniquement pour les communes françaises sur la version
  // française de cette page (lib/seo/fr-city-copy). undefined partout ailleurs, et
  // l'appelant l'écarte, donc au pire il manque un paragraphe.
  const frContext = frCityCopy("soaring", lang, city);
  // Et le paragraphe français des villes du Maghreb, même porte et même raison : langue `fr`
  // ET Maroc, Algérie ou Tunisie. Il nomme la région, la wilaya ou le gouvernorat — l'entité
  // par laquelle ce marché trie ses lieux — et le mot propre à cette vue. Voir
  // lib/seo/maghreb-city-copy. Les deux portes françaises sont disjointes par construction :
  // fr-city-copy exige un territoire français, celle-ci les exclut.
  const maghrebContext = maghrebCityCopy("soaring", lang, city);
  const ptContext = ptCityCopy("soaring", lang, city);
  const brContext = brCityCopy("soaring", lang, city);
  const lusoContext = lusoCityCopy("soaring", lang, city);
  // E lo stesso per le localita italiane sulla versione italiana: il paragrafo nomina la
  // regione — l'entita con cui il mercato italiano ordina i luoghi — e parla la parola
  // italiana misurata di questa vista. Vedi lib/seo/it-city-copy.
  const itContext = itCityCopy("soaring", lang, city);
  // Nederlandse alinea, uitsluitend voor plaatsen in Nederland op de Nederlandse versie
  // van deze pagina (lib/seo/nl-city-copy). Overal elders undefined, en de aanroeper laat
  // haar dan weg — in het slechtste geval ontbreekt er dus een alinea.
  const nlContext = nlCityCopy("soaring", lang, city);
  // Polski akapit, wyłącznie dla polskich miejscowości na polskiej wersji tej strony
  // (lib/seo/pl-city-copy). Wszędzie indziej undefined, a wywołujący wtedy go pomija — w
  // najgorszym razie brakuje więc akapitu, nigdy nie pojawia się akapit błędny.
  const plContext = plCityCopy("soaring", lang, city);
  // Finnischer Absatz, nur fuer finnische Orte auf der finnischen Fassung dieser Seite
  // (lib/seo/fi-city-copy). Die gemeinsame finnische Reihe sagt „16 päivän ennuste" — ein
  // Horizontwort, das in NULL von 199 gemessenen Autovervollstaendigungslisten vorkommt;
  // gesucht werden 10 vrk und 15 vrk. undefined ueberall sonst, und ViewProse verwirft das.
  const fiContext = fiCityCopy("soaring", lang, city);
  // Y el párrafo español para los municipios españoles, con la misma puerta: lengua `es`
  // Y país ES. Fuera de ahí devuelve undefined y ViewProse lo descarta.
  const esContext = esCityCopy("soaring", lang, city);
  // Japanischer Absatz, nur fuer japanische Orte auf der japanischen Fassung
  // (lib/seo/ja-city-copy). Die gemeinsame Vorlage sagte 16日間 — ein Fenster, das in
  // NULL von 132 gemessenen Autovervollstaendigungslisten vorkommt. undefined
  // ueberall sonst, und ViewProse verwirft das.
  const jaContext = jaCityCopy("soaring", lang, city);
  // Και το ίδιο για τους ελληνικούς τόπους στην ελληνική έκδοση. Η παράγραφος ηλιακής
  // γεωμετρίας βγαίνει από το γεωγραφικό πλάτος ΜΟΝΟ, άρα δύο πόλεις στον ίδιο παράλληλο
  // έμπαιναν στα αποτελέσματα με την ίδια περίοδο και χωρίς καμία ελληνική λέξη του
  // αντικειμένου. Ο νομός, ο τύπος κλίματος και η λέξη της όψης μπαίνουν από εδώ.
  // undefined σε κάθε άλλη γλώσσα και κάθε άλλη χώρα. Δες lib/seo/el-city-copy.
  const elContext = elCityCopy("soaring", lang, city);
  // Und der russische Absatz fuer russische Orte auf der russischen Fassung. Derselbe
  // Grund wie bei den Schwesterschichten und ein eigener dazu: der sonnengeometrische
  // Absatz kommt aus dem BREITENGRAD allein, und 767 von 813 russischen Seiten druckten
  // ihren Ortsnamen ueberdies LATEINISCH. Tor: Sprache `ru` UND Land RU. Siehe
  // lib/seo/ru-city-copy; ueberall sonst undefined, und ViewProse verwirft das.
  const ruContext = ruCityCopy("soaring", lang, city);
  // Och den svenska paragrafen, för svenska orter på den svenska versionen av den här sidan
  // (lib/seo/sv-city-copy). Den talar vyns egna MÄTTA svenska produktord — `regnradar`,
  // `pollenprognos` med björkens årscykel i stället för en uppräkning av datalagren,
  // i stället för `klimat`, `soltimmar` med december som det ord marknaden faktiskt lägger
  // till — och den nämner LÄNET, som varje svensk konkurrent bär och som våra sidor inte
  // nämnde någonstans i löpande text. undefined överallt annars, Finland och Åland
  // inräknade, och ViewProse kastar bort det.
  const svContext = svCityCopy("soaring", lang, city);
  // Ve Turk yerlerinin Turkce sayfasi. Bu gorunumler bugune kadar enlemden turetilmis
  // ORTAK bir paragrafi tasiyordu — iki sayisi degismis ayni cumle. undefined her baska
  // dil ve ulkede atlanir. Bkz. lib/seo/tr-city-copy.
  const trContext = trCityCopy("soaring", lang, city);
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

      <ViewHero view="soaring" title={p("h1", { city: cityLabel, country })} summary={summary} />

      {/* ── Now: thermal top, strength, energy, wind ────────────────────────── */}
      {/* Die Karte traegt die Bewertung: ein Schleier in der Farbe der Thermikstufe, damit
          "schwach" und "stark" sich vor der ersten Zahl unterscheiden. */}
      <section className="relative overflow-hidden rounded-3xl glass p-5" aria-labelledby="soaring-weather-now-heading">
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-36" style={{ background: `linear-gradient(to bottom, ${tint(curColor, 14)}, transparent)` }} />
        <h2 id="soaring-weather-now-heading" className="relative mb-4 text-sm font-semibold text-ink">{p("nowHeading")}</h2>
        <div className="relative grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <HoverTip className="block" ariaLabel={[`${p("thermalTop")}${labelSep(lang)}${m(cur.thermalTopM)}`, cur.cloudBaseM != null ? `${p("cloudBase")}${labelSep(lang)}${m(cur.cloudBaseM)}` : null].filter(Boolean).join(" · ")} tip={{ label: p("thermalTop"), value: m(cur.thermalTopM), sub: p("thermalTopNote"), accent: SOAR }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[11px] font-medium text-ink-dim">{p("thermalTop")}</div>
              <div className="tnum mt-1 text-2xl font-semibold text-ink">{m(cur.thermalTopM)}</div>
              {cur.cloudBaseM != null && <div className="mt-0.5 text-[11px] text-ink-dim">{p("cloudBase")}{labelSep(lang)}{m(cur.cloudBaseM)}</div>}
            </div>
          </HoverTip>
          <HoverTip className="block" ariaLabel={`${p("strength.label")}${labelSep(lang)}${strengthLabel(cur.strength)}`} tip={{ label: p("strength.label"), value: strengthLabel(cur.strength), sub: p("strengthNote"), accent: SOAR }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[11px] font-medium text-ink-dim">{p("strength.label")}</div>
              <div className="mt-1 text-2xl font-semibold" style={{ color: curColor }}>{strengthLabel(cur.strength)}</div>
            </div>
          </HoverTip>
          <HoverTip className="block" ariaLabel={[`${p("instability")}${labelSep(lang)}${n(cur.cape)} J/kg`, `${p("liftedIndex")}${labelSep(lang)}${n(cur.liftedIndex, 1)}`, cinNow != null && cinNow >= 25 ? `${soarUi(lang, "cin")}${labelSep(lang)}${n(cinNow)} J/kg` : null].filter(Boolean).join(" · ")} tip={{ label: p("instability"), value: `${n(cur.cape)} J/kg`, sub: p("instabilityNote"), accent: ACCENTS.info }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[11px] font-medium text-ink-dim">{p("instability")}</div>
              <div className="tnum mt-1 text-2xl font-semibold text-ink">{n(cur.cape)} <span className="text-xs font-normal text-ink-dim">J/kg</span></div>
              <div className="mt-0.5 text-[11px] text-ink-dim">{p("liftedIndex")}{labelSep(lang)}{n(cur.liftedIndex, 1)}</div>
              {/* Der Deckel: ohne ihn ausgeloest zu haben, nuetzt die beste Grenzschicht nichts.
                  cin liegt je Stunde vor und stand bisher nirgends. */}
              {cinNow != null && cinNow >= 25 && (
                <div className="mt-0.5 text-[11px] font-medium" style={{ color: ACCENTS.warn }}>{soarUi(lang, "cin")}{labelSep(lang)}{n(cinNow)} J/kg</div>
              )}
            </div>
          </HoverTip>
          <div className="metric-tile px-3.5 py-3">
            <div className="text-[11px] font-medium text-ink-dim">{p("wind")}</div>
            <div className="tnum mt-1 text-2xl font-semibold text-ink">{n(cur.wind10)} <span className="text-xs font-normal text-ink-dim">{speedUnit("metric", lang)}</span></div>
            <div className="mt-0.5 text-[11px] text-ink-dim">{cur.windDir != null ? compass(cur.windDir, lang) : "—"}</div>
          </div>
        </div>
        {/* Das beste Fenster als Chips statt als Nebensatz: es ist die Antwort, wegen der die
            Seite aufgerufen wird. Der Satz bleibt als vorgelesene Fassung erhalten. */}
        {win && (
          <>
            <div className="relative mt-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold" style={{ background: tint(SOAR, 14), color: SOAR }}>
                <Clock3 className="size-3.5 shrink-0" aria-hidden="true" />
                {soarUi(lang, "bestWindow")}
                <span className="tnum font-medium opacity-80">{numRange(hhmm(win.startTime), hhmm(win.endTime), lang)}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1 text-xs text-ink-soft">
                <TrendingUp className="size-3.5 shrink-0 text-ink-dim" aria-hidden="true" />
                <span className="tnum">{m(win.peakM)}</span>
                <span className="tnum text-ink-dim">{hhmm(win.peakTime)}</span>
              </span>
            </div>
            <p className="sr-only">{p("bestWindowLead", { window: numRange(hhmm(win.startTime), hhmm(win.endTime), lang), peak: m(win.peakM), peakTime: hhmm(win.peakTime) })}</p>
          </>
        )}
      </section>

      {/* ── Thermal profile through the day (the hero chart) ─────────────────── */}
      <section className="rounded-3xl glass p-5" aria-labelledby="soaring-weather-profile-heading">
        <h2 id="soaring-weather-profile-heading" className="mb-1 text-sm font-semibold text-ink">{p("profileHeading")}</h2>
        <p className="mb-4 text-[12px] leading-relaxed text-ink-dim">{p("profileNote")}</p>
        <ScrubOverlay ariaLabel={p("profileHeading")} cols={profileCols} className="w-full">
          <div className="relative h-40 w-full" dir="ltr">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full" aria-hidden>
              <defs>
                <linearGradient id="soarFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={SOAR} stopOpacity="0.35" />
                  <stop offset="100%" stopColor={SOAR} stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <polygon points={areaPts} fill="url(#soarFill)" />
              {/* Erst die Basis, dann der Deckel darueber. */}
              {baseLine && <polyline points={baseLine} fill="none" stroke={ACCENTS.info} strokeWidth="1.3" strokeDasharray="3 2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" opacity="0.85" />}
              <polyline points={linePts} fill="none" stroke={SOAR} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </svg>
            {/* Fenster und Jetzt-Marke liegen als HTML ueber der Zeichnung: das SVG skaliert
                ungleichmaessig, ein Kreis darin waere ein Ei. */}
            {winSpan && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 rounded-sm"
                style={{ left: `${winSpan.left}%`, width: `${winSpan.width}%`, background: tint(SOAR, 10), borderInline: `1px solid ${tint(SOAR, 35)}` }}
              />
            )}
            {nowIdx >= 0 && chartHours.length > 1 && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute w-px"
                style={{ left: `${(nowIdx / (chartHours.length - 1)) * 100}%`, top: 0, bottom: 0, background: "var(--color-ink)", opacity: 0.35 }}
              />
            )}
          </div>
        </ScrubOverlay>

        {/* Das Stundenband: die Stufe jeder Stunde in ihrer Farbe, nach derselben Regel wie die
            Kachel "jetzt". Die Kurve sagt, wie hoch — das Band sagt, was das wert ist. */}
        <div className="mt-2 flex gap-px overflow-hidden rounded-full" dir="ltr" aria-hidden="true">
          {chartHours.map((h, i) => (
            <span
              key={h.time}
              className="h-2 flex-1"
              style={{ background: STRENGTH_COLOR[hourStrength[i] ?? "weak"], opacity: hourStrength[i] ? 1 : 0.3 }}
              title={`${hhmm(h.time)} · ${strengthLabel(hourStrength[i])}`}
            />
          ))}
        </div>
        <p className="sr-only">{strengthSpansText}</p>
        {/* Legende: welche Linie ist welche. Beide Woerter liegen uebersetzt vor. */}
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-ink-dim">
          <span className="inline-flex items-center gap-1.5"><span className="inline-block h-0.5 w-4 rounded-full" style={{ background: SOAR }} />{p("thermalTop")}</span>
          {baseLine && (
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-4 rounded-full" style={{ background: `repeating-linear-gradient(to right, ${ACCENTS.info} 0 4px, transparent 4px 7px)` }} />
              {p("cloudBase")}
            </span>
          )}
          {winSpan && <span className="inline-flex items-center gap-1.5"><span className="inline-block size-2 rounded-sm" style={{ background: tint(SOAR, 25) }} />{p("peak")}</span>}
        </div>
        <div className="mt-2 flex justify-between text-[10px] text-ink-dim" dir="ltr">
          <span>{chartHours.length ? hhmm(chartHours[0].time) : ""}</span>
          <span>{p("thermalTop")} (m) · {p("peak")}{labelSep(lang)}{m(maxBL)}</span>
          <span>{chartHours.length ? hhmm(chartHours[chartHours.length - 1].time) : ""}</span>
        </div>
      </section>

      <AdInArticle />

      {/* ── Wind at flight levels ───────────────────────────────────────────── */}
      <section className="rounded-3xl glass p-5" aria-labelledby="soaring-weather-wind-heading">
        <h2 id="soaring-weather-wind-heading" className="mb-1 text-sm font-semibold text-ink">{p("windHeading")}</h2>
        <p className="mb-4 text-[12px] leading-relaxed text-ink-dim">{p("windNote")}</p>
        {/* Jede Ebene traegt ihre Einordnung (siehe lib/seo/soaring-wind): drei nackte Zahlen
            ueberliessen dem Leser genau die Entscheidung, wegen der er hier ist. Die Woerter
            sind die, die Luftqualitaet und Hitzestress schon benutzen — unbedenklich,
            einschraenken, vermeiden. */}
        <div className="grid gap-3 sm:grid-cols-3">
          {windBands.map((b) => {
            const v = flightWindVerdict(b.v);
            const c = v ? WIND_VERDICT_COLOR[v] : undefined;
            return (
              <HoverTip key={b.key} className="block" ariaLabel={`${b.label} ${n(b.v)} ${speedUnit("metric", lang)}`} tip={{ label: b.label, value: `${n(b.v)} ${speedUnit("metric", lang)}`, sub: `${b.note}${v ? ` · ${aqiUi(lang, WIND_VERDICT_KEY[v])}` : ""}`, accent: c ?? ACCENTS.info }}>
                <div className="metric-tile px-3.5 py-3" style={v === "avoid" ? { borderColor: tint(WIND_VERDICT_COLOR.avoid, 40) } : undefined}>
                  <div className="text-[11px] font-medium text-ink-dim">{b.label}</div>
                  <div className="tnum mt-1 text-xl font-semibold" style={{ color: c }}>{n(b.v)} <span className="text-xs font-normal text-ink-dim">{speedUnit("metric", lang)}</span></div>
                  <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2 text-[11px]">
                    {v && <span className="font-medium" style={{ color: c }}>{aqiUi(lang, WIND_VERDICT_KEY[v])}</span>}
                    <span className="text-ink-dim">{b.note}</span>
                  </div>
                </div>
              </HoverTip>
            );
          })}
        </div>
        {/* Nimmt der Wind mit der Hoehe stark zu, ist das die Nachricht des Tages: die Thermik
            wird zerrissen und der Versatz gross. Ohne neues Wort — zwei Zahlen und ein Pfeil. */}
        {shearWarn && (
          <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px]" style={{ color: WIND_VERDICT_COLOR.avoid }}>
            <span className="tnum">{p("windSurface")}{labelSep(lang)}{n(windBands[0].v)}</span>
            <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="tnum font-semibold">{p("wind850")}{labelSep(lang)}{n(windBands[2].v)} {speedUnit("metric", lang)}</span>
          </p>
        )}
      </section>

      {/* ── Weiter erkunden: Ansichten dieser Stadt, dieselbe Ansicht anderswo ─── */}
      <ExploreMore heading={ps(lang, "common.exploreMore")}>
        <ExploreGroup label={ps(lang, "common.moreFor", { city: cityName })}>
          {cityMoreForLinks(city, lang, "soaring").map((l) => (
            <Link key={l.view} href={l.href} className="chip">{l.label}</Link>
          ))}
        </ExploreGroup>
        {others.length > 0 && (
          <ExploreGroup label={`${p("breadcrumb")} · ${country}`}>
            {others.map((c) => (
              <Link key={c.name} href={`${prefix}${cityPath(c).replace("/weather/", "/soaring-weather/")}`} className="chip-icon">
                <Flag code={city.countryCode} className="-ms-0.5" />
                {localizedCity(c.name, lang, c.countryCode)}
              </Link>
            ))}
          </ExploreGroup>
        )}
        <WorldViewStrip lang={lang} view="soaring-weather" heading={ps(lang, "common.worldwide")} prefix={prefix} asGroup />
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

/** Mean of the finite entries in a series, rounded; null when none are finite. */
function avg(xs: Array<number | null>): number | null {
  const v = xs.filter((x): x is number => typeof x === "number" && Number.isFinite(x));
  if (!v.length) return null;
  return Math.round(v.reduce((a, b) => a + b, 0) / v.length);
}
