// Shared server-rendered body of a city climate-risk profile — localizable. Used by the
// per-city page (/climate-risk/[slug]) and its /<lang> twin. Renders fully in SSR HTML (no
// client JS) so the warming-stripes hero, every figure and the diverging risk bars are
// crawlable. Data: multi-model CMIP6 consensus (see climate-projection-server).
import Link from "next/link";
import type { City } from "@/lib/world-cities";
import { countryName, cityPath, citySlug } from "@/lib/seo/place-format";
import { citySecondaryIndexableLang } from "@/lib/seo/robots";
import { topCitiesOf, topWorldCities } from "@/lib/db/seo";
import { localizedCountry, localizedCity } from "@/lib/place-i18n";
import { trendDirection, trendMagnitude, type RiskMetric } from "@/lib/climate-projection";
import type { ClimateRiskBrief } from "@/lib/climate-projection-server";
import { crt, fillCr, type CrStrings } from "@/lib/seo/climate-risk-i18n";
import { METRIC_GROUPS, fmtMetric, riskColor, senseBadgeClass, senseLabel, stripeColor } from "@/lib/seo/climate-risk-labels";
import { trailLd, placeLd, webPageLd, faqLd, datasetLd, jsonLdScript } from "@/lib/seo/jsonld";
import { BCP47, type PageLang } from "@/lib/seo/i18n-seo";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { tstr } from "@/lib/i18n-server";
import { FaqList } from "@/components/seo/FaqList";
import { Flag } from "@/components/ui/Flag";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { AdsAllowedProvider } from "@/lib/ads/AdsAllowedContext";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { ViewHero } from "@/components/seo/ViewHero";
import { ScrubOverlay } from "@/components/ui/ScrubOverlay";
import { HoverTip } from "@/components/ui/chart-tooltip";

const signed = (n: number, digits = 0) => `${n >= 0 ? "+" : "−"}${Math.abs(n).toFixed(digits)}`;
const inLang = (lang: string) => (BCP47 as Record<string, string>)[lang] ?? lang ?? "en";

/** Localized "the X model" / "an N-model consensus" phrase, shared by prose + FAQ. */
function modelPhrase(t: CrStrings, brief: ClimateRiskBrief): string {
  return brief.models.length > 1 ? fillCr(t.modelMulti, { n: brief.models.length }) : fillCr(t.modelSingle, { model: brief.model });
}

/** Build the FAQ shown on the page — kept in sync with the FAQ JSON-LD (same array). */
export function climateRiskFaqs(city: City, brief: ClimateRiskBrief, lang: string) {
  const t = crt(lang);
  const byKey = new Map(brief.metrics.map((m) => [m.key, m]));
  const heat = byKey.get("heat");
  const trop = byKey.get("tropicalNights");
  const cooling = byKey.get("cooling");
  const model = modelPhrase(t, brief);
  const base = { city: localizedCity(city.name, lang), warming: signed(brief.warming, 1), b1: brief.baselinePeriod.start, b2: brief.baselinePeriod.end, f1: brief.futurePeriod.start, f2: brief.futurePeriod.end, model };
  return [
    { q: fillCr(t.faqWarmQ, base), a: fillCr(t.faqWarmA, base) },
    ...(heat ? [{ q: fillCr(t.faqHeatQ, base), a: fillCr(t.faqHeatA, { ...base, base: fmtMetric("heat", heat.baseline, lang), fut: fmtMetric("heat", heat.future, lang), word: t.trend[heat.trend].word }) }] : []),
    ...(trop ? [{ q: fillCr(t.faqTropQ, base), a: fillCr(t.faqTropA, { ...base, base: fmtMetric("tropicalNights", trop.baseline, lang), fut: fmtMetric("tropicalNights", trop.future, lang), word: t.trend[trop.trend].word }) }] : []),
    ...(cooling ? [{ q: fillCr(t.faqCoolQ, base), a: fillCr(t.faqCoolA, { ...base, base: fmtMetric("cooling", cooling.baseline, lang), fut: fmtMetric("cooling", cooling.future, lang), word: t.trend[cooling.trend].word }) }] : []),
    { q: t.faqSrcQ, a: fillCr(t.faqSrcA, base) },
  ];
}

