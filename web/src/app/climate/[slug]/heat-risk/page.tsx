import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { resolveCityLoose } from "@/lib/db/seo";
import { countryName } from "@/lib/seo/place-format";
import { getClimateProjectionCached } from "@/lib/seo/climate-projection-cached";
import { hasProjectionData } from "@/lib/climate-projection";
import { projectionMetadata, projectionLd } from "@/lib/seo/climate-change";
import { ClimateChangeShell, ClimateChangeFallback } from "@/components/seo/climate/ClimateChangeShell";
import { ChangeCard, CompareBars, ModelRangeBar, Panel, signed } from "@/components/seo/climate/ChangeUI";

export const revalidate = 604800;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = await resolveCityLoose([slug]);
  if (!r) return { title: "Heat risk — location not found" };
  const proj = await getClimateProjectionCached(r.city.lat, r.city.lon);
  return projectionMetadata("heat-risk", r.city, proj, hasProjectionData(proj));
}

const round = (v: number) => Math.round(v).toString();

/** A plain-language heat-exposure class from the projected hot-day + tropical-night load. */
function heatClass(hotDays: number, tropicalNights: number): { label: string; note: string } {
  const score = hotDays + tropicalNights * 1.5;
  if (score < 10) return { label: "low", note: "extreme heat stays rare" };
  if (score < 30) return { label: "moderate", note: "hot spells become a regular feature of summer" };
  if (score < 70) return { label: "high", note: "prolonged heat and warm nights are expected most summers" };
  return { label: "very high", note: "sustained extreme heat and frequent tropical nights" };
}

