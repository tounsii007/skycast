// Sentence templates for the derived climate facts (compare-climate-facts.ts).
//
// One template per fact kind per language. A language that is missing here simply does not get
// the paragraph — the same rule compare-context-locales follows, and the reason is the same: a
// localized page showing one English paragraph is worse than showing none.
//
// PLACEHOLDERS, per kind:
//   annualGap        {warm} {cool} {warmT} {coolT} {gap}
//   warmMonths       {more} {less} {moreN} {lessN} {threshold}
//   warmMonthsNone   {more} {less} {moreN} {threshold}
//   continentality   {cont} {mild} {contRange} {mildRange}
//   crossover        {a} {b} {nA} {nB}
//   widestMonth      {month} {gap} {minMonth} {minGap}
//   precipTotal      {wet} {dry} {wetMm} {dryMm}
//   summerDry        {drySummer} {wetSummer} {dryShare} {wetShare}
//   wettestMonth     {a} {b} {aMonth} {bMonth} {aMm} {bMm}
//
// House typography applies (seo/typography.guard.test.ts): the EN-dash languages set the
// parenthetical break with " – ", the rest with " — "; the number keeps a NO-BREAK space before
// its unit, which the engine already writes into the {…} values.
import type { ClimateFactDict } from "./compare-climate-facts";

export const CLIMATE_FACT_DATA: Record<string, ClimateFactDict> = {
  en: {
    annualGap: "Across the year {warm} averages {warmT} against {coolT} in {cool}, a difference of {gap}.",
    warmMonths: "{more} spends {moreN} months of the year at {threshold} or above; {less} manages {lessN}.",
    warmMonthsNone: "{more} spends {moreN} months of the year at {threshold} or above, which {less} never reaches at all.",
    continentality: "{cont} has the more continental year: {contRange} between its warmest and its coldest month, against {mildRange} in {mild}.",
    crossover: "Which of the two is the warmer changes with the season — {a} leads in {nA} months of the year, {b} in {nB}.",
    widestMonth: "The two are furthest apart in {month}, {gap} between them, and closest in {minMonth}, where {minGap} separates them.",
    precipTotal: "{wet} collects around {wetMm} of rain in a year, {dry} around {dryMm}.",
    summerDry: "The rain sits differently in the year: only {dryShare} of {drySummer}'s annual total falls in its three warmest months, against {wetShare} in {wetSummer}.",
    wettestMonth: "{a} is at its wettest in {aMonth} ({aMm}), {b} in {bMonth} ({bMm}).",
  },
  de: {
    annualGap: "Übers Jahr liegt {warm} im Mittel bei {warmT}, {cool} bei {coolT} – ein Unterschied von {gap}.",
    warmMonths: "{more} kommt in {moreN} Monaten des Jahres auf {threshold} oder mehr, {less} in {lessN}.",
    warmMonthsNone: "{more} kommt in {moreN} Monaten des Jahres auf {threshold} oder mehr – ein Wert, den {less} nie erreicht.",
    continentality: "{cont} hat das kontinentalere Jahr: {contRange} zwischen wärmstem und kältestem Monat, in {mild} sind es {mildRange}.",
    crossover: "Welcher der beiden Orte wärmer ist, wechselt mit der Jahreszeit – {a} liegt in {nA} Monaten vorn, {b} in {nB}.",
    widestMonth: "Am weitesten auseinander liegen die beiden im {month} mit {gap}, am dichtesten beieinander im {minMonth} mit {minGap}.",
    precipTotal: "In {wet} fallen im Jahr rund {wetMm} Niederschlag, in {dry} rund {dryMm}.",
    summerDry: "Der Regen verteilt sich unterschiedlich übers Jahr: In {drySummer} fallen nur {dryShare} der Jahressumme in die drei wärmsten Monate, in {wetSummer} sind es {wetShare}.",
    wettestMonth: "Der nasseste Monat ist in {a} der {aMonth} ({aMm}), in {b} der {bMonth} ({bMm}).",
  },
};