export async function ClimateRiskProfile({ city, slug, brief, lang = "en" }: { city: City; slug: string; brief: ClimateRiskBrief; lang?: string }) {
  const t = crt(lang);
  const prefix = lang && lang !== "en" && lang !== "en-US" ? `/${lang}` : "";
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  // This view addressed the reader in their language and then named the city in the raw store
  // spelling throughout — heading, lead, FAQ, breadcrumb rung and JSON-LD alike ("首页 > Beijing
  // > 气候风险"). One localized name, used everywhere the city is DISPLAYED. The `others` filter
  // below still compares store names, and the Dataset node still describes itself in English.
  const cityLoc = localizedCity(city.name, lang);
  // Onward internal-linking pools — both use the single-slug /climate-risk/<citySlug> form the
  // route (`[slug]`) and the hub resolve, NOT the multi-segment cityPath used by catch-all views.
  const others = (await topCitiesOf(city.countryCode, 16)).filter((c) => c.name.toLowerCase() !== city.name.toLowerCase()).slice(0, 12);
  const worldPool = (await topWorldCities(48)).filter((c) => c.countryCode !== city.countryCode);
  const world = Array.from(
    new Map(
      Array.from({ length: Math.min(12, worldPool.length) }, (_, i) => worldPool[Math.floor((i * worldPool.length) / 12)])
        .filter((c): c is City => !!c)
        .map((c) => [citySlug(c), c] as const),
    ).values(),
  );
  const byKey = new Map(brief.metrics.map((m) => [m.key, m]));
  const warming = brief.warming;
  const nModels = brief.models.length;
  const grid = brief.metrics.filter((m) => m.key !== "meanTemp");

  const nAdverse = grid.filter((m) => m.sense === "adverse").length;
  const nBenign = grid.filter((m) => m.sense === "benign").length;

  const movers = grid
    .filter((m) => trendMagnitude(m.trend) >= 2)
    .sort((a, b) => trendMagnitude(b.trend) - trendMagnitude(a.trend))
    .slice(0, 3)
    // Keep the indicator label verbatim (no lower-casing): German and many other languages
    // capitalise common nouns, so an English-style lower-case transform would be ungrammatical.
    .map((m) => `${t.metrics[m.key].label} ${t.trend[m.trend].word}`);
  const summary =
    fillCr(t.summaryLead, { city: cityLoc, country, warming: signed(warming, 1), b1: brief.baselinePeriod.start, b2: brief.baselinePeriod.end, f1: brief.futurePeriod.start, f2: brief.futurePeriod.end, model: modelPhrase(t, brief) }) +
    (movers.length ? fillCr(t.summaryShifts, { movers: movers.join(", ") }) : "");

  // Dynamic assessment: a data-driven synthesis that names the sharpest RISING hazards and any
  // EASING indicators, composed entirely from already-localized labels + trend words. Rendered
  // only when there is at least one notable adverse mover, so it never states the obvious-empty.
  const namedMover = (m: RiskMetric) => `${t.metrics[m.key].label} (${t.trend[m.trend].word})`;
  const adverseMovers = grid
    .filter((m) => m.sense === "adverse" && trendMagnitude(m.trend) >= 2)
    .sort((a, b) => trendMagnitude(b.trend) - trendMagnitude(a.trend))
    .slice(0, 3)
    .map(namedMover);
  const benignMovers = grid
    .filter((m) => m.sense === "benign" && trendMagnitude(m.trend) >= 2)
    .sort((a, b) => trendMagnitude(b.trend) - trendMagnitude(a.trend))
    .slice(0, 2)
    .map(namedMover);
  const assessment = adverseMovers.length
    ? fillCr(t.assessBody, {
        city: cityLoc,
        hazards: adverseMovers.join(", "),
        easing: benignMovers.length ? fillCr(t.assessEasing, { easing: benignMovers.join(", ") }) : "",
      })
    : null;

  const enCountry = countryName(city.countryCode);
  const home = tstr(lang, "nav.home");
  const faqs = climateRiskFaqs(city, brief, lang);
  const ld = jsonLdScript([
    trailLd([{ name: home, url: `${prefix}/` }, { name: cityLoc, url: `${prefix}${cityPath(city)}` }, { name: t.crumb, url: `${prefix}/climate-risk/${citySlug(city)}` }]),
    placeLd(city, prefix),
    webPageLd({ path: `${prefix}/climate-risk/${citySlug(city)}`, name: fillCr(t.h1, { city: cityLoc, country }), dateModified: new Date().toISOString(), inLanguage: inLang(lang) }),
    datasetLd({
      name: `${city.name} climate-change risk indicators to 2050`,
      description: `Projected change in heat, extreme-heat and heat-stress days, tropical nights, frost, precipitation, drought, climatic water balance, fire-weather days, heavy rain, cooling and heating demand, growing season, snowfall and soil moisture for ${city.name}, ${enCountry}, from downscaled CMIP6 climate models (${brief.model}).`,
      path: `${prefix}/climate-risk/${citySlug(city)}`,
      temporalCoverage: `${brief.baselinePeriod.start}/${brief.futurePeriod.end}`,
      spatialPlace: `${city.name}, ${enCountry}`,
      variables: ["Hot days (≥30°C)", "Extreme-heat days (≥35°C)", "Tropical nights (≥20°C)", "Heat-stress days (≥30°C, ≥60% RH)", "Frost days", "Precipitation (mm)", "Consecutive dry days", "Water balance (P−ET0)", "Fire-weather days", "Heavy-rain days (≥20mm)", "Cooling degree-days", "Heating degree-days", "Growing-season length", "Annual snowfall", "Topsoil moisture"],
      dateModified: new Date().toISOString(),
      inLanguage: inLang(lang),
    }),
    faqLd(faqs),
  ]);

  return (
    <AdsAllowedProvider value={citySecondaryIndexableLang(city, lang)}>
    <div className="space-y-5 pb-6">
      <SetPagePlace name={city.name} countryCode={city.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href={`${prefix}/`} className="transition hover:text-ink">{home}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href={`${prefix}${cityPath(city)}`} className="transition hover:text-ink">{cityLoc}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{t.crumb}</span>
      </nav>

      <ViewHero view="climate-risk" eyebrow={t.crumb} title={fillCr(t.h1, { city: cityLoc, country })} summary={summary} />

      <WarmingHero brief={brief} t={t} lang={lang} nAdverse={nAdverse} nBenign={nBenign} cityName={cityLoc} />

      {assessment && (
        <section className="rounded-3xl glass p-5" aria-label={fillCr(t.assessTitle, { city: cityLoc })}>
          <h2 className="text-sm font-semibold text-ink">{fillCr(t.assessTitle, { city: cityLoc })}</h2>
          <p className="mt-1 text-sm text-ink-soft">{assessment}</p>
        </section>
      )}

      {METRIC_GROUPS.map((group) => {
        const items = group.keys.map((k) => byKey.get(k)).filter((m): m is RiskMetric => !!m);
        if (items.length === 0) return null;
        return (
          <section key={group.titleKey} className="rounded-3xl glass p-5" aria-label={t[group.titleKey]}>
            <h2 className="text-sm font-semibold text-ink">{t[group.titleKey]}</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {items.map((m) => (
                <MetricCard key={m.key} m={m} t={t} lang={lang} nModels={nModels} />
              ))}
            </div>
          </section>
        );
      })}

      <section className="rounded-3xl glass p-5" aria-label={t.howTitle}>
        <h2 className="text-sm font-semibold text-ink">{t.howTitle}</h2>
        <p className="mt-1 text-sm text-ink-soft">
          {fillCr(t.howBody, {
            city: cityLoc,
            models: brief.models.join(", "),
            b1: brief.baselinePeriod.start,
            b2: brief.baselinePeriod.end,
            f1: brief.futurePeriod.start,
            f2: brief.futurePeriod.end,
            consensus: nModels > 1 ? t.howConsensus : "",
          })}
        </p>
      </section>

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{fillCr(t.moreTitle, { city: cityLoc })}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={`${prefix}${cityPath(city)}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{t.linkForecast}</Link>
          {/* climate + best-time share the 50k gate — link only where indexable. */}
          {citySecondaryIndexableLang(city, lang) && (
            <>
              <Link href={`${prefix}/climate/${slug}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{t.linkClimate}</Link>
              <Link href={`${prefix}/best-time-to-visit/${slug}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{t.linkBestTime}</Link>
            </>
          )}
        </div>
      </section>

      {others.length > 0 && (
        <section className="rounded-3xl glass p-5">
          <h2 className="text-sm font-semibold text-ink">{t.crumb} · {country}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {others.map((c) => (
              <Link key={c.name} href={`${prefix}/climate-risk/${citySlug(c)}`} className="inline-flex items-center gap-1.5 inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">
                <Flag code={city.countryCode} className="-ms-0.5" />
                {localizedCity(c.name, lang)}
              </Link>
            ))}
          </div>
        </section>
      )}

      {world.length > 0 && (
        <section className="rounded-3xl glass p-5" aria-label={ps(lang as PageLang, "common.worldwide")}>
          <h2 className="text-sm font-semibold text-ink">{ps(lang as PageLang, "common.worldwide")}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {world.map((c) => (
              <Link key={c.name} href={`${prefix}/climate-risk/${citySlug(c)}`} className="inline-flex items-center gap-1.5 inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">
                <Flag code={c.countryCode} className="-ms-0.5" />
                {localizedCity(c.name, lang)}
              </Link>
            ))}
          </div>
        </section>
      )}

      <AdInArticle />
      <FaqList faqs={faqs} />
      <AdBanner />
      <AdMobileBanner />
      <Link href={`${prefix}/about`} className="block px-1 text-[11px] text-ink-dim transition hover:text-ink-soft">{t.footer}</Link>
    </div>
    </AdsAllowedProvider>
  );
}

/** Localized data-less fallback (climate API briefly unreachable) — structural LD + onward links,
 *  never a 404 (a transient upstream failure must not 404 an otherwise-valid city). */
export function ClimateRiskFallback({ city, slug, lang = "en" }: { city: City; slug: string; lang?: string }) {
  const t = crt(lang);
  const prefix = lang && lang !== "en" && lang !== "en-US" ? `/${lang}` : "";
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  const cityLoc = localizedCity(city.name, lang);
  const home = tstr(lang, "nav.home");
  const fbLd = jsonLdScript([
    trailLd([{ name: home, url: `${prefix}/` }, { name: cityLoc, url: `${prefix}${cityPath(city)}` }, { name: t.crumb, url: `${prefix}/climate-risk/${citySlug(city)}` }]),
    placeLd(city, prefix),
    webPageLd({ path: `${prefix}/climate-risk/${citySlug(city)}`, name: fillCr(t.h1, { city: cityLoc, country }), dateModified: new Date().toISOString(), inLanguage: inLang(lang) }),
  ]);
  return (
    <div className="space-y-5 pb-6">
      <SetPagePlace name={city.name} countryCode={city.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: fbLd }} />
      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href={`${prefix}/`} className="transition hover:text-ink">{home}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href={`${prefix}${cityPath(city)}`} className="transition hover:text-ink">{cityLoc}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{t.crumb}</span>
      </nav>
      <ViewHero view="climate-risk" eyebrow={t.crumb} title={fillCr(t.h1, { city: cityLoc, country })} summary={fillCr(t.fallbackLead, { city: cityLoc })} />
      <div className="flex flex-wrap gap-2">
        <Link href={`${prefix}${cityPath(city)}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{t.linkForecast}</Link>
        <Link href={`${prefix}/climate/${slug}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{t.linkClimate}</Link>
      </div>
    </div>
  );
}

/** Hero: the warming-stripes band (Ed-Hawkins style) + headline warming + risk-summary chips. */
function WarmingHero({ brief, t, lang, nAdverse, nBenign, cityName }: { brief: ClimateRiskBrief; t: CrStrings; lang: string; nAdverse: number; nBenign: number; cityName: string }) {
  const stripes = brief.stripes;
  const baselineStripes = stripes.filter((s) => s.year <= brief.baselinePeriod.end);
  const baseMean = baselineStripes.length ? baselineStripes.reduce((a, s) => a + s.temp, 0) / baselineStripes.length : 0;
  const meanTemp = brief.metrics.find((m) => m.key === "meanTemp");

  return (
    <section className="overflow-hidden rounded-3xl glass" aria-label={t.stripesCaption}>
      {stripes.length > 4 && (
        <div>
          <ScrubOverlay
            ariaLabel={fillCr(t.stripesAria, { city: cityName, y1: stripes[0].year, y2: stripes.at(-1)!.year })}
            cols={stripes.map((s, i) => {
              const anomaly = s.temp - baseMean;
              const c = stripeColor(anomaly);
              return {
                xPct: ((i + 0.5) / stripes.length) * 100,
                accent: c,
                content: {
                  label: String(s.year),
                  value: `${s.temp.toFixed(1)} °C`,
                  delta: `${signed(anomaly, 1)} °C`,
                  deltaColor: c,
                  accent: c,
                },
              };
            })}
          >
            <div className="flex h-24 w-full">
              {stripes.map((s) => (
                <div key={s.year} className="h-full flex-1" style={{ backgroundColor: stripeColor(s.temp - baseMean) }} />
              ))}
            </div>
          </ScrubOverlay>
          <div className="flex justify-between px-4 pt-1.5 text-[10px] text-ink-dim">
            <span>{stripes[0].year}</span>
            <span className="uppercase tracking-wide">{t.stripesCaption}</span>
            <span>{stripes.at(-1)!.year}</span>
          </div>
        </div>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4 p-5">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-ink-dim">{fillCr(t.heroEyebrow, { year: brief.futurePeriod.end + 1 })}</div>
          <div className="tnum mt-1 text-4xl font-bold tracking-tight" style={{ color: meanTemp ? riskColor(meanTemp) : "#e2593d" }}>
            {signed(brief.warming, 1)}°C
          </div>
          <div className="mt-1 text-xs text-ink-soft">
            {fillCr(t.heroSub, { b1: brief.baselinePeriod.start, b2: brief.baselinePeriod.end, f1: brief.futurePeriod.start, f2: brief.futurePeriod.end })}
            {brief.models.length > 1 && <span className="ml-1 text-ink-dim">· {fillCr(t.consensusInline, { n: brief.models.length })}</span>}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {nAdverse > 0 && (
            <span className="rounded-full bg-rose-500/15 px-3 py-1 text-xs font-semibold text-rose-300 ring-1 ring-rose-400/25">{nAdverse} {t.hazardsChip}</span>
          )}
          {nBenign > 0 && (
            <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/25">{nBenign} {t.easingChip}</span>
          )}
        </div>
      </div>
    </section>
  );
}

/** One risk indicator: baseline → future values, a diverging strength bar, sense badge and
 *  (for the ensemble) a model-agreement confidence dot row. */
function MetricCard({ m, t, lang, nModels }: { m: RiskMetric; t: CrStrings; lang: string; nModels: number }) {
  const color = riskColor(m);
  const dir = trendDirection(m.trend);
  const mag = trendMagnitude(m.trend);
  const pct = (mag / 4) * 50;
  const agreeN = m.agreement != null ? Math.round(m.agreement * nModels) : null;
  const phrase = t.trend[m.trend].phrase;

  return (
    <div className="inset-surface rounded-2xl p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-ink">{t.metrics[m.key].label}</div>
          <div className="text-[11px] text-ink-dim">{t.metrics[m.key].sub}</div>
        </div>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ${senseBadgeClass(m.sense)}`}>{senseLabel(m.sense, t)}</span>
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span className="tnum text-lg font-bold text-ink" style={{ color }}>{fmtMetric(m.key, m.future, lang)}</span>
        <span className="text-[11px] text-ink-dim">{fillCr(t.fromLabel, { v: fmtMetric(m.key, m.baseline, lang) })}</span>
        {m.deltaPct != null && Math.abs(m.deltaPct) >= 1 && (
          <span className="tnum ml-auto text-[11px] font-medium" style={{ color }}>{signed(m.deltaPct, 0)}%</span>
        )}
      </div>

      <HoverTip
        className="mt-2.5 block"
        ariaLabel={`${t.metrics[m.key].label}: ${phrase}`}
        tip={{
          label: t.metrics[m.key].label,
          value: `${fmtMetric(m.key, m.baseline, lang)} → ${fmtMetric(m.key, m.future, lang)}`,
          sub: phrase,
          delta: m.deltaPct != null && Math.abs(m.deltaPct) >= 1 ? `${signed(m.deltaPct, 0)}%` : undefined,
          deltaColor: color,
          accent: color,
        }}
      >
        <div className="relative h-2 rounded-full bg-white/5">
          <div className="absolute inset-y-0 left-1/2 w-px bg-white/25" />
          <div className="absolute inset-y-0 rounded-full" style={{ backgroundColor: color, width: `${pct}%`, left: dir >= 0 ? "50%" : undefined, right: dir < 0 ? "50%" : undefined }} />
        </div>
      </HoverTip>

      <div className="mt-1.5 flex items-center justify-between gap-2">
        <span className="text-[11px] text-ink-soft">{phrase}</span>
        {agreeN != null && nModels > 1 && (
          <HoverTip
            className="flex items-center gap-1 text-[10px] text-ink-dim"
            ariaLabel={fillCr(t.agreeLabel, { n: agreeN, m: nModels })}
            tip={{ value: `${agreeN}/${nModels}`, sub: fillCr(t.agreeLabel, { n: agreeN, m: nModels }), accent: color }}
          >
            <span className="flex gap-0.5" aria-hidden>
              {Array.from({ length: nModels }).map((_, i) => (
                <span key={i} className={`h-1.5 w-1.5 rounded-full ${i < agreeN ? "bg-ink-soft" : "bg-white/15"}`} />
              ))}
            </span>
            {agreeN}/{nModels}
          </HoverTip>
        )}
      </div>
    </div>
  );
}
