// Locale-aware historical air-quality analysis, rendered by /air-quality-history/<…> (en) and
// /<lang>/air-quality-history/<…>. Server component, ISR. Aggregates a multi-year CAMS reanalysis
// (getAirHistoryCached) into: a headline verdict, WHO/EU comparison, cleanest/worst months, a
// year-by-year series + PM2.5 trend curve, the diurnal cycle, a daily air-quality calendar and a
// nearby-city comparison. Copy localises via aht(); the AQI band colours reuse the shared ramps.
import { ViewTitle } from "@/components/shell/ViewTitle";
import { dtf } from "@/lib/intl-cache";
import Link from "next/link";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { topCitiesOf } from "@/lib/db/seo";
import { citySecondaryIndexableLang, cityMicroNicheIndexableLang } from "@/lib/seo/robots";
import { cityMoreForLinks } from "@/lib/seo/city-vertical-links";
import { localizedCountry, localizedCity } from "@/lib/place-i18n";
import { getAirAnnualMeans, type AirHistory } from "@/lib/forecast-server";
import { getAirHistoryCached } from "@/lib/seo/air-cached";
import { hasAirHistoryData } from "@/lib/seo/data-quality";
import { AnimatedBars, type BarDatum } from "@/components/seo/AnimatedBars";
import { HourlyBarStrip, type HourBar } from "@/components/seo/HourlyBarStrip";
import { ScrubOverlay, type ScrubCol } from "@/components/ui/ScrubOverlay";
import { HoverTip } from "@/components/ui/chart-tooltip";
import { aqiBand, fmtNum, fmtPercent } from "@/lib/units";
import { pollutantLevel, aqLevelLabel, AQ_COLORS } from "@/lib/seo/fact-levels";
import { ACCENTS, tint } from "@/lib/colors";
import { RingGauge } from "@/components/dashboard/MetricViz";
import { trailLd, placeLd, webPageLd, faqLd, datasetLd, jsonLdScript, viewPagePath } from "@/lib/seo/jsonld";
import { dsVars } from "@/lib/seo/dataset-variables";
import { FaqList } from "@/components/seo/FaqList";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { AdsAllowedProvider } from "@/lib/ads/AdsAllowedContext";
import { aht } from "@/lib/seo/air-history-i18n";
import { BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import type { City } from "@/lib/world-cities";
import { placeLabels } from "@/lib/seo/ld-place-labels";
import { numRange, labelSep } from "@/lib/i18n-punctuation";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { elCityCopy } from "@/lib/seo/el-city-copy";
import { trCityCopy } from "@/lib/seo/tr-city-copy";
import { ruCityCopy } from "@/lib/seo/ru-city-copy";
import { daCityCopy } from "@/lib/seo/da-city-copy";
import { esCityCopy } from "@/lib/seo/es-city-copy";
import { ViewProse } from "@/components/seo/ViewProse";

const round = (n: number) => Math.round(n);
const round1 = (n: number) => Math.round(n * 10) / 10;

// WHO 2021 Air Quality Guideline (annual mean) + EU limit values (current + 2030 revision), µg/m³.
const GUIDE = [
  { key: "pm25" as const, label: "PM2.5", who: 5, eu: 25, eu2030: 10 },
  { key: "pm10" as const, label: "PM10", who: 15, eu: 40, eu2030: 20 },
  { key: "no2" as const, label: "NO₂", who: 10, eu: 40, eu2030: 20 },
];

const pmColor = (v: number | null): string => (v == null ? "rgba(255,255,255,0.12)" : AQ_COLORS[pollutantLevel("pm25", v)]);

/** Headline verdict from the long-run PM2.5 mean (WHO 5 / EU 25 anchors). */
function verdict(pm25: number, lang: PageLang): { label: string; color: string } {
  if (pm25 <= 10) return { label: aht(lang, "verdictGood"), color: ACCENTS.good };
  if (pm25 <= 15) return { label: aht(lang, "verdictFair"), color: ACCENTS.mod };
  if (pm25 <= 25) return { label: aht(lang, "verdictElevated"), color: ACCENTS.warn };
  return { label: aht(lang, "verdictHigh"), color: ACCENTS.bad };
}

// `slug` (the requested segments) is still accepted for route parity but deliberately NOT read:
// every URL this page publishes about itself is derived from the RESOLVED `city`.
export async function AirQualityHistory({ city, lang }: { city: City; lang: PageLang; slug: string[] }) {
  // Η ελληνική παράγραφος για ελληνικούς τόπους. Αυτή η όψη δεν είχε ΚΑΜΙΑ γλωσσική στρώση
  // ως τις 07.10.2026 — ούτε τη γερμανική, ούτε τη γαλλική, ούτε την πορτογαλική. undefined σε
  // κάθε άλλη γλώσσα και κάθε άλλη χώρα. Δες lib/seo/el-city-copy.
  const elContext = elCityCopy("airhistory", lang, city);
  // Und der russische Absatz fuer russische Orte auf der russischen Fassung. Derselbe
  // Grund wie bei den Schwesterschichten und ein eigener dazu: der sonnengeometrische
  // Absatz kommt aus dem BREITENGRAD allein, und 767 von 813 russischen Seiten druckten
  // ihren Ortsnamen ueberdies LATEINISCH. Tor: Sprache `ru` UND Land RU. Siehe
  // lib/seo/ru-city-copy; ueberall sonst undefined, und ViewProse verwirft das.
  const ruContext = ruCityCopy("airhistory", lang, city);
  // Ve Turk yerlerinin Turkce sayfasi. Bu gorunumler bugune kadar enlemden turetilmis
  // ORTAK bir paragrafi tasiyordu — iki sayisi degismis ayni cumle. undefined her baska
  // dil ve ulkede atlanir. Bkz. lib/seo/tr-city-copy.
  const trContext = trCityCopy("airhistory", lang, city);
  // Dansk afsnit, kun for danske steder paa den danske udgave af denne side
  // (lib/seo/da-city-copy). Overalt ellers undefined, og ViewProse kasserer det.
  const daContext = daCityCopy("airhistory", lang, city);
  const bcp = BCP47[lang];
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  const cityName = localizedCity(city.name, lang, city.countryCode);
  // Same-name places carry their region in the HEADING here too, exactly as the /weather page
  // does — "UV Index in Friedberg" is as ambiguous as "Weather in Friedberg" was.
  const cityLabel = cityLabelWithRegion(cityName, city, lang);
  const prefix = lang === "en" ? "" : `/${lang}`;
  // Built ONCE and reused by the breadcrumb crumb below, which rebuilt it: cityPath() costs
  // 13.1 us per call (a fresh Intl.DisplayNames per country slug; node 25, measured 30.08.2026).
  const weatherHref = `${prefix}${cityPath(city)}`;
  // ONE canonical path per render for this page AND for the two same-place sibling links below —
  // all three were assembled from the REQUEST segments before, so a superseded or mis-cased slug
  // declared ITSELF canonical while the city rung above it already named the resolved place. It
  // now carries the language prefix too, so the three `${prefix}${path}` concatenations the LD
  // block did per render are gone. null ⇒ no publishable URL for this place; the url-bearing
  // nodes and the affected links are dropped rather than aimed at a guess.
  const path = viewPagePath("air-quality-history", city, prefix);
  const airHref = viewPagePath("air-quality", city, prefix);
  // The unavailable-shell's air-quality chip points at a 50k vertical, so it is gated with the
  // secondary predicate (the full page's cluster carries its own per-entry gates); the sibling
  // comparison mesh (other cities' air-quality-history, a micro-niche vertical) is filtered with
  // the 300k micro-niche gate below.
  const secondaryIndexable = citySecondaryIndexableLang(city, lang);
  const dir = isRtlLang(lang) ? "rtl" : "ltr";
  const monthShort = (m: number) => dtf(bcp, { month: "short", timeZone: "UTC" }).format(new Date(Date.UTC(2021, m - 1, 1)));
  const monthLong = (m: number) => dtf(bcp, { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2021, m - 1, 1)));
  const hourLabel = (hh: number) => `${String(hh).padStart(2, "0")}:00`;

  const h = await getAirHistoryCached(city.lat, city.lon);

  if (!h || !hasAirHistoryData(h)) {
    return (
      <div dir={dir} className="pb-6">
        <ViewTitle view="air-history" title={aht(lang, "h1", { city: cityLabel, country })} summary={aht(lang, "unavailable")} examplePlace={{ latitude: city.lat, longitude: city.lon, timezone: city.timezone }} />
        <div className="mt-4 flex flex-wrap gap-2">
          {airHref && secondaryIndexable && (
            <Link href={airHref} className="chip">{aht(lang, "moreForAir")}</Link>
          )}
          <Link href={weatherHref} className="chip">{aht(lang, "moreForWeather")}</Link>
        </div>
      </div>
    );
  }

  const pm25 = h.overall.pm25 as number; // guaranteed by hasAirHistoryData
  const whoTimes = round1(pm25 / GUIDE[0].who);
  const vd = verdict(pm25, lang);
  const cleanest = h.cleanestMonth ? monthLong(h.cleanestMonth) : "—";
  const worst = h.worstMonth ? monthLong(h.worstMonth) : "—";
  const summary = aht(lang, "summaryTpl", { city: cityName, years: h.yearsWithData, pm25: fmtNum(round1(pm25), bcp), whoTimes: fmtNum(whoTimes, bcp), cleanest, worst });
  const shortWindow = (h.firstYear ?? 0) >= 2022; // non-European / global short record

  const trendDirKey = (d: AirTrendDir) => (d === "improving" ? "Improving" : d === "worsening" ? "Worsening" : "Steady");
  const trendSentence = h.trend
    ? aht(lang, "trendTpl", {
        dir: aht(lang, `trend${trendDirKey(h.trend.direction)}`),
        change: fmtNum(round1(Math.abs(h.trend.totalChange)), bcp),
        span: (h.lastYear ?? 0) - (h.firstYear ?? 0),
        pct: `${h.trend.pctChange > 0 ? "+" : ""}${fmtPercent(round(h.trend.pctChange), bcp)}`,
      })
    : null;

  // ── monthly / yearly / diurnal series ──
  const monthlyBars: BarDatum[] = h.monthly.map((m) => ({ label: monthShort(m.month), value: m.pm25 ?? 0, color: pmColor(m.pm25) }));
  const yearlyBars: BarDatum[] = h.yearly.map((y) => ({ label: String(y.year).slice(2), value: y.pm25 ?? 0, color: pmColor(y.pm25) }));
  const hourMax = Math.max(1, ...h.hourOfDay.map((x) => x.pm25 ?? 0));
  const cycleBars: HourBar[] = h.hourOfDay.map((x) => ({
    t: `2021-01-01T${String(x.hour).padStart(2, "0")}:00`,
    pct: x.pm25 == null ? 4 : Math.max(6, round((x.pm25 / hourMax) * 100)),
    color: pmColor(x.pm25),
    label: `${hourLabel(x.hour)} · ${aht(lang, "lPm25")} ${x.pm25 == null ? "—" : fmtNum(round1(x.pm25), bcp)} µg/m³`,
  }));

  // ── Was die Diagramme sagen, in Worten ──────────────────────────────────────────────────
  // Diese Ansicht war der schlimmste Fall der Tier-2-Pruefung: eine Balkenreihe ueber die Monate,
  // eine ueber die Stunden, drei Grenzwertbalken und ein Jahreskalender aus 365 Feldern — und
  // kein einziger gesprochener Satz. Wer nicht sieht, bekam die Kopfkacheln und danach nichts.
  //
  // Die Saetze kommen ohne EINEN neuen i18n-Schluessel aus: jeder neue Schluessel hier muesste in
  // 34 Sprachen uebersetzt werden (air-history-i18n.test erzwingt das), und alle Bausteine, die
  // diese Saetze brauchen, sind schon uebersetzt da. Was fehlte, war, sie zusammenzusetzen.
  //
  // Die Monatsreihe traegt dabei mehr als die Balken zeigen: je Monat die EINSTUFUNG, gerechnet
  // von pollutantLevel() — derselben Regel, aus der die Balkenfarbe kommt. Die Farbe bekommt so
  // ihr Wort, statt geraten werden zu muessen.
  const pmBand = (v: number | null) => (v == null ? null : aqLevelLabel(lang, pollutantLevel("pm25", v)));
  const monthlyText = h.monthly.some((m) => m.pm25 != null)
    ? h.monthly
        .map((m) => `${monthShort(m.month)}${labelSep(bcp)}${m.pm25 == null ? "—" : `${fmtNum(round1(m.pm25), bcp)} µg/m³ — ${pmBand(m.pm25)}`}`)
        .join(". ")
    : null;
  // Der Tagesgang: 24 Balken, deren Hoehe die ganze Aussage war.
  const cycleText = h.hourOfDay.some((x) => x.pm25 != null)
    ? h.hourOfDay
        .map((x) => `${hourLabel(x.hour)}${labelSep(bcp)}${x.pm25 == null ? "—" : `${fmtNum(round1(x.pm25), bcp)} µg/m³`}`)
        .join(", ")
    : null;
  // Die drei Grenzwertbalken: der Wert, die beiden Marken, und ob er darunter liegt. Die Marken
  // stehen als Ziffern neben dem Balken, aber welcher Wert WO auf der Schiene sitzt, sagte
  // ausschliesslich die Balkenlaenge.
  const guideText = GUIDE.map((g) => {
    const v = h.overall[g.key];
    if (v == null) return null;
    return `${g.label} ${fmtNum(round1(v), bcp)} µg/m³ — ${v <= g.eu ? aht(lang, "guideWithin") : aht(lang, "guideAbove")} (${aht(lang, "lWho")} ${g.who}, ${aht(lang, "lEu")} ${g.eu} µg/m³)`;
  })
    .filter(Boolean)
    .join(". ");

  // ── city comparison (nearby cities, last complete year) ──
  const compareYear = [...h.yearly].reverse().find((y) => y.complete)?.year ?? h.lastYear ?? null;
  const thisMean = (compareYear && h.yearly.find((y) => y.year === compareYear)?.pm25) || pm25;
  let compareRows: Array<{ name: string; value: number; self: boolean; href?: string }> = [];
  if (compareYear) {
    const nearby = (await topCitiesOf(city.countryCode, 24)).filter((c) => c.name.toLowerCase() !== city.name.toLowerCase()).filter((c) => cityMicroNicheIndexableLang(c, lang)).slice(0, 6);
    const means = await getAirAnnualMeans(nearby.map((c) => ({ lat: c.lat, lon: c.lon })), compareYear);
    const others = nearby.map((c, i) => ({
      name: localizedCity(c.name, lang, c.countryCode),
      value: means[i],
      self: false,
      // Sideways internal link into the SAME view for each neighbouring city, so this high-volume
      // per-city page feeds crawl equity to its siblings instead of dead-ending the comparison as
      // plain text. Mirrors viewCityTarget's /weather → /<view> rewrite; locale-prefixed to keep a
      // language cluster from leaking to the English twin.
      href: `${prefix}${cityPath(c).replace("/weather/", "/air-quality-history/")}`,
    }))
      .filter((r): r is { name: string; value: number; self: false; href: string } => r.value != null);
    if (others.length >= 2) compareRows = [...others, { name: cityName, value: thisMean, self: true }].sort((a, b) => a.value - b.value);
  }
  const compareMax = Math.max(1, ...compareRows.map((r) => r.value));

  // ── JSON-LD ──
  const updatedIso = new Date().toISOString();
  const ld = jsonLdScript([
    trailLd([
      { name: aht(lang, "moreForWeather"), url: prefix || "/" },
      { name: cityName, url: weatherHref },
      { name: aht(lang, "breadcrumb"), url: path },
    ]),
    placeLd(city, prefix, placeLabels(city, lang)),
    path ? webPageLd({ path, name: aht(lang, "h1", { city: cityLabel, country }), description: aht(lang, "metaDesc", { city: cityName, country }), dateModified: updatedIso, inLanguage: bcp }) : null,
    path ? datasetLd({
      name: aht(lang, "metaTitle", { city: cityLabel }),
      description: aht(lang, "metaDesc", { city: cityName, country }),
      path,
      temporalCoverage: `${h.startDate}/${h.endDate}`,
      spatialPlace: `${cityName}, ${country}`,
      variables: dsVars(lang, ["PM2.5 annual mean (µg/m³)", "PM10 annual mean (µg/m³)", "Nitrogen dioxide NO₂ (µg/m³)", "Ozone O₃ (µg/m³)", "Monthly PM2.5 climatology", "Hour-of-day PM2.5 profile"]),
      dateModified: updatedIso,
      inLanguage: bcp,
    }) : null,
    faqLd([
      { q: aht(lang, "faqQ1", { city: cityName }), a: trendSentence ?? summary },
      { q: aht(lang, "faqQ2", { city: cityName }), a: `${worst} — ${aht(lang, "lPm25")} ${fmtNum(round1(h.monthly[(h.worstMonth ?? 1) - 1].pm25 ?? pm25), bcp)} µg/m³.` },
      { q: aht(lang, "faqQ3", { city: cityName }), a: `${fmtNum(round1(pm25), bcp)} µg/m³ — ${fmtNum(whoTimes, bcp)}× ${aht(lang, "lWho")} (5 µg/m³), ${pm25 <= GUIDE[0].eu ? aht(lang, "guideWithin") : aht(lang, "guideAbove")} ${aht(lang, "lEu")} (25 µg/m³).` },
    ]),
  ]);

  const stat = (label: string, value: string, color?: string) => (
    <div className="rounded-2xl bg-veil px-3 py-2.5 ring-1 ring-white/[0.06]">
      <div className="text-[11px] font-medium text-ink-dim">{label}</div>
      <div className="mt-0.5 truncate text-sm font-semibold" style={{ color: color ?? "var(--ink)" }}>{value}</div>
    </div>
  );

  return (
    <AdsAllowedProvider value={cityMicroNicheIndexableLang(city, lang)}>
    <div dir={dir} className="space-y-4 pb-6">
      <SetPagePlace name={city.name} countryCode={city.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="crumb-link">{aht(lang, "moreForWeather")}</Link>
        <span className="mx-1.5">/</span>
        <Link href={weatherHref} className="crumb-link">{cityName}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{aht(lang, "breadcrumb")}</span>
      </nav>

      {/* ── HERO ── */}
      <header className="relative overflow-hidden rounded-3xl glass p-5 sm:p-6">
        <span aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full opacity-25 blur-3xl" style={{ background: vd.color }} />
        <div className="relative">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: vd.color }}>
            <span className="inline-block size-1.5 rounded-full" style={{ background: vd.color }} />
            {aht(lang, "kicker")} · {fmtNum(h.yearsWithData, bcp)} {aht(lang, "lYearsData")}
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink text-balance hyphens-auto break-words sm:text-3xl">{aht(lang, "h1", { city: cityLabel, country })}</h1>

          <div className="mt-4 flex flex-wrap items-center gap-5">
            <HoverTip
              className="grid size-24 shrink-0 place-items-center"
              ariaLabel={`${aht(lang, "lPm25")} ${fmtNum(round1(pm25), bcp)} µg/m³`}
              tip={{ label: aht(lang, "lPm25"), value: `${fmtNum(round1(pm25), bcp)} µg/m³`, sub: vd.label, accent: vd.color }}
            >
              <RingGauge value={Math.min(pm25, 50)} max={50} color={vd.color} size={96} />
              <span className="absolute flex flex-col items-center leading-none">
                <span className="tnum text-2xl font-bold tracking-tight" style={{ color: vd.color }}>{fmtNum(round1(pm25), bcp)}</span>
                <span className="mt-0.5 text-[10px] text-ink-dim">µg/m³ PM2.5</span>
              </span>
            </HoverTip>
            <div className="min-w-0 flex-1">
              <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold" style={{ background: tint(vd.color, 15), color: vd.color }}>
                {vd.label} · {fmtNum(whoTimes, bcp)}{aht(lang, "lTimesWho")}
              </span>
              <p className="mt-2 text-sm text-ink-soft">{summary}</p>
              <p className="mt-1 text-xs text-ink-dim">
                {aht(lang, "periodTpl", { years: h.yearsWithData, first: h.firstYear ?? "", last: h.lastYear ?? "" })}
                {shortWindow && <> {aht(lang, "coverageShort")}</>}
              </p>
            </div>
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {stat(aht(lang, "lCleanest"), cleanest, ACCENTS.good)}
            {stat(aht(lang, "lWorst"), worst, ACCENTS.bad)}
            {stat(aht(lang, "lPeakHours"), h.peakHour != null ? hourLabel(h.peakHour) : "—")}
            {stat(aht(lang, "lCleanHours"), h.cleanestHour != null ? hourLabel(h.cleanestHour) : "—")}
          </dl>
        </div>
      </header>

      {/* ── WHO / EU comparison ── */}
      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{aht(lang, "hGuide")}</h2>
        <p className="mt-1 text-xs text-ink-dim">{aht(lang, "guideIntro")}</p>
        <div className="mt-4 space-y-4">
          {GUIDE.map((g) => {
            const v = h.overall[g.key];
            if (v == null) return null;
            const within = v <= g.eu;
            const color = AQ_COLORS[pollutantLevel(g.key, v)];
            const scaleMax = g.eu * 2;
            const pos = (x: number) => `${Math.max(0, Math.min(100, (x / scaleMax) * 100))}%`;
            return (
              <div key={g.key}>
                <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-ink">{g.label}</span>
                  <span className="flex items-center gap-2">
                    <span className="tnum font-semibold" style={{ color }}>{fmtNum(round1(v), bcp)} µg/m³</span>
                    <span className="rounded-full px-2 py-0.5 text-[10px] font-medium" style={{ background: tint(within ? ACCENTS.mod : ACCENTS.bad, 13), color: within ? ACCENTS.mod : ACCENTS.bad }}>
                      {within ? aht(lang, "guideWithin") : aht(lang, "guideAbove")}
                    </span>
                  </span>
                </div>
                <HoverTip
                  className="block"
                  ariaLabel={`${g.label} ${fmtNum(round1(v), bcp)} µg/m³`}
                  tip={{ label: g.label, value: `${fmtNum(round1(v), bcp)} µg/m³`, sub: `${aht(lang, "lWho")} ${g.who} · ${aht(lang, "lEu")} ${g.eu} µg/m³`, accent: color }}
                >
                <div className="relative h-2.5 rounded-full" dir="ltr" style={{ background: "rgba(255,255,255,0.06)" }}>
                  <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: pos(v), background: color }} />
                  {[{ x: g.who, c: ACCENTS.good, t: aht(lang, "lWho") }, { x: g.eu, c: ACCENTS.bad, t: aht(lang, "lEu") }].map((tick) => (
                    <span key={tick.t} className="absolute -top-0.5 bottom-[-2px] w-px" style={{ left: pos(tick.x), background: tick.c }} />
                  ))}
                </div>
                </HoverTip>
                <div className="mt-1 flex gap-4 text-[10px] text-ink-dim tnum">
                  <span><span className="me-1 inline-block size-2 rounded-full align-middle" style={{ background: ACCENTS.good }} />{aht(lang, "lWho")} {g.who}</span>
                  <span><span className="me-1 inline-block size-2 rounded-full align-middle" style={{ background: ACCENTS.bad }} />{aht(lang, "lEu")} {g.eu}</span>
                  <span className="opacity-70">{aht(lang, "lEu2030")} {g.eu2030}</span>
                </div>
              </div>
            );
          })}
        </div>
        {/* Wo ein Wert auf seiner Schiene sitzt, sagte bisher nur die Balkenlaenge. */}
        {guideText && <p className="sr-only">{guideText}</p>}
      </section>

      {/* ── Cleanest / worst months ── */}
      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{aht(lang, "hSeason")}</h2>
        <div className="mt-4"><AnimatedBars bars={monthlyBars} height={76} tipUnit="µg/m³" /></div>
        {/* Je Monat der Wert UND seine Einstufung — dieselbe Regel, aus der die Farbe kommt. */}
        {monthlyText && <p className="sr-only">{monthlyText}</p>}
      </section>

      <AdInArticle />

      {/* ── Year-by-year + trend curve ── */}
      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{aht(lang, "hYear")}</h2>
        {h.trend && trendSentence && (
          <div className="mt-2 flex items-center gap-2.5 rounded-2xl px-3 py-2.5" style={{ background: tint(h.trend.direction === "improving" ? ACCENTS.good : h.trend.direction === "worsening" ? ACCENTS.bad : ACCENTS.mod, 12) }}>
            <span className="text-lg" aria-hidden="true">{h.trend.direction === "improving" ? "↓" : h.trend.direction === "worsening" ? "↑" : "→"}</span>
            <span className="text-xs text-ink-soft">
              <span className="font-semibold text-ink">{aht(lang, "hTrend")}</span>{" · "}{trendSentence}
              {h.trend.r2 >= 0.3 && <span className="text-ink-dim"> · R²&nbsp;{fmtNum(round1(h.trend.r2), bcp)} {aht(lang, "trendFit")}</span>}
            </span>
          </div>
        )}
        <div className="mt-4"><TrendSpark yearly={h.yearly} trend={h.trend} lang={lang} /></div>
        <div className="mt-4"><AnimatedBars bars={yearlyBars} height={68} tipUnit="µg/m³" /></div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[22rem] text-xs">
            <thead>
              <tr className="text-ink-dim">
                <th className="py-1.5 text-start font-medium">{aht(lang, "lYear")}</th>
                <th className="py-1.5 text-end font-medium">{aht(lang, "lPm25")}</th>
                <th className="py-1.5 text-end font-medium">{aht(lang, "lAqiMean")}</th>
                <th className="py-1.5 text-end font-medium">{aht(lang, "lSamples")}</th>
              </tr>
            </thead>
            <tbody>
              {h.yearly.map((y) => (
                <tr key={y.year} className="border-t border-white/5">
                  <td className="py-1.5 text-ink-soft">{y.year}{!y.complete && <span className="ms-1 text-[10px] text-ink-dim">({aht(lang, "lYtd")})</span>}</td>
                  <td className="py-1.5 text-end tnum font-medium" style={{ color: pmColor(y.pm25) }}>{y.pm25 == null ? "—" : fmtNum(round1(y.pm25), bcp)}</td>
                  <td className="py-1.5 text-end tnum text-ink-soft">{y.usAqi == null ? "—" : fmtNum(round(y.usAqi), bcp)}</td>
                  <td className="py-1.5 text-end tnum text-ink-dim">{fmtNum(y.samples, bcp)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ── Diurnal cycle ── */}
      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{aht(lang, "hCycle")}</h2>
        <p className="mt-1 text-xs text-ink-dim">{aht(lang, "cycleIntro")}</p>
        <HourlyBarStrip heading={aht(lang, "lHour")} bars={cycleBars} />
        {/* 24 Balken, deren Hoehe die ganze Aussage war. */}
        {cycleText && <p className="sr-only">{cycleText}</p>}
      </section>

      {/* ── Air-quality calendar ── */}
      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{aht(lang, "hCalendar")}</h2>
        <p className="mt-1 text-xs text-ink-dim">{aht(lang, "calendarIntro")}</p>
        <AirCalendar days={h.calendar} lang={lang} />
      </section>

      {/* ── City comparison ── */}
      {compareRows.length >= 3 && (
        <section className="rounded-3xl glass p-5">
          <h2 className="text-sm font-semibold text-ink">{aht(lang, "hCompare")}</h2>
          <p className="mt-1 text-xs text-ink-dim">{aht(lang, "compareIntro")}</p>
          <div className="mt-4 space-y-2" dir="ltr">
            {compareRows.map((r) => (
              <div key={r.name + (r.self ? "-self" : "")} className="flex items-center gap-3">
                {r.href ? (
                  <Link href={r.href} className="w-28 shrink-0 truncate text-xs text-ink-soft transition hover:text-ink hover:underline">{r.name}</Link>
                ) : (
                  <span className={`w-28 shrink-0 truncate text-xs ${r.self ? "font-semibold text-ink" : "text-ink-soft"}`}>{r.name}</span>
                )}
                <HoverTip
                  className="flex-1"
                  ariaLabel={`${r.name} ${fmtNum(round1(r.value), bcp)} µg/m³`}
                  tip={{ label: r.name, value: `${fmtNum(round1(r.value), bcp)} µg/m³`, accent: pmColor(r.value) }}
                >
                  <span className="relative block h-5 w-full overflow-hidden rounded-md" style={{ background: "rgba(255,255,255,0.05)" }}>
                    <span className="absolute inset-y-0 left-0 rounded-md" style={{ width: `${Math.max(4, (r.value / compareMax) * 100)}%`, background: pmColor(r.value), opacity: r.self ? 1 : 0.62 }} />
                  </span>
                </HoverTip>
                <span className="tnum w-12 shrink-0 text-end text-xs font-medium" style={{ color: pmColor(r.value) }}>{fmtNum(round1(r.value), bcp)}</span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-[10px] text-ink-dim">{aht(lang, "lPm25")} µg/m³ · {compareYear}</p>
        </section>
      )}

      {/* ── Method / links / FAQ ── */}
      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{aht(lang, "hMethod")}</h2>
        <p className="mt-2 text-xs text-ink-soft">{aht(lang, "methodText")}</p>
        {/* This page is micro-niche-gated (300k), so every entry of the shared cluster clears its
            own gate here — the same set the city page and the other verticals render. */}
        <div className="mt-3 flex flex-wrap gap-2 suggest-row">
          {cityMoreForLinks(city, lang).map((l) => (
            <Link key={l.view} href={l.href} className="chip">{l.label}</Link>
          ))}
        </div>
      </section>

      <ViewProse paragraphs={[esCityCopy("airhistory", lang, city), elContext, ruContext, trContext, daContext]} />
      <FaqList faqs={[
        { q: aht(lang, "faqQ1", { city: cityName }), a: trendSentence ?? summary },
        { q: aht(lang, "faqQ2", { city: cityName }), a: `${worst} — ${aht(lang, "lPm25")} ${fmtNum(round1(h.monthly[(h.worstMonth ?? 1) - 1].pm25 ?? pm25), bcp)} µg/m³.` },
        { q: aht(lang, "faqQ3", { city: cityName }), a: `${fmtNum(round1(pm25), bcp)} µg/m³ — ${fmtNum(whoTimes, bcp)}× ${aht(lang, "lWho")} (5 µg/m³), ${pm25 <= GUIDE[0].eu ? aht(lang, "guideWithin") : aht(lang, "guideAbove")} ${aht(lang, "lEu")} (25 µg/m³).` },
      ]} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <p className="px-1 text-[11px] text-ink-dim">{aht(lang, "source")}</p>
    </div>
    </AdsAllowedProvider>
  );
}

type AirTrendDir = NonNullable<AirHistory["trend"]>["direction"];

/** Yearly PM2.5 means as a smooth SVG line + regression trend line + endpoint dots — a compact,
 *  modern "at a glance" of the multi-year direction. Pure SSR SVG (no client JS). */
function TrendSpark({ yearly, trend, lang }: { yearly: AirHistory["yearly"]; trend: AirHistory["trend"]; lang: PageLang }) {
  const pts = yearly.filter((y) => y.pm25 != null).map((y) => ({ x: y.year, y: y.pm25 as number }));
  if (pts.length < 2) return null;
  const bcp = BCP47[lang];
  const W = 320, H = 96, PAD = 14;
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const spanY = Math.max(1, maxY - minY);
  const px = (x: number) => PAD + ((x - minX) / Math.max(1, maxX - minX)) * (W - 2 * PAD);
  const py = (y: number) => H - PAD - ((y - minY) / spanY) * (H - 2 * PAD);
  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${px(p.x).toFixed(1)},${py(p.y).toFixed(1)}`).join(" ");
  const area = `${line} L${px(maxX).toFixed(1)},${(H - PAD).toFixed(1)} L${px(minX).toFixed(1)},${(H - PAD).toFixed(1)} Z`;
  const dirColor = trend ? (trend.direction === "improving" ? ACCENTS.good : trend.direction === "worsening" ? ACCENTS.bad : ACCENTS.mod) : ACCENTS.mod;
  // Regression line through (mean x, mean y) with the fitted slope.
  let regEls: React.ReactNode = null;
  if (trend) {
    const mx = xs.reduce((s, v) => s + v, 0) / xs.length;
    const my = ys.reduce((s, v) => s + v, 0) / ys.length;
    const yAt = (x: number) => my + trend.slopePerYear * (x - mx);
    regEls = <line x1={px(minX)} y1={py(yAt(minX))} x2={px(maxX)} y2={py(yAt(maxX))} stroke={dirColor} strokeWidth="1.5" strokeDasharray="4 3" opacity="0.7" />;
  }
  const gid = `aqhspark-${Math.round(minY)}-${maxX}`;
  // One hover column per year — a tracking dot rides the PM2.5 line (yPct at the datum), the tip
  // carries the year, its mean and the overall trend direction.
  const dirLabel = trend ? aht(lang, trend.direction === "improving" ? "trendImproving" : trend.direction === "worsening" ? "trendWorsening" : "trendSteady") : undefined;
  const cols: ScrubCol[] = pts.map((p) => ({
    xPct: (px(p.x) / W) * 100,
    yPct: (py(p.y) / H) * 100,
    accent: pmColor(p.y),
    content: {
      label: String(p.x),
      value: `${fmtNum(round1(p.y), bcp)} µg/m³`,
      sub: dirLabel,
      accent: pmColor(p.y),
    },
  }));
  return (
    <div dir="ltr">
      <ScrubOverlay cols={cols} ariaLabel={`PM2.5 ${numRange(minX, maxX, bcp)}`}>
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-24 w-full" aria-hidden="true" preserveAspectRatio="none">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={dirColor} stopOpacity="0.28" />
            <stop offset="100%" stopColor={dirColor} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill={`url(#${gid})`} />
        <path d={line} fill="none" stroke={dirColor} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {regEls}
        {pts.map((p) => (
          <circle key={p.x} cx={px(p.x)} cy={py(p.y)} r="2.6" fill={pmColor(p.y)} stroke="var(--surface, #0b0f14)" strokeWidth="1" />
        ))}
      </svg>
      </ScrubOverlay>
      <div className="mt-1 flex justify-between text-[10px] text-ink-dim tnum">
        <span>{minX}</span>
        <span>{numRange(fmtNum(Math.round(minY), bcp), fmtNum(Math.round(maxY), bcp), bcp)} µg/m³</span>
        <span>{maxX}</span>
      </div>
    </div>
  );
}

/** GitHub-style daily calendar with a month axis: one cell per day of the last ~year, coloured by
 *  US-AQI band. Leading blanks align the columns to weekday rows (Mon = row 0). */
function AirCalendar({ days, lang }: { days: AirHistory["calendar"]; lang: PageLang }) {
  if (!days.length) return null;
  const bcp = BCP47[lang];
  const cellColor = (aqi: number | null): string => (aqi == null ? "rgba(255,255,255,0.06)" : aqiBand(aqi, lang).color);
  const CELL = 10, GAP = 3, STEP = CELL + GAP;
  const firstDow = (new Date(`${days[0].date}T00:00:00Z`).getUTCDay() + 6) % 7; // Mon = 0
  const numCols = Math.ceil((firstDow + days.length) / 7);
  const monthShort = (m: number) => dtf(bcp, { month: "short", timeZone: "UTC" }).format(new Date(Date.UTC(2021, m, 1)));
  const fmtDate = (d: string) => dtf(bcp, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`));
  // Month labels: place one where each new month first appears (at its column).
  const labels: Array<{ col: number; text: string }> = [];
  let prevMonth = -1;
  days.forEach((d, i) => {
    const m = Number(d.date.slice(5, 7)) - 1;
    if (m !== prevMonth) {
      const col = Math.floor((firstDow + i) / 7);
      // avoid crowding: skip if the previous label is on an adjacent column
      if (!labels.length || col - labels[labels.length - 1].col >= 3) labels.push({ col, text: monthShort(m) });
      prevMonth = m;
    }
  });
  const blanks = Array.from({ length: firstDow }, (_, i) => <span key={`b${i}`} aria-hidden="true" style={{ width: CELL, height: CELL }} />);
  // Wie viele Tage in welcher AQI-Stufe lagen — die Aussage der Waermekarte in Zahlen.
  // Gezaehlt ueber dieselbe aqiBand(), die die Farbe der Felder bestimmt; Tage ohne Messwert
  // zaehlen nirgends mit, statt still als "gut" durchzugehen.
  const bandTally = (() => {
    const counts = new Map<string, number>();
    for (const d of days) {
      if (d.usAqi == null) continue;
      const label = aqiBand(d.usAqi, lang).label;
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }
    // Nach der Skala sortiert, nicht nach Haeufigkeit: "gut, maessig, ungesund" liest sich als
    // Verlauf, eine Rangliste nicht.
    const order = [20, 75, 125, 175, 250, 400].map((a) => aqiBand(a, lang).label);
    return order.filter((l) => counts.has(l)).map((l) => [l, counts.get(l) as number] as const);
  })();
  return (
    <div className="mt-3 overflow-x-auto" dir="ltr">
      <div style={{ width: numCols * STEP }}>
        <div className="relative h-3.5 text-[10px] text-ink-dim">
          {labels.map((l) => (
            <span key={`${l.col}-${l.text}`} className="absolute top-0 tnum" style={{ left: l.col * STEP }}>{l.text}</span>
          ))}
        </div>
        <div className="grid grid-flow-col grid-rows-7" style={{ gap: GAP }}>
          {blanks}
          {days.map((d) => {
            const band = d.usAqi == null ? null : aqiBand(d.usAqi, lang);
            const aqiTxt = d.usAqi == null ? "—" : fmtNum(Math.round(d.usAqi), bcp);
            return (
              <HoverTip
                key={d.date}
                focusable={false}
                ariaLabel={`${fmtDate(d.date)} · ${aht(lang, "lAqiMean")} ${aqiTxt}`}
                tip={{ label: fmtDate(d.date), value: `${aht(lang, "lAqiMean")} ${aqiTxt}`, sub: band?.label, accent: band?.color ?? cellColor(d.usAqi) }}
              >
                <span
                  className="block rounded-sm"
                  style={{ width: CELL, height: CELL, background: cellColor(d.usAqi) }}
                />
              </HoverTip>
            );
          })}
        </div>
      </div>
      {/* Der Kalender als Satz. NICHT 365 Felder vorgelesen: jedes traegt schon sein eigenes
          Label, und nacheinander abgehoert waeren sie Rauschen, keine Auskunft. Was eine
          Waermekarte tatsaechlich zeigt, ist die VERTEILUNG — wie viele Tage in welcher Stufe
          lagen. Genau das steht hier, in der Reihenfolge der Stufen und ohne die leeren. */}
      {bandTally.length > 0 && <p className="sr-only">{bandTally.map(([label, n]) => `${label}${labelSep(bcp)}${fmtNum(n, bcp)}`).join(". ")}</p>}
      <div className="mt-3 flex items-center gap-1.5 text-[10px] text-ink-dim">
        <span>{aqiBand(20, lang).label}</span>
        {[20, 75, 125, 175, 250].map((a) => <span key={a} className="rounded-sm" style={{ width: CELL, height: CELL, background: aqiBand(a, lang).color }} aria-hidden="true" />)}
        <span>{aqiBand(250, lang).label}</span>
      </div>
    </div>
  );
}
