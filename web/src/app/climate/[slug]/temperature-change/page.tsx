import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { resolveCityLoose } from "@/lib/db/seo";
import { countryName } from "@/lib/seo/place-format";
import { getClimateProjectionCached } from "@/lib/seo/climate-projection-cached";
import { hasProjectionData } from "@/lib/climate-projection";
import { projectionMetadata, projectionLd, warmingCategory } from "@/lib/seo/climate-change";
import { ClimateChangeShell, ClimateChangeFallback } from "@/components/seo/climate/ClimateChangeShell";
import { WarmingStripes, TrajectoryChart, SeasonWarmingBars, ModelRangeBar, ChangeCard, Panel, signed } from "@/components/seo/climate/ChangeUI";

export const revalidate = 604800;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = await resolveCityLoose([slug]);
  if (!r) return { title: "Temperature change — location not found" };
  const proj = await getClimateProjectionCached(r.city.lat, r.city.lon);
  return projectionMetadata("temperature-change", r.city, proj, hasProjectionData(proj));
}

const SEASON_NAME: Record<string, string> = { DJF: "Winter (Dec–Feb)", MAM: "Spring (Mar–May)", JJA: "Summer (Jun–Aug)", SON: "Autumn (Sep–Nov)" };
const oneDp = (v: number) => v.toFixed(1);
const round = (v: number) => Math.round(v).toString();

export default async function TemperatureChangePage({ params }: Props) {
  const { slug } = await params;
  const r = await resolveCityLoose([slug]);
  if (!r) notFound();
  const { city } = r;
  const country = countryName(city.countryCode);
  const proj = await getClimateProjectionCached(city.lat, city.lon);

  const h1 = `How much warmer will ${city.name} get?`;
  if (!hasProjectionData(proj)) return <ClimateChangeFallback city={city} country={country} active="temperature-change" h1={h1} />;

  const models = proj.models.length;
  const cat = warmingCategory(proj.meanTemp.delta);
  const warmest = [...proj.seasons].sort((a, b) => b.tempDelta - a.tempDelta)[0];
  const lead = `By ${proj.futureLabel}, ${city.name}, ${country} is projected to be about ${signed(proj.meanTemp.delta)} °C warmer than the ${proj.baselineLabel} baseline — ${cat.label} warming, with the strongest rise in ${SEASON_NAME[warmest.season].toLowerCase()}. Based on a ${models}-model climate ensemble.`;

  const faqs = [
    { q: `How much warmer will ${city.name} be by 2050?`, a: `The annual mean temperature in ${city.name} is projected to rise by about ${signed(proj.meanTemp.delta)} °C by ${proj.futureLabel} versus the ${proj.baselineLabel} baseline, with a model range of ${signed(proj.meanTemp.deltaLow)} to ${signed(proj.meanTemp.deltaHigh)} °C across the ${models} models.` },
    { q: `Which season warms the most in ${city.name}?`, a: `${SEASON_NAME[warmest.season]} shows the largest projected warming — about ${signed(warmest.tempDelta)} °C — going from roughly ${oneDp(warmest.tempBaseline)} °C to ${oneDp(warmest.tempFuture)} °C.` },
    { q: `What does the warming mean for ${city.name}?`, a: `Warmer years bring more hot days (${signed(proj.hotDays.delta, 0)} per year, above 30 °C) and fewer frost nights (${signed(proj.frostDays.delta, 0)} per year, below 0 °C) by mid-century.` },
    { q: `Are these numbers a forecast?`, a: `No — they are climate projections: the plausible average climate of the 2031–2050 period, from an ensemble of ${models} models, not a prediction for any single year. Individual years will still vary around this trend.` },
  ];
  const ld = projectionLd("temperature-change", city, lead, faqs, ["Annual mean temperature change (°C)", "Seasonal temperature change (°C)"]);

  return (
    <ClimateChangeShell city={city} country={country} active="temperature-change" h1={h1} lead={lead} modelCount={models} computedAt={proj.computedAt} ld={ld} faqs={faqs}>
      <section className="rounded-3xl glass p-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-dim">Annual warming by {proj.futureLabel}</p>
            <p className="mt-1 flex items-baseline gap-2">
              <span className="tnum text-5xl font-bold" style={{ color: "var(--color-hot)" }}>{signed(proj.meanTemp.delta)}°C</span>
              <span className="text-sm text-ink-soft">{oneDp(proj.meanTemp.baseline)}° → {oneDp(proj.meanTemp.future)}°</span>
            </p>
            <p className="mt-1 text-xs text-ink-dim">{Math.round(proj.meanTemp.agreement * 100)}% of {models} models agree · {cat.label} warming</p>
          </div>
          <div className="min-w-[220px] flex-1">
            <WarmingStripes trajectory={proj.trajectory} baselineMean={proj.meanTemp.baseline} />
            <p className="mt-1 text-[10px] text-ink-dim">Each stripe = one year vs the {proj.baselineLabel} mean</p>
          </div>
        </div>
      </section>

      <Panel title="Annual temperature, 1991 → 2050" aside={<span className="text-[11px] text-ink-dim">ensemble mean</span>}>
        <TrajectoryChart trajectory={proj.trajectory} baselineMean={proj.meanTemp.baseline} futureMean={proj.meanTemp.future} baselineLabel={proj.baselineLabel} futureLabel={proj.futureLabel} />
      </Panel>

      <Panel title="Warming by season" aside={<span className="text-[11px] text-ink-dim">°C change</span>}>
        <SeasonWarmingBars seasons={proj.seasons} />
        <dl className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {proj.seasons.map((s) => (
            <div key={s.season} className="inset-surface rounded-2xl p-3">
              <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{SEASON_NAME[s.season].split(" ")[0]}</dt>
              <dd className="tnum mt-0.5 text-lg font-bold text-ink">{signed(s.tempDelta)}°</dd>
              <dd className="tnum text-[11px] text-ink-soft">{oneDp(s.tempBaseline)}° → {oneDp(s.tempFuture)}°</dd>
            </div>
          ))}
        </dl>
      </Panel>

      <Panel title="How much do the models agree?">
        <p className="mb-3 max-w-3xl text-sm text-ink-soft">
          The projected warming for {city.name} spans {signed(proj.meanTemp.deltaLow)} °C to {signed(proj.meanTemp.deltaHigh)} °C across the individual models. The bar shows that range with the ensemble mean marked.
        </p>
        <ModelRangeBar metric={proj.meanTemp} unit="°C" />
      </Panel>

      <Panel title="What the warming brings">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <ChangeCard label="Hot days" sub="Days above 30 °C, per year" metric={proj.hotDays} unit=" d" tone="hot" models={models} format={round} />
          <ChangeCard label="Summer days" sub="Days above 25 °C, per year" metric={proj.summerDays} unit=" d" tone="hot" models={models} format={round} />
          <ChangeCard label="Frost days" sub="Nights below 0 °C, per year" metric={proj.frostDays} unit=" d" tone="cold" models={models} format={round} />
        </div>
      </Panel>
    </ClimateChangeShell>
  );
}