export default async function HeatRiskPage({ params }: Props) {
  const { slug } = await params;
  const r = await resolveCityLoose([slug]);
  if (!r) notFound();
  const { city } = r;
  const country = countryName(city.countryCode);
  const proj = await getClimateProjectionCached(city.lat, city.lon);

  const h1 = `Future heat risk in ${city.name}`;
  if (!hasProjectionData(proj)) return <ClimateChangeFallback city={city} country={country} active="heat-risk" h1={h1} />;

  const models = proj.models.length;
  const cls = heatClass(proj.hotDays.future, proj.tropicalNights.future);
  const cddPct = proj.cdd.pctChange;
  const lead = `By ${proj.futureLabel}, ${city.name}, ${country} is projected to see about ${round(proj.hotDays.future)} hot days (above 30 °C) and ${round(proj.tropicalNights.future)} tropical nights (above 20 °C) a year — up from ${round(proj.hotDays.baseline)} and ${round(proj.tropicalNights.baseline)} in the ${proj.baselineLabel} baseline. Projected heat exposure: ${cls.label}. Based on a ${models}-model ensemble.`;

  const faqs = [
    { q: `How many hot days will ${city.name} have by 2050?`, a: `${city.name} is projected to reach about ${round(proj.hotDays.future)} hot days a year (above 30 °C) by ${proj.futureLabel}, up from ${round(proj.hotDays.baseline)} in the ${proj.baselineLabel} baseline — a change of ${signed(proj.hotDays.delta, 0)} per year (model range ${signed(proj.hotDays.deltaLow, 0)} to ${signed(proj.hotDays.deltaHigh, 0)}).` },
    { q: `Will nights get hotter in ${city.name}?`, a: `Yes. Tropical nights (staying above 20 °C) are projected to change by about ${signed(proj.tropicalNights.delta, 0)} per year, from ${round(proj.tropicalNights.baseline)} to ${round(proj.tropicalNights.future)} — warm nights give the body less chance to recover during heatwaves.` },
    ...(cddPct != null ? [{ q: `Will cooling and air-conditioning demand rise in ${city.name}?`, a: `Cooling degree-days — a proxy for air-conditioning demand — are projected to change by about ${cddPct > 0 ? "+" : "−"}${Math.abs(cddPct)}% by ${proj.futureLabel}, while heating demand falls (${proj.hdd.pctChange != null ? (proj.hdd.pctChange > 0 ? "+" : "−") + Math.abs(proj.hdd.pctChange) + "%" : "lower"} heating degree-days).` }] : []),
    { q: `Is ${city.name} getting less cold too?`, a: `Yes — frost nights change by about ${signed(proj.frostDays.delta, 0)} per year and ice days (staying below 0 °C) by ${signed(proj.iceDays.delta, 0)}, so winters ease as summers intensify.` },
  ];
  const ld = projectionLd("heat-risk", city, lead, faqs, ["Hot days per year", "Tropical nights per year", "Cooling degree-days change (%)"]);

  return (
    <ClimateChangeShell city={city} country={country} active="heat-risk" h1={h1} lead={lead} modelCount={models} computedAt={proj.computedAt} ld={ld} faqs={faqs}>
      <section className="rounded-3xl glass p-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-dim">Projected heat exposure by {proj.futureLabel}</p>
            <p className="mt-1 text-3xl font-bold capitalize" style={{ color: "var(--color-hot)" }}>{cls.label}</p>
            <p className="mt-1 max-w-md text-xs text-ink-soft">In {city.name}, {cls.note}.</p>
          </div>
          <div className="flex gap-5">
            <div>
              <p className="tnum text-3xl font-bold text-ink">{round(proj.hotDays.future)}<span className="ml-1 text-sm font-normal text-ink-dim">d</span></p>
              <p className="text-[11px] text-ink-soft">hot days / yr <span className="text-ink-dim">({signed(proj.hotDays.delta, 0)})</span></p>
            </div>
            <div>
              <p className="tnum text-3xl font-bold text-ink">{round(proj.tropicalNights.future)}<span className="ml-1 text-sm font-normal text-ink-dim">n</span></p>
              <p className="text-[11px] text-ink-soft">tropical nights / yr <span className="text-ink-dim">({signed(proj.tropicalNights.delta, 0)})</span></p>
            </div>
          </div>
        </div>
      </section>

      <Panel title={`A typical year in ${city.name}: now vs mid-century`}>
        <CompareBars
          tone="hot"
          items={[
            { label: "Hot days (≥ 30 °C)", baseline: proj.hotDays.baseline, future: proj.hotDays.future, unit: " d" },
            { label: "Summer days (≥ 25 °C)", baseline: proj.summerDays.baseline, future: proj.summerDays.future, unit: " d" },
            { label: "Tropical nights (≥ 20 °C)", baseline: proj.tropicalNights.baseline, future: proj.tropicalNights.future, unit: " d" },
          ]}
        />
      </Panel>

      <Panel title="Heat & cold indicators">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <ChangeCard label="Hot days" sub="Days above 30 °C, per year" metric={proj.hotDays} unit=" d" tone="hot" models={models} format={round} />
          <ChangeCard label="Tropical nights" sub="Nights above 20 °C, per year" metric={proj.tropicalNights} unit=" d" tone="hot" models={models} format={round} />
          <ChangeCard label="Cooling demand" sub="Cooling degree-days (base 18 °C)" metric={proj.cdd} unit="" tone="hot" models={models} pct format={round} />
          <ChangeCard label="Frost days" sub="Nights below 0 °C, per year" metric={proj.frostDays} unit=" d" tone="cold" models={models} format={round} />
          <ChangeCard label="Ice days" sub="Days below 0 °C, per year" metric={proj.iceDays} unit=" d" tone="cold" models={models} format={round} />
          <ChangeCard label="Heating demand" sub="Heating degree-days (base 18 °C)" metric={proj.hdd} unit="" tone="cold" models={models} pct format={round} />
        </div>
      </Panel>

      <Panel title="How much do the models agree on hot days?">
        <p className="mb-3 max-w-3xl text-sm text-ink-soft">
          Across the {models} models, the change in hot days per year spans {signed(proj.hotDays.deltaLow, 0)} to {signed(proj.hotDays.deltaHigh, 0)}. The bar shows that spread with the ensemble mean marked.
        </p>
        <ModelRangeBar metric={proj.hotDays} unit=" d" />
      </Panel>
    </ClimateChangeShell>
  );
}
