// ENGLISH EXTRA PARAGRAPH FOR US PLACES — on every secondary city view, in exactly one language.
//
// ── THE GATE, and why it is this narrow ───────────────────────────────────────────────────
//
// This paragraph appears ONLY when both hold: the page language is English AND the place is in
// the United States. No other market gets it and no other language does. That is the brief, not
// caution: the English pages of US cities are to get better without anything changing for the
// 33 other languages or for the English pages of cities elsewhere. Editing the shared strings
// (i18n-seo, i18n-seo-pages, city-vertical-context) would have done exactly that — "Rome
// weather" would have moved with it.
//
// `usCityCopy` is therefore the only door, and it checks four things in this order: language,
// country, the shadowed-twin flag, the facts entry. If any fails it returns `undefined` and the
// caller renders as before. The downside is bounded: at worst a paragraph is missing, never is a
// wrong one anywhere. This mirrors de-city-copy, which does the same for German places on the
// German pages; the two can never both fire, because their language gates are disjoint.
//
// ── WHAT THE PARAGRAPH IS FOR ─────────────────────────────────────────────────────────────
//
// Measured on 05.10.2026 through Google Search, Google Trends and the related-searches block,
// for US cities:
//
//   • THE STATE IS A PRIMARY QUERY MODIFIER. For "phoenix weather", Trends puts "weather in
//     phoenix" at 100 but "phoenix az weather" at 65, "arizona weather" at 55 and "phoenix
//     arizona weather" at 55. The state appeared in NO running text on any city view.
//   • GOOGLE'S OWN "PEOPLE ALSO ASK" ASKS FOR A MONTH. Every city checked — Phoenix, Boise,
//     Denver, Buffalo, Oklahoma City, Miami — surfaced "what is the coldest month in …" or the
//     hottest. The views answered neither.
//   • THE AMERICAN HORIZON WORDS ARE 10, 14, 15 AND 30 DAYS, and the product words are "radar",
//     "hourly", "by month", "year round", "heat index", "wind chill". Note that these are NOT
//     the German ones: that market searches "16 Tage" and "Regenradar" (see de-city-copy).
//   • WHAT RANKS ALONGSIDE weather.com, AccuWeather and the NWS for "<city> weather" is, of all
//     things, visitphoenix.com with "Weather by Month in Phoenix, AZ". Climate and month
//     content is the winnable ground; the live forecast is not.
//
// None of that means piling the words up. It means two things, and both are in the templates:
//
//   1. EACH VIEW SPEAKS ITS OWN AMERICAN PRODUCT WORD. The nowcast page says "radar", the
//      pollen page says "pollen count" and names ragweed, the climate page says "by month" and
//      "year round". Until now all of these carried the same latitude-derived paragraph from
//      city-vertical-context, which contains none of those words — and which barely differs
//      between two cities a few hundred kilometres apart.
//   2. THE PARAGRAPH NAMES THE STATE, and where the data allows it, the hottest and coldest
//      month.
//
// ── FOUR BUILD RULES ──────────────────────────────────────────────────────────────────────
//
// The first three are carried over from de-city-copy, where each was learnt from a defect; they
// apply here unchanged, because they are about composition rather than about German:
//
//   A. A PLACE CLAUSE THAT OPENS A SENTENCE IS CAPITALISED. `signature` and `second` are
//      complete main clauses stored lower case, so every template that puts one after a full
//      stop uses {Signature} / {Second}. The lower-case forms are for mid-sentence positions.
//   B. NOTHING AFTER A PLACE CLAUSE MAY REFER BACK TO ITS CONTENT. Over 128 cities no template
//      can know what the clause said. A first draft of us-city-facts had sixteen clauses that
//      only read correctly with a particular neighbour in front of them ("that collision is
//      what makes the thunderstorms so reliable"); all were rewritten to stand alone.
//   C. NO TEMPLATE REPEATS A NUMBER THE PAGE ALREADY PRINTS. The tiles carry the live values.
//      The month names are the exception, and they are evergreen climate, not a reading.
//   D. A TEMPLATE THAT NEEDS A MONTH IS SKIPPED WHERE NO MONTH IS VERIFIED. Laredo has no
//      station with normals inside 150 km, and Baton Rouge's nearest is 81 km away, so neither
//      carries `hottest`/`coldest`. `pickTemplate` filters the pool to the templates whose
//      placeholders can all be filled rather than printing an empty slot.
import { localizedCity } from "@/lib/place-i18n";
import { usCityFacts, type UsCityFacts } from "./us-city-facts";
import { titleWidth, TITLE_BODY_BUDGET } from "./title-clamp";

