// Static, server-rendered "how to read this" guide for the index hubs (air-quality / pollen /
// climate). Pure SSR prose + reference tables — NO client code, NO live data — so every word is
// crawlable. It gives each hub a substantive, view-DISTINCT body (scale bands, what each metric
// means, data provenance, health guidance) on top of the shared ViewIntro/ViewFaq, lifting the
// hubs out of the "thin ~250-word template" tier. English (the hubs are self-canonical /en);
// localize later alongside view-seo, consistent with the other hub copy.

type HubView = "air-quality" | "pollen" | "climate";

interface Band {
  label: string;
  range: string;
  note: string;
}

interface GuideContent {
  /** Section heading (h2). */
  heading: string;
  /** Lead paragraph(s). */
  lead: string[];
  /** Optional scale/band reference table. */
  scaleTitle?: string;
  bands?: Band[];
  /** Definition list of the key metrics / terms. */
  termsTitle: string;
  terms: Array<{ term: string; def: string }>;
  /** Provenance + method paragraph. */
  sourceTitle: string;
  source: string;
}

const CONTENT: Record<HubView, GuideContent> = {
  "air-quality": {
    heading: "How to read the air quality index",
    lead: [
      "Air quality is reported on the European Air Quality Index (EAQI), a 1–6 band scale computed from the worst-performing pollutant at each location. A city can sit in the “Good” band for particulates yet be pushed to “Moderate” by ground-level ozone on a hot afternoon, so the headline band always reflects the single most limiting pollutant right now.",
      "The per-city pages add a rolling 24-hour trend and the day’s peak for each pollutant, so you can see whether the air is clearing or deteriorating rather than just the current snapshot.",
    ],
    scaleTitle: "European Air Quality Index bands",
    bands: [
      { label: "Good", range: "0–20", note: "Air quality is ideal; no precautions needed." },
      { label: "Fair", range: "20–40", note: "Acceptable for the general population." },
      { label: "Moderate", range: "40–60", note: "Unusually sensitive people should limit prolonged exertion." },
      { label: "Poor", range: "60–80", note: "Sensitive groups (asthma, heart or lung conditions) should reduce outdoor effort." },
      { label: "Very poor", range: "80–100", note: "Everyone may notice effects; sensitive groups should stay indoors." },
      { label: "Extremely poor", range: "100+", note: "Health-alert conditions; avoid outdoor activity." },
    ],
    termsTitle: "The pollutants that drive the index",
    terms: [
      { term: "PM2.5", def: "Fine particulates under 2.5µm — the most health-relevant pollutant, small enough to reach deep into the lungs and bloodstream." },
      { term: "PM10", def: "Coarser particulates (dust, pollen fragments, road wear) up to 10µm." },
      { term: "O₃ (ozone)", def: "Ground-level ozone, formed photochemically — peaks on sunny, warm afternoons." },
      { term: "NO₂ (nitrogen dioxide)", def: "Mainly from traffic and combustion; a marker of urban roadside pollution." },
      { term: "SO₂ (sulphur dioxide)", def: "From burning fossil fuels; relevant near industry and shipping." },
    ],
    sourceTitle: "Data & method",
    source: "Readings come from the Copernicus Atmosphere Monitoring Service (CAMS) global forecast via Open-Meteo, updated hourly. The EAQI band shown is the standard European Environment Agency scale; the US AQI is also available per city for readers who prefer it.",
  },
  pollen: {
    heading: "How to read the pollen forecast",
    lead: [
      "Pollen risk is grouped by allergen, because the season a sufferer reacts to depends on which plant they are sensitive to. Tree pollens (alder, birch, olive) dominate late winter into spring, grasses take over through early summer, and weeds such as mugwort and ragweed run into autumn — so “high pollen” in April and in August rarely means the same trigger.",
      "Each per-city page shows a four-day outlook with a per-allergen peak, so you can plan around the specific pollen you react to rather than a single combined number.",
    ],
    scaleTitle: "Typical Northern-Hemisphere pollen calendar",
    bands: [
      { label: "Alder", range: "Jan–Apr", note: "Earliest tree pollen; overlaps the tail of winter." },
      { label: "Birch", range: "Mar–May", note: "One of the most allergenic tree pollens in Europe." },
      { label: "Grass", range: "May–Aug", note: "The most widespread trigger; peaks in early summer." },
      { label: "Olive", range: "Apr–Jun", note: "Mediterranean regions; high loads around flowering." },
      { label: "Mugwort", range: "Jul–Sep", note: "Late-summer weed pollen." },
      { label: "Ragweed", range: "Aug–Oct", note: "Highly allergenic; drifts long distances on the wind." },
    ],
    termsTitle: "Reading the risk levels",
    terms: [
      { term: "Grains per m³", def: "Pollen is measured as grains per cubic metre of air; the app maps this to Low / Moderate / High / Very High risk bands per allergen." },
      { term: "Peak vs. average", def: "The daily figure is the day’s peak concentration — the worst hour — not a 24-hour mean, so it flags the riskiest part of the day." },
      { term: "Weather effects", def: "Dry, warm, breezy days lift counts; steady rain washes pollen out of the air and gives temporary relief." },
    ],
    sourceTitle: "Coverage & source",
    source: "Pollen comes from the CAMS European model via Open-Meteo, which covers Europe and the Mediterranean rim (roughly 30–72°N, 25°W–45°E). Locations outside that domain — for example the Canary Islands or the Americas — have no pollen data and are not published as pollen pages.",
  },
  climate: {
    heading: "How to read the climate normals",
    lead: [
      "Climate is the long-run pattern behind day-to-day weather. These pages summarise a decade of ERA5 reanalysis into month-by-month normals, all-time extremes and counts of notable days, so you can see what a place is typically like in any given month — the question a forecast can’t answer weeks or months ahead.",
      "Because the same baseline is computed for every city, the monthly figures are directly comparable between destinations, which is what makes them useful for planning a trip or a move.",
    ],
    scaleTitle: "What each climate figure means",
    bands: [
      { label: "Monthly normal", range: "per month", note: "The average high, low and rainfall for that month across the baseline period." },
      { label: "All-time record", range: "decade", note: "The hottest and coldest readings observed in the reanalysis window." },
      { label: "Hot days", range: "≥30°C", note: "Count of days reaching at least 30°C — a measure of summer heat." },
      { label: "Frost days", range: "<0°C", note: "Days dropping below freezing — a measure of winter cold." },
      { label: "Tropical nights", range: "≥20°C", note: "Nights that stay at or above 20°C — they signal uncomfortable, muggy heat." },
    ],
    termsTitle: "Key terms",
    terms: [
      { term: "Normal vs. average", def: "A “normal” is an average computed over a fixed multi-year baseline, so a single warm or cold year doesn’t distort it." },
      { term: "Reanalysis", def: "ERA5 blends historical observations with a physical model to reconstruct a consistent hourly record everywhere on Earth — including places without a weather station." },
      { term: "Warming trend", def: "The change in annual temperature across the baseline decade, shown so you can see the direction of travel, not just the average." },
    ],
    sourceTitle: "Data & method",
    source: "Normals are derived from ECMWF ERA5 reanalysis. For short-range recent weather see the per-city history pages, and for what to expect on a trip see the best-time-to-visit pages, which score each month for comfort.",
  },
};

