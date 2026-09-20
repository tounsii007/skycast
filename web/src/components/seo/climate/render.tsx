// Shared, fully-localised render + metadata for the four per-city climate-change
// sub-pages. Both the bare-English routes (app/climate/[slug]/<seg>) and the
// localized twins (app/(intl)/[lang]/climate/[slug]/<seg>) are thin wrappers over these
// two functions — so the page logic, the prose (from the dictionary) and the SEO
// all live in ONE place and can never drift between languages.
import type { Metadata } from "next";
import { retireMetadata } from "@/lib/seo/retired-views";
import type { ReactElement } from "react";
import { notFound } from "next/navigation";
import { resolveCityLooseAny } from "@/lib/seo/resolve-city-server";
import { countryName } from "@/lib/seo/place-format";
import { citySecondaryIndexableLang } from "@/lib/seo/robots";
import { getClimateProjectionCached, getClimateProjectionProbeCached } from "@/lib/seo/climate-projection-cached";
import { gateHasData } from "@/lib/seo/data-probe";
import { hasProjectionData, periodLabel, BASELINE_PERIOD } from "@/lib/climate-change-projection";
import { projectionMetadata, projectionLd, warmingCategory, heatClassKey, type SubSeg } from "@/lib/seo/climate-change";
import { getClimateDict, fmt } from "@/lib/seo/climate-change-i18n";
import { buildContent, signed, round, oneDp, pctStr } from "@/lib/seo/climate-change-content";
import { ClimateChangeShell, ClimateChangeFallback } from "@/components/seo/climate/ClimateChangeShell";
import {
  ChangeCard, WarmingStripes, TrajectoryChart, SeasonWarmingBars, SeasonPrecipBars, CompareBars, ModelRangeBar, Panel, seasonLabels, type Tone,
} from "@/components/seo/climate/ChangeUI";

/** Metadata for a sub-page in `lang`. Resolves the city + projection once (React-cached, so
 *  the render reuses them) and localises the title/description. */
export async function climateChangeMetadata(seg: SubSeg, slug: string, lang: string): Promise<Metadata> {
  // Deliberately resolveCityLooseAny, not the bare resolveCityLoose: the bare store lookup has NO
  // recovery chain, so it 404s on everything the other verticals recover — a country slug the store
  // spells differently, a curated travel destination, a reverse-geocoded admin name, and the retired
  // numeric dedup suffix. Measured 28.08.2026 after the v1.23.66 deploy:
  // /weather-history/denmark/avedore-5 and /uv-index/denmark/avedore-5 both answered 200 while
  // /climate/brondbyvester-2 and /climate/frederiksberg-4 stayed 404 — GSC lists exactly those two
  // shapes under "Nicht gefunden (404)". Same lesson as v1.20.37 (faq + outdoor-weather).
  const r = await resolveCityLooseAny([slug]);
  if (!r) return { title: "Climate change — location not found" };
  const projProbe = await getClimateProjectionProbeCached(r.city.lat, r.city.lon);
  const proj = projProbe.data;
  const has = hasProjectionData(proj);
  const d = getClimateDict(lang);
  const lead = has ? buildContent(seg, r.city, countryName(r.city.countryCode), proj!, d, lang).lead : undefined;
  // The LEAD uses `has` (there is nothing to write without data); the robots gate uses
  // gateHasData, so an outage cannot mark a real city thin. See lib/seo/data-probe.
  // RUHESTAND (19.09.2026), Betreiberentscheidung: die vier Klimawandel-Unterseiten je Ort
  // (/climate/<ort>/{future,temperature-change,rainfall-change,heat-risk}, zusammen 7.896 URLs)
  // sind aus dem Index und aus der Sitemap. /climate/<ort> selbst BLEIBT — es ist die Seite, auf
  // der die Suche ankommt; die vier darunter sind ihre Aufschluesselung.
  //
  // Nicht ueber RETIRED_VIEWS: das ist kein eigenes Wegsegment, sondern haengt unter /climate,
  // und isRetiredPath() sieht nur das erste Segment. Die Liste steht in search-surface.ts.
  return retireMetadata(await projectionMetadata(seg, r.city, has, lang, lead, gateHasData(has, projProbe)));
}