/** The views this paragraph is written for — the same set de-city-copy covers, so the two
 *  language gates sit on exactly the same surface. */
export type UsCityView =
  | "nowcast"
  | "pollen"
  | "air"
  | "uv"
  | "climate"
  | "history"
  | "longrange"
  | "besttime"
  | "heat"
  | "fire"
  | "mountain"
  | "solar"
  | "wind"
  | "farming"
  | "soaring"
  | "confidence"
  | "flood"
  | "river"
  | "outdoor";

/** What the caller has to know about the place — a subset of `City`. */
export interface UsCityPlace {
  countryCode: string;
  name: string;
  slug?: string;
  /** A same-name twin in the same country shares the slug and must NEVER inherit the main
   *  city's text — the same rule as the city profile. */
  shadowed?: boolean;
}

/** Placeholders: {name} {state} {setting} {signature} {Signature} {second} {Second}
 *  {hottest} {coldest}. */
type Templates = readonly [string, string, string];

const TEMPLATES: Record<UsCityView, Templates> = {
  nowcast: [
    "For the radar, what matters about {name} is that it lies {setting}. {Signature}. Whether a shower line crosses the built-up area or passes a few miles to one side is decided in the short term, and across {state} that is a question of minutes rather than hours — which is what the next two hours of this map are for.",
    "{name} lies {setting}, and across {state} storm cells travel broadly west to east. {Second}. The radar shows where the cells are heading, not merely that rain is somewhere in the area.",
    "Anyone checking the radar for {name} wants to know whether the next hour stays dry. {name} sits {setting}. {Signature}. Alongside the direction of travel it is worth watching which side of {state} a cell has come from, because that decides how much moisture it still carries.",
  ],
  pollen: [
    "The pollen count in {name} follows the weather, and the weather follows a position {setting}. {Signature}. Across {state} tree pollen opens the year, grass takes over into high summer, and ragweed carries it through to the first frost.",
    "{name} lies {setting}. {Second}. For anyone with allergies in {state} the timing is the point: pollen season moves with warmth and wind rather than with the calendar, so the start of the tree season shifts by weeks from one year to the next.",
    "When the pollen season starts in {name} depends on how the spring runs. {name} sits {setting}. {Signature}. A warm early spring pulls the tree count forward across {state}, a wet May holds the grasses back, and the four-day outlook names the strongest allergen for each day.",
  ],
  air: [
    "For air quality in {name} what counts is how well the air gets exchanged. The site lies {setting}. {Signature}. Fine particles run highest in calm, settled weather, while ground-level ozone peaks on hot, clear afternoons — and in {state} that means a different pollutant in January than in July.",
    "{name} lies {setting}. {Second}. The air quality index always names the pollutant currently driving it, which is why the AQI in one part of {state} can move while the weather looks unchanged.",
    "Air quality in {name} is less a fixed property than a question of ventilation. {name} sits {setting}. {Signature}. The last 24 hours show whether the reading across this part of {state} is climbing or clearing.",
  ],
  uv: [
    "The UV index in {name} follows the sun's angle, but cloud has the final say. The site lies {setting}. {Signature}. Across {state} the highest readings fall between late spring and midsummer, around the middle of the day.",
    "{name} lies {setting}. {Second}. For sun protection the rule across {state} is that a high UV index needs no heat at all: clear days in April regularly deliver more ultraviolet than a hazy, humid afternoon in August.",
    "How strong the ultraviolet gets in {name} is settled by sun height and cloud together. {name} sits {setting}. {Signature}. The hourly curve shows when the burn window opens, which in this part of {state} is earlier in the day than most people expect.",
  ],
  climate: [
    // THE WORD ORDER IS "WEATHER IN <PLACE> IN <MONTH>", measured 09.10.2026 over 20 US cities
    // without a UK twin (gl=us). It is the strongest result in this probe: the undifferentiated
    // "<city> weather " list — ten slots, normally owned by "forecast", "today", "10 day" and
    // "radar" — carries "in october" for 18 of 20 and "in september" for 17, ABOVE "by month"
    // (15) and "radar" (16). Phoenix spends six of its ten slots on "in <month>". The bare order
    // ("phoenix weather september") exists but only inside its own narrow prefix; it never
    // reaches the shared list. Under "<city> weather in ": october 20/20 and first for 11,
    // september 20/20 and first for 6, november 20/20, december 20/20, august 20/20.
    //
    // THE MONTH IS A LITERAL AND NOT {hottest}, and this is the correction the measurement
    // forced. What a reader asks for is OCTOBER and SEPTEMBER — travel planning after the
    // season — which no station record will ever name; and a month field here would gate the
    // template for the 44 places that hold none.
    //
    // THE STATION MONTH IS GONE FROM THIS VIEW ALTOGETHER. It used to read "The heat peaks in
    // {hottest} and the cold in {coldest}". ClimateCityView already names its own warmest and
    // coolest month THREE times — in the summary paragraph and in both the climateA and hottestA
    // FAQ answers — computed by lib/climate.ts from ERA5 monthlyTempNormal. Measured against
    // that before removing anything, rebuilding the page's formula over ERA5 1991-2020 for seven
    // cities: the page names ONE month where the facts table names a pair for five of the seven
    // (Houston page=August against facts "August and July"; San Francisco page=September against
    // "September and August"), and at Denver the lead month differs outright — the page says
    // December, the table says "January and December". The two are not even the same quantity:
    // the page ranks the monthly MEAN, the table the average daily MAXIMUM. A paragraph that
    // answers the page's own FAQ question a second time, with an extra month in it, is the defect
    // gb-city-copy took back for rain in v1.40.25. Same rule, same page, this time temperature.
    "The climate averages for {name} are the mean of many years. The site lies {setting}. {Signature}. The weather in {name} in October, or in January, is a climate question rather than a forecast one, and the table below shows month by month what that means for anyone planning around the weather in {state}.",
    "{name} lies {setting}. {Second}. The monthly averages therefore look different here from elsewhere in {state}; what the weather in {name} is like in a given month, temperature and rainfall both, is in the climate table underneath.",
    "The weather in {name} year round is the sum of position and relief. {name} sits {setting}. {Signature}. Read as climate rather than as forecast, the monthly figures are what the weather in September, in December or in any other single month gets measured against in this part of {state}.",
  ],
  history: [
    // HistoryCityView names the DATE of a record ("104 °F on 31 Jul 2022"), never a
    // climatological month, so this is the one view of the three where the station month has the
    // page to itself — see the note on climate above for the two where it does not.
    "The weather history for {name} is what actually happened, not what was expected — what the weather in {name} in September was really like, year by year. The site lies {setting}. {Signature}. Comparing a single day with the long-run average for the same date in {state} is what makes a reading meaningful.",
    "{name} lies {setting}. {Second}. Records for a single date say less about the climate of {state} than the run of years around them: what the weather in {name} in October was like in one year says little about the next, which is why the archive here reaches back decade by decade rather than season by season.",
    // The month closes its clause and the comma keeps the two apart, so a tie — 937 of the 1,900
    // places hold one for `hottest` and 801 for `coldest` — reads as "the hottest weather in July
    // and August, and the coldest in January and December" rather than running three "and"s
    // together. That chain is what gb-city-copy's history[2] shipped until this run.
    "What the archive gives for {name} is the record against which this week can be judged. {name} sits {setting}. {Signature}. For this part of {state} the archive puts the hottest weather in {hottest}, and the coldest in {coldest}.",
  ],
  longrange: [
    "A long-range forecast for {name} is a tendency rather than a day-by-day plan. The site lies {setting}. {Signature}. Beyond about ten days the useful question stops being the daily high and becomes whether the coming weeks run warmer, cooler, wetter or drier than normal for {state}.",
    "{name} lies {setting}. {Second}. A 30-day outlook for anywhere in {state} is read as a departure from the average rather than as a forecast, and the spread between the model runs matters as much as the line drawn through them.",
    "For the weeks ahead in {name} the signal lies in the pattern, not the detail. {name} sits {setting}. {Signature}. Climatology still sets the frame: in this part of {state} the heat peaks in {hottest} and the cold in {coldest}, and no outlook moves either.",
  ],
  besttime: [
    // NO MONTH FIELD HERE EITHER, and for the same reason as on climate: BestTimeView computes
    // its own warmest and coolest month from the ERA5 array and prints BOTH — in the
    // warmestCoolest line with a temperature beside each, and again in its faqA2 answer — on top
    // of the driest and wettest month in its rain bands. This template used to add "The heat
    // peaks in {hottest} and the cold in {coldest}" from the station normals, which is a second
    // answer to a question the page has already answered twice.
    "The best time to visit {name} depends on what you are willing to put up with. The site lies {setting}. {Signature}. The shoulder seasons are usually where the comfortable weather in {state} sits, so the weather in {name} in September or in October is the usual compromise between the heat and the crowds.",
    "{name} lies {setting}. {Second}. What the weather in {name} is like in a given month has less to do with the calendar than with the local pattern of this corner of {state}, and the monthly scores below weigh warmth, rain and humidity together rather than ranking temperature alone — which is what picking a time to visit actually turns on.",
    "Picking the best months for {name} means trading heat against rain. {name} sits {setting}. {Signature}. For most travellers to this part of {state} the question is what the weather in April or in October is like rather than what it does at the peak of summer.",
  ],
  heat: [
    // "heat wave" measured 18 of 20 cities and was the FIRST suggestion for 12 of them — the
    // strongest term in this view, and it was in none of these templates. "heat index" (18/20,
    // first for 5) was already here and stays.
    "A heat wave in {name} is a question of humidity as much as temperature. The site lies {setting}. {Signature}. The heat peaks in {hottest}, and it is the heat index rather than the thermometer that decides how an afternoon in {state} actually feels.",
    "{name} lies {setting}. {Second}. The body cools by evaporation, so a given temperature is harder work in damp air than in dry air, and that is the whole point of the heat index: two cities in {state} with identical highs can be far apart in how they actually feel.",
    // "heat advisory" is the National Weather Service's own term and it measured 16 of 20 cities,
    // against 5 of 20 for "heat warning" — and the advisory IS issued on the heat index rather
    // than the air temperature, so naming it states a fact rather than placing a keyword.
    // ("heat wave" leads at 18/20 and first for 12; it is carried by the first template.)
    "What makes a hot day dangerous in {name} is how little the night gives back, and a heat advisory in {state} is issued on the heat index rather than the air temperature for the same reason. {name} sits {setting}. {Signature}. Overnight lows matter more than the peak of the heat index: across {state} it is a run of warm nights, not one hot afternoon, that turns a hot spell into a health problem.",
  ],
  fire: [
    "Fire weather in {name} is a drying problem before it is a wind problem. The site lies {setting}. {Signature}. Fuels dry out through the hottest, clearest weeks, and in {state} it is the first strong wind after that drying which does the damage.",
    "{name} lies {setting}. {Second}. Red-flag conditions anywhere in {state} are the combination rather than any single value: low humidity, cured fuel and wind arriving together.",
    "What raises the fire risk around {name} is the sequence, not one hot day. {name} sits {setting}. {Signature}. The heat peaks in {hottest} in this corner of {state}, and the weeks afterwards are usually when the fuels are driest.",
  ],
  mountain: [
    "For the higher ground around {name} the constraint is the freezing level, not the valley temperature. The site lies {setting}. {Signature}. Every thousand feet of climb costs a few degrees, which is why a mild morning in {state} can still mean ice on an exposed slope.",
    "{name} lies {setting}. {Second}. On the slopes above, daylight is the planning limit long before the cold is, and across {state} a sun-facing aspect behaves like a different mountain from the shaded side of the same ridge.",
    "Conditions above {name} are not the conditions in it. {name} sits {setting}. {Signature}. Down here the cold bottoms out in {coldest}, and higher up the freezing level sits lower and holds longer, so that season runs deeper and longer across the mountains of {state}.",
  ],
  solar: [
    "Solar output at {name} tracks daylight and cloud rather than warmth. The site lies {setting}. {Signature}. Panels in {state} give their most in the long, clear days either side of midsummer, and a cool, bright day beats a hot, hazy one.",
    "{name} lies {setting}. {Second}. Output falls with cloud, dust and heat — a panel loses efficiency as it warms, so the best yields in {state} come from bright cold rather than from the hottest afternoons.",
    "What a solar array at {name} earns is set by the sun's angle and the sky above it. {name} sits {setting}. {Signature}. In this part of {state} the cold bottoms out in {coldest}, which is also the shortest-day end of the year and where panel output is lowest.",
  ],
  wind: [
    // SPEED and DIRECTION, not the gust. Measured over 20 US cities: wind speed 19/20, wind
    // forecast 18/20 (first for 8), wind direction 16/20, wind map 12/20 — and "gust" only
    // 5/20. The first draft led on gusts, which is the right emphasis meteorologically and the
    // wrong one for a reader typing "denver wind speed". The gust still earns its sentence; it
    // just no longer displaces the two terms people actually search.
    "Wind in {name} is mostly a matter of what the terrain does to it. The site lies {setting}. {Signature}. A wind forecast for {state} is read for speed and direction together, because the same pressure pattern becomes very different wind speeds a few miles apart — and the gusts inside it are what move things.",
    "{name} lies {setting}. {Second}. For wind energy anywhere in {state} the useful figure is the distribution of wind speeds across the year rather than any single reading, since output rises with the cube of the wind speed.",
    "Whether {name} is a windy place depends on the season as much as the site. {name} sits {setting}. {Signature}. Across {state} the strongest sustained wind speeds come in spring, when the temperature contrast over the continent is at its sharpest.",
  ],
  farming: [
    "For growing anything around {name} the limits are the frost dates and the day length. The site lies {setting}. {Signature}. What sets the ends of the growing season in this part of {state} is the cold, which bottoms out in {coldest}.",
    "{name} lies {setting}. {Second}. Photoperiod is the half of the problem that never varies: the latitude of {state} decides which crops can flower here at all, whatever a particular year does with the temperature.",
    "What decides a season around {name} is rainfall timing more than rainfall total. {name} sits {setting}. {Signature}. A wet spring and a dry one can carry the same annual rainfall and still make an entirely different growing season across {state}.",
  ],
  soaring: [
    "Soaring conditions at {name} are made by the sun, so the day has a ceiling and a clock. The site lies {setting}. {Signature}. Thermals build through the morning as the ground warms, and in {state} the strongest lift comes on dry, unstable afternoons.",
    "{name} lies {setting}. {Second}. A soaring day in {state} is bounded at both ends: too early and the ground has not warmed, too late and the lift has already collapsed.",
    "What a soaring day at {name} offers depends on heating and stability together. {name} sits {setting}. {Signature}. The heat peaks in {hottest} in this part of {state}, though the best lift often comes earlier, before the air turns humid.",
  ],
  confidence: [
    // "A 10-day forecast for {state}" was shipped here and it UNDERSTATES the page: a number in
    // a paragraph labels what the reader can count, and buildLongRange feeds the grid
    // `daily.slice(0, 16)`. Ten days is the right number for the TITLE, where it advertises the
    // query Americans actually type — but a label and a promise are different jobs, and the
    // Spanish layer had to take back exactly this mistake in v1.38.80. Recast so the sentence
    // makes its point about forecast skill without labelling a window the page does not show.
    "How far ahead a forecast holds for {name} depends on what carries the weather there. The site lies {setting}. {Signature}. Across {state} the first few days are reliable and the far end of the run is a tendency, and the drop-off is steeper in some patterns than others.",
    "{name} lies {setting}. {Second}. Forecast confidence is not one number for the whole of {state}: a settled pattern holds for days, while a convective one can be wrong about tomorrow afternoon.",
    "The spread between model runs is what measures a forecast for {name}. {name} sits {setting}. {Signature}. Where the runs agree, the outlook for this part of {state} can be taken at face value; where they diverge, the range is the forecast.",
  ],
  flood: [
    // THE AMERICAN FLOOD VOCABULARY, measured 09.10.2026 over 20 US cities:
    //   flood map       20/20, median rank 2, first suggestion for 7
    //   flood zone      17/20, first for 4   ·  flood watch 14/20  ·  flood warning 12/20
    //   flood plain      8/20                ·  flood risk 8/20 (weaker here than in Britain)
    // "flood map" was in none of these templates and it is the strongest term in the view
    // ("houston flood map", "houston flood zone map by address"). ZONE, WATCH and PLAIN are
    // FEMA and National Weather Service words with no British counterpart — that market says
    // "flood alert" and "flood defences" instead (see gb-city-copy), which is why the two
    // template sets are separate rather than shared.
    "Flood risk in {name} is about where the water goes, not only how much falls. The site lies {setting}. {Signature}. A flood map for {state} shows which ground the water reaches, and the zone a property sits in describes that path rather than the last storm to come through.",
    // watch/warning is the National Weather Service's own distinction and it is what the two
    // measured terms MEAN, so naming both earns them rather than repeating a keyword: a flood
    // watch says the conditions are in place, a flood warning says it is happening or imminent.
    "{name} lies {setting}. {Second}. A flood watch across {state} means the conditions are in place and a flood warning means it is already happening, and the two arrive on different clocks: flash flooding within the hour, river flooding over days as a catchment fills.",
    "What matters for flooding around {name} is the state of the ground before the rain. {name} sits {setting}. {Signature}. Saturated or frozen soil sheds almost everything that lands on it, so the same storm over {state} can pass quietly in one week and overwhelm a creek in the next — and a floodplain is drawn from where the water has gone before, not from where it went last year.",
  ],
  // RiverFlood.tsx renders TWO routes — /flood-risk and /river-weather — and takes a `variant`
  // prop for it. usCityCopy was called with a hard-wired "flood", so a reader who opened
  // /river-weather/<city> was handed a flood-risk paragraph instead of one about the river.
  //
  // A READING FIX, NOT A RANKING ONE: /river-weather carries a cross-canonical onto its
  // flood-risk twin and, in that route's own words, "consolidates ALL ranking signals" there, so
  // the duplicate was never self-cannibalising in the index. It was the wrong text for the page.
  river: [
    "What a river level near {name} is doing is a question about the catchment rather than about the sky overhead. The site lies {setting}. {Signature}. Across {state} the level answers to rain that fell upstream, which is why it can still be climbing on a day that is dry here.",
    "{name} lies {setting}. {Second}. A river gauge in {state} is read as a trend rather than as a reading, and the stage at the gauge matters more than the rainfall total that produced it.",
    "Water passing {name} is fed from upstream and arrives with a lag. {name} sits {setting}. {Signature}. The size of the catchment sets that lag across {state} — hours on a short, steep one and days on a long, flat one — which is why a crest can arrive after the sky has cleared.",
  ],
  outdoor: [
    "Whether it is a good day outdoors in {name} is rarely about temperature alone. The site lies {setting}. {Signature}. Humidity, wind and ultraviolet decide how a run or a ride in {state} actually feels, and the hourly view is where the window shows up.",
    "{name} lies {setting}. {Second}. For a run or a ride the early morning is usually the best of the day in this part of {state}, and the gap between a comfortable hour outdoors and an unpleasant one can be small.",
    "Timing matters more than the daily high for anyone active in {name}. {name} sits {setting}. {Signature}. The heat peaks in {hottest} in this part of {state}, and then the usable part of the day shifts towards dawn.",
  ],
};

