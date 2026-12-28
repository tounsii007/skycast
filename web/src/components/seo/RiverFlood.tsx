// Locale-aware river-discharge page body — rendered by /flood-risk/<…>, /river-weather/<…>
// and their /<lang>/ twins. Server component, ISR. One component serves both views via
// `variant`: the shared hydrology metrics live under the hydro.* strings, and only the page
// identity (title, risk heading, FAQ) switches on flood.* vs river.*.
//
// A prominent, permanent disclaimer keeps this MODEL guidance clearly separate from — and
// subordinate to — official flood warnings, with a link to the app's severe-weather warnings.
import { svCityCopy } from "@/lib/seo/sv-city-copy";
import { ViewTitle } from "@/components/shell/ViewTitle";
import { TriangleAlert } from "lucide-react";
import { Notice } from "@/components/ui/Notice";
import Link from "next/link";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { viewPath, riverViewPath } from "@/lib/seo/view-path";
import { cityMoreForLinks } from "@/lib/seo/city-vertical-links";
import { topCitiesOf } from "@/lib/db/seo";
import { citySecondaryIndexableLang } from "@/lib/seo/robots";
import { localizedCountry, localizedCity } from "@/lib/place-i18n";
import { localizedRiverName } from "@/lib/seo/flood-rivers";
import { getFloodCached, getWarningsCached, getFloodMembersCached, getFloodDriversCached } from "@/lib/seo/air-cached";
import { floodBandOf } from "@/lib/flood-server";
import { hasFloodData } from "@/lib/seo/data-quality";
import { localizeWarning } from "@/lib/warn-i18n";
import { iconFor, SEV_RANK, type Severity } from "@/lib/warnings/types";
import { fmtNum } from "@/lib/units";
import { monthName } from "@/lib/seo/month-name";
import { numRange, labelSep } from "@/lib/i18n-punctuation";
import { ACCENTS, tint } from "@/lib/colors";
import { RingGauge } from "@/components/dashboard/MetricViz";
import { HoverTip } from "@/components/ui/chart-tooltip";
import { trailLd, placeLd, webPageLd, datasetLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { dsVars } from "@/lib/seo/dataset-variables";
import { FaqList } from "@/components/seo/FaqList";
import { ViewProse } from "@/components/seo/ViewProse";
import { Flag } from "@/components/ui/Flag";
import { WorldViewStrip } from "@/components/seo/WorldViewStrip";
import { ExploreMore, ExploreGroup } from "./ExploreMore";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { AdsAllowedProvider } from "@/lib/ads/AdsAllowedContext";
import { EnsembleChart, EnsembleFanChart, MonthlyFlowChart, DischargeScale, DischargeSparkline } from "@/components/seo/flood-charts";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { ViewHero } from "@/components/seo/ViewHero";
import { BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import type { City } from "@/lib/world-cities";
import { cityVerticalContext } from "@/lib/seo/city-vertical-context";
import { deCityCopy } from "@/lib/seo/de-city-copy";
import { alpineCityCopy } from "@/lib/seo/alpine-city-copy";
import { frCityCopy } from "@/lib/seo/fr-city-copy";
import { maghrebCityCopy } from "@/lib/seo/maghreb-city-copy";
import { nlCityCopy } from "@/lib/seo/nl-city-copy";
import { fiCityCopy } from "@/lib/seo/fi-city-copy";
import { plCityCopy } from "@/lib/seo/pl-city-copy";
import { daCityCopy } from "@/lib/seo/da-city-copy";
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
import { placeLabels } from "@/lib/seo/ld-place-labels";
import { dtf } from "@/lib/intl-cache";

export type RiverFloodVariant = "flood" | "river";

const RISK_COLOR = [ACCENTS.good, ACCENTS.mod, ACCENTS.warn, ACCENTS.bad];
// Only water-relevant official warnings surface on a river page — flooding, heavy rain, coastal
// surge and thunderstorms (which drive flash floods). Wind/heat/fog etc. belong on /severe-weather.
const FLOOD_WARN_KINDS = new Set(["flood", "rain", "coast", "thunderstorm"]);
const SEV_COLOR: Record<Severity, string> = { warning: ACCENTS.bad, watch: ACCENTS.warn, advisory: ACCENTS.mod };
const round = (n: number) => Math.round(n);
const dnum = (v: number, bcp: string) => fmtNum(v, bcp, v >= 100 ? { maximumFractionDigits: 0 } : { maximumFractionDigits: v >= 10 ? 1 : 2 });

/**
 * The page's subject: a resolved place, plus the curated country slug a named river carries
 * (RiverPlace.countrySlugOverride from lib/seo/flood-rivers, set by resolveRiverPlace).
 *
 * This component used to take the REQUEST segments and join them back into every URL it emitted —
 * the visible breadcrumb, the BreadcrumbList/WebPage/Dataset @id and url, the cross-vertical chips.
 * flood-rivers matches case-insensitively, so /flood-risk/Turkey/Sakarya rendered structured data
 * naming the mixed-case URL, and an aliased or superseded city slug did the same (both measured
 * live 2026-08-29). Taking the PLACE instead removes the channel entirely: every path below comes
 * from lib/seo/view-path, the very source the route's <link rel=canonical> uses.
 */
type RiverFloodPlace = City & { readonly countrySlugOverride?: string };

export async function RiverFlood({ city, lang, variant, river = false }: { city: RiverFloodPlace; lang: PageLang; variant: RiverFloodVariant; river?: boolean }) {
  const bcp = BCP47[lang];
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  // For a named river the subject is the river itself, so use its localized exonym (Rhein, Donau,
  // Themse, 湄公河 …); for a city page, the city's localized name. The river register always sets
  // `slug`, so the dropped request-segment fallback had no live case to cover.
  const cityName = river ? localizedRiverName(city.slug ?? city.name, lang) : localizedCity(city.name, lang, city.countryCode);
  // Die H1-Klammer trug das LAND; fuer einen japanischen Ort gehoert dort die Praefektur hin.
  // NUR fuer die Stadtansicht: auf einer FLUSS-Seite ist der Gegenstand der Fluss, und eine
  // Praefektur hinter einem Flussnamen waere falsch — ein Fluss durchquert mehrere.
  const h1Land = (river ? undefined : jaViewH1Klammer(cityName, lang, city)) ?? country;
  const prefix = lang === "en" ? "" : `/${lang}`;
  const kp = variant; // "flood" | "river" — page-identity string namespace
  // The two views draw the SAME GloFAS discharge data and frame it differently — /flood-risk
  // foregrounds the DANGER angle (2/5/20-year flood-return thresholds, then the ensemble outlook
  // toward them), /river-weather the everyday CONDITIONS angle (where the flow sits in its normal
  // range, then the seasonal pattern). Because the underlying data is identical, /flood-risk is the
  // single canonical Fluss-Seite: /river-weather still renders this richer everyday framing for
  // users but cross-canonicalises to its flood-risk twin (see the route metadata) so the two never
  // self-cannibalise in search.
  const isFlood = variant === "flood";
  const pv = (k: string, vars?: Record<string, string | number>) => ps(lang, `${kp}.${k}`, vars);
  const h = (k: string, vars?: Record<string, string | number>) => ps(lang, `hydro.${k}`, vars);

  // `river` = a named-river page (flood-rivers register): the subject is the river itself, so the
  // H1/FAQ use the *River string variants and the city-specific cross-links (weather, air quality)
  // are suppressed — a river has no single city forecast page. cityName holds the river name here.
  const thisView = variant === "flood" ? "flood-risk" : "river-weather";
  const otherView = variant === "flood" ? "river-weather" : "flood-risk";
  const hubHref = `${prefix}/${thisView}`;
  const weatherHref = river ? hubHref : `${prefix}${cityPath(city)}`;
  // Every URL this page emits, resolved ONCE per render from the subject and threaded through —
  // the same rule the route's canonical uses, so the structured data can no longer name a page
  // other than the one <link rel=canonical> names. A river takes its curated country/slug pair;
  // for 9 of the 385 register entries that pair is not the derived one, and only it is in the
  // sitemap. `null` means "no publishable URL": the link or LD block is DROPPED, never pointed at
  // a path with a hole in it (see the viewPath contract).
  const selfPath = river ? riverViewPath(thisView, city) : viewPath(thisView, city);
  const otherPath = river ? riverViewPath(otherView, city) : viewPath(otherView, city);
  const basePath = selfPath && `${prefix}${selfPath}`;
  const otherHref = otherPath && `${prefix}${otherPath}`;
  const h1Text = river ? pv("h1River", { river: cityName }) : pv("h1", { city: cityName, country: h1Land });

  // Shared per-request fetch — generateMetadata already probed this to gate indexability.
  const data = await getFloodCached(city.lat, city.lon);

  if (!data || !hasFloodData(data)) {
    return (
      <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="pb-6">
        <ViewTitle view="river" title={h1Text} summary={h("unavailable")} examplePlace={{ latitude: city.lat, longitude: city.lon, timezone: city.timezone }} />
        <div className="mt-4"><Link href={weatherHref} className="text-sm text-accent transition hover:underline">{ps(lang, river ? (variant === "flood" ? "common.floodRisk" : "common.riverWeather") : "common.weatherForecast")}</Link></div>
      </div>
    );
  }

  const risk = data.risk;
  const riskColor = RISK_COLOR[risk];
  const riskLabel = h(`risk.${risk}`);
  const riskLead = h(`riskLead.${risk}`);

  // Deviation phrasing (shared).
  const dev = data.deviationPct;
  const stand =
    dev == null || Math.abs(dev) < 10 ? h("nearNormal") : dev > 0 ? h("aboveNormal", { pct: round(dev) }) : h("belowNormal", { pct: Math.abs(round(dev)) });
  const summary = pv("summary", { risk: riskLabel, context: riskLead });

  // ── Was die vier Diagramme sagen, in Worten ──────────────────────────────────────────
  // Vier Kurven auf dieser Seite, null sr-only: der Ensemble-Ausblick, das Monatsmuster, die
  // 90-Tage-Ganglinie. Eine Abflusskurve ist bei einem Hochwasserthema nicht Zierde, sondern
  // die Antwort — und sie stand ausschliesslich als Flaeche da.
  // dtf statt des rohen Konstruktors: siehe LongRangeCityView — sonst stehen in EINEM Satz
  // arabisch-indische Datumsziffern neben lateinischen Messwerten.
  const dayFmt = dtf(bcp, { day: "numeric", month: "short" });
  const dayLabel = (iso: string) => dayFmt.format(new Date(`${iso}T12:00:00`));
  const levels = { return2: data.return2, return5: data.return5, return20: data.return20 };
  // Jeder Prognosetag wird gegen die Wiederkehrwerte DIESER Flusszelle gestuft — mit derselben
  // Funktion, aus der die Risikostufe der Kopfzeile kommt. Zwei Lesarten derselben Zahlen waeren
  // eine zu viel. Gelesen wird die obere Ensemble-Grenze: sie traegt den plausiblen Fall, und
  // genau den stuft die Seite oben auch ein.
  const fcDays = data.forecast.filter((d) => d.median != null || d.max != null);
  const outlookText = fcDays.length
    ? fcDays
        .filter((_, i) => i % Math.max(1, Math.ceil(fcDays.length / 14)) === 0)
        .map((d) => {
          const band = floodBandOf(d.max ?? d.median, levels);
          const mid = d.median ?? d.discharge;
          return `${dayLabel(d.date)}${labelSep(bcp)}${mid != null ? dnum(mid, bcp) : "—"} ${data.units}${d.min != null && d.max != null ? ` (${numRange(dnum(d.min, bcp), dnum(d.max, bcp), lang)})` : ""} — ${h(`risk.${band}`)}`;
        })
        .join(". ")
    : null;
  // Das Monatsmuster als Satz — zwoelf Balken, die sonst nur eine Silhouette sind.
  const seasonText = data.monthlyNormal.some((v) => v != null)
    ? data.monthlyNormal
        .map((v, i) => `${monthName(bcp, i)}${labelSep(bcp)}${v != null ? dnum(v, bcp) : "—"}${data.monthlyHigh[i] != null ? ` / ${dnum(data.monthlyHigh[i] as number, bcp)}` : ""} ${data.units}`)
        .join(", ")
    : null;
  // Die 90-Tage-Ganglinie: vorgelesen wird nicht jeder Tag, sondern was man an ihr abliest —
  // Anfang, Tiefst-, Hoechstwert mit Datum und der heutige Stand.
  const pastVals = data.past.filter((d) => d.discharge != null) as Array<{ date: string; discharge: number }>;
  const pastText = pastVals.length >= 2
    ? (() => {
        const lo = pastVals.reduce((a, b) => (b.discharge < a.discharge ? b : a));
        const hi = pastVals.reduce((a, b) => (b.discharge > a.discharge ? b : a));
        const first = pastVals[0];
        const last = pastVals[pastVals.length - 1];
        // Alle VIER Satzteile nehmen dieselbe Fuge. Die beiden mittleren hatten ein blankes
        // Leerzeichen, also rendert Franzoesisch — wo `labelSep` das geschuetzte Leerzeichen
        // plus Doppelpunkt setzt — eine Haelfte des Satzes nach der Doppelpunktregel und die
        // andere ganz ohne: „lundi : 120 m³/s. Valeur la plus basse 95 m³/s (mardi)."
        // Ein Etikett, das unmittelbar an eine Zahl stoesst, liest in allen romanischen
        // Sprachen wie ein verschluckter Doppelpunkt; im Ungarischen fehlt der Nullkopula
        // das Bindeglied. Von zwei Gegenlesern unabhaengig gemeldet (fr, hu), beide mit
        // derselben Abhilfe. Die Etiketten selbst sind richtig — der Befund lag im Code.
        return [
          `${dayLabel(first.date)}${labelSep(bcp)}${dnum(first.discharge, bcp)} ${data.units}`,
          `${h("lowest")}${labelSep(bcp)}${dnum(lo.discharge, bcp)} ${data.units} (${dayLabel(lo.date)})`,
          `${h("highest")}${labelSep(bcp)}${dnum(hi.discharge, bcp)} ${data.units} (${dayLabel(hi.date)})`,
          `${dayLabel(last.date)}${labelSep(bcp)}${dnum(last.discharge, bcp)} ${data.units}`,
        ].join(". ");
      })()
    : null;

  // Trend chips.
  const trends: { label: string; v: number | null }[] = [
    { label: h("trend7"), v: data.trend7 },
    { label: h("trend30"), v: data.trend30 },
    { label: h("trend90"), v: data.trend90 },
  ];
  const trendColor = (v: number | null) => (v == null ? ACCENTS.info : v > 5 ? ACCENTS.warn : v < -5 ? ACCENTS.good : ACCENTS.info);
  const trendArrow = (v: number | null) => (v == null ? "→" : v > 5 ? "↑" : v < -5 ? "↓" : "→");

  // Crawlable city cross-links (this country) → the same view. Plain links (discharge is not a
  // comparable badge across rivers), so no extra upstream fan-out here.
  // Only link siblings/cross-verticals that are indexable (50k gate); wider fetch keeps the
  // country strip full for small countries. Same predicate gates the same-city cross-vertical chips.
  const secondaryIndexable = citySecondaryIndexableLang(city, lang);
  const others = (await topCitiesOf(city.countryCode, 24)).filter((c) => c.name.toLowerCase() !== city.name.toLowerCase()).filter((c) => citySecondaryIndexableLang(c, lang)).slice(0, 12);
  // Resolve each sibling's path here rather than in the JSX: viewPath composes the string in one
  // template literal, where cityPath(c).replace("/weather/", …) built a throwaway /weather/ string
  // per chip and then scanned it. Siblings without a publishable URL drop out of the row instead
  // of shipping a broken href.
  const otherLinks: { city: City; path: string }[] = [];
  for (const c of others) {
    const p = viewPath(thisView, c);
    if (p) otherLinks.push({ city: c, path: p });
  }

  const ref = h("reference", { start: data.climoStartYear, end: data.climoEndYear });
  const updatedIso = new Date().toISOString();

  // Official severe-weather warnings for this place (best-effort, flood-relevant kinds only),
  // shown ABOVE the model data so an in-force official warning always outranks model guidance.
  // localizeWarning maps kind+severity → localized "<kind> · <level>" text in all SEO languages.
  const warnings = (await getWarningsCached(city.lat, city.lon, city.countryCode.toUpperCase(), city.name, city.region ?? ""))
    .filter((w) => FLOOD_WARN_KINDS.has(w.kind))
    .map((w) => ({ ...w, ...localizeWarning(w, lang) }));
  const topSev = warnings.reduce<Severity | null>((acc, w) => (acc && SEV_RANK[acc] >= SEV_RANK[w.severity] ? acc : w.severity), null);

  // The real 50-member ensemble for the fan (spaghetti) chart, on the SNAPPED river cell. Falls
  // back to the summarised percentile chart when the cell has no ensemble or the heavier call fails.
  const members = await getFloodMembersCached(data.lat, data.lon);
  const hasFan = !!members && members.members.length >= 5;

  // Meteorological DRIVERS behind the discharge (rain feeding it, how saturated the ground already
  // is, any snowpack that could add meltwater) — one best-effort Forecast call on the snapped cell.
  // GloFAS carries only discharge, so this is the "why" the numbers move. Panel hides when absent.
  const drivers = await getFloodDriversCached(data.lat, data.lon);
  const soilKey =
    drivers?.soilMoisture == null ? null : drivers.soilMoisture >= 0.35 ? "soilSaturated" : drivers.soilMoisture >= 0.2 ? "soilMoist" : "soilDry";
  const soilLeadKey = soilKey === "soilSaturated" ? "soilLeadSaturated" : soilKey === "soilMoist" ? "soilLeadMoist" : soilKey === "soilDry" ? "soilLeadDry" : null;
  const snowCm = drivers?.snowDepth != null && drivers.snowDepth >= 0.02 ? Math.round(drivers.snowDepth * 100) : null;

  // river.faqA2 ends on "compared with its seasonal normal" and never says WHICH normal. The
  // monthly-flow chart draws it; no sentence names it. Silent when fewer than ten months carry a
  // value, and when the year is too flat for a "fullest month" to mean anything — a regulated
  // river would otherwise get a confident sentence about a 3 % bump. The 1.35x rule is the one the
  // comparison fact engine uses for the same reason.
  const monthlyKnown = (data.monthlyNormal ?? [])
    .map((v, i) => ({ v, i }))
    .filter((e): e is { v: number; i: number } => e.v != null && e.v > 0);
  const seasonSwing = (() => {
    if (isFlood || monthlyKnown.length < 10) return null;
    const hi = monthlyKnown.reduce((a, b) => (b.v > a.v ? b : a));
    const lo = monthlyKnown.reduce((a, b) => (b.v < a.v ? b : a));
    return hi.v >= lo.v * 1.35 ? { high: hi.i, low: lo.i } : null;
  })();

  const faqs = [
    river
      ? { q: pv("faqQ1River", { river: cityName }), a: pv("faqA1River", { river: cityName, risk: riskLabel.toLowerCase(), flow: dnum(data.current, bcp), stand }) }
      : { q: pv("faqQ1", { city: cityName }), a: pv("faqA1", { city: cityName, risk: riskLabel.toLowerCase(), flow: dnum(data.current, bcp), stand }) },
    {
      q: pv("faqQ2", { city: cityName }),
      a: seasonSwing
        ? `${pv("faqA2", { city: cityName })} ${pv("faqA2Site", { highMonth: monthName(bcp, seasonSwing.high), lowMonth: monthName(bcp, seasonSwing.low) })}`
        : pv("faqA2", { city: cityName }),
    },
    { q: pv("faqQ3"), a: pv("faqA3", { start: data.climoStartYear, end: data.climoEndYear }) },
  ];

  // The three blocks that NAME this page wait for a publishable path — jsonLdScript drops nulls —
  // because structured data pointing at the requested URL is the canonical defect one layer down,
  // and the one Google reads for the breadcrumb it shows. Position 2 of the city trail is the very
  // string the visible breadcrumb links (weatherHref), so the two can no longer name two different
  // place identities. placeLd and faqLd carry no URL of this page and stay unconditional.
  const ld = jsonLdScript([
    basePath
      ? trailLd(
          river
            ? [
                { name: ps(lang, "common.weatherForecast"), url: prefix || "/" },
                { name: pv("breadcrumb"), url: hubHref },
                { name: cityName, url: basePath },
              ]
            : [
                { name: ps(lang, "common.weatherForecast"), url: prefix || "/" },
                { name: cityName, url: weatherHref },
                { name: pv("breadcrumb"), url: basePath },
              ],
        )
      : null,
    placeLd(city, prefix, placeLabels(city, lang)),
    basePath ? webPageLd({ path: basePath, name: river ? pv("h1River", { river: cityName }) : pv("h1", { city: cityName, country: h1Land }), description: pv("metaDesc", { city: cityName, country }), dateModified: updatedIso, inLanguage: bcp }) : null,
    basePath
      ? datasetLd({
          name: river ? pv("metaTitleRiver", { river: cityName }) : pv("metaTitle", { city: cityName }),
          description: pv("metaDesc", { city: cityName, country }),
          path: basePath,
          temporalCoverage: `${data.climoStartYear}/${data.climoEndYear}`,
          spatialPlace: `${cityName}, ${country}`,
          variables: dsVars(lang, ["River discharge (m³/s)", "Ensemble min/median/max", "Seasonal normal (m³/s)", "Historical percentile", "Flood return levels (2/5/20-year)"]),
          dateModified: updatedIso,
          inLanguage: bcp,
        })
      : null,
    faqLd(faqs),
  ]);

  // Ensemble outlook + seasonal pattern are ordered per view: flood-risk leads with the ensemble
  // outlook (movement toward the flood thresholds), river-weather leads with the seasonal pattern
  // (what the river is typically like now), then the other follows.
  const secEnsemble = (
    <section key="ensemble" className="rounded-3xl glass p-5" aria-labelledby="river-flood-ensemble-section">
      <h2 id="river-flood-ensemble-section" className="mb-1 text-sm font-semibold text-ink">{h("ensembleSection")}</h2>
      <p className="mb-3 text-[12px] leading-relaxed text-ink-dim">{hasFan ? h("ensembleFanNote") : h("ensembleNote")}</p>
      {hasFan ? (
        <EnsembleFanChart dates={members!.dates} members={members!.members} bcp={bcp} unit={data.units} medianLabel={h("median")} membersLabel={h("members")} rangeLabel={h("range")} />
      ) : (
        <EnsembleChart days={data.forecast} bcp={bcp} unit={data.units} medianLabel={h("median")} rangeLabel={h("range")} />
      )}
      {/* Der Ausblick als Satz — je Tag Median, Spanne und die Stufe, in der die obere
          Ensemble-Grenze gegen die Wiederkehrwerte dieses Flusses steht. */}
      {outlookText && <p className="sr-only">{outlookText}</p>}
    </section>
  );
  const secSeason = (
    <section key="season" className="rounded-3xl glass p-5" aria-labelledby="river-flood-season-section">
      <h2 id="river-flood-season-section" className="mb-1 text-sm font-semibold text-ink">{h("seasonSection")}</h2>
      <p className="mb-3 text-[12px] leading-relaxed text-ink-dim">{h("seasonNote", { start: data.climoStartYear, end: data.climoEndYear })}</p>
      <MonthlyFlowChart
        monthlyNormal={data.monthlyNormal}
        monthlyHigh={data.monthlyHigh}
        currentMonth={Number(data.currentDate.slice(5, 7)) - 1}
        bcp={bcp}
        unit={data.units}
        meanLabel={h("monthlyMean")}
        highLabel={h("monthlyHigh")}
      />
      {/* Zwoelf Monatsbalken sind ohne diesen Satz eine Silhouette: Mittel und Hochwasserwert. */}
      {seasonText && <p className="sr-only">{seasonText}</p>}
      {isFlood && <p className="mt-2 text-[11px] leading-relaxed text-ink-dim">{h("returnNote", { start: data.climoStartYear, end: data.climoEndYear })}</p>}
    </section>
  );

  // Evergreen, per-place context (place-sun-geometry.ts) — see city-vertical-context.ts.
  const sunContext = cityVerticalContext("flood", lang as never, city);
  // Deutscher Zusatzabsatz, nur für deutsche Orte auf der deutschen Fassung dieser Seite
  // (lib/seo/de-city-copy). Gibt überall sonst undefined zurück; ViewProse verwirft das.
  const deContext = deCityCopy("flood", lang, city);
  // Alpenraum-Zusatzabsatz fuer die Schweiz, Oesterreich und Liechtenstein (lib/seo/alpine-city-copy):
  // Deutsch fuer alle drei, Franzoesisch nur fuer die Schweiz. Die drei fallen durch das deutsche
  // Tor (verlangt DE) wie durch das franzoesische (verlangt FR); hier bekommen sie ihren eigenen.
  // Ueberall sonst undefined, und ViewProse verwirft das.
  const alpineContext = alpineCityCopy(variant === "river" ? "river" : "flood", lang, city);
  // English extra paragraph, only for US places on the English version of
  // this page (lib/seo/us-city-copy). Undefined everywhere else, and the
  // caller drops that, so at worst a paragraph is missing.
  // The VARIANT, not a hard-wired "flood": this component renders both /flood-risk and
  // /river-weather, and passing "flood" on both handed every visitor to /river-weather/<city> a
  // flood-risk paragraph. A reading fix rather than a ranking one — /river-weather consolidates
  // its ranking signals onto the flood-risk twin by cross-canonical — but it was the wrong text
  // for the page over 1,944 US places. Five layers below already do this; eleven still do not.
  const usContext = usCityCopy(variant === "river" ? "river" : "flood", lang, city);
  // English paragraph for UK places on the English version of this page only
  // (lib/seo/gb-city-copy). It speaks this view's own MEASURED BRITISH product word, which is
  // not always the American one — "rain radar" rather than "radar", birch and grass rather
  // than ragweed, fourteen days rather than ten — and it names the county and the nation, which
  // every competitor title carries and ours carried nowhere. Undefined everywhere else,
  // including London, which capital-city-copy already owns, and the caller drops that.
  const gbContext = gbCityCopy(variant === "river" ? "river" : "flood", lang, city);
  // English paragraph for the world's capitals and the curated world cities, on the English
  // version of this page only (lib/seo/capital-city-copy). It speaks this view's own measured
  // English product word and names the country, which Trends ranks as a primary query modifier
  // ("portugal lisbon weather" at 100). Undefined everywhere else — including US places, which
  // us-city-copy above already owns — and ViewProse drops that.
  // KEYED OFF THE VARIANT, not fixed to "flood". /river-weather and /flood-risk are two
  // indexable families rendered by this one component, and with a fixed key both printed the
  // identical paragraph — the river page's subject is the river, the flood page's is the risk.
  // The sibling language layers above still share theirs; that is their call to make, not a
  // change to slip in here.
  const capContext = capitalCityCopy(variant === "river" ? "river" : "flood", lang, city);
  // And the same for Egypt, Libya, Mauritania and Western Sahara, on the English page: the
  // paragraph names the governorate or district — which every competitor carries in its title
  // and which appears nowhere on our pages — and the word this view actually owns. The gate is
  // English PLUS one of those four countries, so it cannot fire anywhere else, and the capital
  // layer above keeps Cairo, Tripoli, Nouakchott and Laayoune. See lib/seo/nafrica-en-city-copy.
  const naContext = naCityCopy(variant === "river" ? "river" : "flood", lang, city);
  // And the same for Australian places on the English version of this page
  // (lib/seo/au-city-copy). It speaks this view's own MEASURED AUSTRALIAN product word —
  // "bushfire" rather than "wildfire", "flood map", "rain radar" and its loop, "UV rating",
  // "rainfall totals" — and names the state, which every national competitor's title carries
  // and ours carried nowhere. Undefined everywhere else, including the capitals layer's own
  // places, which now refuses Australia; ViewProse drops undefined.
  const auContext = auCityCopy(variant === "river" ? "river" : "flood", lang, city);
  // Paragraphe français, uniquement pour les communes françaises sur la version
  // française de cette page (lib/seo/fr-city-copy). undefined partout ailleurs, et
  // l'appelant l'écarte, donc au pire il manque un paragraphe.
  const frContext = frCityCopy("flood", lang, city);
  // Et le paragraphe français des villes du Maghreb, même porte et même raison : langue `fr`
  // ET Maroc, Algérie ou Tunisie. Il nomme la région, la wilaya ou le gouvernorat — l'entité
  // par laquelle ce marché trie ses lieux — et le mot propre à cette vue. Voir
  // lib/seo/maghreb-city-copy. Les deux portes françaises sont disjointes par construction :
  // fr-city-copy exige un territoire français, celle-ci les exclut.
  // …et `variant` est PASSÉ. Ce composant rend deux pages indexées, /flood-risk et
  // /river-weather, et onze des douze couches de langue appellent ici « flood » en dur — les
  // deux pages portent alors le même paragraphe au caractère près (mesuré le 08.10.2026 sur
  // Vérone). La ligne de capitalCityCopy plus haut fait déjà la distinction ; celle-ci aussi.
  const maghrebContext = maghrebCityCopy(variant === "river" ? "river" : "flood", lang, city);
  const ptContext = ptCityCopy("flood", lang, city);
  const brContext = brCityCopy("flood", lang, city);
  const lusoContext = lusoCityCopy("flood", lang, city);
  // E lo stesso per le localita italiane sulla versione italiana: il paragrafo nomina la
  // regione — l'entita con cui il mercato italiano ordina i luoghi — e parla la parola
  // italiana misurata di questa vista. Vedi lib/seo/it-city-copy.
  // …e `variant` va PASSATO. Questo componente rende due pagine indicizzate, /flood-risk e
  // /river-weather; con `"flood"` fisso le due portavano lo stesso paragrafo, carattere per
  // carattere (misurato l'08.10.2026 su Verona). La riga di capitalCityCopy qui sopra lo
  // faceva già giusto. Gli altri dieci strati hanno ancora la costante: l'incarico in corso è
  // l'italiano, quindi qui si corregge solo questa riga, e il difetto degli altri è annotato.
  const itContext = itCityCopy(variant === "river" ? "river" : "flood", lang, city);
  // Nederlandse alinea, uitsluitend voor plaatsen in Nederland op de Nederlandse versie
  // van deze pagina (lib/seo/nl-city-copy). Overal elders undefined, en de aanroeper laat
  // haar dan weg — in het slechtste geval ontbreekt er dus een alinea.
  const nlContext = nlCityCopy("flood", lang, city);
  // Polski akapit, wyłącznie dla polskich miejscowości na polskiej wersji tej strony
  // (lib/seo/pl-city-copy). Wszędzie indziej undefined, a wywołujący wtedy go pomija — w
  // najgorszym razie brakuje więc akapitu, nigdy nie pojawia się akapit błędny.
  const plContext = plCityCopy("flood", lang, city);
  // Finnischer Absatz, nur fuer finnische Orte auf der finnischen Fassung dieser Seite
  // (lib/seo/fi-city-copy). Die gemeinsame finnische Reihe sagt „16 päivän ennuste" — ein
  // Horizontwort, das in NULL von 199 gemessenen Autovervollstaendigungslisten vorkommt;
  // gesucht werden 10 vrk und 15 vrk. undefined ueberall sonst, und ViewProse verwirft das.
  const fiContext = fiCityCopy("flood", lang, city);
  // Dansk afsnit, kun for danske steder paa den danske udgave. STYRET AF VARIANTEN, ligesom
  // den italienske linje ovenfor: /river-weather og /flood-risk er to indekserbare familier,
  // som denne ene komponent render, og med en fast noegle ville de baere samme afsnit tegn
  // for tegn. De oevrige ti lag har stadig konstanten; det er noteret, ikke rettet her.
  const daContext = daCityCopy(variant === "river" ? "river" : "flood", lang, city);
  // Y el párrafo español para los municipios españoles, con la misma puerta: lengua `es`
  // Y país ES. Fuera de ahí devuelve undefined y ViewProse lo descarta.
  const esContext = esCityCopy("flood", lang, city);
  // Japanischer Absatz, nur fuer japanische Orte auf der japanischen Fassung
  // (lib/seo/ja-city-copy). Die gemeinsame Vorlage sagte 16日間 — ein Fenster, das in
  // NULL von 132 gemessenen Autovervollstaendigungslisten vorkommt. undefined
  // ueberall sonst, und ViewProse verwirft das.
  const jaContext = jaCityCopy("flood", lang, city);
  // Και το ίδιο για τους ελληνικούς τόπους στην ελληνική έκδοση. Η παράγραφος ηλιακής
  // γεωμετρίας βγαίνει από το γεωγραφικό πλάτος ΜΟΝΟ, άρα δύο πόλεις στον ίδιο παράλληλο
  // έμπαιναν στα αποτελέσματα με την ίδια περίοδο και χωρίς καμία ελληνική λέξη του
  // αντικειμένου. Ο νομός, ο τύπος κλίματος και η λέξη της όψης μπαίνουν από εδώ.
  // undefined σε κάθε άλλη γλώσσα και κάθε άλλη χώρα. Δες lib/seo/el-city-copy.
  const elContext = elCityCopy("flood", lang, city);
  // Und der russische Absatz fuer russische Orte auf der russischen Fassung. Derselbe
  // Grund wie bei den Schwesterschichten und ein eigener dazu: der sonnengeometrische
  // Absatz kommt aus dem BREITENGRAD allein, und 767 von 813 russischen Seiten druckten
  // ihren Ortsnamen ueberdies LATEINISCH. Tor: Sprache `ru` UND Land RU. Siehe
  // lib/seo/ru-city-copy; ueberall sonst undefined, und ViewProse verwirft das.
  const ruContext = ruCityCopy(variant === "river" ? "river" : "flood", lang, city);
  // Och den svenska paragrafen, för svenska orter på den svenska versionen av den här sidan
  // (lib/seo/sv-city-copy). Den talar vyns egna MÄTTA svenska produktord — `regnradar`,
  // `pollenprognos` med björkens årscykel i stället för en uppräkning av datalagren,
  // i stället för `klimat`, `soltimmar` med december som det ord marknaden faktiskt lägger
  // till — och den nämner LÄNET, som varje svensk konkurrent bär och som våra sidor inte
  // nämnde någonstans i löpande text. undefined överallt annars, Finland och Åland
  // inräknade, och ViewProse kastar bort det.
  const svContext = svCityCopy("flood", lang, city);
  // Ve Turk yerlerinin Turkce sayfasi. Bu gorunumler bugune kadar enlemden turetilmis
  // ORTAK bir paragrafi tasiyordu — iki sayisi degismis ayni cumle. undefined her baska
  // dil ve ulkede atlanir. Bkz. lib/seo/tr-city-copy.
  const trContext = trCityCopy(variant === "river" ? "river" : "flood", lang, city);
  return (
    <AdsAllowedProvider value={secondaryIndexable}>
    <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="space-y-4 pb-6">
      <SetPagePlace name={city.name} countryCode={city.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="crumb-link">{ps(lang, "common.weatherForecast")}</Link>
        <span className="mx-1.5">/</span>
        {river ? (
          <>
            <Link href={hubHref} className="crumb-link">{pv("breadcrumb")}</Link>
            <span className="mx-1.5">/</span>
            <span className="text-ink-soft">{cityName}</span>
          </>
        ) : (
          <>
            <Link href={weatherHref} className="crumb-link">{cityName}</Link>
            <span className="mx-1.5">/</span>
            <span className="text-ink-soft">{pv("breadcrumb")}</span>
          </>
        )}
      </nav>

      <ViewHero view={variant} title={h1Text} summary={summary} />

      {data.snapDistanceKm >= 1 ? (
        <p className="px-1 text-xs text-ink-dim">{h("snapNote", { km: dnum(data.snapDistanceKm, bcp) })}</p>
      ) : (
        <p className="px-1 text-xs text-ink-dim">{h("snapOnSite")}</p>
      )}

      {/* LIVE OFFICIAL WARNINGS — when a national authority has a water-related warning in force,
          it renders ABOVE the model data and the disclaimer, severity-coloured, so it always
          outranks the simulated guidance. Best-effort: absent when no warning or the feed is down. */}
      {warnings.length > 0 && topSev && (
        <section
          className="rounded-2xl border p-4"
          style={{ borderColor: `${SEV_COLOR[topSev]}66`, background: tint(SEV_COLOR[topSev], 10) }}
          role="alert"
          aria-label={h("officialCta")}
        >
          <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: SEV_COLOR[topSev] }}>
            <TriangleAlert className="size-4 shrink-0" strokeWidth={1.9} aria-hidden="true" />
            {h("officialCta")}
          </div>
          <ul className="mt-2.5 space-y-2.5">
            {warnings.map((w) => (
              <li key={w.id} className="flex items-start gap-2.5 text-[13px]">
                <span aria-hidden="true" className="mt-0.5 text-base">{w.icon || iconFor(w.title)}</span>
                <div className="min-w-0">
                  <div className="font-semibold text-ink">{w.title}</div>
                  {w.detail && <div className="mt-0.5 leading-relaxed text-ink-soft">{w.detail}</div>}
                  <div className="mt-0.5 text-[11px] text-ink-dim">{w.source}{w.area ? ` · ${w.area}` : ""}</div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* OFFICIAL-WARNING SEPARATION — prominent, permanent, above the data. */}
      <Notice tone="warn" role="note" title={h("disclaimerTitle")}>
        <p>{h("disclaimer")}</p>
        <Link href={`${prefix}/severe-weather`} className="mt-2 inline-flex min-h-6 items-center text-[13px] font-medium text-brand transition hover:underline">{h("officialCta")} →</Link>
      </Notice>

      {/* RISK / FLOW STATUS */}
      <section className="rounded-3xl glass p-5" aria-labelledby="river-flood-risk-section">
        <h2 id="river-flood-risk-section" className="mb-4 text-sm font-semibold text-ink">{pv("riskSection")}</h2>
        <div className="flex items-center gap-4">
          <HoverTip
            className="shrink-0"
            ariaLabel={`${h("percentile")} ${data.percentile != null ? `${round(data.percentile)}%` : "—"}`}
            tip={{ label: h("percentile"), value: data.percentile != null ? `${round(data.percentile)}%` : "—", sub: riskLabel, accent: riskColor }}
          >
            <span className="relative grid size-16 shrink-0 place-items-center">
              <RingGauge value={data.percentile ?? 0} max={100} color={riskColor} size={64} />
              <span className="absolute text-sm font-bold tracking-tight tnum" style={{ color: riskColor }}>{data.percentile != null ? `${round(data.percentile)}%` : "—"}</span>
            </span>
          </HoverTip>
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-ink-dim">{pv("riskSection")}</div>
            <div className="text-lg font-semibold" style={{ color: riskColor }}>{riskLabel}</div>
            <div className="text-sm text-ink-dim">{riskLead}</div>
          </div>
        </div>
      </section>

      {/* CURRENT LEVEL + SCALE */}
      <section className="rounded-3xl glass p-5" aria-labelledby="river-flood-current-section">
        <h2 id="river-flood-current-section" className="mb-4 text-sm font-semibold text-ink">{h("currentSection")}</h2>
        {/* Zwei Spalten am Telefon wie "Heute"; der aktuelle Abfluss fuellt dort die erste
            Zeile allein (22.09.2026 — vorher drei Kacheln einzeln in voller Breite). */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          <div className="metric-tile col-span-2 px-3.5 py-3 sm:col-span-1">
            <div className="text-[11px] font-medium text-ink-dim">{h("current")}</div>
            <div className="tnum mt-1 text-2xl font-semibold text-ink">{dnum(data.current, bcp)} <span className="text-xs font-normal text-ink-dim">{data.units}</span></div>
          </div>
          <div className="metric-tile px-3.5 py-3">
            <div className="text-[11px] font-medium text-ink-dim">{h("deviation")}</div>
            <div className="tnum mt-1 text-2xl font-semibold" style={{ color: dev == null || Math.abs(dev) < 10 ? ACCENTS.info : dev > 0 ? ACCENTS.warn : ACCENTS.good }}>
              {dev == null ? "—" : `${dev > 0 ? "+" : ""}${round(dev)}%`}
            </div>
            {data.seasonalNormal != null && <div className="mt-0.5 text-[11px] text-ink-dim tnum">{h("seasonalNormal")}{labelSep(bcp)}{dnum(data.seasonalNormal, bcp)} {data.units}</div>}
          </div>
          <div className="metric-tile px-3.5 py-3">
            <div className="text-[11px] font-medium text-ink-dim">{h("percentile")}</div>
            <div className="tnum mt-1 text-2xl font-semibold text-ink">{data.percentile != null ? `${round(data.percentile)}%` : "—"}</div>
            <div className="mt-0.5 text-[11px] text-ink-dim">{ref}</div>
          </div>
        </div>
        <DischargeScale
          current={data.current}
          min={data.histMin ?? data.current}
          max={data.histMax ?? data.current}
          return2={isFlood ? data.return2 : null}
          return5={isFlood ? data.return5 : null}
          return20={isFlood ? data.return20 : null}
          bcp={bcp}
          unit={data.units}
          currentLabel={h("currentMarker")}
          labels={{ r2: h("return2"), r5: h("return5"), r20: h("return20") }}
          percentile={data.percentile}
          percentileLabel={h("percentile")}
        />
        <p className="mt-4 text-[11px] leading-relaxed text-ink-dim">{h("percentileNote", { start: data.climoStartYear, end: data.climoEndYear })}</p>
      </section>

      {/* TREND */}
      <section className="rounded-3xl glass p-5" aria-labelledby="river-flood-trend-section">
        <h2 id="river-flood-trend-section" className="mb-4 text-sm font-semibold text-ink">{h("trendSection")}</h2>
        {/* Ein Raster ueber die volle Breite statt drei 112-px-Kacheln, die links klebten und am
            Telefon zu 2 + 1 umbrachen (22.09.2026). */}
        <div className="grid grid-cols-3 gap-2.5">
          {trends.map((t) => (
            <div key={t.label} className="metric-tile min-w-0 px-3.5 py-2.5">
              <div className="text-[11px] font-medium text-ink-dim">{t.label}</div>
              <div className="tnum mt-0.5 flex items-center gap-1 text-lg font-semibold" style={{ color: trendColor(t.v) }}>
                <span aria-hidden="true">{trendArrow(t.v)}</span>
                {t.v == null ? "—" : `${t.v > 0 ? "+" : ""}${round(t.v)}%`}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4">
          <div className="mb-1 text-[11px] font-medium text-ink-dim">{h("past90")}</div>
          <DischargeSparkline
            values={data.past.filter((p) => p.discharge != null).map((p) => p.discharge as number)}
            dates={data.past.filter((p) => p.discharge != null).map((p) => p.date)}
            unit={data.units}
            bcp={bcp}
            label={h("past90")}
          />
          {/* Die Ganglinie vorgelesen als das, was man an ihr abliest: Anfang, Tiefst- und
              Hoechstwert mit Datum, und der heutige Stand. Neunzig Einzelwerte waeren keine
              Auskunft, sondern eine Zahlenkette. */}
          {pastText && <p className="sr-only">{pastText}</p>}
        </div>
      </section>

      {/* METEOROLOGICAL DRIVERS — the "why" behind the discharge (rain / soil / snow). */}
      {drivers && (
        <section className="rounded-3xl glass p-5" aria-labelledby="river-flood-driver-section">
          <h2 id="river-flood-driver-section" className="mb-1 text-sm font-semibold text-ink">{h("driverSection")}</h2>
          <p className="mb-3 text-[12px] leading-relaxed text-ink-dim">{h("driverNote")}</p>
          {/* Die Kacheln sind bedingt (Schnee nur mit Schneedecke) — eine ungerade letzte fuellt
              am Telefon beide Spalten, per Selektor statt per Zaehlung. */}
          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 max-lg:[&>*:last-child:nth-child(odd)]:col-span-2">
            {drivers.rain7 != null && (
              <div className="metric-tile px-3.5 py-3">
                <div className="text-[11px] font-medium text-ink-dim">{h("driverRain")}</div>
                <div className="tnum mt-1 text-2xl font-semibold text-ink">{dnum(drivers.rain7, bcp)} <span className="text-xs font-normal text-ink-dim">mm</span></div>
              </div>
            )}
            {drivers.rainProbMax != null && (
              <div className="metric-tile px-3.5 py-3">
                <div className="text-[11px] font-medium text-ink-dim">{h("driverRainProb")}</div>
                <div className="tnum mt-1 text-2xl font-semibold text-ink">{round(drivers.rainProbMax)}%</div>
              </div>
            )}
            {drivers.soilMoisture != null && soilKey && (
              <div className="metric-tile px-3.5 py-3">
                <div className="text-[11px] font-medium text-ink-dim">{h("driverSoil")}</div>
                <div className="tnum mt-1 text-2xl font-semibold text-ink">{round(drivers.soilMoisture * 100)}%</div>
                <div className="mt-0.5 text-[11px] font-medium text-ink-soft">{h(soilKey)}</div>
              </div>
            )}
            {snowCm != null && (
              <div className="metric-tile px-3.5 py-3">
                <div className="text-[11px] font-medium text-ink-dim">{h("driverSnow")}</div>
                <div className="tnum mt-1 text-2xl font-semibold text-ink">{snowCm} <span className="text-xs font-normal text-ink-dim">cm</span></div>
              </div>
            )}
          </div>
          <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">
            {drivers.rain7 != null && h("driverRainLead", { rain: dnum(drivers.rain7, bcp) })}
            {soilLeadKey && ` ${h(soilLeadKey)}`}
            {snowCm != null && ` ${h("driverSnowLead", { depth: `${snowCm} cm` })}`}
          </p>
        </section>
      )}

      {/* ENSEMBLE OUTLOOK + SEASONAL PATTERN — ordered per view: flood leads with the outlook
          toward flood thresholds, river leads with the typical seasonal pattern. */}
      {isFlood ? [secEnsemble, secSeason] : [secSeason, secEnsemble]}

      <AdInArticle />

      {/* MORE FOR THIS CITY */}
      <ExploreMore heading={ps(lang, "common.exploreMore")}>
        <ExploreGroup label={ps(lang, "common.moreFor", { city: cityName })}>
          {/* The hydrology twin leads — it is the closest sibling of this page's intent. Der
              gemeinsame Cluster fuehrt seit dem 10.10.2026 /flood-risk fuer jede ANDERE Seite,
              hier aber auf beiden Varianten ausgeschlossen: auf der flood-Variante waere es die
              Selbstverlinkung, auf der river-Variante ein zweiter Chip auf dasselbe Canonical,
              das diese Zeile schon verlinkt. /river-weather steht weiterhin in keinem Cluster. */}
          {otherHref && (
            <Link href={otherHref} className="chip">{ps(lang, variant === "flood" ? "common.riverWeather" : "common.floodRisk")}</Link>
          )}
          {/* A CURATED RIVER is not a place and has no per-city verticals — only the city form of
              this page gets the cluster. */}
          {!river && cityMoreForLinks(city, lang, "flood-risk").map((l) => (
            <Link key={l.view} href={l.href} className="chip">{l.label}</Link>
          ))}
          {river && (
            <Link href={hubHref} className="chip">{ps(lang, variant === "flood" ? "common.floodRisk" : "common.riverWeather")}</Link>
          )}
        </ExploreGroup>
        <WorldViewStrip lang={lang} view={thisView} heading={ps(lang, "common.worldwide")} prefix={prefix} asGroup />
      </ExploreMore>

      {/* CROSS-COUNTRY CITY MESH */}
      {otherLinks.length > 0 && (
        <section className="rounded-3xl glass p-5">
          <h2 className="text-sm font-semibold text-ink">{pv("breadcrumb")} · {country}</h2>
          <div className="mt-3 flex flex-wrap gap-2 suggest-row">
            {otherLinks.map(({ city: c, path }) => (
              <Link key={c.name} href={`${prefix}${path}`} className="chip-icon">
                <Flag code={city.countryCode} className="-ms-0.5" />
                {localizedCity(c.name, lang, c.countryCode)}
              </Link>
            ))}
          </div>
        </section>
      )}


      {/* This place's own paragraphs, moved here from under the hero (v1.26.11): see ViewProse. */}
      <ViewProse paragraphs={[sunContext, deContext, alpineContext, usContext, gbContext, frContext, maghrebContext, ptContext, brContext, lusoContext, capContext, naContext, auContext, nlContext, plContext, fiContext, itContext, esContext, jaContext, elContext, ruContext, svContext, trContext, daContext]} />
      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <p className="px-1 text-[11px] leading-relaxed text-ink-dim">{h("source")}</p>
      <Link href={`${prefix}/about`} className="block px-1 py-1 text-[11px] text-ink-dim transition hover:text-ink-soft">{ps(lang, "common.freshness")}</Link>
    </div>
    </AdsAllowedProvider>
  );
}