/** Render a sub-page in `lang`. Un-prefixed (en) and /<lang>/ routes both call this. */
export async function renderClimateChange(seg: SubSeg, slug: string, lang: string): Promise<ReactElement> {
  const r = await resolveCityLooseAny([slug]);
  if (!r) notFound();
  const { city } = r;
  const country = countryName(city.countryCode);
  const proj = await getClimateProjectionCached(city.lat, city.lon);
  const d = getClimateDict(lang);
  const labels = seasonLabels(lang);

  if (!hasProjectionData(proj)) {
    const page = seg === "future" ? d.future : seg === "temperature-change" ? d.temperature : seg === "heat-risk" ? d.heatRisk : d.rainfall;
    const h1 = fmt(page.h1, { city: city.name }, lang);
    const lead = fmt(d.explore.title, { city: city.name }, lang);
    return <ClimateChangeFallback city={city} active={seg} h1={h1} lead={lead} d={d} lang={lang} />;
  }

  const content = buildContent(seg, city, country, proj, d, lang);
  const ld = projectionLd(seg, city, content.h1, content.lead, content.faqs, content.variables, lang);
  const models = proj.models.length;
  // Below the 50k gate this climate sub-page (and its siblings) render noindex, so the shell must
  // not emit the crawlable sub-page tabs / climate / best-time links — they'd just fan Googlebot
  // across the noindex climate sub-cluster (future/heat-risk/…) in all 34 languages.
  const indexable = citySecondaryIndexableLang(city, lang);
  const shellProps = { city, active: seg, h1: content.h1, lead: content.lead, context: content.context, modelCount: models, computedAt: proj.computedAt, ld, faqs: content.faqs, d, lang, indexable } as const;

  if (seg === "future") {
    const cat = warmingCategory(proj.meanTemp.delta);
    const precipTone: Tone = (proj.annualPrecip.pctChange ?? 0) >= 0 ? "wet" : "dry";
    return (
      <ClimateChangeShell {...shellProps}>
        <section className="rounded-3xl glass p-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-dim">{d.future.headlineWarming}</p>
              <p className="mt-1 flex items-baseline gap-2">
                <span className="tnum text-5xl font-bold" style={{ color: "var(--color-hot)" }}>{signed(proj.meanTemp.delta)} °C</span>
                <span className="text-sm text-ink-soft">{d.future.vsBaseline}</span>
              </p>
              <p className="mt-1 text-xs text-ink-dim">{fmt(d.future.modelRangeLine, { low: signed(proj.meanTemp.deltaLow), high: signed(proj.meanTemp.deltaHigh), pct: Math.round(proj.meanTemp.agreement * 100), models, category: d.warming[cat.key] }, lang)}</p>
            </div>
            <div className="min-w-[220px] flex-1">
              <WarmingStripes trajectory={proj.trajectory} baselineMean={proj.meanTemp.baseline} />
              <p className="mt-1 text-[10px] text-ink-dim">{fmt(d.ui.stripesCaption, { baseline: periodLabel(BASELINE_PERIOD, lang) }, lang)}</p>
            </div>
          </div>
        </section>

        <Panel title={fmt(d.future.whatChanges, { city: city.name }, lang)}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <ChangeCard label={d.metrics.meanTemp} sub={d.metrics.meanTempSub} metric={proj.meanTemp} unit="°C" tone="hot" models={models} format={oneDp} d={d} />
            <ChangeCard label={d.metrics.hotDays} sub={d.metrics.hotDaysSub} metric={proj.hotDays} unit=" d" tone="hot" models={models} format={round} d={d} />
            <ChangeCard label={d.metrics.tropicalNights} sub={d.metrics.tropicalNightsSub} metric={proj.tropicalNights} unit=" d" tone="hot" models={models} format={round} d={d} />
            <ChangeCard label={d.metrics.frostDays} sub={d.metrics.frostDaysSub} metric={proj.frostDays} unit=" d" tone="cold" models={models} format={round} d={d} />
            <ChangeCard label={d.metrics.annualRain} sub={d.metrics.annualRainSub} metric={proj.annualPrecip} unit=" mm" tone={precipTone} models={models} pct format={round} d={d} />
            <ChangeCard label={d.metrics.coolingDemand} sub={d.metrics.coolingDemandSub} metric={proj.cdd} unit="" tone="hot" models={models} pct format={round} d={d} />
          </div>
        </Panel>

        <Panel title={d.future.trajectoryTitle} aside={<span className="text-[11px] text-ink-dim">{d.ui.ensembleMean}</span>}>
          <TrajectoryChart trajectory={proj.trajectory} baselineMean={proj.meanTemp.baseline} futureMean={proj.meanTemp.future} d={d} />
          <p className="mt-2 text-xs text-ink-soft">{fmt(d.future.trajectoryNote, { city: city.name, baseline: oneDp(proj.meanTemp.baseline), future: oneDp(proj.meanTemp.future), delta: signed(proj.meanTemp.delta) }, lang)}</p>
        </Panel>

        <Panel title={fmt(d.future.seasonTitle, { city: city.name }, lang)} aside={<span className="text-[11px] text-ink-dim">{d.ui.degChange}</span>}>
          <SeasonWarmingBars seasons={proj.seasons} labels={labels} />
        </Panel>
      </ClimateChangeShell>
    );
  }

  if (seg === "temperature-change") {
    const cat = warmingCategory(proj.meanTemp.delta);
    return (
      <ClimateChangeShell {...shellProps}>
        <section className="rounded-3xl glass p-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-dim">{d.temperature.headline}</p>
              <p className="mt-1 flex items-baseline gap-2">
                <span className="tnum text-5xl font-bold" style={{ color: "var(--color-hot)" }}>{signed(proj.meanTemp.delta)} °C</span>
                <span className="text-sm text-ink-soft">{oneDp(proj.meanTemp.baseline)}° → {oneDp(proj.meanTemp.future)}°</span>
              </p>
              <p className="mt-1 text-xs text-ink-dim">{fmt(d.temperature.agreeLine, { pct: Math.round(proj.meanTemp.agreement * 100), models, category: d.warming[cat.key] }, lang)}</p>
            </div>
            <div className="min-w-[220px] flex-1">
              <WarmingStripes trajectory={proj.trajectory} baselineMean={proj.meanTemp.baseline} />
              <p className="mt-1 text-[10px] text-ink-dim">{d.temperature.stripesNote}</p>
            </div>
          </div>
        </section>

        <Panel title={d.temperature.trajectoryTitle} aside={<span className="text-[11px] text-ink-dim">{d.ui.ensembleMean}</span>}>
          <TrajectoryChart trajectory={proj.trajectory} baselineMean={proj.meanTemp.baseline} futureMean={proj.meanTemp.future} d={d} />
        </Panel>

        <Panel title={d.temperature.seasonTitle} aside={<span className="text-[11px] text-ink-dim">{d.temperature.seasonTable}</span>}>
          <SeasonWarmingBars seasons={proj.seasons} labels={labels} />
          <dl className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {proj.seasons.map((s) => (
              <div key={s.season} className="inset-surface rounded-2xl p-3">
                <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{labels[s.season]}</dt>
                <dd className="tnum mt-0.5 text-lg font-bold text-ink">{signed(s.tempDelta)}°</dd>
                <dd className="tnum text-[11px] text-ink-soft">{oneDp(s.tempBaseline)}° → {oneDp(s.tempFuture)}°</dd>
              </div>
            ))}
          </dl>
        </Panel>

        <Panel title={d.temperature.agreeTitle}>
          <p className="mb-3 text-sm text-ink-soft">{fmt(d.temperature.agreeBody, { city: city.name, low: signed(proj.meanTemp.deltaLow), high: signed(proj.meanTemp.deltaHigh) }, lang)}</p>
          <ModelRangeBar metric={proj.meanTemp} unit="°C" d={d} />
        </Panel>

        <Panel title={d.temperature.bringsTitle}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <ChangeCard label={d.metrics.hotDays} sub={d.metrics.hotDaysSub} metric={proj.hotDays} unit=" d" tone="hot" models={models} format={round} d={d} />
            <ChangeCard label={d.metrics.summerDays} sub={d.metrics.summerDaysSub} metric={proj.summerDays} unit=" d" tone="hot" models={models} format={round} d={d} />
            <ChangeCard label={d.metrics.frostDays} sub={d.metrics.frostDaysSub} metric={proj.frostDays} unit=" d" tone="cold" models={models} format={round} d={d} />
          </div>
        </Panel>
      </ClimateChangeShell>
    );
  }

  if (seg === "heat-risk") {
    const hk = heatClassKey(proj.hotDays.future, proj.tropicalNights.future);
    const noteKey = `${hk}Note` as "lowNote" | "moderateNote" | "highNote" | "veryHighNote";
    return (
      <ClimateChangeShell {...shellProps}>
        <section className="rounded-3xl glass p-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-dim">{d.heatRisk.exposureLabel}</p>
              <p className="mt-1 text-3xl font-bold" style={{ color: "var(--color-hot)" }}>{d.heat[hk]}</p>
              <p className="mt-1 max-w-md text-xs text-ink-soft">{fmt(d.heatRisk.exposureIn, { city: city.name, note: d.heat[noteKey] }, lang)}</p>
            </div>
            <div className="flex gap-5">
              <div>
                <p className="tnum text-3xl font-bold text-ink">{round(proj.hotDays.future)}<span className="ms-1 text-sm font-normal text-ink-dim">d</span></p>
                <p className="text-[11px] text-ink-soft">{d.heatRisk.hotDaysUnit} <span className="text-ink-dim">({signed(proj.hotDays.delta, 0)})</span></p>
              </div>
              <div>
                <p className="tnum text-3xl font-bold text-ink">{round(proj.tropicalNights.future)}<span className="ms-1 text-sm font-normal text-ink-dim">n</span></p>
                <p className="text-[11px] text-ink-soft">{d.heatRisk.nightsUnit} <span className="text-ink-dim">({signed(proj.tropicalNights.delta, 0)})</span></p>
              </div>
            </div>
          </div>
        </section>

        <Panel title={fmt(d.heatRisk.typicalYear, { city: city.name }, lang)}>
          <CompareBars
            tone="hot"
            d={d}
            items={[
              { label: d.metrics.hotDays, baseline: proj.hotDays.baseline, future: proj.hotDays.future, unit: " d" },
              { label: d.metrics.summerDays, baseline: proj.summerDays.baseline, future: proj.summerDays.future, unit: " d" },
              { label: d.metrics.tropicalNights, baseline: proj.tropicalNights.baseline, future: proj.tropicalNights.future, unit: " d" },
            ]}
          />
        </Panel>

        <Panel title={d.heatRisk.indicators}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <ChangeCard label={d.metrics.hotDays} sub={d.metrics.hotDaysSub} metric={proj.hotDays} unit=" d" tone="hot" models={models} format={round} d={d} />
            <ChangeCard label={d.metrics.veryHot} sub={d.metrics.veryHotSub} metric={proj.veryHotDays} unit=" d" tone="hot" models={models} format={round} d={d} />
            <ChangeCard label={d.metrics.tropicalNights} sub={d.metrics.tropicalNightsSub} metric={proj.tropicalNights} unit=" d" tone="hot" models={models} format={round} d={d} />
            {proj.humidHeatDays && <ChangeCard label={d.metrics.humidHeat} sub={d.metrics.humidHeatSub} metric={proj.humidHeatDays} unit=" d" tone="hot" models={models} format={round} d={d} />}
            <ChangeCard label={d.metrics.coolingDemand} sub={d.metrics.coolingDemandSub} metric={proj.cdd} unit="" tone="hot" models={models} pct format={round} d={d} />
            <ChangeCard label={d.metrics.frostDays} sub={d.metrics.frostDaysSub} metric={proj.frostDays} unit=" d" tone="cold" models={models} format={round} d={d} />
            <ChangeCard label={d.metrics.iceDays} sub={d.metrics.iceDaysSub} metric={proj.iceDays} unit=" d" tone="cold" models={models} format={round} d={d} />
            <ChangeCard label={d.metrics.heatingDemand} sub={d.metrics.heatingDemandSub} metric={proj.hdd} unit="" tone="cold" models={models} pct format={round} d={d} />
          </div>
        </Panel>

        <Panel title={d.heatRisk.agreeTitle}>
          <p className="mb-3 text-sm text-ink-soft">{fmt(d.heatRisk.agreeBody, { models, city: city.name, low: signed(proj.hotDays.deltaLow, 0), high: signed(proj.hotDays.deltaHigh, 0), hotDelta: signed(proj.hotDays.delta, 0) }, lang)}</p>
          <ModelRangeBar metric={proj.hotDays} unit=" d" d={d} />
        </Panel>
      </ClimateChangeShell>
    );
  }

  // rainfall-change
  const annPct = proj.annualPrecip.pctChange ?? 0;
  const direction = annPct > 3 ? d.rainfall.wetter : annPct < -3 ? d.rainfall.drier : d.rainfall.aboutSame;
  // The season whose rainfall moves furthest in EITHER direction — what the bar chart above the
  // caption actually shows, and the reason the caption can be about this city rather than about
  // seasonal shifts in general.
  const biggestShift = [...proj.seasons].sort((a, b) => Math.abs(b.precipPct ?? 0) - Math.abs(a.precipPct ?? 0))[0];
  return (
    <ClimateChangeShell {...shellProps}>
      <section className="rounded-3xl glass p-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-dim">{d.rainfall.headline}</p>
            <p className="mt-1 flex items-baseline gap-2">
              <span className="tnum text-5xl font-bold" style={{ color: annPct >= 0 ? "var(--color-info)" : "var(--color-warn)" }}>{pctStr(annPct)}</span>
              <span className="text-sm text-ink-soft">{round(proj.annualPrecip.baseline)} → {round(proj.annualPrecip.future)} mm/yr</span>
            </p>
            <p className="mt-1 text-xs text-ink-dim">{fmt(d.rainfall.directionLine, { direction, pct: Math.round(proj.annualPrecip.agreement * 100), models }, lang)}</p>
          </div>
        </div>
      </section>

      <Panel title={d.rainfall.seasonShift} aside={<span className="text-[11px] text-ink-dim">{d.ui.pctChange}</span>}>
        <SeasonPrecipBars seasons={proj.seasons} labels={labels} />
        <p className="mt-3 text-xs text-ink-soft">{fmt(d.rainfall.seasonShiftNote, { city: city.name, shiftSeason: labels[biggestShift.season], shiftPct: pctStr(biggestShift.precipPct ?? 0), annPct: pctStr(annPct) }, lang)}</p>
      </Panel>

      <Panel title={d.rainfall.indicators}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <ChangeCard label={d.metrics.annualRain} sub={d.metrics.annualRainSub} metric={proj.annualPrecip} unit=" mm" tone={annPct >= 0 ? "wet" : "dry"} models={models} pct format={round} d={d} />
          <ChangeCard label={d.metrics.heavyRain} sub={d.metrics.heavyRainSub} metric={proj.heavyRainDays} unit=" d" tone="wet" models={models} format={round} d={d} />
          <ChangeCard label={d.metrics.wetDays} sub={d.metrics.wetDaysSub} metric={proj.wetDays} unit=" d" tone="wet" models={models} format={round} d={d} />
          <ChangeCard label={d.metrics.wettestDay} sub={d.metrics.wettestDaySub} metric={proj.maxDailyPrecip} unit=" mm" tone="wet" models={models} format={round} d={d} />
          <ChangeCard label={d.metrics.warmSeasonRain} sub={fmt(d.metrics.seasonTotal, { months: labels[proj.hemisphere === "N" ? "JJA" : "DJF"] }, lang)} metric={proj.warmSeasonPrecip} unit=" mm" tone="wet" models={models} pct format={round} d={d} />
          <ChangeCard label={d.metrics.coldSeasonRain} sub={fmt(d.metrics.seasonTotal, { months: labels[proj.hemisphere === "N" ? "DJF" : "JJA"] }, lang)} metric={proj.coldSeasonPrecip} unit=" mm" tone="wet" models={models} pct format={round} d={d} />
          {proj.waterBalance && <ChangeCard label={d.metrics.waterBalance} sub={d.metrics.waterBalanceSub} metric={proj.waterBalance} unit=" mm" tone="dry" models={models} format={round} d={d} />}
          {proj.fireWeatherDays && <ChangeCard label={d.metrics.fireWeather} sub={d.metrics.fireWeatherSub} metric={proj.fireWeatherDays} unit=" d" tone="dry" models={models} format={round} d={d} />}
        </div>
      </Panel>

      <Panel title={d.rainfall.totalVsIntensity}>
        <p className="mb-3 text-sm text-ink-soft">{fmt(d.rainfall.totalVsIntensityNote, { city: city.name, base: round(proj.annualPrecip.baseline), fut: round(proj.annualPrecip.future), rxDelta: signed(proj.maxDailyPrecip.delta) }, lang)}</p>
        <CompareBars
          tone="wet"
          d={d}
          items={[
            { label: d.metrics.wetDays, baseline: proj.wetDays.baseline, future: proj.wetDays.future, unit: " d" },
            { label: d.metrics.heavyRain, baseline: proj.heavyRainDays.baseline, future: proj.heavyRainDays.future, unit: " d" },
            { label: d.metrics.wettestDay, baseline: proj.maxDailyPrecip.baseline, future: proj.maxDailyPrecip.future, unit: " mm" },
          ]}
        />
      </Panel>
    </ClimateChangeShell>
  );
}
