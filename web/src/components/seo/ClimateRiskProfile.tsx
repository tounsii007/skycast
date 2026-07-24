// Shared server-rendered body of a city climate-risk profile. Used by the per-city page
// (/climate-risk/[slug]) and available to the localized twin. Renders fully in SSR HTML —
// no client JS — so the warming-stripes hero, every figure and the diverging risk bars are
// crawlable. Data: multi-model CMIP6 consensus (see climate-projection-server).
import Link from "next/link";
import type { City } from "@/lib/world-cities";
import { countryName, cityPath, citySlug } from "@/lib/seo/place-format";
import { trendDirection, trendMagnitude, type RiskMetric } from "@/lib/climate-projection";
import type { ClimateRiskBrief } from "@/lib/climate-projection-server";
import { METRIC_META, METRIC_GROUPS, TREND_PHRASE, TREND_WORD, riskColor, senseBadge, stripeColor } from "@/lib/seo/climate-risk-labels";
import { trailLd, placeLd, webPageLd, faqLd, datasetLd, jsonLdScript } from "@/lib/seo/jsonld";
import { FaqList } from "@/components/seo/FaqList";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { SetPagePlace } from "@/components/seo/SetPagePlace";

const signed = (n: number, digits = 0) => `${n >= 0 ? "+" : "−"}${Math.abs(n).toFixed(digits)}`;

/** Build the FAQ shown on the page — kept in sync with the FAQ JSON-LD (same array). */
export function climateRiskFaqs(city: City, country: string, brief: ClimateRiskBrief) {
  const byKey = new Map(brief.metrics.map((m) => [m.key, m]));
  const heat = byKey.get("heat");
  const trop = byKey.get("tropicalNights");
  const cooling = byKey.get("cooling");
  const modelText = brief.models.length > 1 ? `a ${brief.models.length}-model CMIP6 consensus` : `the ${brief.model} climate model`;
  return [
    { q: `How much will ${city.name} warm by 2050?`, a: `Downscaled CMIP6 projections put the annual-mean warming of ${city.name} at about ${signed(brief.warming, 1)}°C between the ${brief.baselinePeriod.start}–${brief.baselinePeriod.end} baseline and the ${brief.futurePeriod.start}–${brief.futurePeriod.end} period, from ${modelText}.` },
    ...(heat ? [{ q: `Will ${city.name} get more hot days?`, a: `Hot days (daily maximum of 30 °C or more) are projected to go from about ${METRIC_META.heat.fmt(heat.baseline)} a year in the baseline to ${METRIC_META.heat.fmt(heat.future)} by mid-century — ${TREND_WORD[heat.trend]}.` }] : []),
    ...(trop ? [{ q: `Are tropical nights increasing in ${city.name}?`, a: `Tropical nights (when the temperature stays at 20 °C or above) shift from about ${METRIC_META.tropicalNights.fmt(trop.baseline)} to ${METRIC_META.tropicalNights.fmt(trop.future)} a year — ${TREND_WORD[trop.trend]} — which matters for sleep, health and night-time cooling.` }] : []),
    ...(cooling ? [{ q: `How does cooling energy demand change in ${city.name}?`, a: `Cooling degree-days (a proxy for air-conditioning demand) move from about ${METRIC_META.cooling.fmt(cooling.baseline)} to ${METRIC_META.cooling.fmt(cooling.future)} — ${TREND_WORD[cooling.trend]} — while heating demand falls.` }] : []),
    { q: `Where does this climate-risk data come from?`, a: `It compares two 30-year windows from Open-Meteo's downscaled CMIP6 climate API (${modelText}, ~20 km resolution): a ${brief.baselinePeriod.start}–${brief.baselinePeriod.end} baseline and a ${brief.futurePeriod.start}–${brief.futurePeriod.end} projection. Indicators follow standard ETCCDI threshold-day and WMO degree-day definitions.` },
  ];
}