/** Deterministic, order-independent hash — the same shape de-city-copy uses, so two sibling
 *  cities on one view land on different templates without any state being kept. */
function stableHash(...parts: string[]): number {
  let h = 2166136261;
  for (const p of parts) {
    for (let i = 0; i < p.length; i++) {
      h ^= p.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
  }
  return Math.abs(h);
}

const upperFirst = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

/** Fill one template. Returns `undefined` when a placeholder has no value, which is how a
 *  month-bearing template is skipped for the two cities without verified normals. */
function fill(t: string, name: string, f: UsCityFacts): string | undefined {
  const values: Record<string, string | undefined> = {
    name,
    state: f.state,
    setting: f.setting,
    signature: f.signature,
    Signature: upperFirst(f.signature),
    second: f.second,
    Second: upperFirst(f.second),
    hottest: f.hottest,
    coldest: f.coldest,
  };
  let missing = false;
  const out = t.replace(/\{(\w+)\}/g, (_, k: string) => {
    const v = values[k];
    if (v === undefined || v === "") {
      missing = true;
      return "";
    }
    return v;
  });
  return missing ? undefined : out;
}

/**
 * The English extra paragraph for a US place, or `undefined` everywhere else.
 *
 * Four gates in order — language, country, shadowed twin, facts entry — then a template chosen
 * from the slug AND the view, so one city opens differently on two views and two neighbours
 * usually differ on the same view.
 */
export function usCityCopy(view: UsCityView, lang: string, place: UsCityPlace): string | undefined {
  if (lang !== "en") return undefined;
  if (place.countryCode?.toUpperCase() !== "US") return undefined;
  if (place.shadowed) return undefined;
  const f = usCityFacts(place.slug);
  if (!f) return undefined;
  const pool = TEMPLATES[view];
  if (!pool) return undefined;
  // The name goes in LOCALIZED, not raw: the place store carries the canonical spelling, and
  // for English that is what the reader expects to see.
  const name = localizedCity(place.name, "en", place.countryCode);
  // `river` is OFFSET AGAINST `flood` rather than drawn independently: RiverFlood renders both
  // views from the same data, a visitor moving between /flood-risk and /river-weather sees both,
  // and with independent draws a third of the cities opened the two pages on the same template.
  // Stepping one past flood's index guarantees a different shape for every city.
  const seedView = view === "river" ? "flood" : view;
  const drawn = stableHash(place.slug!.toLowerCase(), seedView) % pool.length;
  const start = view === "river" ? (drawn + 1) % pool.length : drawn;
  // Rotate from the hashed position so a city whose first choice needs an unavailable month
  // still gets a paragraph rather than none.
  for (let i = 0; i < pool.length; i++) {
    const out = fill(pool[(start + i) % pool.length], name, f);
    if (out) return out;
  }
  return undefined;
}

/** Postal abbreviations, keyed by the region name the place store carries for a US city.
 *  The abbreviation rather than the spelled-out state, for two measured reasons: Trends puts
 *  "phoenix az weather" at 65 against "weather in phoenix" at 100, and every competitor title
 *  in the SERP uses it ("Phoenix, AZ Weather Forecast", "Boise, ID"). It is also four to
 *  fourteen characters shorter, which is what keeps the title inside its budget. The spelled-out
 *  state is not lost: it is in the meta description lead and in the body paragraph. */
const STATE_ABBR: Record<string, string> = {
  Alabama: "AL", Alaska: "AK", Arizona: "AZ", Arkansas: "AR", California: "CA",
  Colorado: "CO", Connecticut: "CT", Delaware: "DE", "District of Columbia": "DC",
  Florida: "FL", Georgia: "GA", Hawaii: "HI", Idaho: "ID", Illinois: "IL", Indiana: "IN",
  Iowa: "IA", Kansas: "KS", Kentucky: "KY", Louisiana: "LA", Maine: "ME", Maryland: "MD",
  Massachusetts: "MA", Michigan: "MI", Minnesota: "MN", Mississippi: "MS", Missouri: "MO",
  Montana: "MT", Nebraska: "NE", Nevada: "NV", "New Hampshire": "NH", "New Jersey": "NJ",
  "New Mexico": "NM", "New York": "NY", "North Carolina": "NC", "North Dakota": "ND",
  Ohio: "OH", Oklahoma: "OK", Oregon: "OR", Pennsylvania: "PA", "Rhode Island": "RI",
  "South Carolina": "SC", "South Dakota": "SD", Tennessee: "TN", Texas: "TX", Utah: "UT",
  Vermont: "VT", Virginia: "VA", Washington: "WA", "West Virginia": "WV", Wisconsin: "WI",
  Wyoming: "WY",
  // Territories the gazetteer also files under US.
  "Puerto Rico": "PR", Guam: "GU", "U.S. Virgin Islands": "VI", "American Samoa": "AS",
  "Northern Mariana Islands": "MP",
};

/**
 * The `<title>` for a US city page in English, or `undefined` for every other page.
 *
 * WHY NOT THE SHARED TEMPLATE: `t.metaTitle` reads "<City> Weather — Today, Hourly & 16-Day
 * Forecast" and it also carries /weather/italy/rome. Two things about it are wrong for the
 * United States specifically, and both were measured on 05.10.2026:
 *
 *   • IT NEVER NAMES THE STATE. Trends ranks "phoenix az weather" 65, "az weather" 60 and
 *     "arizona weather" 55 against "weather in phoenix" at 100, and every competing result
 *     in that SERP names it. Ours named it nowhere.
 *   • "16-DAY" IS NOT AN AMERICAN SEARCH TERM. The related-search blocks for Phoenix, Boise,
 *     Denver, Buffalo, Oklahoma City and Miami return 10, 14, 15 and 30 days — never 16. The
 *     top organic result for "phoenix weather" is literally titled "10-Day Weather Forecast
 *     for Phoenix, Arizona". 16 days is the GERMAN horizon word ("wetter 16 tage", and the
 *     German SERP titles read "16 Tage Trend"), which is why de-city-title keeps it there.
 *     Naming ten days understates a page that serves sixteen; it does not misstate it, and no
 *     American query asks for the longer number.
 *
 * The state ABBREVIATION also does the job the parenthesised region was doing for same-name
 * places — "Columbus, OH" separates it from "Columbus, GA" more plainly than "Columbus (Ohio)"
 * — so this takes the plain localized name rather than the region-qualified label.
 *
 * THREE LENGTHS, AND THAT IS THE POINT. The title body budget is 49 characters, and measuring
 * what the clamp actually does to a 52-character title was the finding that shaped this
 * function: `clampTitle` cuts at the first separator, so "Winston-Salem, NC Weather — Hourly &
 * 10-Day Forecast" came back as "Winston-Salem, NC Weather" — the whole intent tail gone. The
 * SHIPPED titles already had this problem without the state: every US city whose name runs past
 * eleven characters was serving "<City> Weather — Today, Hourly", the "& 16-Day Forecast"
 * silently clamped away. So this picks the richest form that FITS instead of handing the clamp
 * something to amputate, and the shortest form still carries city, state and two intent words.
 *
 * Returns undefined when the region name is not a state we recognise, which leaves the shared
 * template in place.
 */
export function usCityTitle(
  cityLoc: string,
  lang: string,
  place: { countryCode: string; regionName?: string },
): string | undefined {
  if (lang !== "en") return undefined;
  if (place.countryCode?.toUpperCase() !== "US") return undefined;
  const abbr = place.regionName ? STATE_ABBR[place.regionName.trim()] : undefined;
  if (!abbr) return undefined;
  const head = `${cityLoc}, ${abbr} Weather`;
  // FIVE rungs, and the last two were added when the guard found "North Richland Hills": at
  // twenty characters the name alone pushes even "— Hourly & 10-Day" to width 50 against a
  // budget of 49, and clampTitle then cut the tail to "… Weather — Hourly", losing the horizon
  // term that the whole title exists to carry. Where something has to go, "Hourly" goes before
  // "10-Day" does: the ten-day form is the query that ranks (weather.com's top result for
  // "phoenix weather" is titled "10-Day Weather Forecast for Phoenix, Arizona"), while hourly
  // is served by the page regardless. The shortest rung still carries city, state and one
  // intent term, which is the floor the guard asserts.
  const forms = [
    `${head} — Today, Hourly & 10-Day Forecast`,
    `${head} — Hourly & 10-Day Forecast`,
    `${head} — Hourly & 10-Day`,
    `${head} — 10-Day Forecast`,
    `${head} — 10-Day`,
  ];
  return forms.find((t) => titleWidth(t) <= TITLE_BODY_BUDGET) ?? forms[forms.length - 1];
}

/** For the guard: the states this title knows, so a missing one is visible rather than silent. */
export const US_STATE_ABBR: Readonly<Record<string, string>> = STATE_ABBR;

/**
 * The two evergreen questions Google's own "People also ask" raises for US cities, answered —
 * or an empty list for every other page.
 *
 * WHY THESE TWO AND NO MORE. Checked on 05.10.2026 across Phoenix, Boise, Denver, Buffalo,
 * Oklahoma City, Miami, Louisville, Chattanooga and Fort Collins, Google surfaced "what is the
 * coldest month in …" or the hottest for EVERY ONE of them. The generated city FAQ answers only
 * live questions — what it is doing now, whether it will rain today — so the question Google
 * actually asks had no answer on the page at all.
 *
 * The temptation is to add "when is the best time to visit" and "does it snow" as well, because
 * PAA asks those too. Both are refused here, and for the same reason: neither can be DERIVED.
 * The best month is the dry season in Miami and Key West and the shoulder season in Denver, so a
 * mechanical rule would be wrong in the tropics; and snowfall does not follow from the frost
 * months this table holds (a mean monthly minimum above freezing still allows the snow that
 * closes Atlanta and Dallas). Answering them needs a written line per city, which is a content
 * pass, not a wiring change. Guessing them would read exactly like knowing them.
 *
 * Both answers lead with the month, because that is the answer, and then carry the city's own
 * clause so the two are not interchangeable between cities.
 */
export function usCityFaq(
  lang: string,
  place: UsCityPlace,
  cityLoc?: string,
): Array<{ q: string; a: string }> {
  if (lang !== "en") return [];
  if (place.countryCode?.toUpperCase() !== "US") return [];
  if (place.shadowed) return [];
  const f = usCityFacts(place.slug);
  if (!f || !f.hottest || !f.coldest) return [];
  const name = cityLoc ?? localizedCity(place.name, "en", place.countryCode);
  const plural = (m: string) => m.includes(" and ");
  return [
    {
      q: `What is the hottest month in ${name}?`,
      a: `${f.hottest} — measured on the 1991–2020 station normals, that ${plural(f.hottest) ? "pair of months carries" : "month carries"} the highest average daily maximum of the year in ${name}, ${f.state}. ${upperFirst(f.signature)}.`,
    },
    {
      // The GEOGRAPHY rather than the second clause, and that came from reading it: Phoenix's
      // coldest-month answer ended on the summer monsoon and Miami's on the wet season, because
      // no clause in this table knows which question it is standing under. The setting always
      // does fit, whichever month is being asked about.
      q: `What is the coldest month in ${name}?`,
      a: `${f.coldest} — on the same normals, that ${plural(f.coldest) ? "pair of months has" : "month has"} the lowest average overnight minimum in ${name}, ${f.state}, which lies ${f.setting}.`,
    },
  ];
}

/** The views a template exists for — for the guard and for callers deciding whether to wire in. */
export const US_CITY_VIEWS = Object.keys(TEMPLATES) as UsCityView[];

/** Raw templates, for the guard only: it checks placeholders and product words without having
 *  to infer them from 128 rendered paragraphs. */
export const US_CITY_TEMPLATES: Readonly<Record<UsCityView, Templates>> = TEMPLATES;
