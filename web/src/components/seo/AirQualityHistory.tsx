// Locale-aware historical air-quality analysis, rendered by /air-quality-history/<…> (en) and
// /<lang>/air-quality-history/<…>. Server component, ISR. Aggregates a multi-year CAMS reanalysis
// (getAirHistoryCached) into: the long-term picture, WHO/EU comparison, cleanest/worst months, a
// year-by-year series + PM2.5 trend, the diurnal cycle, a daily air-quality calendar and a
// nearby-city comparison. Copy localises via aht(); the AQI band colours reuse the shared ramps.
import Link from "next/link";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { topCitiesOf } from "@/lib/db/seo";
import { localizedCountry, localizedCity } from "@/lib/place-i18n";
import { getAirAnnualMeans, type AirHistory } from "@/lib/forecast-server";
import { getAirHistoryCached } from "@/lib/seo/air-cached";
import { hasAirHistoryData } from "@/lib/seo/data-quality";
import { AnimatedBars, type BarDatum } from "@/components/seo/AnimatedBars";
import { HourlyBarStrip, type HourBar } from "@/components/seo/HourlyBarStrip";
import { aqiBand, fmtNum } from "@/lib/units";
import { pollutantLevel, AQ_COLORS } from "@/lib/seo/fact-levels";
import { ACCENTS, tint } from "@/lib/colors";
import { RingGauge } from "@/components/dashboard/MetricViz";
import { trailLd, placeLd, webPageLd, faqLd, datasetLd, jsonLdScript } from "@/lib/seo/jsonld";
import { FaqList } from "@/components/seo/FaqList";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { aht } from "@/lib/seo/air-history-i18n";
import { BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import type { City } from "@/lib/world-cities";

const round = (n: number) => Math.round(n);
const round1 = (n: number) => Math.round(n * 10) / 10;

// WHO 2021 Air Quality Guideline (annual mean) + EU limit values (current + 2030 revision), µg/m³.
const GUIDE = [
  { key: "pm25" as const, label: "PM2.5", who: 5, eu: 25, eu2030: 10 },
  { key: "pm10" as const, label: "PM10", who: 15, eu: 40, eu2030: 20 },
  { key: "no2" as const, label: "NO₂", who: 10, eu: 40, eu2030: 20 },
];

const pmColor = (v: number | null): string => (v == null ? "rgba(255,255,255,0.12)" : AQ_COLORS[pollutantLevel("pm25", v)]);

export async function AirQualityHistory({ city, lang, slug }: { city: City; lang: PageLang; slug: string[] }) {
  const bcp = BCP47[lang];
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  const cityName = localizedCity(city.name, lang);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const path = `/air-quality-history/${slug.join("/")}`;
  const weatherHref = `${prefix}${cityPath(city)}`;
  const airHref = `${prefix}/air-quality/${slug.join("/")}`;
  const pollenHref = `${prefix}/pollen/${slug.join("/")}`;
  const dir = isRtlLang(lang) ? "rtl" : "ltr";
  const monthShort = (m: number) => new Intl.DateTimeFormat(bcp, { month: "short", timeZone: "UTC" }).format(new Date(Date.UTC(2021, m - 1, 1)));
  const monthLong = (m: number) => new Intl.DateTimeFormat(bcp, { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2021, m - 1, 1)));
  const hourLabel = (hh: number) => `${String(hh).padStart(2, "0")}:00`;

  const h = await getAirHistoryCached(city.lat, city.lon);

  if (!h || !hasAirHistoryData(h)) {
    return (
      <div dir={dir} className="pb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{aht(lang, "h1", { city: cityName, country })}</h1>
        <p className="mt-3 max-w-2xl text-sm text-ink-dim">{aht(lang, "unavailable")}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href={airHref} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{aht(lang, "moreForAir")}</Link>
          <Link href={weatherHref} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{aht(lang, "moreForWeather")}</Link>
        </div>
      </div>
    );
  }

  const pm25 = h.overall.pm25 as number; // guaranteed by hasAirHistoryData
  const whoTimes = round1(pm25 / GUIDE[0].who);
  const cleanest = h.cleanestMonth ? monthLong(h.cleanestMonth) : "—";
  const worst = h.worstMonth ? monthLong(h.worstMonth) : "—";
  const summary = aht(lang, "summaryTpl", { city: cityName, years: h.yearsWithData, pm25: fmtNum(round1(pm25), bcp), whoTimes: fmtNum(whoTimes, bcp), cleanest, worst });

  // ── Section: monthly climatology (cleanest / worst) ──
  const monthlyBars: BarDatum[] = h.monthly.map((m) => ({ label: monthShort(m.month), value: m.pm25 ?? 0, color: pmColor(m.pm25) }));

  // ── Section: year-by-year ──
  const yearlyBars: BarDatum[] = h.yearly.map((y) => ({ label: String(y.year).slice(2), value: y.pm25 ?? 0, color: pmColor(y.pm25) }));

  // ── Section: diurnal cycle (hour-of-day) ──
  const hourMax = Math.max(1, ...h.hourOfDay.map((x) => x.pm25 ?? 0));
  const cycleBars: HourBar[] = h.hourOfDay.map((x) => ({
    t: `2021-01-01T${String(x.hour).padStart(2, "0")}:00`,
    pct: x.pm25 == null ? 4 : Math.max(6, round((x.pm25 / hourMax) * 100)),
    color: pmColor(x.pm25),
    label: `${hourLabel(x.hour)} · ${aht(lang, "lPm25")} ${x.pm25 == null ? "—" : fmtNum(round1(x.pm25), bcp)} µg/m³`,
  }));

  // ── Section: city comparison (nearby cities, last complete year) ──
  const compareYear = [...h.yearly].reverse().find((y) => y.complete)?.year ?? h.lastYear ?? null;
  const thisMean = (compareYear && h.yearly.find((y) => y.year === compareYear)?.pm25) || pm25;
  let compareRows: Array<{ name: string; value: number; self: boolean }> = [];
  if (compareYear) {
    const nearby = (await topCitiesOf(city.countryCode, 10)).filter((c) => c.name.toLowerCase() !== city.name.toLowerCase()).slice(0, 6);
    const means = await getAirAnnualMeans(nearby.map((c) => ({ lat: c.lat, lon: c.lon })), compareYear);
    const others = nearby.map((c, i) => ({ name: localizedCity(c.name, lang), value: means[i], self: false }))
      .filter((r): r is { name: string; value: number; self: false } => r.value != null);
    if (others.length >= 2) {
      compareRows = [...others, { name: cityName, value: thisMean, self: true }]
        .sort((a, b) => a.value - b.value);
    }
  }
  const compareMax = Math.max(1, ...compareRows.map((r) => r.value));

  // ── JSON-LD ──
  const updatedIso = new Date().toISOString();
  const temporalCoverage = `${h.startDate}/${h.endDate}`;
  const ld = jsonLdScript([
    trailLd([
      { name: aht(lang, "moreForWeather"), url: prefix || "/" },
      { name: city.name, url: `${prefix}${cityPath(city)}` },
      { name: aht(lang, "breadcrumb"), url: `${prefix}${path}` },
    ]),
    placeLd(city, prefix),
    webPageLd({ path: `${prefix}${path}`, name: aht(lang, "h1", { city: city.name, country: countryName(city.countryCode) }), dateModified: updatedIso, inLanguage: bcp }),
    datasetLd({
      name: `${city.name} air-quality history — multi-year PM2.5 & pollutant climatology`,
      description: `Multi-year historical air quality for ${city.name}, ${countryName(city.countryCode)}: monthly and yearly means of PM2.5, PM10, NO₂ and O₃, the diurnal pollution cycle and long-term trend, from the CAMS reanalysis (${h.firstYear}–${h.lastYear}).`,
      path: `${prefix}${path}`,
      temporalCoverage,
      spatialPlace: `${city.name}, ${countryName(city.countryCode)}`,
      variables: ["PM2.5 annual mean (µg/m³)", "PM10 annual mean (µg/m³)", "Nitrogen dioxide NO₂ (µg/m³)", "Ozone O₃ (µg/m³)", "Monthly PM2.5 climatology", "Hour-of-day PM2.5 profile"],
      dateModified: updatedIso,
    }),
    faqLd([
      { q: aht(lang, "faqQ1", { city: cityName }), a: h.trend ? aht(lang, "trendTpl", { dir: aht(lang, `trend${h.trend.direction === "improving" ? "Improving" : h.trend.direction === "worsening" ? "Worsening" : "Steady"}`), change: fmtNum(round1(Math.abs(h.trend.totalChange)), bcp), span: h.lastYear! - h.firstYear!, pct: `${h.trend.pctChange > 0 ? "+" : ""}${fmtNum(round(h.trend.pctChange), bcp)}%` }) : summary },
      { q: aht(lang, "faqQ2", { city: cityName }), a: `${worst} — ${aht(lang, "lPm25")} ${fmtNum(round1(h.monthly[(h.worstMonth ?? 1) - 1].pm25 ?? pm25), bcp)} µg/m³.` },
      { q: aht(lang, "faqQ3", { city: cityName }), a: `${fmtNum(round1(pm25), bcp)} µg/m³ — ${fmtNum(whoTimes, bcp)}× ${aht(lang, "lWho")} (5 µg/m³), ${pm25 <= GUIDE[0].eu ? aht(lang, "guideWithin") : aht(lang, "guideAbove")} ${aht(lang, "lEu")} (25 µg/m³).` },
    ]),
  ]);

  const Tile = ({ label, value, unit, color }: { label: string; value: string; unit?: string; color?: string }) => (
    <div className="metric-tile px-3.5 py-3">
      <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{label}</div>
      <div className="tnum mt-1 text-lg font-semibold" style={{ color: color ?? "var(--ink)" }}>{value}{unit && <span className="ms-1 text-[11px] font-normal text-ink-dim">{unit}</span>}</div>
    </div>
  );

  return (
    <div dir={dir} className="space-y-5 pb-6">
      <SetPagePlace name={city.name} countryCode={city.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={aht(lang, "breadcrumb")}>
        <Link href={prefix || "/"} className="transition hover:text-ink">{aht(lang, "moreForWeather")}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href={weatherHref} className="transition hover:text-ink">{cityName}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{aht(lang, "breadcrumb")}</span>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{aht(lang, "h1", { city: cityName, country })}</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{summary}</p>
        <p className="mt-1 text-xs text-ink-dim">{aht(lang, "periodTpl", { years: h.yearsWithData, first: h.firstYear ?? "", last: h.lastYear ?? "" })}</p>
      </header>

      {/* ── Overview ── */}
      <section className="rounded-3xl glass p-5">
        <h2 className="mb-4 text-sm font-semibold text-ink">{aht(lang, "hOverview")}</h2>
        <div className="flex flex-wrap items-center gap-4">
          <span className="relative grid size-20 shrink-0 place-items-center">
            <RingGauge value={Math.min(pm25, 50)} max={50} color={pmColor(pm25)} size={80} />
            <span className="absolute flex flex-col items-center">
              <span className="tnum text-xl font-bold tracking-tight" style={{ color: pmColor(pm25) }}>{fmtNum(round1(pm25), bcp)}</span>
              <span className="text-[9px] text-ink-dim">µg/m³</span>
            </span>
          </span>
          <div className="min-w-0">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{aht(lang, "lAnnualMean")} · {aht(lang, "lPm25")}</div>
            <div className="text-lg font-semibold text-ink">{fmtNum(whoTimes, bcp)}{aht(lang, "lTimesWho")}</div>
          </div>
          <dl className="ms-auto grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <Tile label={aht(lang, "lCleanest")} value={cleanest} color={ACCENTS.good} />
            <Tile label={aht(lang, "lWorst")} value={worst} color={ACCENTS.bad} />
            <Tile label={aht(lang, "lPeakHours")} value={h.peakHour != null ? hourLabel(h.peakHour) : "—"} />
            <Tile label={aht(lang, "lCleanHours")} value={h.cleanestHour != null ? hourLabel(h.cleanestHour) : "—"} />
          </dl>
        </div>
      </section>

      {/* ── WHO / EU comparison ── */}
      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{aht(lang, "hGuide")}</h2>
        <p className="mt-1 max-w-3xl text-xs text-ink-dim">{aht(lang, "guideIntro")}</p>
        <div className="mt-4 space-y-4">
          {GUIDE.map((g) => {
            const v = h.overall[g.key];
            if (v == null) return null;
            const within = v <= g.eu;
            const level = pollutantLevel(g.key === "pm25" ? "pm25" : g.key === "pm10" ? "pm10" : "no2", v);
            const color = AQ_COLORS[level];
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
                <div className="relative h-2.5 rounded-full" dir="ltr" style={{ background: "rgba(255,255,255,0.06)" }}>
                  <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: pos(v), background: color }} />
                  {/* WHO + EU guideline ticks */}
                  {[{ x: g.who, c: ACCENTS.good, t: aht(lang, "lWho") }, { x: g.eu, c: ACCENTS.bad, t: aht(lang, "lEu") }].map((tick) => (
                    <span key={tick.t} className="absolute -top-0.5 bottom-[-2px] w-px" style={{ left: pos(tick.x), background: tick.c }} title={`${tick.t}: ${tick.x} µg/m³`} />
                  ))}
                </div>
                <div className="mt-1 flex gap-4 text-[9px] text-ink-dim tnum">
                  <span><span className="me-1 inline-block size-2 rounded-full align-middle" style={{ background: ACCENTS.good }} />{aht(lang, "lWho")} {g.who}</span>
                  <span><span className="me-1 inline-block size-2 rounded-full align-middle" style={{ background: ACCENTS.bad }} />{aht(lang, "lEu")} {g.eu}</span>
                  <span className="opacity-70">{aht(lang, "lEu2030")} {g.eu2030}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── Cleanest / worst months ── */}
      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{aht(lang, "hSeason")}</h2>
        <div className="mt-4"><AnimatedBars bars={monthlyBars} height={72} /></div>
      </section>

      <AdInArticle />

      {/* ── Year-by-year + trend ── */}
      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{aht(lang, "hYear")}</h2>
        {h.trend && (
          <div className="mt-2 flex items-center gap-2.5 rounded-2xl px-3 py-2.5" style={{ background: tint(h.trend.direction === "improving" ? ACCENTS.good : h.trend.direction === "worsening" ? ACCENTS.bad : ACCENTS.mod, 12) }}>
            <span className="text-lg" aria-hidden="true">{h.trend.direction === "improving" ? "↓" : h.trend.direction === "worsening" ? "↑" : "→"}</span>
            <span className="text-xs text-ink-soft">
              <span className="font-semibold text-ink">{aht(lang, "hTrend")}</span>{" · "}
              {aht(lang, "trendTpl", { dir: aht(lang, `trend${h.trend.direction === "improving" ? "Improving" : h.trend.direction === "worsening" ? "Worsening" : "Steady"}`), change: fmtNum(round1(Math.abs(h.trend.totalChange)), bcp), span: (h.lastYear ?? 0) - (h.firstYear ?? 0), pct: `${h.trend.pctChange > 0 ? "+" : ""}${fmtNum(round(h.trend.pctChange), bcp)}%` })}
            </span>
          </div>
        )}
        <div className="mt-4"><AnimatedBars bars={yearlyBars} height={72} unit="" /></div>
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
                  <td className="py-1.5 text-ink-soft">{y.year}{!y.complete && <span className="ms-1 text-[9px] text-ink-dim">({aht(lang, "lYtd")})</span>}</td>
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
        <p className="mt-1 max-w-3xl text-xs text-ink-dim">{aht(lang, "cycleIntro")}</p>
        <HourlyBarStrip heading={aht(lang, "lHour")} bars={cycleBars} />
      </section>

      {/* ── Air-quality calendar ── */}
      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{aht(lang, "hCalendar")}</h2>
        <p className="mt-1 max-w-3xl text-xs text-ink-dim">{aht(lang, "calendarIntro")}</p>
        <AirCalendar days={h.calendar} lang={lang} />
      </section>

      {/* ── City comparison ── */}
      {compareRows.length >= 3 && (
        <section className="rounded-3xl glass p-5">
          <h2 className="text-sm font-semibold text-ink">{aht(lang, "hCompare")}</h2>
          <p className="mt-1 max-w-3xl text-xs text-ink-dim">{aht(lang, "compareIntro")}</p>
          <div className="mt-4 space-y-2" dir="ltr">
            {compareRows.map((r) => (
              <div key={r.name + (r.self ? "-self" : "")} className="flex items-center gap-3">
                <span className={`w-28 shrink-0 truncate text-xs ${r.self ? "font-semibold text-ink" : "text-ink-soft"}`}>{r.name}</span>
                <span className="relative h-5 flex-1 overflow-hidden rounded-md" style={{ background: "rgba(255,255,255,0.05)" }}>
                  <span className="absolute inset-y-0 left-0 rounded-md" style={{ width: `${Math.max(4, (r.value / compareMax) * 100)}%`, background: pmColor(r.value), opacity: r.self ? 1 : 0.62 }} />
                </span>
                <span className="tnum w-12 shrink-0 text-end text-xs font-medium" style={{ color: pmColor(r.value) }}>{fmtNum(round1(r.value), bcp)}</span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-[10px] text-ink-dim">{aht(lang, "lPm25")} µg/m³ · {compareYear}</p>
        </section>
      )}

      {/* ── More / method / FAQ ── */}
      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{aht(lang, "hMethod")}</h2>
        <p className="mt-2 max-w-3xl text-xs text-ink-soft">{aht(lang, "methodText")}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={airHref} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{aht(lang, "moreForAir")}</Link>
          <Link href={weatherHref} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{aht(lang, "moreForWeather")}</Link>
          <Link href={pollenHref} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{aht(lang, "moreForPollen")}</Link>
        </div>
      </section>

      <FaqList faqs={[
        { q: aht(lang, "faqQ1", { city: cityName }), a: h.trend ? aht(lang, "trendTpl", { dir: aht(lang, `trend${h.trend.direction === "improving" ? "Improving" : h.trend.direction === "worsening" ? "Worsening" : "Steady"}`), change: fmtNum(round1(Math.abs(h.trend.totalChange)), bcp), span: (h.lastYear ?? 0) - (h.firstYear ?? 0), pct: `${h.trend.pctChange > 0 ? "+" : ""}${fmtNum(round(h.trend.pctChange), bcp)}%` }) : summary },
        { q: aht(lang, "faqQ2", { city: cityName }), a: `${worst} — ${aht(lang, "lPm25")} ${fmtNum(round1(h.monthly[(h.worstMonth ?? 1) - 1].pm25 ?? pm25), bcp)} µg/m³.` },
        { q: aht(lang, "faqQ3", { city: cityName }), a: `${fmtNum(round1(pm25), bcp)} µg/m³ — ${fmtNum(whoTimes, bcp)}× ${aht(lang, "lWho")} (5 µg/m³), ${pm25 <= GUIDE[0].eu ? aht(lang, "guideWithin") : aht(lang, "guideAbove")} ${aht(lang, "lEu")} (25 µg/m³).` },
      ]} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <p className="px-1 text-[11px] text-ink-dim">{aht(lang, "source")}</p>
    </div>
  );
}

/** GitHub-style daily calendar: one cell per day of the last ~year, coloured by US-AQI band. */
function AirCalendar({ days, lang }: { days: AirHistory["calendar"]; lang: PageLang }) {
  if (!days.length) return null;
  const cell = (aqi: number | null): string => (aqi == null ? "rgba(255,255,255,0.06)" : aqiBand(aqi, lang).color);
  // Pad the leading week so the columns line up on weekday rows (Mon = row 0).
  const firstDow = (new Date(`${days[0].date}T00:00:00Z`).getUTCDay() + 6) % 7;
  const blanks = Array.from({ length: firstDow }, (_, i) => <span key={`b${i}`} aria-hidden="true" className="size-2.5 rounded-sm" style={{ background: "transparent" }} />);
  const bcp = BCP47[lang];
  const fmtDate = (d: string) => new Intl.DateTimeFormat(bcp, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`));
  return (
    <div className="mt-3 overflow-x-auto" dir="ltr">
      <div className="grid grid-flow-col grid-rows-7 gap-[3px]" style={{ width: "max-content" }}>
        {blanks}
        {days.map((d) => (
          <span
            key={d.date}
            className="size-2.5 rounded-sm"
            style={{ background: cell(d.usAqi) }}
            title={`${fmtDate(d.date)} · ${aht(lang, "lAqiMean")} ${d.usAqi == null ? "—" : fmtNum(Math.round(d.usAqi), bcp)}`}
          />
        ))}
      </div>
      {/* Legend: AQI bands low → high */}
      <div className="mt-3 flex items-center gap-1.5 text-[9px] text-ink-dim">
        <span>{aqiBand(20, lang).label}</span>
        {[20, 75, 125, 175, 250].map((a) => <span key={a} className="size-2.5 rounded-sm" style={{ background: aqiBand(a, lang).color }} aria-hidden="true" />)}
        <span>{aqiBand(250, lang).label}</span>
      </div>
    </div>
  );
}