export function ClimateRiskProfile({ city, slug, brief }: { city: City; slug: string; brief: ClimateRiskBrief }) {
  const country = countryName(city.countryCode);
  const byKey = new Map(brief.metrics.map((m) => [m.key, m]));
  const warming = brief.warming;
  const nModels = brief.models.length;
  const grid = brief.metrics.filter((m) => m.key !== "meanTemp");

  // Risk summary — how many indicators read as a rising hazard vs easing.
  const nAdverse = grid.filter((m) => m.sense === "adverse").length;
  const nBenign = grid.filter((m) => m.sense === "benign").length;

  const movers = grid
    .filter((m) => trendMagnitude(m.trend) >= 2)
    .sort((a, b) => trendMagnitude(b.trend) - trendMagnitude(a.trend))
    .slice(0, 3)
    .map((m) => `${METRIC_META[m.key].label.toLowerCase()} ${TREND_WORD[m.trend]}`);
  const modelPhrase = nModels > 1 ? `a ${nModels}-model regional-climate consensus` : `the ${brief.model} regional climate model`;
  const summary =
    `By 2050, the climate of ${city.name}, ${country} is projected to warm by about ${signed(warming, 1)}°C in the annual mean, ` +
    `comparing a ${brief.baselinePeriod.start}–${brief.baselinePeriod.end} baseline with a ${brief.futurePeriod.start}–${brief.futurePeriod.end} projection from ${modelPhrase}. ` +
    (movers.length ? `The clearest shifts: ${movers.join(", ")}.` : "");

  const faqs = climateRiskFaqs(city, country, brief);
  const ld = jsonLdScript([
    trailLd([{ name: "Home", url: "/" }, { name: city.name, url: cityPath(city) }, { name: "Climate risk", url: `/climate-risk/${citySlug(city)}` }]),
    placeLd(city),
    webPageLd({ path: `/climate-risk/${citySlug(city)}`, name: `${city.name} climate risk to 2050`, dateModified: new Date().toISOString(), inLanguage: "en" }),
    datasetLd({
      name: `${city.name} climate-change risk indicators to 2050`,
      description: `Projected change in heat, tropical nights, frost, precipitation, drought, heavy rain, cooling and heating demand, growing season and soil moisture for ${city.name}, ${country}, from downscaled CMIP6 climate models (${brief.model}).`,
      path: `/climate-risk/${citySlug(city)}`,
      temporalCoverage: `${brief.baselinePeriod.start}/${brief.futurePeriod.end}`,
      spatialPlace: `${city.name}, ${country}`,
      variables: ["Hot days (≥30°C)", "Tropical nights (≥20°C)", "Frost days", "Precipitation (mm)", "Consecutive dry days", "Heavy-rain days (≥20mm)", "Cooling degree-days", "Heating degree-days", "Growing-season length", "Topsoil moisture"],
      dateModified: new Date().toISOString(),
    }),
    faqLd(faqs),
  ]);

  return (
    <div className="space-y-5 pb-6">
      <SetPagePlace name={city.name} countryCode={city.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-ink">Home</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href={cityPath(city)} className="transition hover:text-ink">{city.name}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">Climate risk</span>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Climate risk profile — {city.name}, {country}</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{summary}</p>
      </header>

      <WarmingHero brief={brief} nAdverse={nAdverse} nBenign={nBenign} cityName={city.name} />

      {/* Grouped risk indicators */}
      {METRIC_GROUPS.map((group) => {
        const items = group.keys.map((k) => byKey.get(k)).filter((m): m is RiskMetric => !!m);
        if (items.length === 0) return null;
        return (
          <section key={group.title} className="rounded-3xl glass p-5" aria-label={group.title}>
            <h2 className="text-sm font-semibold text-ink">{group.title}</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {items.map((m) => (
                <MetricCard key={m.key} m={m} nModels={nModels} />
              ))}
            </div>
          </section>
        );
      })}

      <section className="rounded-3xl glass p-5" aria-label="How this is calculated">
        <h2 className="text-sm font-semibold text-ink">How these figures are calculated</h2>
        <p className="mt-1 max-w-3xl text-sm text-ink-soft">
          Two 30-year windows are pulled for {city.name} from Open-Meteo&rsquo;s downscaled CMIP6 climate models{nModels > 1 ? ` (${brief.models.join(", ")})` : ` (${brief.model})`}, at about 20&#8201;km resolution: a {brief.baselinePeriod.start}&ndash;{brief.baselinePeriod.end} baseline and a {brief.futurePeriod.start}&ndash;{brief.futurePeriod.end}{" "}projection. Each indicator is computed per year and averaged over its window{nModels > 1 ? ", then averaged across the models to a consensus" : ""}{" "}— the threshold-day counts follow the standard ETCCDI definitions (a &ldquo;hot day&rdquo; is a daily maximum of 30&#8201;°C or more; a &ldquo;tropical night&rdquo; a daily minimum of 20&#8201;°C or more), and cooling / heating demand use degree-days about an 18&#8201;°C base. A climate projection is a plausible scenario, not a forecast: treat the direction and relative strength of each shift as the signal, not the exact figure.
        </p>
      </section>

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">More for {city.name}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={cityPath(city)} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Weather forecast</Link>
          <Link href={`/climate/${slug}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Climate averages</Link>
          <Link href={`/best-time-to-visit/${slug}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Best time to visit</Link>
        </div>
      </section>

      <AdInArticle />
      <FaqList faqs={faqs} />
      <AdBanner />
      <AdMobileBanner />
      <Link href="/about" className="block px-1 text-[11px] text-ink-dim transition hover:text-ink-soft">Climate-change indicators from downscaled CMIP6 models · Data: Open-Meteo climate API.</Link>
    </div>
  );
}

/** Hero: the warming-stripes band (Ed-Hawkins style) + headline warming + risk-summary chips. */
function WarmingHero({ brief, nAdverse, nBenign, cityName }: { brief: ClimateRiskBrief; nAdverse: number; nBenign: number; cityName: string }) {
  const stripes = brief.stripes;
  const baselineStripes = stripes.filter((s) => s.year <= brief.baselinePeriod.end);
  const baseMean = baselineStripes.length ? baselineStripes.reduce((a, s) => a + s.temp, 0) / baselineStripes.length : 0;
  const meanTemp = brief.metrics.find((m) => m.key === "meanTemp");

  return (
    <section className="overflow-hidden rounded-3xl glass" aria-label="Warming to 2050">
      {stripes.length > 4 && (
        <div>
          <div className="flex h-24 w-full" role="img" aria-label={`Annual mean temperature for ${cityName}, ${stripes[0].year} to ${stripes.at(-1)!.year}, cool blue to warm red`}>
            {stripes.map((s) => (
              <div key={s.year} className="h-full flex-1" style={{ backgroundColor: stripeColor(s.temp - baseMean) }} title={`${s.year}: ${s.temp.toFixed(1)}°C`} />
            ))}
          </div>
          <div className="flex justify-between px-4 pt-1.5 text-[10px] text-ink-dim">
            <span>{stripes[0].year}</span>
            <span className="uppercase tracking-wide">Annual mean temperature · warming stripes</span>
            <span>{stripes.at(-1)!.year}</span>
          </div>
        </div>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4 p-5">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-ink-dim">Projected warming by {brief.futurePeriod.end + 1}</div>
          <div className="tnum mt-1 text-4xl font-bold tracking-tight" style={{ color: meanTemp ? riskColor(meanTemp) : "#e2593d" }}>
            {signed(brief.warming, 1)}°C
          </div>
          <div className="mt-1 text-xs text-ink-soft">
            annual mean, {brief.baselinePeriod.start}–{brief.baselinePeriod.end} → {brief.futurePeriod.start}–{brief.futurePeriod.end}
            {brief.models.length > 1 && <span className="ml-1 text-ink-dim">· {brief.models.length}-model consensus</span>}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {nAdverse > 0 && (
            <span className="rounded-full bg-rose-500/15 px-3 py-1 text-xs font-semibold text-rose-300 ring-1 ring-rose-400/25">{nAdverse} rising {nAdverse === 1 ? "hazard" : "hazards"}</span>
          )}
          {nBenign > 0 && (
            <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/25">{nBenign} easing</span>
          )}
        </div>
      </div>
    </section>
  );
}

/** One risk indicator: baseline → future values, a diverging strength bar, sense badge and
 *  (for the ensemble) a model-agreement confidence dot row. */
function MetricCard({ m, nModels }: { m: RiskMetric; nModels: number }) {
  const meta = METRIC_META[m.key];
  const color = riskColor(m);
  const badge = senseBadge(m.sense);
  const dir = trendDirection(m.trend);
  const mag = trendMagnitude(m.trend); // 0..4
  const pct = (mag / 4) * 50; // half-track for the strongest shift
  const agreeN = m.agreement != null ? Math.round(m.agreement * nModels) : null;

  return (
    <div className="inset-surface rounded-2xl p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-ink">{meta.label}</div>
          <div className="text-[11px] text-ink-dim">{meta.sub}</div>
        </div>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ${badge.cls}`}>{badge.label}</span>
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span className="tnum text-lg font-bold text-ink" style={{ color }}>{meta.fmt(m.future)}</span>
        <span className="text-[11px] text-ink-dim">from {meta.fmt(m.baseline)}</span>
        {m.deltaPct != null && Math.abs(m.deltaPct) >= 1 && (
          <span className="tnum ml-auto text-[11px] font-medium" style={{ color }}>{signed(m.deltaPct, 0)}%</span>
        )}
      </div>

      {/* Diverging strength bar: centre line, fill grows left (falling) or right (rising). */}
      <div className="relative mt-2.5 h-2 rounded-full bg-white/5" role="img" aria-label={`${meta.label}: ${TREND_PHRASE[m.trend]}`}>
        <div className="absolute inset-y-0 left-1/2 w-px bg-white/25" />
        <div
          className="absolute inset-y-0 rounded-full"
          style={{ backgroundColor: color, width: `${pct}%`, left: dir >= 0 ? "50%" : undefined, right: dir < 0 ? "50%" : undefined }}
        />
      </div>

      <div className="mt-1.5 flex items-center justify-between gap-2">
        <span className="text-[11px] capitalize text-ink-soft">{TREND_PHRASE[m.trend]}</span>
        {agreeN != null && nModels > 1 && (
          <span className="flex items-center gap-1 text-[10px] text-ink-dim" title={`${agreeN} of ${nModels} models agree on the direction`}>
            <span className="flex gap-0.5" aria-hidden>
              {Array.from({ length: nModels }).map((_, i) => (
                <span key={i} className={`h-1.5 w-1.5 rounded-full ${i < agreeN ? "bg-ink-soft" : "bg-white/15"}`} />
              ))}
            </span>
            {agreeN}/{nModels}
          </span>
        )}
      </div>
    </div>
  );
}