/** View-distinct, fully-SSR reference guide for an index hub. */
export function HubGuide({ view }: { view: HubView }) {
  const c = CONTENT[view];
  return (
    <section aria-labelledby={`hubguide-${view}`} className="mt-6 space-y-5">
      <h2 id={`hubguide-${view}`} className="text-lg font-semibold tracking-tight text-ink">
        {c.heading}
      </h2>
      <div className="space-y-3 text-sm leading-relaxed text-ink-dim">
        {c.lead.map((p, i) => (
          <p key={i} className="max-w-3xl">{p}</p>
        ))}
      </div>

      {c.bands && (
        <div className="space-y-2">
          {c.scaleTitle && <h3 className="text-sm font-semibold text-ink-soft">{c.scaleTitle}</h3>}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[32rem] border-collapse text-sm">
              <tbody>
                {c.bands.map((b) => (
                  <tr key={b.label} className="border-b border-ink/10 last:border-0">
                    <th scope="row" className="whitespace-nowrap py-2 pr-4 text-left font-medium text-ink">{b.label}</th>
                    <td className="whitespace-nowrap py-2 pr-4 text-ink-soft">{b.range}</td>
                    <td className="py-2 text-ink-dim">{b.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-ink-soft">{c.termsTitle}</h3>
        <dl className="space-y-2 text-sm">
          {c.terms.map((t) => (
            <div key={t.term} className="max-w-3xl">
              <dt className="inline font-medium text-ink">{t.term}. </dt>
              <dd className="inline text-ink-dim">{t.def}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="max-w-3xl space-y-1">
        <h3 className="text-sm font-semibold text-ink-soft">{c.sourceTitle}</h3>
        <p className="text-sm leading-relaxed text-ink-dim">{c.source}</p>
      </div>
    </section>
  );
}
