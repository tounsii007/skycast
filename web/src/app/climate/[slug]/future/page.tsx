import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { resolveCityLoose } from "@/lib/db/seo";
import { countryName } from "@/lib/seo/place-format";
import { getClimateProjectionCached } from "@/lib/seo/climate-projection-cached";
import { hasProjectionData } from "@/lib/climate-projection";
import { projectionMetadata, projectionLd, projectionSummary, warmingCategory } from "@/lib/seo/climate-change";
import { ClimateChangeShell, ClimateChangeFallback } from "@/components/seo/climate/ClimateChangeShell";
import { ChangeCard, WarmingStripes, TrajectoryChart, SeasonWarmingBars, Panel, signed, type Tone } from "@/components/seo/climate/ChangeUI";

export const revalidate = 604800; // 7 days — the projection itself is cached for months in Redis

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = await resolveCityLoose([slug]);
  if (!r) return { title: "Climate change — location not found" };
  const proj = await getClimateProjectionCached(r.city.lat, r.city.lon);
  return projectionMetadata("future", r.city, proj, hasProjectionData(proj));
}

const round = (v: number) => Math.round(v).toString();
const oneDp = (v: number) => v.toFixed(1);

export default async function ClimateFuturePage({ params }: Props) {
  const { slug } = await params;
  const r = await resolveCityLoose([slug]);
  if (!r) notFound();
  const { city } = r;
  const country = countryName(city.countryCode);
  const proj = await getClimateProjectionCached(city.lat, city.lon);

  const h1 = `Climate change in ${city.name} by 2050`;
  if (!hasProjectionData(proj)) {
    return <ClimateChangeFallback city={city} country={country} active="future" h1={h1} />;
  }

  const models = proj.models.length;
  const summary = projectionSummary(city.name, country, proj);
  const cat = warmingCategory(proj.meanTemp.delta);
  const precipTone: Tone = (proj.annualPrecip.pctChange ?? 0) >= 0 ? "wet" : "dry";

  const faqs = [
    { q: `Will ${city.name} get hotter by 2050?`, a: `Yes. By ${proj.futureLabel}, the annual mean temperature in ${city.name} is projected to rise by about ${signed(proj.meanTemp.delta)} °C compared with the ${proj.baselineLabel} baseline (model range ${signed(proj.meanTemp.deltaLow)} to ${signed(proj.meanTemp.deltaHigh)} °C), based on a ${models}-model climate ensemble — ${cat.label} warming.` },
    { q: `How many more hot days will ${city.name} have?`, a: `${city.name} is projected to see about ${signed(proj.hotDays.delta, 0)} hot days (above 30 °C) per year by ${proj.futureLabel}, going from roughly ${round(proj.hotDays.baseline)} to ${round(proj.hotDays.future)} a year. Tropical nights (above 20 °C) change by about ${signed(proj.tropicalNights.delta, 0)} per year.` },
    { q: `Will ${city.name} get wetter or drier?`, a: proj.annualPrecip.pctChange == null || proj.annualPrecip.pctChange === 0 ? `Annual rainfall in ${city.name} shows little net change by ${proj.futureLabel}, though the seasonal balance shifts.` : `Annual rainfall in ${city.name} is projected to change by about ${proj.annualPrecip.pctChange > 0 ? "+" : "−"}${Math.abs(proj.annualPrecip.pctChange)}% by ${proj.futureLabel} (from ~${round(proj.annualPrecip.baseline)} mm to ~${round(proj.annualPrecip.future)} mm a year).` },
    { q: `How reliable are these projections?`, a: `They come from ${models} independent high-resolution climate models. Each indicator is computed per model and the changes averaged, so single-model biases cancel; the model range on each figure shows the remaining uncertainty. Projections describe a plausible mid-century climate, not a forecast for a specific year.` },
  ];
  const ld = projectionLd("future", city, summary, faqs, ["Mean temperature change (°C)", "Hot days per year", "Tropical nights per year", "Annual precipitation change (%)"]);

  return (
    <ClimateChangeShell city={city} country={country} active="future" h1={h1} lead={summary} modelCount={models} computedAt={proj.computedAt} ld={ld} faqs={faqs}>
      {/* Headline */}
      <section className="rounded-3xl glass p-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-dim">Projected warming by {proj.futureLabel}</p>
            <p className="mt-1 flex items-baseline gap-2">
              <span className="tnum text-5xl font-bold" style={{ color: "var(--color-hot)" }}>{signed(proj.meanTemp.delta)}°C</span>
              <span className="text-sm text-ink-soft">vs {proj.baselineLabel}</span>
            </p>
            <p className="mt-1 text-xs text-ink-dim">Model range {signed(proj.meanTemp.deltaLow)}°C to {signed(proj.meanTemp.deltaHigh)}°C · {Math.round(proj.meanTemp.agreement * 100)}% of {models} models agree · {cat.label} warming</p>
          </div>
          <div className="min-w-[220px] flex-1">
            <WarmingStripes trajectory={proj.trajectory} baselineMean={proj.meanTemp.baseline} />
            <p className="mt-1 text-[10px] text-ink-dim">Each stripe = one year&rsquo;s temperature vs the baseline (blue cooler → red warmer)</p>
          </div>
        </div>
      </section>

      {/* Key indicators */}
      <Panel title={`What changes in ${city.name}`}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <ChangeCard label="Mean temperature" sub="Annual average" metric={proj.meanTemp} unit="°C" tone="hot" models={models} format={oneDp} />
          <ChangeCard label="Hot days" sub="Days above 30 °C, per year" metric={proj.hotDays} unit=" d" tone="hot" models={models} format={round} />
          <ChangeCard label="Tropical nights" sub="Nights above 20 °C, per year" metric={proj.tropicalNights} unit=" d" tone="hot" models={models} format={round} />
          <ChangeCard label="Frost days" sub="Nights below 0 °C, per year" metric={proj.frostDays} unit=" d" tone="cold" models={models} format={round} />
          <ChangeCard label="Annual rainfall" sub="Total per year" metric={proj.annualPrecip} unit=" mm" tone={precipTone} models={models} pct format={round} />
          <ChangeCard label="Cooling demand" sub="Cooling degree-days (base 18 °C)" metric={proj.cdd} unit="" tone="hot" models={models} pct format={round} />
        </div>
      </Panel>

      {/* Trajectory */}
      <Panel title="Annual temperature, 1991 → 2050" aside={<span className="text-[11px] text-ink-dim">ensemble mean</span>}>
        <TrajectoryChart
          trajectory={proj.trajectory}
          baselineMean={proj.meanTemp.baseline}
          futureMean={proj.meanTemp.future}
          baselineLabel={proj.baselineLabel}
          futureLabel={proj.futureLabel}
        />
        <p className="mt-2 text-xs text-ink-soft">
          Dashed lines mark the {proj.baselineLabel} baseline mean ({oneDp(proj.meanTemp.baseline)}°C) and the {proj.futureLabel} projected mean ({oneDp(proj.meanTemp.future)}°C). The 2021–2030 decade is
          omitted so the comparison is a clean baseline-vs-future contrast.
        </p>
      </Panel>

      {/* Seasonal warming */}
      <Panel title="Which season warms most" aside={<span className="text-[11px] text-ink-dim">°C change</span>}>
        <SeasonWarmingBars seasons={proj.seasons} />
      </Panel>
    </ClimateChangeShell>
  );
}
