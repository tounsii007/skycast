// Locale-aware solar / PV forecast page body — rendered by both /solar-weather/<…> (en) and
// /<lang>/solar-weather/<…>. Server component, ISR. Turns Open-Meteo irradiance (forecast
// models worldwide + EUMETSAT/JMA satellite where covered) into what a PV owner reads: today's
// expected yield per kWp, the cloud-caused loss, the best self-consumption window, an hourly
// output curve, a 7-day outlook and — where satellites reach — an observed-vs-forecast nowcast.
// All numbers come from the pure analyzeSolar() so they stay testable and consistent.
import { svCityCopy } from "@/lib/seo/sv-city-copy";
import { ViewTitle } from "@/components/shell/ViewTitle";
import { dtf } from "@/lib/intl-cache";
import Link from "next/link";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { localizedCountry, localizedCity } from "@/lib/place-i18n";
import { topCitiesOf } from "@/lib/db/seo";
import { citySecondaryIndexableLang } from "@/lib/seo/robots";
import { cityMoreForLinks } from "@/lib/seo/city-vertical-links";
import { AIR_LINK_POOL, spreadPool } from "@/lib/air-city-pool";
import { cityWeatherPath } from "@/lib/slug";
import { getSolarCached, getSolarClimoCached } from "@/lib/seo/solar-cached";
import { hasSolarData } from "@/lib/seo/data-quality";
import { analyzeSolar, co2AvoidedKg, estimateClimatology, solarDaySky, type SkyClass, type SolarAnalysis } from "@/lib/solar";
import { Sprout, Sun } from "lucide-react";
import { IconTile } from "@/components/ui/IconTile";
import { SolarDayCurve, type SolarCurvePoint } from "@/components/seo/SolarDayCurve";
import { ExploreMore, ExploreGroup } from "./ExploreMore";
import { RingGauge } from "@/components/dashboard/MetricViz";
import { fmtNum } from "@/lib/units";
import { ACCENTS, tint } from "@/lib/colors";
import { trailLd, placeLd, webPageLd, datasetLd, faqLd, jsonLdScript, viewPagePath } from "@/lib/seo/jsonld";
import { dsVars } from "@/lib/seo/dataset-variables";
import { FaqList } from "@/components/seo/FaqList";
import { ViewProse } from "@/components/seo/ViewProse";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { AdsAllowedProvider } from "@/lib/ads/AdsAllowedContext";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { tstr } from "@/lib/i18n-server";
import { ViewHero } from "@/components/seo/ViewHero";
import { cityVerticalContext } from "@/lib/seo/city-vertical-context";
import { deCityCopy, deViewH1 } from "@/lib/seo/de-city-copy";
import { alpineCityCopy } from "@/lib/seo/alpine-city-copy";
import { daCityCopy } from "@/lib/seo/da-city-copy";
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
import { solarSiteParagraph } from "@/lib/seo/solar-site-facts";
import { BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { ScrubOverlay } from "@/components/ui/ScrubOverlay";
import { HoverTip } from "@/components/ui/chart-tooltip";
import { Flag } from "@/components/ui/Flag";
import type { City } from "@/lib/world-cities";
import { placeLabels } from "@/lib/seo/ld-place-labels";
import { labelSep } from "@/lib/i18n-punctuation";

const HOME_KWP = 5; // the household example the copy multiplies the specific yield by

// Sky-class → accent colour (a warm ramp from clear gold to overcast slate).
const SKY_COLOR: Record<SkyClass, string> = {
  clear: ACCENTS.hot,
  partly: ACCENTS.warn,
  cloudy: ACCENTS.info,
  overcast: ACCENTS.cold,
};

const round = (n: number) => Math.round(n);
const hm = (iso: string | null): string => (iso ? iso.slice(11, 16) : "—");

/** One metric tile. At module scope, not inside the view: a component created during render is a
 *  new type every pass, so React rebuilds all thirteen tiles instead of updating their text. It
 *  closes over nothing — every value it shows arrives as a prop. */
function Tile({ label, value, unit, color, big, className }: { label: string; value: string; unit?: string; color?: string; big?: boolean; className?: string }) {
  return (
    <div className={`metric-tile px-3.5 py-3${className ? ` ${className}` : ""}`}>
      {/* The label breaks like the value: in the three-up system row on a 375-px phone it has 64 px,
          and even the English "PERFORMANCE" is 79 px wide (measured 16.09.2026). */}
      <div className="text-[11px] font-medium text-ink-dim hyphens-auto [overflow-wrap:break-word]">{label}</div>
      {/* Long words break instead of being cut by the tile: the Russian "Ориентация на юг" lost
          14 px in the three-up system row on a phone (15.09.2026). */}
      <div className={`tnum mt-1 font-semibold hyphens-auto [overflow-wrap:break-word] ${big ? "text-2xl" : "text-base"}`} style={color ? { color } : undefined}>
        {value}
        {unit && <span className="ms-1 text-[11px] font-normal text-ink-dim">{unit}</span>}
      </div>
    </div>
  );
}

// `slug` (the requested segments) is still accepted for route parity but deliberately NOT read:
// every URL this page publishes about itself is derived from the RESOLVED `city`.
export async function SolarWeather({ city, lang }: { city: City; lang: PageLang; slug: string[] }) {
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
  // EINMAL, und an allen drei Stellen dieselbe: sichtbare Überschrift, Hero und
  // webPageLd.name. Siehe de-city-copy (deViewH1).
  const h1 = deViewH1("solar", cityLabel, country, lang, city)
    ?? ps(lang, "solar.h1", { city: cityLabel, country: h1Land });
  const prefix = lang === "en" ? "" : `/${lang}`;
  // Built ONCE and reused by the breadcrumb crumb below, which rebuilt it: cityPath() costs
  // 13.1 us per call (a fresh Intl.DisplayNames per country slug; node 25, measured 30.08.2026).
  const weatherHref = `${prefix}${cityPath(city)}`;
  const proHref = `${prefix}/professional-weather`;
  // ONE canonical path per render, built from the RESOLVED place: the breadcrumb leaf, the WebPage
  // @id/url and the Dataset url below all reuse this value. It was assembled from the REQUEST
  // segments before, so a superseded or mis-cased slug declared ITSELF canonical while the city
  // rung above it already named the resolved place. null ⇒ no publishable URL for this place in
  // this view; the url-bearing nodes are then dropped rather than aimed at a guess.
  const path = viewPagePath("solar-weather", city, prefix);
  const n1 = (v: number) => fmtNum(v, bcp, { maximumFractionDigits: 1 });

  // Shared per-request fetch (see solar-cached) — generateMetadata already probed this and
  // noindexed the page if it is null, so there is no second upstream call here.
  const data = await getSolarCached(city.lat, city.lon);
  if (!data || !hasSolarData(data)) {
  return (
      <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="pb-6">
        <ViewTitle view="solar" title={h1} summary={ps(lang, "solar.unavailable")} />
      </div>
    );
  }

  const a: SolarAnalysis = analyzeSolar(data);
  const sys = a.system;
  const skyClass = a.current.skyClass;
  const skyColor = skyClass ? SKY_COLOR[skyClass] : ACCENTS.info;
  const skyLabel = skyClass ? ps(lang, `solar.sky.${skyClass}`) : "—";
  const kt = a.current.clearSkyIndex; // 0–1
  const yieldToday = a.today.productionKwhPerKwp;
  const clearSky = a.today.clearSkyKwhPerKwp;
  const loss = a.today.cloudLossPct;
  const home = yieldToday * HOME_KWP;
  const co2 = co2AvoidedKg(home);
  const prPct = `${Math.round(sys.performanceRatio * 100)}%`;

  // Crawlable "solar in other cities" mesh — this country's majors + a worldwide set, each a
  // real <Link> into its /solar-weather page. Plain links (no live badge) keep it robust and
  // add zero upstream load, while strengthening the internal-link graph across the worldwide
  // solar pages. A dead backend degrades the country list to empty (never throws).
  const linkFor = (weatherPath: string) => `${prefix}${weatherPath.replace("/weather/", "/solar-weather/")}`;
  // Only link siblings/cross-verticals that are indexable (50k gate); wider fetch keeps the
  // country strip full for small countries. Same predicate gates the same-city cross-vertical chips.
  const secondaryIndexable = citySecondaryIndexableLang(city, lang);
  let countryCities: Array<{ name: string; href: string; cc?: string }> = [];
  try {
    const tops = await topCitiesOf(city.countryCode, 24);
    countryCities = tops
      .filter((c) => c.name.toLowerCase() !== city.name.toLowerCase())
      .filter((c) => citySecondaryIndexableLang(c, lang))
      .slice(0, 12)
      .map((c) => ({ name: localizedCity(c.name, lang, c.countryCode), href: linkFor(cityPath(c)), cc: city.countryCode }));
  } catch {
    countryCities = [];
  }
  const worldCities = spreadPool(AIR_LINK_POOL.filter((c) => c.countryCode !== city.countryCode), 12).map((c) => ({
    name: localizedCity(c.name, lang, c.countryCode),
    href: linkFor(cityWeatherPath(c.name, c.countryCode)),
    cc: c.countryCode,
  }));

  // Header summary: sky + today's specific yield + cloud loss, factual and localized.
  const summary = a.current.isDay
    ? `${skyLabel} · ${ps(lang, "solar.specificYield")} ${n1(yieldToday)} kWh/kWp · ${ps(lang, "solar.cloudLoss")} ${loss}%`
    : `${ps(lang, "solar.night")} ${ps(lang, "solar.specificYield")} ${n1(yieldToday)} kWh/kWp.`;

  // Today's output curve — the actual expected output as a gold area against the clear-sky
  // envelope (the gap = the cloud loss, read directly). The clear-sky line is floored at the
  // actual so the envelope always sits on or above the output (robust to GTI>GHI moments).
  const curvePoints: SolarCurvePoint[] = a.today.hours.map((h) => {
    const clearEst = (h.ghiClear / 1000) * sys.performanceRatio;
    return { label: hm(h.time), actual: h.powerKwPerKwp, clear: Math.max(clearEst, h.powerKwPerKwp) };
  });

  // Die Tageskurve als Satz. Die Flaeche zeigt Leistung ueber Zeit und sagt einem Screenreader
  // nichts; vorgelesen wird, was man von ihr ablesen wuerde — die Spitze mit ihrer Uhrzeit und
  // danach jede zweite Stunde, damit der Satz bei 16 Tagstunden nicht zur Zahlenkette wird.
  const curveText = curvePoints.length >= 2
    ? `${ps(lang, "solar.peakPower")} ${n1(a.today.peakPowerKwPerKwp)} kW/kWp${a.today.peakTime ? ` ${ps(lang, "solar.at", { time: hm(a.today.peakTime) })}` : ""}. ${curvePoints
        .filter((_, i) => i % 2 === 0)
        .map((pt) => `${pt.label}${labelSep(lang)}${n1(pt.actual)} kW/kWp`)
        .join(", ")}`
    : null;

  // 7-day outlook bars.
  const maxProd = Math.max(0.001, ...a.daily.map((d) => d.productionKwhPerKwp));
  const weekdayFmt = dtf(bcp, { weekday: "short" });
  const dayName = (date: string) => weekdayFmt.format(new Date(`${date}T12:00:00`));

  // ── Die Bewertung der Woche ────────────────────────────────────────────────────────────
  // Die sieben Balken standen alle in derselben Farbe: ein Balken war laenger als der andere,
  // und das war alles, was sie sagten. Ob 3,1 kWh/kWp fuer DIESEN Ort an DIESEM Tag viel ist,
  // beantwortet nur das Verhaeltnis zum Klarhimmel-Potenzial desselben Tages — das traegt
  // Breitengrad, Jahreszeit und Tageslaenge schon in sich. solarDayTier() rechnet es; die Farbe
  // und der Satz unten lesen dieselbe Stufe.
  const daySkies = a.daily.map((d) => solarDaySky(d.productionKwhPerKwp, d.clearSkyKwhPerKwp));
  const dayColor = (i: number) => {
    const sk = daySkies[i];
    return sk ? SKY_COLOR[sk] : tint(ACCENTS.hot, 45);
  };
  const outlookText = a.daily
    .map((d, i) => `${dayName(d.date)}${labelSep(lang)}${n1(d.productionKwhPerKwp)} kWh/kWp, ${ps(lang, "solar.sunshine")} ${n1(d.sunshineHours)} h${daySkies[i] ? `. ${ps(lang, `solar.sky.${daySkies[i]}`)}` : ""}`)
    .join(". ");

  // Long-run CLIMATOLOGY → typical monthly output + an annual-yield estimate (best-effort ERA5
  // archive; the panel simply hides when absent). Turns the 7-day forecast into an investment view.
  const climoRaw = await getSolarClimoCached(city.lat, city.lon);
  const climo = climoRaw ? estimateClimatology(climoRaw.monthlyGhiKwh, sys, climoRaw.years) : null;
  const monthIdx = a.today.date ? Number(a.today.date.slice(5, 7)) - 1 : 0;
  const monthLongFmt = dtf(bcp, { month: "long" });
  const monthNarrowFmt = dtf(bcp, { month: "narrow" });
  const mDate = (i: number) => new Date(Date.UTC(2000, i, 15, 12));
  const monthName = monthLongFmt.format(mDate(monthIdx));
  const typicalToday = climo ? climo.monthlyYieldKwhPerKwp[monthIdx] : null;
  const climoMax = climo ? Math.max(0.001, ...climo.monthlyYieldKwhPerKwp) : 1;
  const cmpKey =
    climo && typicalToday != null && typicalToday > 0
      ? yieldToday >= typicalToday * 1.1 ? "solar.cmpAbove" : yieldToday <= typicalToday * 0.9 ? "solar.cmpBelow" : "solar.cmpNear"
      : null;
  const climoLead =
    climo && typicalToday != null && cmpKey
      ? ps(lang, "solar.climoLead", { today: n1(yieldToday), cmp: ps(lang, cmpKey), month: monthName, typical: n1(typicalToday), annual: fmtNum(climo.annualYieldKwhPerKwp, bcp, { maximumFractionDigits: 0 }) })
      : null;

  // Die Monatsreihe als Satz — zwoelf Balken in einer Reihe sind fuer einen Screenreader zwoelf
  // Nichts. Der laufende Monat steht vorn, weil ihn die Karte als einzigen Balken hervorhebt.
  const climoText = climo
    ? climo.monthlyYieldKwhPerKwp.map((y, i) => `${monthLongFmt.format(mDate(i))}${labelSep(lang)}${n1(y)} kWh/kWp`).join(", ")
    : null;

  // Irradiance components (now).
  const components: Array<{ key: string; value: number | null }> = [
    { key: "solar.gti", value: a.current.gti },
    { key: "solar.dni", value: a.current.dni },
    { key: "solar.dhi", value: a.current.dhi },
    { key: "solar.ghi", value: a.current.ghi },
  ];

  // The analysis keeps the satellite bias as a PERCENTAGE, not as the forecast value it was
  // measured against — so read it back out. A deviation of exactly -100 % would mean the model
  // expected nothing at all, which is not a number worth dividing by.
  const satDev = a.satellite?.forecastDeviationPct ?? null;
  const satForecastGhi =
    a.satellite?.ghi != null && satDev != null && satDev > -99 ? a.satellite.ghi / (1 + satDev / 100) : null;

  const faqs = [
    {
      q: ps(lang, "solar.faqQ1", { city: cityName }),
      a: ps(lang, "solar.faqA1", { city: cityName, yield: n1(yieldToday), home: n1(home), kwp: HOME_KWP, loss }),
    },
    {
      q: ps(lang, "solar.faqQ2", { city: cityName }),
      a: a.today.bestWindow
        ? ps(lang, "solar.bestWindowBody", { start: hm(a.today.bestWindow.startTime), end: hm(a.today.bestWindow.endTime), share: a.today.bestWindow.sharePct })
        : ps(lang, "solar.night"),
    },
    {
      q: ps(lang, "solar.faqQ3"),
      // The answer says satellite cover is layered on "where satellites reach". The page knows
      // whether this coordinate is one of those and never said so — 32 words with no placeholder,
      // identical under all 60,000 city pages. Now it delivers on its own promise.
      // The COMPARISON needs three daytime hours of overlap above 50 W/m², so it does not exist
      // in the hours right after sunrise: measured live on 27.08.2026 at 08:20 local it was null
      // in Berlin, Munich, Lisbon, Madrid AND Rome at once, while the observed value sat on the
      // page the whole time. Without the second branch this answer fell back to its generic self
      // for the start of every day — the observed reading alone already keeps its promise.
      a: satForecastGhi != null
        ? `${ps(lang, "solar.faqA3")} ${ps(lang, "solar.faqA3Sat", { city: cityName, obs: `${fmtNum(Math.round(a.satellite!.ghi), bcp)} W/m²`, fc: `${fmtNum(Math.round(satForecastGhi), bcp)} W/m²` })}`
        : a.satellite?.ghi != null
          ? `${ps(lang, "solar.faqA3")} ${ps(lang, "solar.faqA3Cover", { city: cityName, obs: `${fmtNum(Math.round(a.satellite.ghi), bcp)} W/m²` })}`
          : ps(lang, "solar.faqA3"),
    },
  ];

  const updatedIso = new Date().toISOString();
  const ld = jsonLdScript([
    trailLd([
      { name: ps(lang, "common.weatherForecast"), url: prefix || "/" },
      { name: cityName, url: weatherHref },
      { name: ps(lang, "solar.breadcrumb"), url: path },
    ]),
    placeLd(city, prefix, placeLabels(city, lang)),
    path ? webPageLd({ path, name: h1, description: ps(lang, "solar.metaDesc", { city: cityName, country }), dateModified: updatedIso, inLanguage: bcp }) : null,
    path ? datasetLd({
      name: ps(lang, "solar.metaTitle", { city: cityLabel }),
      description: ps(lang, "solar.metaDesc", { city: cityName, country }),
      path,
      temporalCoverage: `${updatedIso}/${new Date(Date.parse(updatedIso) + 7 * 864e5).toISOString()}`,
      spatialPlace: `${cityName}, ${country}`,
      variables: dsVars(lang, ["Global horizontal irradiance GHI (W/m²)", "Direct normal irradiance DNI (W/m²)", "Diffuse horizontal irradiance (W/m²)", "Global tilted irradiance GTI (W/m²)", "PV specific yield (kWh/kWp)", "Sunshine duration (h)"]),
      dateModified: updatedIso,
      inLanguage: bcp,
    }) : null,
    faqLd(faqs),
  ]);

  // What is true of THIS site rather than of solar pages in general — what the tilt buys over
  // the horizontal across the day, what today's light is made of, the shape of the year from the
  // climatology, the one elevation figure this page renders nowhere, and how the forecast week is
  // distributed. Measured 29.08.2026, 75 % of a solar page stood word for word on every other one.
  //
  // Silent on every printed value, and on the satellite deviation, which solar.faqA3Sat and
  // faqA3Cover already own. Silent on geography too — the evergreen paragraph below has latitude,
  // solar elevation and day length. See lib/seo/solar-site-facts.
  const siteStory = solarSiteParagraph(lang as PageLang, {
    name: cityName,
    elevationM: data.elevationM,
    // The RAW hours, not a.today.hours: SolarHourPoint carries ghi and ghiClear but drops dhi and
    // gti, and those two are exactly what the plane and light families divide.
    todayHours: data.hours.filter((h) => h.time.slice(0, 10) === a.today.date),
    cloudLossPct: a.today?.cloudLossPct ?? null,
    monthlyYieldKwhPerKwp: climo?.monthlyYieldKwhPerKwp ?? null,
    dailyProduction: a.daily.map((d) => d.productionKwhPerKwp),
    dailyDates: a.daily.map((d) => d.date),
  });

  // Evergreen, per-place sun geometry (place-sun-geometry.ts) — see city-vertical-context.ts.
  const sunContext = cityVerticalContext("solar", lang as never, city);
  // Deutscher Zusatzabsatz, nur für deutsche Orte auf der deutschen Fassung dieser Seite
  // (lib/seo/de-city-copy). Gibt überall sonst undefined zurück; ViewProse verwirft das.
  const deContext = deCityCopy("solar", lang, city);
  // Dansk afsnit, kun for danske steder paa den danske udgave af denne side
  // (lib/seo/da-city-copy). Overalt ellers undefined, og ViewProse kasserer det.
  const daContext = daCityCopy("solar", lang, city);
  // Alpenraum-Zusatzabsatz fuer die Schweiz, Oesterreich und Liechtenstein (lib/seo/alpine-city-copy):
  // Deutsch fuer alle drei, Franzoesisch nur fuer die Schweiz. Die drei fallen durch das deutsche
  // Tor (verlangt DE) wie durch das franzoesische (verlangt FR); hier bekommen sie ihren eigenen.
  // Ueberall sonst undefined, und ViewProse verwirft das.
  const alpineContext = alpineCityCopy("solar", lang, city);
  // English extra paragraph, only for US places on the English version of
  // this page (lib/seo/us-city-copy). Undefined everywhere else, and the
  // caller drops that, so at worst a paragraph is missing.
  const usContext = usCityCopy("solar", lang, city);
  // English paragraph for UK places on the English version of this page only
  // (lib/seo/gb-city-copy). It speaks this view's own MEASURED BRITISH product word, which is
  // not always the American one — "rain radar" rather than "radar", birch and grass rather
  // than ragweed, fourteen days rather than ten — and it names the county and the nation, which
  // every competitor title carries and ours carried nowhere. Undefined everywhere else,
  // including London, which capital-city-copy already owns, and the caller drops that.
  const gbContext = gbCityCopy("solar", lang, city);
  // English paragraph for the world's capitals and the curated world cities, on the English
  // version of this page only (lib/seo/capital-city-copy). It speaks this view's own measured
  // English product word and names the country, which Trends ranks as a primary query modifier
  // ("portugal lisbon weather" at 100). Undefined everywhere else — including US places, which
  // us-city-copy above already owns — and ViewProse drops that.
  const capContext = capitalCityCopy("solar", lang, city);
  // And the same for Egypt, Libya, Mauritania and Western Sahara, on the English page: the
  // paragraph names the governorate or district — which every competitor carries in its title
  // and which appears nowhere on our pages — and the word this view actually owns. The gate is
  // English PLUS one of those four countries, so it cannot fire anywhere else, and the capital
  // layer above keeps Cairo, Tripoli, Nouakchott and Laayoune. See lib/seo/nafrica-en-city-copy.
  const naContext = naCityCopy("solar", lang, city);
  // And the same for Australian places on the English version of this page
  // (lib/seo/au-city-copy). It speaks this view's own MEASURED AUSTRALIAN product word —
  // "bushfire" rather than "wildfire", "flood map", "rain radar" and its loop, "UV rating",
  // "rainfall totals" — and names the state, which every national competitor's title carries
  // and ours carried nowhere. Undefined everywhere else, including the capitals layer's own
  // places, which now refuses Australia; ViewProse drops undefined.
  const auContext = auCityCopy("solar", lang, city);
  // Paragraphe français, uniquement pour les communes françaises sur la version
  // française de cette page (lib/seo/fr-city-copy). undefined partout ailleurs, et
  // l'appelant l'écarte, donc au pire il manque un paragraphe.
  const frContext = frCityCopy("solar", lang, city);
  // Et le paragraphe français des villes du Maghreb, même porte et même raison : langue `fr`
  // ET Maroc, Algérie ou Tunisie. Il nomme la région, la wilaya ou le gouvernorat — l'entité
  // par laquelle ce marché trie ses lieux — et le mot propre à cette vue. Voir
  // lib/seo/maghreb-city-copy. Les deux portes françaises sont disjointes par construction :
  // fr-city-copy exige un territoire français, celle-ci les exclut.
  const maghrebContext = maghrebCityCopy("solar", lang, city);
  const ptContext = ptCityCopy("solar", lang, city);
  const brContext = brCityCopy("solar", lang, city);
  const lusoContext = lusoCityCopy("solar", lang, city);
  // E lo stesso per le localita italiane sulla versione italiana: il paragrafo nomina la
  // regione — l'entita con cui il mercato italiano ordina i luoghi — e parla la parola
  // italiana misurata di questa vista. Vedi lib/seo/it-city-copy.
  const itContext = itCityCopy("solar", lang, city);
  // Nederlandse alinea, uitsluitend voor plaatsen in Nederland op de Nederlandse versie
  // van deze pagina (lib/seo/nl-city-copy). Overal elders undefined, en de aanroeper laat
  // haar dan weg — in het slechtste geval ontbreekt er dus een alinea.
  const nlContext = nlCityCopy("solar", lang, city);
  // Polski akapit, wyłącznie dla polskich miejscowości na polskiej wersji tej strony
  // (lib/seo/pl-city-copy). Wszędzie indziej undefined, a wywołujący wtedy go pomija — w
  // najgorszym razie brakuje więc akapitu, nigdy nie pojawia się akapit błędny.
  const plContext = plCityCopy("solar", lang, city);
  // Finnischer Absatz, nur fuer finnische Orte auf der finnischen Fassung dieser Seite
  // (lib/seo/fi-city-copy). Die gemeinsame finnische Reihe sagt „16 päivän ennuste" — ein
  // Horizontwort, das in NULL von 199 gemessenen Autovervollstaendigungslisten vorkommt;
  // gesucht werden 10 vrk und 15 vrk. undefined ueberall sonst, und ViewProse verwirft das.
  const fiContext = fiCityCopy("solar", lang, city);
  // Y el párrafo español para los municipios españoles, con la misma puerta: lengua `es`
  // Y país ES. Fuera de ahí devuelve undefined y ViewProse lo descarta.
  const esContext = esCityCopy("solar", lang, city);
  // Japanischer Absatz, nur fuer japanische Orte auf der japanischen Fassung
  // (lib/seo/ja-city-copy). Die gemeinsame Vorlage sagte 16日間 — ein Fenster, das in
  // NULL von 132 gemessenen Autovervollstaendigungslisten vorkommt. undefined
  // ueberall sonst, und ViewProse verwirft das.
  const jaContext = jaCityCopy("solar", lang, city);
  // Και το ίδιο για τους ελληνικούς τόπους στην ελληνική έκδοση. Η παράγραφος ηλιακής
  // γεωμετρίας βγαίνει από το γεωγραφικό πλάτος ΜΟΝΟ, άρα δύο πόλεις στον ίδιο παράλληλο
  // έμπαιναν στα αποτελέσματα με την ίδια περίοδο και χωρίς καμία ελληνική λέξη του
  // αντικειμένου. Ο νομός, ο τύπος κλίματος και η λέξη της όψης μπαίνουν από εδώ.
  // undefined σε κάθε άλλη γλώσσα και κάθε άλλη χώρα. Δες lib/seo/el-city-copy.
  const elContext = elCityCopy("solar", lang, city);
  // Und der russische Absatz fuer russische Orte auf der russischen Fassung. Derselbe
  // Grund wie bei den Schwesterschichten und ein eigener dazu: der sonnengeometrische
  // Absatz kommt aus dem BREITENGRAD allein, und 767 von 813 russischen Seiten druckten
  // ihren Ortsnamen ueberdies LATEINISCH. Tor: Sprache `ru` UND Land RU. Siehe
  // lib/seo/ru-city-copy; ueberall sonst undefined, und ViewProse verwirft das.
  const ruContext = ruCityCopy("solar", lang, city);
  // Och den svenska paragrafen, för svenska orter på den svenska versionen av den här sidan
  // (lib/seo/sv-city-copy). Den talar vyns egna MÄTTA svenska produktord — `regnradar`,
  // `pollenprognos` med björkens årscykel i stället för en uppräkning av datalagren,
  // i stället för `klimat`, `soltimmar` med december som det ord marknaden faktiskt lägger
  // till — och den nämner LÄNET, som varje svensk konkurrent bär och som våra sidor inte
  // nämnde någonstans i löpande text. undefined överallt annars, Finland och Åland
  // inräknade, och ViewProse kastar bort det.
  const svContext = svCityCopy("solar", lang, city);
  // Ve Turk yerlerinin Turkce sayfasi. Bu gorunumler bugune kadar enlemden turetilmis
  // ORTAK bir paragrafi tasiyordu — iki sayisi degismis ayni cumle. undefined her baska
  // dil ve ulkede atlanir. Bkz. lib/seo/tr-city-copy.
  const trContext = trCityCopy("solar", lang, city);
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
        <span className="text-ink-soft">{ps(lang, "solar.breadcrumb")}</span>
      </nav>

      <ViewHero view="solar" title={h1} summary={summary} />

      {/* ── Solar radiation NOW ─────────────────────────────────────────────── */}
      <section className="rounded-3xl glass p-5" aria-labelledby="solar-weather-now-heading">
        <h2 id="solar-weather-now-heading" className="mb-4 text-sm font-semibold text-ink">{ps(lang, "solar.nowHeading")}</h2>
        <div className="flex flex-wrap items-center gap-4">
          {/* Clear-sky index as a ring (how close to a clear sky the sun is right now). */}
          <HoverTip
            className="shrink-0"
            ariaLabel={`${ps(lang, "solar.clearSkyIndex")} ${kt != null ? n1(kt) : "—"}`}
            tip={{ label: skyLabel, value: kt != null ? `${round(kt * 100)}%` : "—", sub: `${ps(lang, "solar.clearSkyIndex")} ${kt != null ? n1(kt) : "—"}`, accent: skyColor }}
          >
            <span className="relative grid size-16 place-items-center">
              <RingGauge value={kt != null ? kt * 100 : 0} max={100} color={skyColor} size={64} />
              <span className="absolute text-sm font-bold tracking-tight tnum" style={{ color: skyColor }}>
                {kt != null ? `${round(kt * 100)}%` : "—"}
              </span>
            </span>
          </HoverTip>
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-ink-dim">{ps(lang, "solar.skyNow")}</div>
            <div className="text-lg font-semibold text-ink">{skyLabel}</div>
            <div className="text-xs text-ink-dim">{ps(lang, "solar.clearSkyIndex")} {kt != null ? n1(kt) : "—"}</div>
          </div>
          <div className="ms-auto grid grid-cols-2 gap-2.5">
            <Tile label={ps(lang, "solar.irradiance")} value={a.current.ghi != null ? fmtNum(a.current.ghi, bcp) : "—"} unit="W/m²" color={skyColor} />
            <Tile label={ps(lang, "solar.powerNow")} value={a.current.powerKwPerKwp != null ? n1(a.current.powerKwPerKwp) : "—"} unit="kW/kWp" />
          </div>
        </div>
      </section>

      {/* ── Today's expected production ──────────────────────────────────────── */}
      <section className="rounded-3xl glass p-5">
        <h2 className="mb-4 text-sm font-semibold text-ink">{ps(lang, "solar.productionHeading")}</h2>
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <div>
            <div className="text-[11px] font-medium text-ink-dim">{ps(lang, "solar.specificYield")}</div>
            <div className="tnum text-4xl font-bold tracking-tight" style={{ color: ACCENTS.hot }}>
              {n1(yieldToday)} <span className="text-lg font-medium text-ink-dim">kWh/kWp</span>
            </div>
            <div className="mt-1 text-xs text-ink-dim">{ps(lang, "solar.householdNote", { kwp: HOME_KWP, kwh: n1(home) })}</div>
            {co2 > 0 && (
              <div className="mt-0.5 text-xs text-ink-dim">
                <Sprout className="me-1 inline size-3.5 align-[-2px]" style={{ color: ACCENTS.good }} strokeWidth={1.9} aria-hidden="true" />{ps(lang, "solar.co2Avoided")}:{" "}
                <span className="tnum font-medium text-ink">{n1(co2)} kg</span>
              </div>
            )}
          </div>
          {/* basis-64: with flex-1 alone (basis 0) the grid always "fit" beside the yield block and
              took what was left — 34 px on an Arabic phone, where the tiles cut "4.4 kWh/kWp" off
              (15.09.2026). Now it wraps under the block when there is no room for 16rem. */}
          <div className="grid flex-1 basis-64 grid-cols-2 gap-2.5 sm:grid-cols-4">
            <Tile label={ps(lang, "solar.clearSkyPotential")} value={n1(clearSky)} unit="kWh/kWp" />
            <Tile label={ps(lang, "solar.cloudLoss")} value={`${loss}%`} color={loss > 25 ? ACCENTS.warn : ACCENTS.good} />
            <Tile label={ps(lang, "solar.sunshine")} value={n1(a.today.sunshineHours)} unit="h" />
            <Tile label={ps(lang, "solar.peakPower")} value={n1(a.today.peakPowerKwPerKwp)} unit="kW/kWp" />
          </div>
        </div>

        {/* Actual-vs-clear-sky potential bar (the "cloud loss" made visual). */}
        {clearSky > 0 && (
          <HoverTip
            className="mt-5 block"
            ariaLabel={`${ps(lang, "solar.specificYield")}${labelSep(lang)}${n1(yieldToday)} kWh/kWp · ${ps(lang, "solar.clearSkyPotential")} ${n1(clearSky)} kWh/kWp · −${loss}% ${ps(lang, "solar.cloudLoss")}`}
            tip={{ label: ps(lang, "solar.specificYield"), value: `${n1(yieldToday)} kWh/kWp`, sub: `${ps(lang, "solar.clearSkyPotential")} ${n1(clearSky)} kWh/kWp`, delta: `−${loss}% ${ps(lang, "solar.cloudLoss")}`, deltaColor: ACCENTS.warn, accent: ACCENTS.hot }}
          >
          <div dir="ltr">
            <div className="h-3 w-full overflow-hidden rounded-full" style={{ background: tint(ACCENTS.hot, 12) }}>
              <div className="h-full rounded-full" style={{ width: `${Math.max(2, Math.min(100, (yieldToday / clearSky) * 100))}%`, background: `linear-gradient(to right, ${ACCENTS.warn}, ${ACCENTS.hot})` }} />
            </div>
            <div className="mt-1 flex justify-between text-[10px] tnum text-ink-dim">
              <span>{n1(yieldToday)} kWh/kWp</span>
              <span>{ps(lang, "solar.clearSkyPotential")} {n1(clearSky)}</span>
            </div>
          </div>
          </HoverTip>
        )}

        {/* Best self-consumption window callout. */}
        {a.today.bestWindow && (
          <div className="mt-4 flex items-start gap-2.5 rounded-2xl px-3.5 py-3" style={{ background: tint(ACCENTS.hot, 10) }}>
            <IconTile icon={Sun} color={ACCENTS.hot} size="sm" className="mt-0.5 shrink-0" />
            <div className="min-w-0">
              <div className="text-xs font-semibold text-ink">{ps(lang, "solar.bestWindowHeading")}</div>
              <div className="text-xs text-ink-soft">{ps(lang, "solar.bestWindowBody", { start: hm(a.today.bestWindow.startTime), end: hm(a.today.bestWindow.endTime), share: a.today.bestWindow.sharePct })}</div>
            </div>
          </div>
        )}

        {/* Today's output curve — actual vs clear-sky envelope. */}
        {curvePoints.length >= 2 && (
          <div className="mt-5">
            <div className="mb-1 text-[11px] font-medium text-ink-dim">{ps(lang, "solar.curveHeading")}</div>
            <SolarDayCurve
              points={curvePoints}
              bcp={bcp}
              actualLegend={ps(lang, "solar.powerNow")}
              clearLegend={ps(lang, "solar.clearSkyPotential")}
              peakLabelText={`${ps(lang, "solar.peakPower")} · ${n1(a.today.peakPowerKwPerKwp)} kW/kWp`}
            />
            {/* Die Kurve spricht nur ueber Flaeche und Farbe. Vorgelesen wird, was man ablesen wuerde. */}
            {curveText && <p className="sr-only">{curveText}</p>}
          </div>
        )}
      </section>

      {/* ── 7-day production outlook ─────────────────────────────────────────── */}
      {a.daily.length >= 2 && (
        <section className="rounded-3xl glass p-5">
          <h2 className="mb-4 text-sm font-semibold text-ink">{ps(lang, "solar.outlookHeading")}</h2>
          <ScrubOverlay
            ariaLabel={ps(lang, "solar.outlookHeading")}
            cols={a.daily.map((d, i) => ({
              xPct: ((i + 0.5) / a.daily.length) * 100,
              accent: dayColor(i),
              content: {
                label: dayName(d.date),
                value: `${n1(d.productionKwhPerKwp)} kWh/kWp`,
                // Die Stufe steht in der Unterzeile, wo vorher nur die Sonnenstunden standen: die
                // Farbe des Balkens bekommt damit ihr Wort, statt geraten werden zu muessen.
                sub: `${ps(lang, "solar.sunshine")}${labelSep(lang)}${n1(d.sunshineHours)} h${daySkies[i] ? ` · ${ps(lang, `solar.sky.${daySkies[i]}`)}` : ""}`,
                accent: dayColor(i),
              },
            }))}
          >
          <div className="flex items-end justify-between gap-2" dir="ltr">
            {a.daily.map((d, i) => (
              <div key={d.date} className="flex flex-1 flex-col items-center gap-1.5">
                <span className="tnum text-[11px] font-semibold text-ink">{n1(d.productionKwhPerKwp)}</span>
                <div className="flex h-28 w-full items-end justify-center">
                  <div
                    className="w-full max-w-[2.75rem] rounded-t-md"
                    // Die Farbe ist jetzt die BEWERTUNG des Tages, nicht seine Position in der
                    // Reihe. Der heutige Balken bleibt der einzige mit Verlauf — er ist der,
                    // ueber den die Karte oben spricht.
                    style={{ height: `${Math.max(6, (d.productionKwhPerKwp / maxProd) * 100)}%`, background: i === 0 ? `linear-gradient(to top, ${tint(dayColor(0), 55)}, ${dayColor(0)})` : dayColor(i) }}
                  />
                </div>
                <span className="text-[10px] font-medium capitalize text-ink-soft">{dayName(d.date)}</span>
                <span className="tnum text-[10px] text-ink-dim">{n1(d.sunshineHours)} h</span>
              </div>
            ))}
          </div>
          </ScrubOverlay>
          {/* Die Woche als Satz: Ertrag, Sonnenstunden und Stufe je Tag. */}
          <p className="sr-only">{outlookText}</p>
          <div className="mt-2 text-[10px] text-ink-dim">kWh/kWp · {ps(lang, "solar.sunshine")}</div>
        </section>
      )}

      {/* ── Typical output & annual yield (climatology) ─────────────────────── */}
      {climo && (
        <section className="rounded-3xl glass p-5" aria-labelledby="solar-weather-climo-heading">
          <h2 id="solar-weather-climo-heading" className="mb-1 text-sm font-semibold text-ink">{ps(lang, "solar.climoHeading")}</h2>
          <p className="mb-3 text-[12px] leading-relaxed text-ink-dim">{ps(lang, "solar.climoNote", { years: climo.years })}</p>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Tile label={ps(lang, "solar.annualYield")} value={fmtNum(climo.annualYieldKwhPerKwp, bcp, { maximumFractionDigits: 0 })} unit="kWh/kWp" color={ACCENTS.hot} big />
            {typicalToday != null && (
              <Tile label={ps(lang, "solar.typicalMonth", { month: monthName })} value={n1(typicalToday)} unit="kWh/kWp" big />
            )}
          </div>
          <ScrubOverlay
            className="mt-4"
            ariaLabel={ps(lang, "solar.monthlyResource")}
            cols={climo.monthlyYieldKwhPerKwp.map((y, i) => ({
              xPct: ((i + 0.5) / climo.monthlyYieldKwhPerKwp.length) * 100,
              accent: ACCENTS.hot,
              content: {
                label: monthLongFmt.format(mDate(i)),
                value: `${n1(y)} kWh/kWp`,
                sub: ps(lang, "solar.monthlyResource"),
                accent: ACCENTS.hot,
              },
            }))}
          >
          <div className="flex items-end justify-between gap-1" dir="ltr">
            {climo.monthlyYieldKwhPerKwp.map((y, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1">
                <div className="flex h-24 w-full items-end justify-center">
                  <div
                    className="w-full max-w-[1.75rem] rounded-t-sm"
                    style={{ height: `${Math.max(4, (y / climoMax) * 100)}%`, background: i === monthIdx ? ACCENTS.hot : tint(ACCENTS.hot, 55) }}
                  />
                </div>
                <span className="text-[10px] uppercase text-ink-dim">{monthNarrowFmt.format(mDate(i))}</span>
              </div>
            ))}
          </div>
          </ScrubOverlay>
          {/* Die zwoelf Monatsbalken als Satz. */}
          {climoText && <p className="sr-only">{climoText}</p>}
          <div className="mt-1 text-[10px] text-ink-dim">{ps(lang, "solar.monthlyResource")} · kWh/kWp/d</div>
          {climoLead && <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{climoLead}</p>}
        </section>
      )}

      {/* ── Irradiance components now ────────────────────────────────────────── */}
      <section className="rounded-3xl glass p-5">
        <h2 className="mb-3 text-sm font-semibold text-ink">{ps(lang, "solar.componentsHeading")}</h2>
        <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {components.map((c) => (
            <Tile key={c.key} label={ps(lang, c.key)} value={c.value != null ? fmtNum(c.value, bcp) : "—"} unit="W/m²" />
          ))}
        </dl>
      </section>

      {/* ── Satellite nowcast (where covered) ────────────────────────────────── */}
      {a.satellite && (
        <section className="rounded-3xl glass p-5">
          {/* Ohne Symbol vor der Ueberschrift, wie jede Karte auf Uebersicht und Wetterseite. */}
          <h2 className="mb-3 text-sm font-semibold text-ink">{ps(lang, "solar.satelliteHeading")}</h2>
          <div className="flex flex-wrap items-center gap-4">
            <Tile label={ps(lang, "solar.observed")} value={fmtNum(a.satellite.ghi, bcp)} unit="W/m²" color={SKY_COLOR[a.satellite.skyClass]} big />
            <Tile label={ps(lang, "solar.clearSkyIndex")} value={n1(a.satellite.clearSkyIndex)} />
            <div className="rounded-2xl px-3.5 py-2 text-sm font-medium" style={{ background: tint(a.satellite.forecastDeviationPct != null && a.satellite.forecastDeviationPct >= 0 ? ACCENTS.good : ACCENTS.warn, 12) }}>
              {a.satellite.forecastDeviationPct == null
                ? ps(lang, "solar.vsForecastOn")
                : a.satellite.forecastDeviationPct >= 0
                  ? ps(lang, "solar.vsForecastSunnier", { pct: a.satellite.forecastDeviationPct })
                  : ps(lang, "solar.vsForecastCloudier", { pct: Math.abs(a.satellite.forecastDeviationPct) })}
            </div>
          </div>
        </section>
      )}

      {/* Native in-article unit AFTER the live "now" blocks (irradiance components +
          satellite nowcast), before the modelled-array / cross-link tail — so it
          separates live data from the outlook instead of splitting the two live
          sections apart (matches the sibling verticals). */}
      <AdInArticle />

      {/* ── Modelled array + cross-links ─────────────────────────────────────── */}
      <section className="rounded-3xl glass p-5">
        <h2 className="mb-3 text-sm font-semibold text-ink">{ps(lang, "solar.systemHeading")}</h2>
        {/* Two plus one on a phone: three tiles leave each label 64 px, and the localized name of the
            performance ratio runs to "Коэффициент производительности" — broken into five lines there.
            Side by side from sm up, where every label fits on at most two lines. */}
        <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          <Tile label={ps(lang, "solar.tilt")} value={`${sys.tilt}°`} />
          <Tile label={ps(lang, "solar.orientation")} value={ps(lang, sys.azimuth === 0 ? "solar.orientation.south" : "solar.orientation.north")} />
          <Tile label={ps(lang, "solar.performanceRatio")} value={prPct} className="col-span-2 sm:col-span-1" />
        </dl>
      </section>

      <ExploreMore heading={ps(lang, "common.exploreMore")}>
        <ExploreGroup label={ps(lang, "common.moreFor", { city: cityName })}>
          {/* The two hydrology siblings the shared cluster deliberately leaves out (linking them
              blind can land on a "no watercourse here" page — see city-vertical-links). This page
              has linked them since it shipped, so they stay here rather than quietly leaving the
              mesh, under this page's own (language-aware) secondary gate.
              Vorgezogen, seit die Reihe auf drei bis fuenf Chips deckelt: sonst
              verschwaende genau der kuratierte Ausgang als erster. */}
          {secondaryIndexable && (
            <>
              <Link href={weatherHref.replace("/weather/", "/flood-risk/")} className="chip">{tstr(lang, "page.floodRiskTitle")}</Link>
              <Link href={weatherHref.replace("/weather/", "/river-weather/")} className="chip">{tstr(lang, "page.riverWeatherTitle")}</Link>
            </>
          )}
          {cityMoreForLinks(city, lang, "solar").map((l) => (
            <Link key={l.view} href={l.href} className="chip">{l.label}</Link>
          ))}
          <Link href={proHref} className="chip">{ps(lang, "solar.proBoardLink")}</Link>
        </ExploreGroup>
        {/* ── Solar in other cities (crawlable internal-link mesh, worldwide) ──── */}
        {countryCities.length > 0 && (
          <SolarCityLinks heading={ps(lang, "solar.inCountry", { country })} cities={countryCities} asGroup />
        )}
        <SolarCityLinks heading={ps(lang, "solar.worldwide")} cities={worldCities} asGroup />
      </ExploreMore>

      {/* Second native unit deep in this long page (before the FAQ): a 3rd ad on desktop
          AND mobile, well separated from the first (which sits up by the live blocks) by
          the modelled-array + cross-link mesh. Long, high-intent solar sessions justify it. */}
      <AdInArticle />
      {/* This place's own paragraphs, moved here from under the hero (v1.26.11): see ViewProse. */}
      <ViewProse paragraphs={[siteStory, sunContext, deContext, alpineContext, usContext, gbContext, frContext, maghrebContext, ptContext, brContext, lusoContext, capContext, naContext, auContext, nlContext, plContext, fiContext, itContext, esContext, jaContext, elContext, ruContext, svContext, trContext, daContext]} />
      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <p className="px-1 text-[11px] text-ink-dim">{ps(lang, "solar.source", { pr: prPct })}</p>
      <Link href="/about" className="block px-1 py-1 text-[11px] text-ink-dim transition hover:text-ink-soft">{ps(lang, "common.freshness")}</Link>
    </div>
    </AdsAllowedProvider>
  );
}

/** A crawlable chip list of other cities' /solar-weather pages (server-rendered plain links).
 *  When a city carries a country code, its flag rides in the chip (used for the worldwide list,
 *  where the mix of countries makes the flag a fast visual anchor). */
function SolarCityLinks({ heading, cities, asGroup = false }: { heading: string; cities: Array<{ name: string; href: string; cc?: string }>; asGroup?: boolean }) {
  if (!cities.length) return null;
  const body = (
      <ul className="flex flex-wrap gap-2 suggest-row">
        {cities.map((c) => (
          <li key={c.href}>
            <Link href={c.href} className="chip-icon">
              {c.cc && <Flag code={c.cc} className="h-3 w-4 shrink-0 rounded-[2px] object-cover" />}
              {c.name}
            </Link>
          </li>
        ))}
      </ul>
  );
  if (asGroup) return <ExploreGroup label={heading} raw>{body}</ExploreGroup>;
  return (
    <section className="rounded-3xl glass p-5">
      <h2 className="mb-3 text-sm font-semibold text-ink">{heading}</h2>
      {body}
    </section>
  );
}
