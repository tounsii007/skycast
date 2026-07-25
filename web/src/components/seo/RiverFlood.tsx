// Locale-aware river-discharge page body — rendered by /flood-risk/<…>, /river-weather/<…>
// and their /<lang>/ twins. Server component, ISR. One component serves both views via
// `variant`: the shared hydrology metrics live under the hydro.* strings, and only the page
// identity (title, risk heading, FAQ) switches on flood.* vs river.*.
//
// A prominent, permanent disclaimer keeps this MODEL guidance clearly separate from — and
// subordinate to — official flood warnings, with a link to the app's severe-weather warnings.
import Link from "next/link";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { topCitiesOf } from "@/lib/db/seo";
import { localizedCountry, localizedCity } from "@/lib/place-i18n";
import { getFloodCached } from "@/lib/seo/air-cached";
import { hasFloodData } from "@/lib/seo/data-quality";
import { fmtNum } from "@/lib/units";
import { ACCENTS, tint } from "@/lib/colors";
import { RingGauge } from "@/components/dashboard/MetricViz";
import { trailLd, placeLd, webPageLd, datasetLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { FaqList } from "@/components/seo/FaqList";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { EnsembleChart, MonthlyFlowChart, DischargeScale, DischargeSparkline } from "@/components/seo/flood-charts";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { resolveWarnings } from "@/lib/warnings/dispatch";
import { localizeWarning } from "@/lib/warn-i18n";
import { severityColor } from "@/lib/alerts";
import type { City } from "@/lib/world-cities";

const SEV_ORDER: Record<string, number> = { warning: 3, watch: 2, advisory: 1 };

export type RiverFloodVariant = "flood" | "river";

const RISK_COLOR = [ACCENTS.good, ACCENTS.mod, ACCENTS.warn, ACCENTS.bad];
const round = (n: number) => Math.round(n);
const dnum = (v: number, bcp: string) => fmtNum(v, bcp, v >= 100 ? { maximumFractionDigits: 0 } : { maximumFractionDigits: v >= 10 ? 1 : 2 });

export async function RiverFlood({ city, lang, slug, variant }: { city: City; lang: PageLang; slug: string[]; variant: RiverFloodVariant }) {
  const bcp = BCP47[lang];
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  const cityName = localizedCity(city.name, lang);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const kp = variant; // "flood" | "river" — page-identity string namespace
  const pv = (k: string, vars?: Record<string, string | number>) => ps(lang, `${kp}.${k}`, vars);
  const h = (k: string, vars?: Record<string, string | number>) => ps(lang, `hydro.${k}`, vars);

  const weatherHref = `${prefix}${cityPath(city)}`;
  const otherView = variant === "flood" ? "river-weather" : "flood-risk";
  const otherHref = `${prefix}/${otherView}/${slug.join("/")}`;
  const airHref = `${prefix}/air-quality/${slug.join("/")}`;
  const basePath = `${prefix}/${variant === "flood" ? "flood-risk" : "river-weather"}/${slug.join("/")}`;

  // Shared per-request fetch — generateMetadata already probed this to gate indexability.
  const data = await getFloodCached(city.lat, city.lon);

  if (!data || !hasFloodData(data)) {
    return (
      <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="pb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{pv("h1", { city: cityName, country })}</h1>
        <p className="mt-3 max-w-2xl text-sm text-ink-dim">{h("unavailable")}</p>
        <div className="mt-4"><Link href={weatherHref} className="text-sm text-accent transition hover:underline">{ps(lang, "common.weatherForecast")}</Link></div>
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
  const others = (await topCitiesOf(city.countryCode, 16)).filter((c) => c.name.toLowerCase() !== city.name.toLowerCase()).slice(0, 12);

  const ref = h("reference", { start: data.climoStartYear, end: data.climoEndYear });
  const updatedIso = new Date().toISOString();

  // REAL official warnings for this place (NWS / Meteoalarm / DWD / … via the shared
  // multi-source resolver) — the authoritative safety layer shown ABOVE the GloFAS model
  // guidance. Best-effort: a slow/failed feed degrades to the static disclaimer, never blocks.
  let warnings: { id: string; icon: string; severity: string; title: string; detail: string; source: string }[] = [];
  try {
    const raw = await resolveWarnings({ lat: city.lat, lon: city.lon, country: city.countryCode, name: city.name, admin1: "", signal: AbortSignal.timeout(8000) });
    warnings = raw
      .map((w) => { const l = localizeWarning(w, lang); return { id: w.id, icon: w.icon, severity: w.severity, title: l.title, detail: l.detail, source: w.source }; })
      .sort((a, b) => (SEV_ORDER[b.severity] ?? 0) - (SEV_ORDER[a.severity] ?? 0));
  } catch {
    warnings = [];
  }
  const topSev = warnings[0]?.severity ?? "advisory";
  const topColor = severityColor[topSev as keyof typeof severityColor] ?? severityColor.advisory;

  const faqs = [
    { q: pv("faqQ1", { city: cityName }), a: pv("faqA1", { city: cityName, risk: riskLabel.toLowerCase(), flow: dnum(data.current, bcp), stand }) },
    { q: pv("faqQ2", { city: cityName }), a: pv("faqA2", { city: cityName }) },
    { q: pv("faqQ3"), a: pv("faqA3", { start: data.climoStartYear, end: data.climoEndYear }) },
  ];

  const ld = jsonLdScript([
    trailLd([
      { name: ps(lang, "common.weatherForecast"), url: prefix || "/" },
      { name: city.name, url: `${prefix}${cityPath(city)}` },
      { name: pv("breadcrumb"), url: basePath },
    ]),
    placeLd(city, prefix),
    webPageLd({ path: basePath, name: pv("h1", { city: city.name, country: countryName(city.countryCode) }), dateModified: updatedIso, inLanguage: bcp }),
    datasetLd({
      name: `${city.name} river discharge — GloFAS current level, ensemble forecast & climatology`,
      description: `Simulated river discharge for ${city.name}, ${countryName(city.countryCode)} from the GloFAS model via Open-Meteo: current level, deviation from the seasonal normal, 7/30/90-day trend, the ensemble forecast spread and the ${data.climoStartYear}–${data.climoEndYear} monthly climatology and flood return levels.`,
      path: basePath,
      temporalCoverage: `${data.climoStartYear}/${data.climoEndYear}`,
      spatialPlace: `${city.name}, ${countryName(city.countryCode)}`,
      variables: ["River discharge (m³/s)", "Ensemble min/median/max", "Seasonal normal (m³/s)", "Historical percentile", "Flood return levels (2/5/20-year)"],
      dateModified: updatedIso,
    }),
    faqLd(faqs),
  ]);

  return (
    <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="space-y-5 pb-6">
      <SetPagePlace name={city.name} countryCode={city.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="transition hover:text-ink">{ps(lang, "common.weatherForecast")}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href={weatherHref} className="transition hover:text-ink">{cityName}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{pv("breadcrumb")}</span>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{pv("h1", { city: cityName, country })}</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{summary}</p>
        {data.snapDistanceKm >= 1 ? (
          <p className="mt-1 text-xs text-ink-dim">{h("snapNote", { km: dnum(data.snapDistanceKm, bcp) })}</p>
        ) : (
          <p className="mt-1 text-xs text-ink-dim">{h("snapOnSite")}</p>
        )}
      </header>

      {/* OFFICIAL WARNINGS — the authoritative safety layer, shown prominently ABOVE the model
          data. When real warnings are in effect they replace the static disclaimer with a
          severity-coloured live panel; otherwise the permanent model-guidance disclaimer shows. */}
      {warnings.length > 0 ? (
        <aside className="rounded-2xl border p-4" role="alert" style={{ borderColor: `${topColor}55`, background: `${topColor}12` }}>
          <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: topColor }}>
            <span aria-hidden="true">⚠️</span>
            {h("officialInEffect", { city: cityName })}
          </div>
          <ul className="mt-3 space-y-2">
            {warnings.slice(0, 6).map((w) => {
              const c = severityColor[w.severity as keyof typeof severityColor] ?? topColor;
              return (
                <li key={w.id} className="flex items-start gap-2.5 rounded-xl px-3 py-2" style={{ background: `${c}12` }}>
                  <span aria-hidden="true" className="mt-0.5 text-base">{w.icon}</span>
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold" style={{ color: c }}>{w.title}</div>
                    {w.detail && <div className="text-xs text-ink-soft">{w.detail}</div>}
                    <div className="mt-0.5 text-[10px] uppercase tracking-wide text-ink-dim">{h("officialSource", { source: w.source })}</div>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-[12px] font-medium text-ink-soft">{h("officialParamount")}</p>
          <Link href={`${prefix}/severe-weather`} className="mt-1 inline-block text-[12px] font-medium text-accent transition hover:underline">{h("officialCta")} →</Link>
        </aside>
      ) : (
        <aside className="rounded-2xl border border-amber-400/40 bg-amber-400/10 p-4" role="note">
          <div className="flex items-start gap-2.5">
            <span aria-hidden="true" className="mt-0.5 text-base">⚠️</span>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-ink">{h("disclaimerTitle")}</div>
              <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">{h("disclaimer")}</p>
              <Link href={`${prefix}/severe-weather`} className="mt-2 inline-block text-[13px] font-medium text-accent transition hover:underline">{h("officialCta")} →</Link>
            </div>
          </div>
        </aside>
      )}

      {/* RISK / FLOW-STATUS HERO — the visual centrepiece: risk band + big current discharge. */}
      <section className="relative overflow-hidden rounded-3xl p-6" aria-label={pv("riskSection")} style={{ background: `linear-gradient(135deg, ${tint(riskColor, 10)}, transparent 72%)`, border: `1px solid ${tint(riskColor, 22)}` }}>
        <span className="pointer-events-none absolute -right-12 -top-12 size-44 rounded-full opacity-25 blur-3xl" style={{ background: riskColor }} aria-hidden="true" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-ink-dim">{pv("riskSection")}</div>
            <div className="mt-1.5">
              <span className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-base font-bold" style={{ background: tint(riskColor, 14), color: riskColor }}>
                <span className="size-2.5 rounded-full" style={{ background: riskColor }} aria-hidden="true" />
                {riskLabel}
              </span>
            </div>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-soft">{riskLead}</p>
          </div>
          <div className="flex shrink-0 items-center gap-5">
            <div className="text-right">
              <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{h("current")}</div>
              <div className="tnum text-4xl font-bold leading-none text-ink">{dnum(data.current, bcp)}<span className="ml-1 text-sm font-normal text-ink-dim">{data.units}</span></div>
              <div className="mt-1 text-xs font-medium" style={{ color: dev == null || Math.abs(dev) < 10 ? ACCENTS.info : dev > 0 ? ACCENTS.warn : ACCENTS.good }}>{stand}</div>
            </div>
            <span className="relative grid size-20 shrink-0 place-items-center">
              <RingGauge value={data.percentile ?? 0} max={100} color={riskColor} size={80} />
              <span className="absolute flex flex-col items-center leading-none">
                <span className="tnum text-lg font-bold" style={{ color: riskColor }}>{data.percentile != null ? round(data.percentile) : "—"}</span>
                <span className="mt-0.5 text-[8px] font-semibold uppercase tracking-wide text-ink-dim">pctl</span>
              </span>
            </span>
          </div>
        </div>
      </section>

      {/* RIVER LEVEL IN CONTEXT — scale with return-level markers + supporting stats. */}
      <section className="rounded-3xl glass p-5" aria-label={h("currentSection")}>
        <h2 className="mb-4 text-sm font-semibold text-ink">{h("currentSection")}</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="metric-tile px-3.5 py-3">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{h("seasonalNormal")}</div>
            <div className="tnum mt-1 text-xl font-semibold text-ink">{data.seasonalNormal != null ? dnum(data.seasonalNormal, bcp) : "—"} <span className="text-xs font-normal text-ink-dim">{data.units}</span></div>
          </div>
          <div className="metric-tile px-3.5 py-3">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{h("deviation")}</div>
            <div className="tnum mt-1 text-xl font-semibold" style={{ color: dev == null || Math.abs(dev) < 10 ? ACCENTS.info : dev > 0 ? ACCENTS.warn : ACCENTS.good }}>
              {dev == null ? "—" : `${dev > 0 ? "+" : ""}${round(dev)}%`}
            </div>
          </div>
          <div className="metric-tile px-3.5 py-3">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{h("percentile")}</div>
            <div className="tnum mt-1 text-xl font-semibold text-ink">{data.percentile != null ? `${round(data.percentile)}%` : "—"}</div>
            <div className="mt-0.5 text-[11px] text-ink-dim">{ref}</div>
          </div>
        </div>
        <DischargeScale
          current={data.current}
          min={data.histMin ?? data.current}
          max={data.histMax ?? data.current}
          return2={data.return2}
          return5={data.return5}
          return20={data.return20}
          bcp={bcp}
          unit={data.units}
          currentLabel={h("currentMarker")}
          labels={{ r2: h("return2"), r5: h("return5"), r20: h("return20") }}
        />
        <p className="mt-4 text-[11px] leading-relaxed text-ink-dim">{h("percentileNote", { start: data.climoStartYear, end: data.climoEndYear })}</p>
      </section>

      {/* TREND */}
      <section className="rounded-3xl glass p-5" aria-label={h("trendSection")}>
        <h2 className="mb-4 text-sm font-semibold text-ink">{h("trendSection")}</h2>
        <div className="flex flex-wrap gap-2.5">
          {trends.map((t) => (
            <div key={t.label} className="metric-tile min-w-[7rem] px-3.5 py-2.5">
              <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{t.label}</div>
              <div className="tnum mt-0.5 flex items-center gap-1 text-lg font-semibold" style={{ color: trendColor(t.v) }}>
                <span aria-hidden="true">{trendArrow(t.v)}</span>
                {t.v == null ? "—" : `${t.v > 0 ? "+" : ""}${round(t.v)}%`}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4">
          <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{h("past90")}</div>
          <DischargeSparkline values={data.past.map((p) => p.discharge).filter((v): v is number => v != null)} bcp={bcp} label={h("past90")} />
        </div>
      </section>

      {/* ENSEMBLE SPREAD */}
      <section className="rounded-3xl glass p-5" aria-label={h("ensembleSection")}>
        <h2 className="mb-1 text-sm font-semibold text-ink">{h("ensembleSection")}</h2>
        <p className="mb-3 max-w-3xl text-[12px] leading-relaxed text-ink-dim">{h("ensembleNote")}</p>
        <EnsembleChart days={data.forecast} bcp={bcp} unit={data.units} medianLabel={h("median")} rangeLabel={h("range")} />
      </section>

      {/* SEASONAL PATTERN */}
      <section className="rounded-3xl glass p-5" aria-label={h("seasonSection")}>
        <h2 className="mb-1 text-sm font-semibold text-ink">{h("seasonSection")}</h2>
        <p className="mb-3 max-w-3xl text-[12px] leading-relaxed text-ink-dim">{h("seasonNote", { start: data.climoStartYear, end: data.climoEndYear })}</p>
        <MonthlyFlowChart
          monthlyNormal={data.monthlyNormal}
          monthlyHigh={data.monthlyHigh}
          currentMonth={Number(data.currentDate.slice(5, 7)) - 1}
          bcp={bcp}
          meanLabel={h("monthlyMean")}
          highLabel={h("monthlyHigh")}
        />
        <p className="mt-2 text-[11px] leading-relaxed text-ink-dim">{h("returnNote", { start: data.climoStartYear, end: data.climoEndYear })}</p>
      </section>

      <AdInArticle />

      {/* MORE FOR THIS CITY */}
      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{ps(lang, "common.moreFor", { city: cityName })}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={weatherHref} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{ps(lang, "common.weatherForecast")}</Link>
          <Link href={otherHref} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{ps(lang, variant === "flood" ? "common.riverWeather" : "common.floodRisk")}</Link>
          <Link href={airHref} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{ps(lang, "common.airQuality")}</Link>
        </div>
      </section>

      {/* CROSS-COUNTRY CITY MESH */}
      {others.length > 0 && (
        <section className="rounded-3xl glass p-5">
          <h2 className="text-sm font-semibold text-ink">{pv("breadcrumb")} · {country}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {others.map((c) => (
              <Link key={c.name} href={`${prefix}${cityPath(c).replace("/weather/", `/${variant === "flood" ? "flood-risk" : "river-weather"}/`)}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">
                {localizedCity(c.name, lang)}
              </Link>
            ))}
          </div>
        </section>
      )}

      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <p className="px-1 text-[11px] leading-relaxed text-ink-dim">{h("source")}</p>
      <Link href={`${prefix}/about`} className="block px-1 text-[11px] text-ink-dim transition hover:text-ink-soft">{ps(lang, "common.freshness")}</Link>
    </div>
  );
}
