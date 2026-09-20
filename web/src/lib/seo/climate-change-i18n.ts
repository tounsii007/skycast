// Native-localisable string bank for the per-city climate-change pages
// (/[lang]/climate/<city>/{future,temperature-change,heat-risk,rainfall-change}).
//
// English is the source of truth (EN_DICT). Each other language is a full, flat
// object of the SAME template strings — translated NATIVELY, not machine-glossed —
// added to CLIMATE_CHANGE_DICT as its professional translation lands. `hasClimateLocale`
// gates the hreflang cluster (localizedHreflang), so a language only advertises a
// /<lang>/ alternate once it is actually translated (reciprocal + valid).
//
// Templates use {placeholder} tokens; ALL numbers/units are pre-formatted per-locale
// by the render layer and passed in as ready strings, so a translator only ever edits
// prose + word order, never a number format.
import type { SeoLang } from "@/lib/seo/i18n-seo";
import { CLIMATE_CHANGE_LOCALES } from "@/lib/seo/climate-change-locales";
import { frInterpolate } from "@/lib/seo/fr-liaison";

/** Fill {tokens} in a template from a values map. Unknown tokens are left as-is. */
export function fmt(template: string, vars: Record<string, string | number>, lang?: string): string {
  // French contracts the word in front of the slot with the name that lands in it — see
  // fr-liaison. `lang` is optional only because the call sites predate it; pass it.
  if (lang === "fr") return frInterpolate(template, vars);
  return template.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

/** The complete localisable surface of the climate-change pages. Flat groups keep it
 *  translation-friendly. Sentence templates carry {tokens}; enum maps are plain labels. */
/**
 * The context-paragraph pool for one sub-page section.
 *
 * At least four, because two left half of all sibling pairs on the same wording. English now
 * ships eight; a language keeps four until its four new ones are translated, and `pickContext`
 * takes the modulo of whatever length it finds — so the pool grows per language with no flag day.
 *
 * Measured 22.08.2026: the selection hash itself is uniform (25.0/25.0/25.0/25.0 over 1440 draws
 * on real place names, 24.9% collisions against a 25.0% ideal), so pool SIZE is the only lever
 * on sibling similarity here. Four gives ~25% collisions, eight ~12.5%.
 */
export type ClimateContextPool = readonly [string, string, string, string, ...string[]];

export interface ClimateChangeDict {
  /** sub-navigation + breadcrumb */
  nav: { overview: string; temperature: string; heatRisk: string; rainfall: string; climate: string; home: string };
  /** warming magnitude words (keyed to warmingCategory) */
  warming: { modest: string; moderate: string; strong: string; severe: string };
  /** heat-exposure class words + their one-line notes ({city} available) */
  heat: {
    low: string; moderate: string; high: string; veryHigh: string;
    lowNote: string; moderateNote: string; highNote: string; veryHighNote: string;
  };
  /** shared card / chart chrome */
  ui: {
    modelsRange: string; // "models {low} … {high}"
    agree: string; // "{pct}% agree"
    baselineTag: string; // "{value} baseline"
    agreeTitle: string; // hover: "{n} of {total} models agree on the direction of change"
    ensembleMean: string;
    pctChange: string; // "% change"
    degChange: string; // "°C change"
    stripesCaption: string; // "Each stripe = one year vs the {baseline} mean"
    trajektorieAria: string; // aria for trajectory
    modelAgreeMeanLabel: string; // "mean {value}"
    now: string; future: string; // compare legend
    wetter: string; drier: string; // precip legend
  };
  /** methodology + footer */
  /** body is rendered ONCE, on the /climate hub (#methodology). The four per-city
   *  sub-pages carry summary + a link there instead — 113 identical words on 7.9k pages
   *  was the single largest block of duplicate text on the site. */
  method: { title: string; body: string; summary: string; readMore: string };
  explore: { title: string; currentClimate: string; forecast: string; bestTime: string };
  footer: { sources: string; computed: string };
  /** metric card labels + sub-labels (shared across pages) */
  metrics: {
    meanTemp: string; meanTempSub: string;
    hotDays: string; hotDaysSub: string;
    veryHot: string; veryHotSub: string;
    summerDays: string; summerDaysSub: string;
    tropicalNights: string; tropicalNightsSub: string;
    humidHeat: string; humidHeatSub: string;
    frostDays: string; frostDaysSub: string;
    iceDays: string; iceDaysSub: string;
    annualRain: string; annualRainSub: string;
    heavyRain: string; heavyRainSub: string;
    wetDays: string; wetDaysSub: string;
    wettestDay: string; wettestDaySub: string;
    waterBalance: string; waterBalanceSub: string;
    fireWeather: string; fireWeatherSub: string;
    warmSeasonRain: string; coldSeasonRain: string; seasonTotal: string;
    coolingDemand: string; coolingDemandSub: string;
    heatingDemand: string; heatingDemandSub: string;
  };
  /** the four pages */
  future: {
    h1: string; lead: string;
    /** Two variants of the per-city CONTEXT paragraph shown under the lead. Required, so a new
     *  language cannot ship without it: these four paragraphs are what separates one city's
     *  climate sub-page from the next (measured 21.08.2026: 0.81-0.85 sibling similarity, the
     *  highest of any content view on the site). Each variant must state facts the lead does
     *  NOT already carry. */
    context: ClimateContextPool;
    headlineWarming: string; vsBaseline: string; modelRangeLine: string;
    whatChanges: string; trajectoryTitle: string; trajectoryNote: string; seasonTitle: string;
    faq: Array<{ q: string; a: string }>;
  };
  temperature: {
    h1: string; lead: string;
    context: ClimateContextPool;
    headline: string; agreeLine: string; stripesNote: string;
    trajectoryTitle: string; seasonTitle: string; seasonTable: string;
    agreeTitle: string; agreeBody: string; bringsTitle: string;
    faq: Array<{ q: string; a: string }>;
  };
  heatRisk: {
    h1: string; lead: string;
    context: ClimateContextPool;
    exposureLabel: string; exposureIn: string; hotDaysUnit: string; nightsUnit: string;
    typicalYear: string; indicators: string; agreeTitle: string; agreeBody: string;
    faq: Array<{ q: string; a: string }>;
  };
  rainfall: {
    h1: string; lead: string;
    context: ClimateContextPool;
    headline: string; directionLine: string; seasonShift: string; seasonShiftNote: string;
    indicators: string; totalVsIntensity: string; totalVsIntensityNote: string;
    wetter: string; drier: string; aboutSame: string;
    faq: Array<{ q: string; a: string }>;
  };
  /** season month-range fallbacks (only used if Intl month formatting is unavailable) */
  seasons: { DJF: string; MAM: string; JJA: string; SON: string };
}

export const EN_DICT: ClimateChangeDict = {
  nav: { overview: "Overview", temperature: "Temperature", heatRisk: "Heat risk", rainfall: "Rainfall", climate: "Climate", home: "Home" },
  warming: { modest: "modest", moderate: "moderate", strong: "strong", severe: "severe" },
  heat: {
    low: "low", moderate: "moderate", high: "high", veryHigh: "very high",
    lowNote: "extreme heat stays rare",
    moderateNote: "hot spells become a regular feature of summer",
    highNote: "prolonged heat and warm nights are expected most summers",
    veryHighNote: "sustained extreme heat and frequent tropical nights",
  },
  ui: {
    modelsRange: "models {low} … {high}",
    agree: "{pct}% agree",
    baselineTag: "{value} baseline",
    agreeTitle: "{n} of {total} models agree on the direction of change",
    ensembleMean: "ensemble mean",
    pctChange: "% change",
    degChange: "°C change",
    stripesCaption: "Each stripe = one year vs the {baseline} mean",
    trajektorieAria: "Annual mean temperature from {from} to {to}, rising from about {a} to {b} degrees Celsius",
    modelAgreeMeanLabel: "mean {value}",
    now: "baseline", future: "2031–2050",
    wetter: "wetter", drier: "drier",
  },
  method: {
    title: "How these projections are made",
    body: "Figures compare a 2031–2050 future period with the 1991–2020 WMO baseline, using an ensemble of {models} high-resolution CMIP6 climate models statistically downscaled to about 10 km and bias-corrected to ERA5-Land. Each indicator is computed separately for every model and then the model-by-model change is averaged — taking the difference first cancels each model's systematic bias, so the projected change is far more robust than any single model's absolute value. The “model range” shown on each card is the spread across the individual models, an honest measure of uncertainty; “agreement” is how many of them concur on the direction of change. Projections describe a plausible mid-century climate, not a forecast for any particular year.",
    summary: "Figures compare 2031–2050 with the 1991–2020 WMO baseline across an ensemble of {models} downscaled CMIP6 climate models. They describe a plausible mid-century climate, not a forecast for any particular year.",
    readMore: "Full methodology",
  },
  explore: { title: "Explore {city}", currentClimate: "Current climate & records", forecast: "Weather forecast", bestTime: "Best time to visit" },
  footer: {
    sources: "Projections from an ensemble of {models} downscaled CMIP6 climate models · Data: Open-Meteo Climate API (HighResMIP / CMIP6)",
    computed: "computed {when}",
  },
  metrics: {
    meanTemp: "Mean temperature", meanTempSub: "Annual average",
    hotDays: "Hot days", hotDaysSub: "Days above 30 °C, per year",
    veryHot: "Extreme-heat days", veryHotSub: "Days above 35 °C, per year",
    summerDays: "Summer days", summerDaysSub: "Days above 25 °C, per year",
    tropicalNights: "Tropical nights", tropicalNightsSub: "Nights above 20 °C, per year",
    humidHeat: "Heat-stress days", humidHeatSub: "Above 30 °C with ≥ 60 % humidity, per year",
    frostDays: "Frost days", frostDaysSub: "Nights below 0 °C, per year",
    iceDays: "Ice days", iceDaysSub: "Days below 0 °C, per year",
    annualRain: "Annual rainfall", annualRainSub: "Total per year",
    heavyRain: "Heavy-rain days", heavyRainSub: "Days with ≥ 20 mm, per year",
    wetDays: "Wet days", wetDaysSub: "Days with ≥ 1 mm, per year",
    wettestDay: "Wettest day", wettestDaySub: "Annual max 1-day rainfall (Rx1day)",
    waterBalance: "Water balance", waterBalanceSub: "Annual rainfall − evaporation (mm)",
    fireWeather: "Fire-weather days", fireWeatherSub: "Hot, dry & windy, per year",
    warmSeasonRain: "Warm-season rain", coldSeasonRain: "Cold-season rain", seasonTotal: "{months} total",
    coolingDemand: "Cooling demand", coolingDemandSub: "Cooling degree-days (base 18 °C)",
    heatingDemand: "Heating demand", heatingDemandSub: "Heating degree-days (base 18 °C)",
  },
  future: {
    h1: "Climate change in {city} by 2050",
    lead: "By 2031–2050, {city}, {country} is projected to warm by about {delta} °C versus the 1991–2020 baseline — {category} warming — with {hotDays} more hot days a year and an annual rainfall change of about {precipPct}. Based on a {models}-model climate ensemble.",
    context: ["The change is not spread evenly through the year: {season} warms most, by {seasonDelta} °C, while frost nights change by {frostDelta} a year. Cooling demand moves by {cddPct} and heating demand by {hddPct} — together, those two are what a building in {city} actually feels.", "Underneath the annual figure, {city} shifts season by season: {seasonDelta} °C in {season}, {tropDelta} tropical nights and {frostDelta} frost nights a year. Cooling demand changes by {cddPct}, heating demand by {hddPct}.", "Temperature is only half of it: annual rainfall moves from about {precipBase} mm to {precipFut} mm, while the count of hot days goes from {hotBase} to {hotFut} a year. In {city} the two shift together, and that combination is what the warming actually feels like.", "Two numbers decide the energy side of this: cooling demand changes by {cddPct} and heating demand by {hddPct}. Behind them sit {hotBase} hot days a year rising to {hotFut}, and a change of {frostDelta} frost nights.",
      "The {models} models put the annual change for {city} between {low} °C and {high} °C. That width is the honest part of a mid-century figure: the direction is agreed on, the exact step is not.",
      "Rainfall moves {precipPct} here while hot days go from {hotBase} to {hotFut} a year. A wetter year and a hotter one are not opposites — more of the rain arrives in fewer, heavier events.",
      "The nights change as much as the days in {city}: tropical nights by {tropDelta} a year, frost nights by {frostDelta}. A night that stays warm is what stops a building, and a body, from shedding the day's heat.",
      "Heating demand moves {hddPct} and cooling demand {cddPct}, with the annual mean shifting {delta} °C. Those two percentages are where a climate figure turns into a bill.",
    ],
    headlineWarming: "Projected warming by 2031–2050",
    vsBaseline: "vs 1991–2020",
    modelRangeLine: "Model range {low} °C to {high} °C · {pct}% of {models} models agree · {category} warming",
    whatChanges: "What changes in {city}",
    trajectoryTitle: "Annual temperature, 1991 → 2050",
    trajectoryNote: "Dashed lines mark {city}'s 1991–2020 baseline mean ({baseline} °C) and its 2031–2050 projected mean ({future} °C) — the {delta} °C between them is what this page is about. The 2021–2030 decade is left out so the contrast stays baseline-vs-future.",
    seasonTitle: "Which season warms most",
    faq: [
      { q: "Will {city} get hotter by 2050?", a: "Yes. By 2031–2050, the annual mean temperature in {city} is projected to rise by about {delta} °C compared with the 1991–2020 baseline (model range {low} to {high} °C), based on a {models}-model climate ensemble — {category} warming." },
      { q: "How many more hot days will {city} have?", a: "{city} is projected to see about {hotDelta} hot days (above 30 °C) per year by 2031–2050, going from roughly {hotBase} to {hotFut} a year. Tropical nights (above 20 °C) change by about {tropDelta} per year." },
      { q: "Will {city} get wetter or drier?", a: "Annual rainfall in {city} is projected to change by about {precipPct} by 2031–2050 (from about {precipBase} mm to {precipFut} mm a year). The seasonal balance shifts even where the annual total barely moves." },
      { q: "How reliable are these projections?", a: "They come from {models} independent high-resolution climate models. Each indicator is computed per model and the changes averaged, so single-model biases cancel; the model range on each figure shows the remaining uncertainty. Projections describe a plausible mid-century climate, not a forecast for a specific year." },
    ],
  },
  temperature: {
    h1: "How much warmer will {city} get?",
    lead: "By 2031–2050, {city}, {country} is projected to be about {delta} °C warmer than the 1991–2020 baseline — {category} warming, with the strongest rise in {season}. Based on a {models}-model climate ensemble.",
    context: ["In absolute terms the annual mean moves from {baseAbs} °C to {futAbs} °C. The cold end of the year gives way fastest: {frostDelta} frost nights and {iceDelta} ice days a year, against {hotDelta} hot days.", "This is a shift of the whole year rather than a hotter summer alone — {baseAbs} °C to {futAbs} °C in the annual mean, with {frostDelta} frost nights, {iceDelta} ice days and {hotDelta} hot days a year.", "The season that moves most is {season}, from about {seasonBase} °C to {seasonFut} °C — a step of {seasonDelta} °C in that season alone. The annual mean of {futAbs} °C averages over exactly this kind of unevenness.", "Across the {models} models the annual figure lands between {low} °C and {high} °C, and that spread is the honest part of the answer. At either end, {city} sees frost nights change by {frostDelta} a year and hot days by {hotDelta}.",
      "Below the annual mean sits the frozen end of the year: {frostDelta} frost nights and {iceDelta} ice days a year in {city}. Those are the days that disappear first, long before any summer record falls.",
      "The annual mean moves {delta} °C, but {season} alone moves {seasonDelta} °C — from {seasonBase} °C to {seasonFut} °C. An average across the year hides which season is carrying the change.",
      "{hotDelta} hot days a year is what follows from a {delta} °C shift in the mean for {city}. A small step in the average moves the tail of the distribution much further than its middle.",
      "Between {baseAbs} °C and {futAbs} °C sits a change of {delta} °C, and the {models} models spread it from {low} °C to {high} °C. The mean is the estimate; the spread is the uncertainty that comes with it.",
    ],
    headline: "Annual warming by 2031–2050",
    agreeLine: "{pct}% of {models} models agree · {category} warming",
    stripesNote: "Each stripe = one year vs the 1991–2020 mean",
    trajectoryTitle: "Annual temperature, 1991 → 2050",
    seasonTitle: "Warming by season",
    seasonTable: "°C change",
    agreeTitle: "How much do the models agree?",
    agreeBody: "The projected warming for {city} spans {low} °C to {high} °C across the individual models. The bar shows that range with the ensemble mean marked.",
    bringsTitle: "What the warming brings",
    faq: [
      { q: "How much warmer will {city} be by 2050?", a: "The annual mean temperature in {city} is projected to rise by about {delta} °C by 2031–2050 versus the 1991–2020 baseline, with a model range of {low} to {high} °C across the {models} models." },
      { q: "Which season warms the most in {city}?", a: "{seasonLong} shows the largest projected warming — about {seasonDelta} °C — going from roughly {seasonBase} °C to {seasonFut} °C." },
      { q: "What does the warming mean for {city}?", a: "Warmer years bring more hot days ({hotDelta} per year, above 30 °C) and fewer frost nights ({frostDelta} per year, below 0 °C) by mid-century." },
      { q: "Are these numbers a forecast?", a: "No — they are climate projections: the plausible average climate of the 2031–2050 period, from an ensemble of {models} models, not a prediction for any single year. Individual years will still vary around this trend." },
    ],
  },
  heatRisk: {
    h1: "Future heat risk in {city}",
    lead: "By 2031–2050, {city}, {country} is projected to see about {hotFut} hot days (above 30 °C) and {tropFut} tropical nights (above 20 °C) a year — up from {hotBase} and {tropBase} in the 1991–2020 baseline. Projected heat exposure: {heatClass}. Based on a {models}-model ensemble.",
    context: ["The strain falls on the nights as much as the days, which is why cooling demand changes by {cddPct} while heating demand moves {hddPct}. Frost nights change by {frostDelta} a year and ice days by {iceDelta}, so the cold season stops offsetting the warm one.", "What makes this level of exposure hard is the nights: cooling demand at {cddPct} against heating demand at {hddPct}, and {frostDelta} frost nights a year — the year in {city} loses its cold ballast as its hot half grows.", "Read the two counts together: hot days go from {hotBase} to {hotFut} a year, tropical nights from {tropBase} to {tropFut}. It is the second number that decides whether a hot spell in {city} ever lets up after dark.", "The {models} models put the change in hot days between {low} and {high} a year, which is the honest width of this estimate. Alongside it, tropical nights change by {tropDelta} a year and frost nights by {frostDelta}.",
      "The cold end thins out at the same time: {frostDelta} frost nights and {iceDelta} ice days a year in {city}. Rising heat risk and a milder winter are one shift seen from two ends.",
      "Tropical nights in {city} go from {tropBase} to {tropFut} a year. Sleep is where sustained heat does its damage, and that count is the closest thing to a measure of it.",
      "Hot days move from {hotBase} to {hotFut} while cooling demand changes {cddPct}. The second number is what turns a comfort question into an infrastructure one.",
      "The {models} models bracket the change in hot days between {low} and {high} a year for {city}, around {hotDelta} in the ensemble mean. Read the bracket rather than the midpoint.",
    ],
    exposureLabel: "Projected heat exposure by 2031–2050",
    exposureIn: "In {city}, {note}.",
    hotDaysUnit: "hot days / yr",
    nightsUnit: "tropical nights / yr",
    typicalYear: "A typical year in {city}: now vs mid-century",
    indicators: "Heat & cold indicators",
    agreeTitle: "How much do the models agree on hot days?",
    agreeBody: "Across the {models} models, the change in hot days for {city} spans {low} to {high} a year, with the ensemble mean at {hotDelta}. The bar shows that spread.",
    faq: [
      { q: "How many hot days will {city} have by 2050?", a: "{city} is projected to reach about {hotFut} hot days a year (above 30 °C) by 2031–2050, up from {hotBase} in the 1991–2020 baseline — a change of {hotDelta} per year (model range {low} to {high})." },
      { q: "Will nights get hotter in {city}?", a: "Yes. Tropical nights (staying above 20 °C) are projected to change by about {tropDelta} per year, from {tropBase} to {tropFut} — warm nights give the body less chance to recover during heatwaves." },
      { q: "Will cooling and air-conditioning demand rise in {city}?", a: "Cooling degree-days — a proxy for air-conditioning demand — are projected to change by about {cddPct} by 2031–2050, while heating demand falls ({hddPct} heating degree-days)." },
      { q: "Is {city} getting less cold too?", a: "Yes — frost nights change by about {frostDelta} per year and ice days (staying below 0 °C) by {iceDelta}, so winters ease as summers intensify." },
    ],
  },
  rainfall: {
    h1: "Will {city} get wetter or drier?",
    lead: "By 2031–2050, {city}, {country} is projected to become {direction}: annual rainfall changes by about {annPct} ({base} → {fut} mm/yr), while heavy-downpour days change by {heavyDelta} per year. The seasonal balance shifts even where the annual total barely moves. Based on a {models}-model ensemble.",
    context: ["Where the year's rain falls matters as much as how much of it there is: {seasonList}. The wettest day of the year changes by {rxDelta} mm, so a similar annual total can arrive in fewer, harder bursts.", "The seasonal split for {city} runs {seasonList} — and with the wettest day of the year changing by {rxDelta} mm, intensity moves independently of the total.", "Totals and downpours move independently here: the annual figure goes from about {base} mm to {fut} mm, while days with 20 mm or more change by {heavyDelta} a year. A flat total can still hide a wetter worst day.", "The {models} models bracket the annual change between {low} and {high} mm, so the direction carries more weight than the exact figure. Heavy-rain days change by {heavyDelta} a year in {city}, and the wettest day of the year by {rxDelta} mm.",
      "Days with 20 mm or more change by {heavyDelta} a year in {city}, while the annual total moves {annPct}. Those two can point in opposite directions, and it is usually the second that matters less.",
      "Rainfall in {city} is {direction}: about {base} mm a year today against {fut} mm by mid-century. A yearly total says nothing about whether it arrives across a season or inside a week.",
      "The wettest day of the year changes by {rxDelta} mm in {city}. Drainage is sized for that number rather than for the annual total, which is what makes it the one to watch.",
      "Heavy-rain days change by {heavyDelta} a year and the wettest day of the year by {rxDelta} mm. Between them they describe intensity, which moves independently of how much falls in total.",
    ],
    headline: "Annual rainfall by 2031–2050",
    directionLine: "{direction} · {pct}% of {models} models agree on the direction",
    seasonShift: "Seasonal rainfall shift",
    seasonShiftNote: "Blue = wetter, amber = drier. {city}'s largest seasonal move is the {shiftSeason} quarter at {shiftPct}, against an annual change of {annPct} — which is how the balance can shift while the total barely does.",
    indicators: "Rainfall & intensity indicators",
    totalVsIntensity: "Total vs intensity",
    totalVsIntensityNote: "{city} goes from about {base} mm of rain a year to {fut} mm, while its wettest single day changes by {rxDelta} mm. Comparing the typical year now and mid-century:",
    wetter: "wetter", drier: "drier", aboutSame: "about as wet overall",
    faq: [
      { q: "Will {city} get wetter or drier by 2050?", a: "{city} is projected to become {direction} — annual rainfall changes by about {annPct} by 2031–2050, from roughly {base} mm to {fut} mm a year (model range {low} to {high} mm)." },
      { q: "Will heavy rain increase in {city}?", a: "Heavy-rain days (20 mm or more) are projected to change by about {heavyDelta} per year, and the wettest single day of the year by {rxDelta} mm — a warmer atmosphere holds more moisture, so downpours tend to intensify even where annual totals are flat." },
      { q: "How does rainfall shift by season in {city}?", a: "{seasonList} — the projected change in each season's total precipitation by 2031–2050." },
      { q: "Does less rain mean drought risk?", a: "Lower totals combined with more heat raise evaporation and dry-spell risk; higher heavy-rain days raise flash-flood risk. Both can rise together as rainfall concentrates into fewer, heavier events — which is why seasonal and intensity metrics matter as much as the annual total." },
    ],
  },
  seasons: { DJF: "Dec–Feb", MAM: "Mar–May", JJA: "Jun–Aug", SON: "Sep–Nov" },
};

/** Per-language dictionaries. English is the fallback; a language appears here only once
 *  it has a real, native translation — which is exactly what gates its hreflang alternate. */
export const CLIMATE_CHANGE_DICT: Partial<Record<SeoLang, ClimateChangeDict>> = CLIMATE_CHANGE_LOCALES;

/** True when {lang} has a real climate-change translation (drives the hreflang cluster). */
export function hasClimateLocale(lang: string): boolean {
  return lang in CLIMATE_CHANGE_DICT;
}

/** The dictionary for {lang} (English fallback for en + any not-yet-translated language). */
export function getClimateDict(lang: string): ClimateChangeDict {
  return (CLIMATE_CHANGE_DICT as Record<string, ClimateChangeDict>)[lang] ?? EN_DICT;
}
