// Sentence templates for the derived per-city climate facts (climate-city-facts.ts).
//
// A language missing here does not get the paragraph — one English paragraph inside a localized
// page is worse than none.
//
// PLACEHOLDERS, per kind:
//   heatingDeep                {city} {hdd} {cdd} {base}
//   coolingHeavy               {city} {hdd} {cdd} {base} {share}
//   bothLoads                  {city} {hdd} {cdd} {base}
//   rainConcentrated           {city} {share}
//   rainEven                   {city} {share}
//   swingWide / swingNarrow    {city} {swing}
//   cappedFreezing / cappedMild {city} {cap}
//   fitClear / fitNoisy        {city} {r2} {years}
//
// WHAT NO SENTENCE MAY SAY, because the page prints it: the twelve monthly temperature normals,
// the annual anomaly and its direction, the baseline label, the precipitation anomaly in percent,
// the wettest and driest month or their millimetres, the annual precipitation total, the warmest
// and coldest days on record with their dates and values, the warmest night, the threshold-day
// counts — and the warming trend's SLOPE, its total change and its first and last year, all of
// which appear twice over between the trend panel and the FAQ. Only the degree-day balance, the
// seasonal concentration of the rain, the widest daily range, the coldest day's ceiling and the
// fit of the trend line are new.
//
// {share} AND {base} ARRIVE FINISHED. The percent sign is set tight in six languages and after a
// protected space in twenty-eight, and the degree sign always follows a protected space; both are
// written by the engine so no template has to carry the rule. A template therefore writes `{share}`
// and never a per-cent sign of its own.
//
// House typography (seo/typography.guard.test.ts): the EN-dash languages break with " – ", the
// rest with " — ", Japanese and Chinese with "——" and no spaces. English is British throughout.
import type { ClimateCityFactDict } from "./climate-city-facts";
import type { PageLang } from "./i18n-seo";

export const CLIMATE_CITY_FACT_DATA: Partial<Record<PageLang, ClimateCityFactDict>> = {
  en: {
    rainConcentrated:
      "The wettest three consecutive months in {city} take about {share} of the year's precipitation, against the quarter any three months of a perfectly even year would hold. The remaining nine then average under a twelfth of the annual total each — here the drier part of the year is also the longer part.",
    rainEven:
      "No three consecutive months in {city} hold more than about {share} of the year's precipitation — that is the wettest of the twelve possible three-month runs, and an even year would put a quarter in any of them. The figure caps concentration at the three-month scale only: a wet season spread wider than that, or two separate peaks, can sit under it too.",
    swingWide:
      "The widest single day in the ten-year baseline ran {swing} from its lowest temperature to its highest — one date out of ten years, and the record's outer limit rather than an ordinary day. Being a calendar-day maximum minus minimum, it also fixes neither the hours involved nor the order they fell in.",
    swingNarrow:
      "Even the widest single day in the ten-year baseline moved only {swing} between its lowest and its highest temperature, and every other day of that decade moved less. The number is a ceiling rather than an average: in ten years no date in {city} produced a wider spread than this one.",
    cappedFreezing:
      "There is a day in the baseline decade whose highest temperature was {cap}: not a cold night, but a full day that never rose above freezing. A ceiling that low takes cold air sitting over the place through the daylight hours, where a record low can be the work of one calm, clear night. It is one day's ceiling, not a count of how often such days come round.",
    cappedMild:
      "Across the baseline decade no day in {city} finished below {cap} at its warmest hour: that figure is the lowest daily maximum on file, which is a different statistic from the coldest temperature reached. It puts a floor under the daytime rather than describing a typical day — no version of the year here turns genuinely cold by afternoon.",
    fitClear:
      "Fitted to annual means spanning {years} years, the straight line accounts for an R² of about {r2} — the share of the year-to-year variance the line explains, the remainder being scatter around it. As a ratio it measures how clearly the change in {city} stands out from that scatter, not how large the change is.",
    fitNoisy:
      "Across a {years}-year span, the straight line through the annual means reaches an R² of only about {r2} — so nine tenths or more of the year-to-year variance lies outside it. Scatter dominates the record in {city}, and the line is a poor summary of any single year.",
  },
};
