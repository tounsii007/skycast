import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { resolveCityLoose } from "@/lib/db/seo";
import { countryName } from "@/lib/seo/place-format";
import { getClimateProjectionCached } from "@/lib/seo/climate-projection-cached";
import { hasProjectionData } from "@/lib/climate-projection";
import { projectionMetadata, projectionLd } from "@/lib/seo/climate-change";
import { ClimateChangeShell, ClimateChangeFallback } from "@/components/seo/climate/ClimateChangeShell";
import { ChangeCard, SeasonPrecipBars, CompareBars, Panel, signed, type Tone } from "@/components/seo/climate/ChangeUI";

export const revalidate = 604800;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = await resolveCityLoose([slug]);
  if (!r) return { title: "Rainfall change — location not found" };
  const proj = await getClimateProjectionCached(r.city.lat, r.city.lon);
  return projectionMetadata("rainfall-change", r.city, proj, hasProjectionData(proj));
}

const round = (v: number) => Math.round(v).toString();

export default async function RainfallChangePage({ params }: Props) {
  const { slug } = await params;
  const r = await resolveCityLoose([slug]);
  if (!r) notFound();
  const { city } = r;
  const country = countryName(city.countryCode);
  const proj = await getClimateProjectionCached(city.lat, city.lon);

  const h1 = `Will ${city.name} get wetter or drier?`;
  if (!hasProjectionData(proj)) return <ClimateChangeFallback city={city} country={country} active="rainfall-change" h1={h1} />;

  const models = proj.models.length;
  const annPct = proj.annualPrecip.pctChange ?? 0;
  const direction = annPct > 3 ? "wetter" : annPct < -3 ? "drier" : "about as wet overall";
  const precipTone: Tone = annPct >= 0 ? "wet" : "dry";
  const heavyPct = proj.heavyRainDays.pctChange;
  const lead = `By ${proj.futureLabel}, ${city.name}, ${country} is projected to become ${direction}: annual rainfall changes by about ${annPct > 0 ? "+" : ""}${annPct}% (${round(proj.annualPrecip.baseline)} → ${round(proj.annualPrecip.future)} mm/yr), while heavy-downpour days change by ${signed(proj.heavyRainDays.delta, 0)} per year. The seasonal balance shifts even where the annual total barely moves. Based on a ${models}-model ensemble.`;

  const faqs = [
    { q: `Will ${city.name} get wetter or drier by 2050?`, a: annPct === 0 ? `Annual rainfall in ${city.name} shows little net change by ${proj.futureLabel}, but the seasonal distribution shifts.` : `${city.name} is projected to become ${direction} — annual rainfall changes by about ${annPct > 0 ? "+" : ""}${annPct}% by ${proj.futureLabel}, from roughly ${round(proj.annualPrecip.baseline)} mm to ${round(proj.annualPrecip.future)} mm a year (model range ${signed(proj.annualPrecip.deltaLow, 0)} to ${signed(proj.annualPrecip.deltaHigh, 0)} mm).` },
    { q: `Will heavy rain increase in ${city.name}?`, a: `Heavy-rain days (20 mm or more) are projected to change by about ${signed(proj.heavyRainDays.delta, 0)} per year${heavyPct != null ? ` (${heavyPct > 0 ? "+" : "−"}${Math.abs(heavyPct)}%)` : ""}, and the wettest single day of the year by ${signed(proj.maxDailyPrecip.delta)} mm — a warmer atmosphere holds more moisture, so downpours tend to intensify even where annual totals are flat.` },
    { q: `How does rainfall shift by season in ${city.name}?`, a: `${proj.seasons.map((s) => `${s.season} ${s.precipPct == null ? "~0" : (s.precipPct > 0 ? "+" : "") + s.precipPct}%`).join(", ")} — the projected change in each season's total precipitation by ${proj.futureLabel}.` },
    { q: `Does less rain mean drought risk?`, a: `Lower totals combined with more heat raise evaporation and dry-spell risk; higher heavy-rain days raise flash-flood risk. Both can rise together as rainfall concentrates into fewer, heavier events — which is why seasonal and intensity metrics matter as much as the annual total.` },
  ];
  const ld = projectionLd("rainfall-change", city, lead, faqs, ["Annual precipitation change (%)", "Seasonal precipitation change (%)", "Heavy-rain days per year", "Wettest-day precipitation (mm)"]);

  return (
    <ClimateChangeShell city={city} country={country} active="rainfall-change" h1={h1} lead={lead} modelCount={models} computedAt={proj.computedAt} ld={ld} faqs={faqs}>
      <section className="rounded-3xl glass p-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-dim">Annual rainfall by {proj.futureLabel}</p>
            <p className="mt-1 flex items-baseline gap-2">
              <span className="tnum text-5xl font-bold" style={{ color: annPct >= 0 ? "var(--color-info)" : "var(--color-warn)" }}>{annPct > 0 ? "+" : ""}{annPct}%</span>
              <span className="text-sm text-ink-soft">{round(proj.annualPrecip.baseline)} → {round(proj.annualPrecip.future)} mm/yr</span>
            </p>
            <p className="mt-1 text-xs text-ink-dim capitalize">{direction} · {Math.round(proj.annualPrecip.agreement * 100)}% of {models} models agree on the direction</p>
          </div>
        </div>
      </section>

      <Panel title="Seasonal rainfall shift" aside={<span className="text-[11px] text-ink-dim">% change</span>}>
        <SeasonPrecipBars seasons={proj.seasons} />
        <p className="mt-3 max-w-3xl text-xs text-ink-soft">Blue = wetter, amber = drier. A shift toward wetter winters and drier summers (or the reverse) reshapes water supply and drought risk even when the annual total looks unchanged.</p>
      </Panel>

      <Panel title="Rainfall & intensity indicators">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <ChangeCard label="Annual rainfall" sub="Total per year" metric={proj.annualPrecip} unit=" mm" tone={precipTone} models={models} pct format={round} />
          <ChangeCard label="Heavy-rain days" sub="Days with ≥ 20 mm, per year" metric={proj.heavyRainDays} unit=" d" tone="wet" models={models} format={round} />
          <ChangeCard label="Wet days" sub="Days with ≥ 1 mm, per year" metric={proj.wetDays} unit=" d" tone="wet" models={models} format={round} />
          <ChangeCard label="Wettest day" sub="Annual max 1-day rainfall (Rx1day)" metric={proj.maxDailyPrecip} unit=" mm" tone="wet" models={models} format={round} />
          <ChangeCard label="Warm-season rain" sub={`${proj.hemisphere === "N" ? "Jun–Aug" : "Dec–Feb"} total`} metric={proj.warmSeasonPrecip} unit=" mm" tone="wet" models={models} pct format={round} />
          <ChangeCard label="Cold-season rain" sub={`${proj.hemisphere === "N" ? "Dec–Feb" : "Jun–Aug"} total`} metric={proj.coldSeasonPrecip} unit=" mm" tone="wet" models={models} pct format={round} />
        </div>
      </Panel>

      <Panel title="Total vs intensity">
        <p className="mb-3 max-w-3xl text-sm text-ink-soft">
          Even when the yearly total barely moves, rain can fall in fewer, heavier bursts. Comparing the typical year now and mid-century:
        </p>
        <CompareBars
          tone="wet"
          items={[
            { label: "Wet days (≥ 1 mm)", baseline: proj.wetDays.baseline, future: proj.wetDays.future, unit: " d" },
            { label: "Heavy-rain days (≥ 20 mm)", baseline: proj.heavyRainDays.baseline, future: proj.heavyRainDays.future, unit: " d" },
            { label: "Wettest day (mm)", baseline: proj.maxDailyPrecip.baseline, future: proj.maxDailyPrecip.future, unit: " mm" },
          ]}
        />
      </Panel>
    </ClimateChangeShell>
  );
}
