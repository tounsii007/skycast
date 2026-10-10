// Locale-aware fire-weather (wildfire-danger) page body — rendered by /fire-weather/<…> and its
// /<lang>/ twins. Server component, ISR. Open-Meteo has no ready fire index, so this derives a
// 0–100 danger score from heat, low humidity, wind and antecedent dryness (days since rain) and
// shows the driving ingredients + a 7-day outlook. Explicitly model guidance, NOT an official fire
// warning. Design exemplar for the modern view theme (ember gradient hero + coloured danger bar).
import { svCityCopy } from "@/lib/seo/sv-city-copy";
import { ViewTitle } from "@/components/shell/ViewTitle";
import { dtf } from "@/lib/intl-cache";
import { weekdayShortInPhrase } from "@/lib/weekday-in-phrase";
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
import { fireSiteParagraph } from "@/lib/seo/fire-site-facts";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { topCitiesOf } from "@/lib/db/seo";
import { citySecondaryIndexableLang } from "@/lib/seo/robots";
import { cityMoreForLinks } from "@/lib/seo/city-vertical-links";
import { localizedCountry, localizedCity } from "@/lib/place-i18n";
import { getFireCached } from "@/lib/seo/fire-cached";
import { hasFireData } from "@/lib/seo/data-quality";
import type { FireDanger, FireDay } from "@/lib/fire-server";
import { fmtNum, speedUnit } from "@/lib/units";
import { ACCENTS, tint } from "@/lib/colors";
import { HoverTip } from "@/components/ui/chart-tooltip";
import { ScrubOverlay } from "@/components/ui/ScrubOverlay";
import { trailLd, placeLd, webPageLd, datasetLd, faqLd, jsonLdScript, viewPagePath } from "@/lib/seo/jsonld";
import { dsVars } from "@/lib/seo/dataset-variables";
import { numRange, labelSep } from "@/lib/i18n-punctuation";
import { FaqList } from "@/components/seo/FaqList";
import { ViewProse } from "@/components/seo/ViewProse";
import { Flag } from "@/components/ui/Flag";
import { WorldViewStrip } from "@/components/seo/WorldViewStrip";
import { ExploreMore, ExploreGroup } from "./ExploreMore";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { AdsAllowedProvider } from "@/lib/ads/AdsAllowedContext";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { dayColumnLabel } from "@/lib/day-column";
import type { City } from "@/lib/world-cities";
import { placeLabels } from "@/lib/seo/ld-place-labels";
import { Notice } from "@/components/ui/Notice";

const DANGER_COLOR: Record<FireDanger, string> = {
  low: ACCENTS.good,
  moderate: ACCENTS.mod,
  high: ACCENTS.warn,
  veryHigh: ACCENTS.bad,
  extreme: ACCENTS.extreme,
};

