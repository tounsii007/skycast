import { svCityCopy } from "@/lib/seo/sv-city-copy";
import type { Metadata } from "next";
import { retireMetadata } from "@/lib/seo/retired-views";
import { daViewTitle } from "@/lib/seo/da-city-copy";
import Link from "next/link";
import { notFound } from "next/navigation";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { resolveCityLoose, topCitiesOf } from "@/lib/db/seo";
import { resolveCityServer } from "@/lib/seo/resolve-city-server";
import { cityDataRobotsLang, citySecondaryIndexableLang } from "@/lib/seo/robots";
import { cityMoreForLinks } from "@/lib/seo/city-vertical-links";
import { getForecastCached } from "@/lib/seo/air-cached";
import { getClimateCached } from "@/lib/seo/climate-cached";
import { buildLongRange } from "@/lib/long-range";
import { fmtNum, tempInk } from "@/lib/units";
import { SITE_URL } from "@/lib/site";
import { BCP47, isRtlLang, localizedHreflang, OG_LOCALE, type PageLang } from "@/lib/seo/i18n-seo";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { lrStr, hasLongRangeLocale } from "@/lib/seo/longrange-locales";
import { ogCityImage } from "@/lib/seo/og-url";
import { trailLd, placeLd, webPageLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { FaqList } from "@/components/seo/FaqList";
import { Flag } from "@/components/ui/Flag";
import { WorldViewStrip } from "@/components/seo/WorldViewStrip";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { AdsAllowedProvider } from "@/lib/ads/AdsAllowedContext";
import { DayRangeChart } from "@/components/seo/DayRangeChart";
import { ViewTitle } from "@/components/shell/ViewTitle";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { cityHreflang } from "@/lib/seo/city-hreflang";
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
import { cityVerticalDescription } from "@/lib/seo/city-vertical-meta";
import { placeLabels } from "@/lib/seo/ld-place-labels";
import { numRange, wideRange } from "@/lib/i18n-punctuation";
import { dtf } from "@/lib/intl-cache";

const round = (n: number) => Math.round(n);
// `dtf` statt `toLocaleDateString(bcp, …)`: der rohe Tag laesst ICU fuer ar/fa die
// arabisch-indischen Ziffern (und fuer fa den persischen Kalender) waehlen, waehrend
// `fmtNum` daneben lateinisch zaehlt. Auf /ar/long-range-forecast stand deshalb die
// ganze Tagesspalte in ٢٦ سبتمبر neben lateinischen Werten (gemessen 26.09.2026).
// `dtf` geht durch stableCalendarTag und haelt beides beieinander.
const dShort = (iso: string, bcp: string) => dtf(bcp, { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
const dDow = (iso: string, bcp: string) => dtf(bcp, { weekday: "short", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
const weekRange = (from: string, to: string, bcp: string) => {
  const f = new Date(`${from}T00:00:00Z`), t = new Date(`${to}T00:00:00Z`);
  const day = (d: Date) => d.getUTCDate();
  const mon = (d: Date) => dtf(bcp, { month: "short", timeZone: "UTC" }).format(d);
  return f.getUTCMonth() === t.getUTCMonth()
    ? `${numRange(day(f), day(t), bcp)} ${mon(t)}`
    : wideRange(`${day(f)} ${mon(f)}`, `${day(t)} ${mon(t)}`, bcp);
};

const resolve = async (segs: string[]) => (await resolveCityLoose(segs))?.city ?? (await resolveCityServer(segs));
/** The forecast + climate bundle for an ALREADY RESOLVED place — one network stage, not two.
 *
 *  Split out of `load` so the view below can start its sibling-city lookup against the resolved
 *  country code while this runs, instead of behind it (see LongRangeCityView). The metadata half
 *  has no such second lookup and keeps using `load` unchanged. */
async function loadFor(city: NonNullable<Awaited<ReturnType<typeof resolve>>>) {
  const [forecast, climate] = await Promise.all([getForecastCached(city.lat, city.lon, city.timezone), getClimateCached(city.lat, city.lon, new Date().getUTCFullYear())]);
  return buildLongRange(forecast, climate);
}
async function load(segs: string[]) {
  const city = await resolve(segs);
  if (!city) return null;
  return { city, lr: await loadFor(city) };
}

export async function longRangeMetadata(segs: string[], lang: PageLang): Promise<Metadata> {
  const r = await load(segs);
  if (!r) return { title: "Long-range forecast — location not found" };
  const { city, lr } = r;
  const s = (k: string, v?: Record<string, string | number>) => lrStr(lang, k, v);
  const cityLoc = localizedCity(city.name, lang, city.countryCode);
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  const enPath = cityPath(city).replace("/weather/", "/long-range-forecast/");
  const translated = lang !== "en" && hasLongRangeLocale(lang);
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${enPath}`;
  const robots = cityDataRobotsLang(city, !!lr, lang);
  // Dansk titel: `langtidsvarsel <by>` er DMI's eget ord og det bredest stedbundne af alle
  // målte danske vejrord — 46 af 50 autofuldførelseslister nævner stedet ved navn. Tallet i
  // titlen er 14 og ikke 16: `vejr 16 dage` vejer 0,00 i Danmark. Se lib/seo/da-city-copy.
  const title = daViewTitle("longrange", cityLoc, lang, city) ?? s("metaTitle", { city: cityLoc });
  // Lead with the same evergreen, per-city paragraph the body opens with, so this view's snippet
  // stops being one template sentence repeated across every city in it.
  const description = cityVerticalDescription("longrange", lang, city, s("metaDesc", { city: cityLoc, country }));
  const images = ogCityImage(city.name, country, (translated ? lang : "en"), title, { kind: "longrange", cc: city.countryCode });
  // RUHESTAND (19.09.2026): die Familie ist aus dem Index und aus der Sitemap. Die Seite bleibt
  // vollstaendig, wer sie oeffnet bekommt alles — sie wird nur nicht mehr beworben.
  // Begruendung und Zahlen: lib/seo/retired-views.ts.
  return retireMetadata({
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: cityHreflang(localizedHreflang(enPath, SITE_URL, hasLongRangeLocale), city) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[(translated ? lang : "en") as PageLang], type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  });
}

export async function LongRangeCityView({ segs, lang }: { segs: string[]; lang: PageLang }) {
  const city = await resolve(segs);
  if (!city) notFound();
  // THREE network stages ran one behind the other: the resolve, the forecast + climate bundle, and
  // then the sibling cities of this place's country. Only the first two chain — the sibling lookup
  // needs the resolved COUNTRY CODE and nothing else, so it was waiting on a bundle it never reads.
  // Started HERE and awaited where it is first needed, a cold page costs the LONGER of the two
  // instead of the sum. Same shape as CompareDetailView, 06.10.2026.
  const othersPromise = topCitiesOf(city.countryCode, 24);
  // The no-forecast branch below returns WITHOUT awaiting it. An eagerly started promise that
  // nobody awaits reports an unhandled rejection and takes the render with it, so the rejection is
  // marked handled here — on a DERIVED promise, which leaves the `await` further down throwing the
  // real error exactly as the sequential version did.
  void othersPromise.catch(() => {});
  const lr = await loadFor(city);
  const bcp = BCP47[lang];
  const rtl = isRtlLang(lang);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const s = (k: string, v?: Record<string, string | number>) => lrStr(lang, k, v);
  const num = (n: number) => fmtNum(n, bcp, { maximumFractionDigits: 0 });
  const cityLoc = localizedCity(city.name, lang, city.countryCode);
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  // The /weather leaf of the RESOLVED place, built ONCE: this page's own path, both crumbs and the
  // JSON-LD reuse this one string instead of calling cityPath() again — it cost 13.1 us a call
  // here, seven times per render (a fresh Intl.DisplayNames per country slug; node 25, measured
  // 30.08.2026).
  const weatherHref = `${prefix}${cityPath(city)}`;
  const path = weatherHref.replace("/weather/", "/long-range-forecast/");

  if (!lr) {
    const fbLd = jsonLdScript([
      trailLd([{ name: s("home"), url: prefix || "/" }, { name: cityLoc, url: weatherHref }, { name: s("crumb"), url: path }]),
      placeLd(city, prefix, placeLabels(city, lang)),
      webPageLd({ path, name: s("fallbackH1", { city: cityLoc }), description: s("metaDesc", { city: cityLoc, country }), dateModified: new Date().toISOString(), inLanguage: bcp }),
    ]);
    return (
      <div dir={rtl ? "rtl" : "ltr"} className="pb-6">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: fbLd }} />
        <ViewTitle view="longrange" title={s("fallbackH1", { city: cityLoc })} summary={s("fallbackBody")} />
      </div>
    );
  }

  const rangeDays = lr.days.map((d) => ({
    label: dDow(d.date, bcp),
    sublabel: dShort(d.date, bcp),
    high: round(d.tempMax),
    low: round(d.tempMin),
    highLabel: `${num(d.tempMax)}°`,
    lowLabel: `${num(d.tempMin)}°`,
    precipLabel: `${num(d.precipProb)}%`,
  }));
  const outlookMean = lr.outlook.length ? round(lr.outlook.reduce((a, w) => a + w.normalMeanC, 0) / lr.outlook.length) : null;
  const summary =
    s("summaryBase", { city: cityLoc, country, forecastTo: dShort(lr.forecastTo, bcp) }) +
    " " +
    (lr.outlook.length && outlookMean != null
      ? s("summaryOutlook", { outlookTo: dShort(lr.outlookTo!, bcp), mean: num(outlookMean) })
      : s("summaryNoOutlook"));

  // Keep only sibling cities whose long-range page is indexable (50k gate); fetch a wider pool
  // first so small countries still fill the strip. Same predicate gates the same-city chips below.
  const secondaryIndexable = citySecondaryIndexableLang(city, lang);
  const others = (await othersPromise).filter((c) => c.name.toLowerCase() !== city.name.toLowerCase()).filter((c) => citySecondaryIndexableLang(c, lang)).slice(0, 12);

  const faqs = [
    // Own answer instead of the page summary verbatim.
    { q: s("faqQ1", { city: cityLoc }), a: s("faqA1", { city: cityLoc, forecastTo: dShort(lr.forecastTo, bcp) }) },
    { q: s("faqQ2", { city: cityLoc }), a: s("faqA2") },
    ...(lr.outlook.length && outlookMean != null ? [{ q: s("faqQ3", { city: cityLoc }), a: s("faqA3", { city: cityLoc, mean: num(outlookMean) }) }] : []),
  ];
  const ld = jsonLdScript([
    trailLd([{ name: s("home"), url: prefix || "/" }, { name: cityLoc, url: weatherHref }, { name: s("crumb"), url: path }]),
    placeLd(city, prefix, placeLabels(city, lang)),
    webPageLd({ path, name: s("h1", { city: cityLoc }), description: s("metaDesc", { city: cityLoc, country }), dateModified: new Date().toISOString(), inLanguage: bcp }),
    faqLd(faqs),
  ]);

  // Evergreen, per-place context (place-sun-geometry.ts) — see city-vertical-context.ts.
  const sunContext = cityVerticalContext("longrange", lang as never, city);
  // Deutscher Zusatzabsatz, nur für deutsche Orte auf der deutschen Fassung dieser Seite
  // (lib/seo/de-city-copy). Gibt überall sonst undefined zurück.
  const deContext = deCityCopy("longrange", lang, city);
  // Dansk afsnit, kun for danske steder paa den danske udgave af denne side
  // (lib/seo/da-city-copy). Overalt ellers undefined, og linjen falder bort.
  const daContext = daCityCopy("longrange", lang, city);
  // English extra paragraph, only for US places on the English version of
  // this page (lib/seo/us-city-copy). Undefined everywhere else, and the
  // caller drops that, so at worst a paragraph is missing.
  const usContext = usCityCopy("longrange", lang, city);
  // English paragraph for UK places on the English version of this page only
  // (lib/seo/gb-city-copy). It speaks this view's own MEASURED BRITISH product word, which is
  // not always the American one — "rain radar" rather than "radar", birch and grass rather
  // than ragweed, fourteen days rather than ten — and it names the county and the nation, which
  // every competitor title carries and ours carried nowhere. Undefined everywhere else,
  // including London, which capital-city-copy already owns, and the caller drops that.
  const gbContext = gbCityCopy("longrange", lang, city);
  // English paragraph for the world's capitals and the curated world cities, on the English
  // version of this page only (lib/seo/capital-city-copy). It speaks this view's own measured
  // English product word and names the country, which Trends ranks as a primary query modifier
  // ("portugal lisbon weather" at 100). Undefined everywhere else — including US places, which
  // us-city-copy above already owns.
  const capContext = capitalCityCopy("longrange", lang, city);
  // And the same for Egypt, Libya, Mauritania and Western Sahara, on the English page: the
  // paragraph names the governorate or district — which every competitor carries in its title
  // and which appears nowhere on our pages — and the word this view actually owns. The gate is
  // English PLUS one of those four countries, so it cannot fire anywhere else, and the capital
  // layer above keeps Cairo, Tripoli, Nouakchott and Laayoune. See lib/seo/nafrica-en-city-copy.
  const naContext = naCityCopy("longrange", lang, city);
  // And the same for Australian places on the English version of this page
  // (lib/seo/au-city-copy). It speaks this view's own MEASURED AUSTRALIAN product word —
  // "bushfire" rather than "wildfire", "flood map", "rain radar" and its loop, "UV rating",
  // "rainfall totals" — and names the state, which every national competitor's title carries
  // and ours carried nowhere. Undefined everywhere else, including the capitals layer's own
  // places, which now refuses Australia; ViewProse drops undefined.
  const auContext = auCityCopy("longrange", lang, city);
  // Paragraphe français, uniquement pour les communes françaises sur la version
  // française de cette page (lib/seo/fr-city-copy). undefined partout ailleurs, et
  // l'appelant l'écarte, donc au pire il manque un paragraphe.
  const frContext = frCityCopy("longrange", lang, city);
  // Et le paragraphe français des villes du Maghreb, même porte et même raison : langue `fr`
  // ET Maroc, Algérie ou Tunisie. Il nomme la région, la wilaya ou le gouvernorat — l'entité
  // par laquelle ce marché trie ses lieux — et le mot propre à cette vue. Voir
  // lib/seo/maghreb-city-copy. Les deux portes françaises sont disjointes par construction :
  // fr-city-copy exige un territoire français, celle-ci les exclut.
  const maghrebContext = maghrebCityCopy("longrange", lang, city);
  const ptContext = ptCityCopy("longrange", lang, city);
  const brContext = brCityCopy("longrange", lang, city);
  const lusoContext = lusoCityCopy("longrange", lang, city);
  // E lo stesso per le localita italiane sulla versione italiana: il paragrafo nomina la
  // regione — l'entita con cui il mercato italiano ordina i luoghi — e parla la parola
  // italiana misurata di questa vista. Vedi lib/seo/it-city-copy.
  const itContext = itCityCopy("longrange", lang, city);
  // Nederlandse alinea, uitsluitend voor plaatsen in Nederland op de Nederlandse versie
  // van deze pagina (lib/seo/nl-city-copy). Overal elders undefined, en de aanroeper laat
  // haar dan weg — in het slechtste geval ontbreekt er dus een alinea.
  const nlContext = nlCityCopy("longrange", lang, city);
  // Polski akapit, wyłącznie dla polskich miejscowości na polskiej wersji tej strony
  // (lib/seo/pl-city-copy). Wszędzie indziej undefined, a wywołujący wtedy go pomija — w
  // najgorszym razie brakuje więc akapitu, nigdy nie pojawia się akapit błędny.
  const plContext = plCityCopy("longrange", lang, city);
  // Finnischer Absatz, nur fuer finnische Orte auf der finnischen Fassung dieser Seite
  // (lib/seo/fi-city-copy). Die gemeinsame finnische Reihe sagt „16 päivän ennuste" — ein
  // Horizontwort, das in NULL von 199 gemessenen Autovervollstaendigungslisten vorkommt;
  // gesucht werden 10 vrk und 15 vrk. undefined ueberall sonst, und ViewProse verwirft das.
  const fiContext = fiCityCopy("longrange", lang, city);
  // El párrafo español para municipios españoles — misma puerta, lengua `es` y país ES.
  const esContext = esCityCopy("longrange", lang, city);
  // Japanischer Absatz, nur fuer japanische Orte auf der japanischen Fassung
  // (lib/seo/ja-city-copy). undefined ueberall sonst, und der Aufrufer verwirft das.
  const jaContext = jaCityCopy("longrange", lang, city);
  // Και το ίδιο για τους ελληνικούς τόπους στην ελληνική έκδοση. Η παράγραφος ηλιακής
  // γεωμετρίας βγαίνει από το γεωγραφικό πλάτος ΜΟΝΟ, άρα δύο πόλεις στον ίδιο παράλληλο
  // έμπαιναν στα αποτελέσματα με την ίδια περίοδο και χωρίς καμία ελληνική λέξη του
  // αντικειμένου. Ο νομός, ο τύπος κλίματος και η λέξη της όψης μπαίνουν από εδώ.
  // undefined σε κάθε άλλη γλώσσα και κάθε άλλη χώρα. Δες lib/seo/el-city-copy.
  const elContext = elCityCopy("longrange", lang, city);
  // Und der russische Absatz fuer russische Orte auf der russischen Fassung. Derselbe
  // Grund wie bei den Schwesterschichten und ein eigener dazu: der sonnengeometrische
  // Absatz kommt aus dem BREITENGRAD allein, und 767 von 813 russischen Seiten druckten
  // ihren Ortsnamen ueberdies LATEINISCH. Tor: Sprache `ru` UND Land RU. Siehe
  // lib/seo/ru-city-copy; ueberall sonst undefined, und der Aufrufer verwirft das.
  const ruContext = ruCityCopy("longrange", lang, city);
  // Och den svenska paragrafen, för svenska orter på den svenska versionen (lib/seo/sv-city-copy).
  // Den talar vyns egna mätta svenska produktord och nämner LÄNET, som varje svensk konkurrent
  // bär och som våra sidor inte nämnde någonstans i löpande text. undefined överallt annars,
  // Finland och Åland inräknade.
  const svContext = svCityCopy("longrange", lang, city);
  // Ve Turk yerlerinin Turkce sayfasi. Bu gorunumler bugune kadar enlemden turetilmis
  // ORTAK bir paragrafi tasiyordu — iki sayisi degismis ayni cumle. undefined her baska
  // dil ve ulkede atlanir. Bkz. lib/seo/tr-city-copy.
  const trContext = trCityCopy("longrange", lang, city);
  return (
    <AdsAllowedProvider value={secondaryIndexable}>
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-4 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="crumb-link">{s("home")}</Link>
        <span className="mx-1.5">/</span>
        <Link href={weatherHref} className="crumb-link">{cityLoc}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{s("crumb")}</span>
      </nav>

      {/* Derselbe Kopf wie jede Ansicht (ViewTitle: Menue-Symbol + h1), 22.09.2026. */}
      <ViewTitle view="longrange" title={s("h1", { city: cityLoc })} summary={summary}>
        {/* Evergreen, per-place paragraph: how much of a 35-day outlook is simply the season
            turning at this latitude. Derived from geometry — see city-vertical-context.ts. */}
        {sunContext && <p className="mt-2 max-w-[75ch] text-sm leading-relaxed text-ink-soft">{sunContext}</p>}
        {deContext && <p className="mt-2 max-w-[75ch] text-sm leading-relaxed text-ink-soft">{deContext}</p>}
        {frContext && <p className="mt-2 max-w-[75ch] text-sm leading-relaxed text-ink-soft">{frContext}</p>}
        {maghrebContext && <p className="mt-2 max-w-[75ch] text-sm leading-relaxed text-ink-soft">{maghrebContext}</p>}
        {ptContext && <p className="mt-2 max-w-[75ch] text-sm leading-relaxed text-ink-soft">{ptContext}</p>}
        {brContext && <p className="mt-2 max-w-[75ch] text-sm leading-relaxed text-ink-soft">{brContext}</p>}
        {lusoContext && <p className="mt-2 max-w-[75ch] text-sm leading-relaxed text-ink-soft">{lusoContext}</p>}
        {itContext && <p className="mt-2 max-w-[75ch] text-sm leading-relaxed text-ink-soft">{itContext}</p>}
        {nlContext && <p className="mt-2 max-w-[75ch] text-sm leading-relaxed text-ink-soft">{nlContext}</p>}
        {plContext && <p className="mt-2 max-w-[75ch] text-sm leading-relaxed text-ink-soft">{plContext}</p>}
        {fiContext && <p className="mt-2 max-w-[75ch] text-sm leading-relaxed text-ink-soft">{fiContext}</p>}
        {daContext && <p className="mt-2 max-w-[75ch] text-sm leading-relaxed text-ink-soft">{daContext}</p>}
        {esContext && <p className="mt-2 max-w-[75ch] text-sm leading-relaxed text-ink-soft">{esContext}</p>}
        {jaContext && <p className="mt-2 max-w-[75ch] text-sm leading-relaxed text-ink-soft">{jaContext}</p>}
        {elContext && <p className="mt-2 max-w-[75ch] text-sm leading-relaxed text-ink-soft">{elContext}</p>}
        {ruContext && <p className="mt-2 max-w-[75ch] text-sm leading-relaxed text-ink-soft">{ruContext}</p>}
        {svContext && <p className="mt-2 max-w-[75ch] text-sm leading-relaxed text-ink-soft">{svContext}</p>}
        {usContext && <p className="mt-2 max-w-[75ch] text-sm leading-relaxed text-ink-soft">{usContext}</p>}
        {gbContext && <p className="mt-2 max-w-[75ch] text-sm leading-relaxed text-ink-soft">{gbContext}</p>}
        {capContext && <p className="mt-2 max-w-[75ch] text-sm leading-relaxed text-ink-soft">{capContext}</p>}
        {naContext && <p className="mt-2 max-w-[75ch] text-sm leading-relaxed text-ink-soft">{naContext}</p>}
        {auContext && <p className="mt-2 max-w-[75ch] text-sm leading-relaxed text-ink-soft">{auContext}</p>}
        {trContext && <p className="mt-2 max-w-[75ch] text-sm leading-relaxed text-ink-soft">{trContext}</p>}
      </ViewTitle>

      <section className="rounded-3xl glass p-5" aria-labelledby="long-range-city-view-day-by-day">
        <h2 id="long-range-city-view-day-by-day" className="text-sm font-semibold text-ink">{s("dayByDay")}</h2>
        <div className="mt-4"><DayRangeChart days={rangeDays} ariaLabel={s("dayByDay")} colLabels={{ day: s("thDay"), high: s("thHigh"), low: s("thLow"), precip: s("thRain") }} /></div>
      </section>

      <AdInArticle />

      {lr.outlook.length > 0 && (
        <section className="rounded-3xl glass p-5" aria-labelledby="long-range-city-view-outlook-title">
          <h2 id="long-range-city-view-outlook-title" className="text-sm font-semibold text-ink">{s("outlookTitle")}</h2>
          <p className="mt-1 text-sm text-ink-soft">{s("outlookNote", { city: cityLoc })}</p>
          <dl className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {lr.outlook.map((w, i) => (
              // Die Kachel der Uebersicht (metric-tile) statt einer eingelassenen Flaeche mit
              // Farbstreifen; die Temperaturfarbe traegt der Wert selbst (22.09.2026).
              <div key={w.from} className={`metric-tile px-3.5 py-3${lr.outlook.length % 2 === 1 && i === lr.outlook.length - 1 ? " max-sm:col-span-2" : ""}`}>
                <dt className="text-[11px] font-medium text-ink-dim">{weekRange(w.from, w.to, bcp)}</dt>
                <dd className="tnum mt-1 text-lg font-semibold" style={{ color: tempInk(w.normalMeanC) }}>{num(w.normalMeanC)} °C</dd>
                <dd className="text-[10px] text-ink-dim">{s("outlookRain", { mm: num(w.normalPrecipMm) })}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{s("moreTitle", { city: cityLoc })}</h2>
        <div className="mt-3 flex flex-wrap gap-2 suggest-row">
          {cityMoreForLinks(city, lang).map((l) => (
            <Link key={l.view} href={l.href} className="chip">{l.label}</Link>
          ))}
        </div>
      </section>

      {others.length > 0 && (
        <section className="rounded-3xl glass p-5">
          <h2 className="text-sm font-semibold text-ink">{s("crumb")} · {country}</h2>
          <div className="mt-3 flex flex-wrap gap-2 suggest-row">
            {others.map((c) => (
              <Link key={c.name} href={`${prefix}${cityPath(c).replace("/weather/", "/long-range-forecast/")}`} className="chip-icon">
                <Flag code={city.countryCode} className="-ms-0.5" />
                {localizedCity(c.name, lang, c.countryCode)}
              </Link>
            ))}
          </div>
        </section>
      )}

      <WorldViewStrip lang={lang} view="long-range-forecast" heading={ps(lang, "common.worldwide")} prefix={prefix} />

      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <FreshnessNote lang={lang} />
    </div>
    </AdsAllowedProvider>
  );
}
