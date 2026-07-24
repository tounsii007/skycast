// Static, server-rendered "how to read this" guide for the index hubs (air-quality / pollen /
// climate). Pure SSR prose + reference tables — NO client code, NO live data — so every word is
// crawlable. It gives each hub a substantive, view-DISTINCT body (scale bands, what each metric
// means, data provenance, health guidance) on top of the shared ViewIntro/ViewFaq, lifting the
// hubs out of the "thin ~250-word template" tier. English (the hubs are self-canonical /en);
// localize later alongside view-seo, consistent with the other hub copy.

type HubView = "air-quality" | "pollen" | "climate" | "flood-risk" | "river-weather";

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
  "flood-risk": {
    heading: "How to read the flood-risk view",
    lead: [
      "River flood risk here is derived from simulated river discharge — the volume of water passing a point each second, in cubic metres per second (m³/s). Each per-place page snaps to the nearest modelled river channel and reads its current flow, then compares it with the river’s own multi-decade history to judge whether it is low, normal or running high.",
      "The risk band is the honest part: it compares a plausible near-term flow (the ensemble upper bound over the next month) against the river’s estimated 2-, 5- and 20-year flood levels. A river sitting low in summer reads “Low” even though its seven-month envelope always includes a high-flow winter tail. This is model guidance for early awareness — official warnings, shown separately, always take precedence.",
    ],
    scaleTitle: "How the flood-risk band is set",
    bands: [
      { label: "Low", range: "below the 2-year flood", note: "Flows are within the normal range; no flood signal in the next month." },
      { label: "Elevated", range: "≥ 2-year flood", note: "A plausible near-term flow reaches the 2-year level — worth watching." },
      { label: "High", range: "≥ 5-year flood", note: "The ensemble reaches the 5-year level within the month; follow official warnings closely." },
      { label: "Very high", range: "≥ 20-year flood", note: "The ensemble reaches the 20-year level; act on official warnings and civil-protection guidance." },
    ],
    termsTitle: "Key terms",
    terms: [
      { term: "River discharge", def: "The volume of water passing a point each second (m³/s). It rises with rain and snowmelt and falls in dry spells." },
      { term: "Return level", def: "A “2-year flood” is a flow exceeded on average once every two years, estimated from the annual peak flows in the model record. These are statistical estimates, not official design values." },
      { term: "Ensemble spread", def: "The 50-member GloFAS forecast, shown as a min–max and 25th–75th-percentile band around the median — it widens as forecast uncertainty grows." },
      { term: "Percentile", def: "Where today’s flow sits within the river’s full historical distribution; 100% would be the highest flow on record." },
    ],
    sourceTitle: "Data & method",
    source: "River discharge is simulated by the Copernicus Emergency Management Service Global Flood Awareness System (GloFAS) via Open-Meteo — a reanalysis from the 1980s–1990s onward with an ensemble forecast to about seven months, updated daily. It is not an official flood forecast and does not replace warnings from your national flood authority.",
  },
  "river-weather": {
    heading: "How to read the river-weather view",
    lead: [
      "River weather describes how full the river running through a place is flowing, and how that compares with its normal rhythm through the year. It reads the same GloFAS model as the flood view, but framed around everyday flow rather than flood risk — useful for paddlers, anglers, hydrologists and anyone who watches a local river.",
      "Each per-place page shows the current discharge against the seasonal normal, a 7/30/90-day trend, the ensemble forecast, and a month-by-month flow pattern that reveals when the river’s high-water and low-water seasons fall.",
    ],
    scaleTitle: "What the flow figures tell you",
    bands: [
      { label: "Well below normal", range: "low percentile", note: "Drought or a dry spell; the river is running thin for the season." },
      { label: "Near normal", range: "mid percentile", note: "Typical flow for this river at this time of year." },
      { label: "Above normal", range: "high percentile", note: "Swollen by rain or snowmelt; running fuller than usual." },
      { label: "High-water season", range: "seasonal peak", note: "The months when this particular river typically runs highest." },
    ],
    termsTitle: "Key terms",
    terms: [
      { term: "Discharge (m³/s)", def: "The volume of water passing each second — the standard measure of how full a river is running." },
      { term: "Seasonal normal", def: "The average discharge for the current calendar month across the historical record, so “high” is judged against the right time of year." },
      { term: "Trend", def: "The percent change in discharge over the last 7, 30 and 90 days — a rising, falling or steady river." },
      { term: "Ensemble forecast", def: "The GloFAS ensemble outlook, with the near-term spread shown in detail and uncertainty widening with lead time." },
    ],
    sourceTitle: "Data & method",
    source: "Discharge is simulated by the Copernicus Emergency Management Service GloFAS model via Open-Meteo, consistent worldwide and updated daily. These are model figures, not readings from a physical gauge; for official river levels consult your national hydrological service.",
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