// `slug` (the requested segments) is still accepted for route parity but deliberately NOT read:
// every URL this page publishes about itself is derived from the RESOLVED `city`.
export async function FireWeather({ city, lang }: { city: City; lang: PageLang; slug: string[] }) {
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
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, `fire.${k}`, vars);
  const n = (v: number | null, digits = 0) => (v == null ? "—" : fmtNum(v, bcp, { maximumFractionDigits: digits }));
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

  const data = await getFireCached(city.lat, city.lon);
  // ONE canonical path per render, built from the RESOLVED place: the breadcrumb leaf, the WebPage
  // @id/url and the Dataset url below all reuse this value. It was assembled from the REQUEST
  // segments before, so a superseded or mis-cased slug declared ITSELF canonical while the city
  // rung above it already named the resolved place. null ⇒ no publishable URL for this place in
  // this view; the url-bearing nodes are then dropped rather than aimed at a guess.
  const path = viewPagePath("fire-weather", city, prefix);

  if (!data || !hasFireData(data)) {
    return (
      <div dir={rtl ? "rtl" : "ltr"} className="pb-6">
        <ViewTitle view="fire" title={p("h1", { city: cityLabel, country: h1Land })} summary={p("unavailable")} />
      </div>
    );
  }

  // ── Die Woche: der schlimmste Tag, der Umschlagstag, und alles als Satz ────────────────
  // Sieben Balken in Gefahrenfarben, und beide Lesarten, fuer die man eine solche Reihe
  // ueberhaupt aufsucht, musste man sich aus ihnen abzaehlen.
  const scoredDays = data.days.slice(0, 7).filter((d) => d.score != null);
  // Der schlimmste Tag nach SCORE, nicht nach Stufe: "hoch" deckt eine Spanne von 20 Punkten ab,
  // und innerhalb einer Stufe ist der hoehere Wert der, an dem man nicht grillt.
  const peakDay = scoredDays.length
    ? scoredDays.reduce((a, b) => ((b.score as number) > (a.score as number) ? b : a))
    : null;
  const peakColor = peakDay?.danger ? DANGER_COLOR[peakDay.danger] : ACCENTS.info;
  // Der erste Tag, an dem die Gefahr "hoch" oder darueber erreicht. Nicht genannt, wenn es der
  // heutige ist - dann sagt die Kachel oben es schon, und der Chip waere eine Doppelung.
  const HIGH_BANDS = new Set(["high", "veryHigh", "extreme"]);
  const firstHighIdx = data.days.slice(0, 7).findIndex((d) => d.danger != null && HIGH_BANDS.has(d.danger));
  const firstHighDay = firstHighIdx > 0 ? data.days[firstHighIdx] : null;

  const cur = data.current;
  const danger = data.danger;
  const dangerColor = danger ? DANGER_COLOR[danger] : ACCENTS.info;
  const dangerLabel = danger ? p(`danger.${danger}`) : "—";
  const score = data.score ?? 0;
  const dsr = data.daysSinceRain;
  const dsrLabel = dsr >= 10 ? `${n(dsr)}+` : n(dsr);
  const days = data.days.slice(0, 7);
  // Die Woche als Satz: je Tag der Wert, seine Stufe und die drei Treiber, aus denen er kommt.
  const outlookText = days
    .map((day) => `${spokenDay(day.date)}${labelSep(lang)}${n(day.score)}, ${day.danger ? p(`danger.${day.danger}`) : "—"}. ${n(day.tMaxC, 0)} °C, ${p("humidity")} ${n(day.rhMinPct)} %, ${p("wind")} ${n(day.windMaxKmh)} ${speedUnit("metric", lang)}`)
    .join(". ");

  const summary = p("summary", { level: dangerLabel.toLowerCase(), score: n(data.score) });

  // Fire-danger gradient bar: green → amber → orange → red → purple with a marker at the score.
  const barGradient = `linear-gradient(90deg, ${ACCENTS.good} 0%, ${ACCENTS.good} 16%, ${ACCENTS.mod} 32%, ${ACCENTS.warn} 52%, ${ACCENTS.bad} 72%, ${ACCENTS.extreme} 92%, ${ACCENTS.extreme} 100%)`;

  // Only link siblings/cross-verticals that are indexable (50k gate); wider fetch keeps the
  // country strip full for small countries. Same predicate gates the same-city cross-vertical chips.
  const secondaryIndexable = citySecondaryIndexableLang(city, lang);
  const others = (await topCitiesOf(city.countryCode, 24)).filter((c) => c.name.toLowerCase() !== city.name.toLowerCase()).filter((c) => citySecondaryIndexableLang(c, lang)).slice(0, 12);
  // Built ONCE and reused by the breadcrumb crumb below, which rebuilt it: cityPath() costs
  // 13.1 us per call (a fresh Intl.DisplayNames per country slug; node 25, measured 30.08.2026).
  const weatherHref = `${prefix}${cityPath(city)}`;
  const updatedIso = new Date().toISOString();

  const faqs = [
    { q: p("faqQ1", { city: cityName }), a: p("faqA1", { city: cityName, level: dangerLabel.toLowerCase(), days: dsrLabel }) },
    { q: p("faqQ2"), a: p("faqA2") },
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
      variables: dsVars(lang, ["Fire-danger score (0–100)", "Temperature (°C)", "Minimum humidity (%)", "Maximum wind (km/h)", "Days since rain"]),
      dateModified: updatedIso,
      inLanguage: bcp,
    }) : null,
    faqLd(faqs),
  ]);

  const tile = (label: string, value: string, sub: string, tipSub: string, accent: string = ACCENTS.info) => (
    <HoverTip className="block" ariaLabel={`${label}${labelSep(lang)}${value} · ${sub}`} tip={{ label, value, sub: tipSub, accent }}>
      <div className="metric-tile px-3.5 py-3">
        <div className="text-[11px] font-medium text-ink-dim">{label}</div>
        <div className="tnum mt-1 text-2xl font-semibold text-ink">{value}</div>
        <div className="mt-0.5 text-[11px] text-ink-dim">{sub}</div>
      </div>
    </HoverTip>
  );

  // What is true of THIS site rather than of fire pages in general — when the next wet day lands
  // and what it brings, which ingredient is actually carrying the rating, the shape of the week,
  // the gust factor, and what the air is drying fine dead fuels toward. Measured 29.08.2026,
  // 78 % of a fire page stood word for word on every other one; this is the part that does not.
  // Silent on the score, today's band, and every raw tile value — all printed already, several
  // twice. See lib/seo/fire-site-facts.
  const siteStory = fireSiteParagraph(lang as PageLang, {
    name: cityName,
    current: { tempC: cur.tempC, rhPct: cur.rhPct, windKmh: cur.windKmh, gustKmh: cur.gustKmh },
    days: data.days,
    // The five band names the page already translates, handed over rather than duplicated into a
    // second dictionary that would then have to be kept in sync with this one.
    bandNames: {
      low: p("danger.low"),
      moderate: p("danger.moderate"),
      high: p("danger.high"),
      veryHigh: p("danger.veryHigh"),
      extreme: p("danger.extreme"),
    },
  });

  // Evergreen, per-place context (place-sun-geometry.ts) — see city-vertical-context.ts.
  const sunContext = cityVerticalContext("fire", lang as never, city);
  // Deutscher Zusatzabsatz, nur für deutsche Orte auf der deutschen Fassung dieser Seite
  // (lib/seo/de-city-copy). Gibt überall sonst undefined zurück; ViewProse verwirft das.
  const deContext = deCityCopy("fire", lang, city);
  // Dansk afsnit, kun for danske steder paa den danske udgave af denne side
  // (lib/seo/da-city-copy). Overalt ellers undefined, og ViewProse kasserer det.
  const daContext = daCityCopy("fire", lang, city);
  // Alpenraum-Zusatzabsatz fuer die Schweiz, Oesterreich und Liechtenstein (lib/seo/alpine-city-copy):
  // Deutsch fuer alle drei, Franzoesisch nur fuer die Schweiz. Die drei fallen durch das deutsche
  // Tor (verlangt DE) wie durch das franzoesische (verlangt FR); hier bekommen sie ihren eigenen.
  // Ueberall sonst undefined, und ViewProse verwirft das.
  const alpineContext = alpineCityCopy("fire", lang, city);
  // English extra paragraph, only for US places on the English version of
  // this page (lib/seo/us-city-copy). Undefined everywhere else, and the
  // caller drops that, so at worst a paragraph is missing.
  const usContext = usCityCopy("fire", lang, city);
  // English paragraph for UK places on the English version of this page only
  // (lib/seo/gb-city-copy). It speaks this view's own MEASURED BRITISH product word, which is
  // not always the American one — "rain radar" rather than "radar", birch and grass rather
  // than ragweed, fourteen days rather than ten — and it names the county and the nation, which
  // every competitor title carries and ours carried nowhere. Undefined everywhere else,
  // including London, which capital-city-copy already owns, and the caller drops that.
  const gbContext = gbCityCopy("fire", lang, city);
  // English paragraph for the world's capitals and the curated world cities, on the English
  // version of this page only (lib/seo/capital-city-copy). It speaks this view's own measured
  // English product word and names the country, which Trends ranks as a primary query modifier
  // ("portugal lisbon weather" at 100). Undefined everywhere else — including US places, which
  // us-city-copy above already owns — and ViewProse drops that.
  const capContext = capitalCityCopy("fire", lang, city);
  // And the same for Egypt, Libya, Mauritania and Western Sahara, on the English page: the
  // paragraph names the governorate or district — which every competitor carries in its title
  // and which appears nowhere on our pages — and the word this view actually owns. The gate is
  // English PLUS one of those four countries, so it cannot fire anywhere else, and the capital
  // layer above keeps Cairo, Tripoli, Nouakchott and Laayoune. See lib/seo/nafrica-en-city-copy.
  const naContext = naCityCopy("fire", lang, city);
  // And the same for Australian places on the English version of this page
  // (lib/seo/au-city-copy). It speaks this view's own MEASURED AUSTRALIAN product word —
  // "bushfire" rather than "wildfire", "flood map", "rain radar" and its loop, "UV rating",
  // "rainfall totals" — and names the state, which every national competitor's title carries
  // and ours carried nowhere. Undefined everywhere else, including the capitals layer's own
  // places, which now refuses Australia; ViewProse drops undefined.
  const auContext = auCityCopy("fire", lang, city);
  // Paragraphe français, uniquement pour les communes françaises sur la version
  // française de cette page (lib/seo/fr-city-copy). undefined partout ailleurs, et
  // l'appelant l'écarte, donc au pire il manque un paragraphe.
  const frContext = frCityCopy("fire", lang, city);
  // Et le paragraphe français des villes du Maghreb, même porte et même raison : langue `fr`
  // ET Maroc, Algérie ou Tunisie. Il nomme la région, la wilaya ou le gouvernorat — l'entité
  // par laquelle ce marché trie ses lieux — et le mot propre à cette vue. Voir
  // lib/seo/maghreb-city-copy. Les deux portes françaises sont disjointes par construction :
  // fr-city-copy exige un territoire français, celle-ci les exclut.
  const maghrebContext = maghrebCityCopy("fire", lang, city);
  const ptContext = ptCityCopy("fire", lang, city);
  const brContext = brCityCopy("fire", lang, city);
  const lusoContext = lusoCityCopy("fire", lang, city);
  // E lo stesso per le localita italiane sulla versione italiana: il paragrafo nomina la
  // regione — l'entita con cui il mercato italiano ordina i luoghi — e parla la parola
  // italiana misurata di questa vista. Vedi lib/seo/it-city-copy.
  const itContext = itCityCopy("fire", lang, city);
  // Nederlandse alinea, uitsluitend voor plaatsen in Nederland op de Nederlandse versie
  // van deze pagina (lib/seo/nl-city-copy). Overal elders undefined, en de aanroeper laat
  // haar dan weg — in het slechtste geval ontbreekt er dus een alinea.
  const nlContext = nlCityCopy("fire", lang, city);
  // Polski akapit, wyłącznie dla polskich miejscowości na polskiej wersji tej strony
  // (lib/seo/pl-city-copy). Wszędzie indziej undefined, a wywołujący wtedy go pomija — w
  // najgorszym razie brakuje więc akapitu, nigdy nie pojawia się akapit błędny.
  const plContext = plCityCopy("fire", lang, city);
  // Finnischer Absatz, nur fuer finnische Orte auf der finnischen Fassung dieser Seite
  // (lib/seo/fi-city-copy). Die gemeinsame finnische Reihe sagt „16 päivän ennuste" — ein
  // Horizontwort, das in NULL von 199 gemessenen Autovervollstaendigungslisten vorkommt;
  // gesucht werden 10 vrk und 15 vrk. undefined ueberall sonst, und ViewProse verwirft das.
  const fiContext = fiCityCopy("fire", lang, city);
  // Y el párrafo español para los municipios españoles, con la misma puerta: lengua `es`
  // Y país ES. Fuera de ahí devuelve undefined y ViewProse lo descarta.
  const esContext = esCityCopy("fire", lang, city);
  // Japanischer Absatz, nur fuer japanische Orte auf der japanischen Fassung
  // (lib/seo/ja-city-copy). Die gemeinsame Vorlage sagte 16日間 — ein Fenster, das in
  // NULL von 132 gemessenen Autovervollstaendigungslisten vorkommt. undefined
  // ueberall sonst, und ViewProse verwirft das.
  const jaContext = jaCityCopy("fire", lang, city);
  // Και το ίδιο για τους ελληνικούς τόπους στην ελληνική έκδοση. Η παράγραφος ηλιακής
  // γεωμετρίας βγαίνει από το γεωγραφικό πλάτος ΜΟΝΟ, άρα δύο πόλεις στον ίδιο παράλληλο
  // έμπαιναν στα αποτελέσματα με την ίδια περίοδο και χωρίς καμία ελληνική λέξη του
  // αντικειμένου. Ο νομός, ο τύπος κλίματος και η λέξη της όψης μπαίνουν από εδώ.
  // undefined σε κάθε άλλη γλώσσα και κάθε άλλη χώρα. Δες lib/seo/el-city-copy.
  const elContext = elCityCopy("fire", lang, city);
  // Und der russische Absatz fuer russische Orte auf der russischen Fassung. Derselbe
  // Grund wie bei den Schwesterschichten und ein eigener dazu: der sonnengeometrische
  // Absatz kommt aus dem BREITENGRAD allein, und 767 von 813 russischen Seiten druckten
  // ihren Ortsnamen ueberdies LATEINISCH. Tor: Sprache `ru` UND Land RU. Siehe
  // lib/seo/ru-city-copy; ueberall sonst undefined, und ViewProse verwirft das.
  const ruContext = ruCityCopy("fire", lang, city);
  // Och den svenska paragrafen, för svenska orter på den svenska versionen av den här sidan
  // (lib/seo/sv-city-copy). Den talar vyns egna MÄTTA svenska produktord — `regnradar`,
  // `pollenprognos` med björkens årscykel i stället för en uppräkning av datalagren,
  // i stället för `klimat`, `soltimmar` med december som det ord marknaden faktiskt lägger
  // till — och den nämner LÄNET, som varje svensk konkurrent bär och som våra sidor inte
  // nämnde någonstans i löpande text. undefined överallt annars, Finland och Åland
  // inräknade, och ViewProse kastar bort det.
  const svContext = svCityCopy("fire", lang, city);
  // Ve Turk yerlerinin Turkce sayfasi. Bu gorunumler bugune kadar enlemden turetilmis
  // ORTAK bir paragrafi tasiyordu — iki sayisi degismis ayni cumle. undefined her baska
  // dil ve ulkede atlanir. Bkz. lib/seo/tr-city-copy.
  const trContext = trCityCopy("fire", lang, city);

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

      <ViewHero view="fire" title={p("h1", { city: cityLabel, country: h1Land })} summary={summary} />

      {/* ── Danger gauge ────────────────────────────────────────────────────── */}
      <section className="rounded-3xl glass p-5" aria-labelledby="fire-weather-now-heading">
        <h2 id="fire-weather-now-heading" className="mb-4 text-sm font-semibold text-ink">{p("nowHeading")}</h2>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="shrink-0">
            <div className="flex items-baseline gap-2">
              <span className="tnum text-5xl font-bold leading-none" style={{ color: dangerColor }}>{n(data.score)}</span>
              <span className="text-sm text-ink-dim">/ 100</span>
            </div>
            <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold" style={{ background: tint(dangerColor, 16), color: dangerColor }}>
              <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: dangerColor }} />
              {dangerLabel}
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <div className="relative" dir="ltr">
              <div className="h-3 w-full rounded-full" style={{ background: barGradient }} />
              {/* marker */}
              <div className="absolute -top-1 h-5 w-[3px] -translate-x-1/2 rounded-full bg-white shadow-[0_0_0_1.5px_rgba(0,0,0,0.35)]" style={{ left: `${Math.max(1, Math.min(99, score))}%` }} />
            </div>
            <div className="mt-1.5 flex justify-between text-[11px] font-medium text-ink-dim" dir="ltr">
              <span>{p("danger.low")}</span>
              <span>{p("danger.moderate")}</span>
              <span>{p("danger.high")}</span>
              <span>{p("danger.veryHigh")}</span>
              <span>{p("danger.extreme")}</span>
            </div>
            <p className="mt-2 text-[12px] leading-relaxed text-ink-dim">{p("gaugeNote")}</p>
          </div>
        </div>

        {/* Ingredient tiles */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {tile(p("temp"), `${n(cur.tempC)}°`, `${p("vpd")} ${n(cur.vpdKpa, 1)} kPa`, p("tempNote"), ACCENTS.hot)}
          {tile(p("humidity"), `${n(cur.rhPct)}%`, p("humidityNote"), p("humidityTip"), ACCENTS.teal)}
          {tile(p("wind"), `${n(cur.windKmh)}`, `${speedUnit("metric", lang)} · ${p("gusts")} ${n(cur.gustKmh)}`, p("windTip"), ACCENTS.info)}
          {tile(p("daysSinceRain"), dsrLabel, p("daysSinceRainNote"), p("daysSinceRainTip"), dangerColor)}
          {tile(p("vpd"), `${n(cur.vpdKpa, 1)}`, "kPa", p("vpdTip"), ACCENTS.mod)}
        </div>
      </section>

      <AdInArticle />

      {/* ── 7-day fire-danger outlook ───────────────────────────────────────── */}
      {/* Zwei Lesarten, fuer die eine Wochenreihe ueberhaupt aufgesucht wird: der schlimmste Tag
          und der Tag, an dem die Gefahr erstmals "hoch" erreicht. Beide lagen in den Balken und
          mussten abgezaehlt werden. Siehe peakDay / firstHigh oben. */}
      {days.length >= 2 && (
        <section className="rounded-3xl glass p-5" aria-labelledby="fire-weather-outlook-heading">
          <h2 id="fire-weather-outlook-heading" className="mb-1 text-sm font-semibold text-ink">{p("outlookHeading")}</h2>
          <p className="mb-3 text-[12px] leading-relaxed text-ink-dim">{p("outlookNote")}</p>
          {(peakDay || firstHighDay) && (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              {peakDay && (
                <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold" style={{ background: tint(peakColor, 14), color: peakColor }}>
                  {p("peakDay")}
                  <span className="font-medium opacity-80">{wd(peakDay.date)}</span>
                  <span className="tnum font-medium opacity-80">{n(peakDay.score)}</span>
                </span>
              )}
              {firstHighDay && (
                <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold" style={{ background: tint(ACCENTS.warn, 14), color: ACCENTS.warn }}>
                  {p("firstHigh")}
                  <span className="font-medium opacity-80">{wd(firstHighDay.date)}</span>
                </span>
              )}
            </div>
          )}
          <ScrubOverlay
            ariaLabel={p("outlookHeading")}
            cols={days.map((day, i) => ({
              xPct: ((i + 0.5) / days.length) * 100,
              accent: day.danger ? DANGER_COLOR[day.danger] : ACCENTS.info,
              content: {
                label: wd(day.date),
                value: `${n(day.score)} · ${day.danger ? p(`danger.${day.danger}`) : "—"}`,
                sub: `${n(day.tMaxC, 0)}° · ${p("humidity")} ${n(day.rhMinPct)}% · ${p("wind")} ${n(day.windMaxKmh)} ${speedUnit("metric", lang)}`,
                accent: day.danger ? DANGER_COLOR[day.danger] : ACCENTS.info,
              },
            }))}
          >
            <div className="flex items-end justify-between gap-1.5" dir="ltr">
              {days.map((day: FireDay) => {
                const s = day.score ?? 0;
                const col = day.danger ? DANGER_COLOR[day.danger] : ACCENTS.info;
                return (
                  <div key={day.date} className="flex flex-1 flex-col items-center gap-1.5">
                    <span className="tnum text-[11px] font-semibold" style={{ color: col }}>{n(day.score)}</span>
                    <div className="flex h-24 w-full items-end justify-center">
                      <div className="w-full max-w-[2.25rem] rounded-t-md" style={{ height: `${Math.max(4, s)}%`, background: `linear-gradient(to top, ${col}, ${tint(col, 55)})` }} />
                    </div>
                    <span className="text-[10px] font-medium capitalize text-ink-soft">{dayColumnLabel(day.date, bcp)}</span>
                  </div>
                );
              })}
            </div>
          </ScrubOverlay>
          {/* Die Woche als Satz: je Tag der Wert, seine Stufe und die drei Treiber dahinter.
              Ohne ihn ist die Reihe fuer einen Screenreader eine Silhouette. */}
          <p className="sr-only">{outlookText}</p>
          <div className="mt-2 text-[10px] text-ink-dim">{p("scoreLabel")} {numRange(0, 100, lang)}</div>
        </section>
      )}

      {/* ── Disclaimer ──────────────────────────────────────────────────────── */}
      {/* Der Hinweiskasten der Ansichten statt eines eigenen Rahmens mit Emoji: Notice bringt
          das Lucide-Symbol in der Strichstaerke der App und die Theme-Toene mit. */}
      <Notice tone="warn" title={p("disclaimerLabel")}>{p("disclaimer")}</Notice>

      {/* ── Weiter erkunden: Ansichten dieser Stadt, dieselbe Ansicht anderswo ─── */}
      <ExploreMore heading={ps(lang, "common.exploreMore")}>
        <ExploreGroup label={ps(lang, "common.moreFor", { city: cityName })}>
          {cityMoreForLinks(city, lang, "fire").map((l) => (
            <Link key={l.view} href={l.href} className="chip">{l.label}</Link>
          ))}
        </ExploreGroup>
        {others.length > 0 && (
          <ExploreGroup label={`${p("breadcrumb")} · ${country}`}>
            {others.map((c) => (
              <Link key={c.name} href={`${prefix}${cityPath(c).replace("/weather/", "/fire-weather/")}`} className="chip-icon">
                <Flag code={city.countryCode} className="-ms-0.5" />
                {localizedCity(c.name, lang, c.countryCode)}
              </Link>
            ))}
          </ExploreGroup>
        )}
        <WorldViewStrip lang={lang} view="fire-weather" heading={ps(lang, "common.worldwide")} prefix={prefix} asGroup />
      </ExploreMore>



      {/* This place's own paragraphs, moved here from under the hero (v1.26.11): see ViewProse. */}
      <ViewProse paragraphs={[sunContext, siteStory, deContext, alpineContext, usContext, gbContext, frContext, maghrebContext, ptContext, brContext, lusoContext, capContext, naContext, auContext, nlContext, plContext, fiContext, itContext, esContext, jaContext, elContext, ruContext, svContext, trContext, daContext]} />
      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <p className="px-1 text-[11px] leading-relaxed text-ink-dim">{p("source")}</p>
      <Link href={`${prefix}/about`} className="block px-1 py-1 text-[11px] text-ink-dim transition hover:text-ink-soft">{ps(lang, "common.freshness")}</Link>
    </div>
    </AdsAllowedProvider>
  );
}
