// ENGLISH LAYER FOR AUSTRALIAN PLACES — the view paragraph, the titles and the FAQ.
//
// ── THE GATE, and why it is this narrow ───────────────────────────────────────────────────
//
// Everything here fires ONLY when the page language is English AND the country is Australia AND
// the place carries a row in au-city-facts. No other language gets it and no other place does.
// That is the brief, not caution: the English pages of Australian places are to get better
// without anything moving for the 33 other languages or for the English pages of anywhere else.
// Editing the shared strings (i18n-seo, city-vertical-context) would have done exactly that —
// "Wetter Sydney" would have moved with "Sydney weather".
//
// There are now five English-or-other doors on the view paragraph, and they exclude each other
// by construction: de-city-copy demands German, es-/it-/pt-city-copy their own languages,
// us-city-copy demands English AND the United States, capital-city-copy demands English and
// refuses the United States AND Australia, and this one demands English AND Australia. The
// refusal of Australia inside capital-city-copy is the half that had to be added: that table
// carried au/sydney and au/canberra in its curated tier, and two layers on one page would print
// two paragraphs about the same place. Those two rows moved here, prose and all, and
// capital-city-copy.guard.test.ts asserts that no Australian row is left behind — a row no gate
// ever reads is a trap for the next guard.
//
// ── WHAT WAS MEASURED, 08.10.2026, AND WHY IT IS NOT THE CAPITAL MEASUREMENT ───────────────
//
// Google autocomplete for `<place> weather ` — the trailing space is what makes Google complete
// the CONTINUATION instead of the place name — over 162 Australian places, one call each, hl=en
// and gl=au; then Google Trends related queries (geo=AU, 12 months) for Sydney, Melbourne and
// Brisbane, and the live SERPs for "melbourne weather", "newcastle weather", "brisbane weather
// 14 days" and "adelaide weather by month".
//
//   Token      places    median best rank   first in list
//   forecast   162/162          1                137
//   today      137/162          5                  3
//   radar      100/162          6                  1
//   tomorrow    99/162          6                  1
//   14 day      99/162          2                 18
//   bom         92/162          7                  0
//   14 days     69/162          2                  6
//   7 days      65/162          7                  1
//   by month    29/162          7                  1
//   21 day      20/162          6                  0
//   30 day      18/162          5                  0
//   28 day      15/162          4                  1
//   16 day       0/162          -                  -
//
//   1. "FORECAST" IS THE FORMULA OF THIS MARKET. It leads 137 of 162 lists. The capital corpus
//      is the other way round — there `by month` leads 91 of 221 and `forecast` only 48 — so the
//      capital layer's title, which is built around "by month", would be the wrong title here.
//      Trends agrees flatly: "sydney weather forecast" 100, "sydney weather 14 days" 13,
//      "sydney weather now" 9.
//   2. THE HORIZON WORDS ARE 14 AND 7 DAYS. 14 is the strong one, 7 the second, and 7 is the
//      window the Bureau of Meteorology publishes. 21 and 28 days are here too, because those
//      are the Bureau's outlooks. "16-day" draws NOTHING, as in every English market — it is the
//      German horizon word, which is why de-city-title keeps it there.
//   3. "BOM" IS IN 92 OF 162 LISTS, and no other market measured has a counterpart. It does not
//      belong in our titles — we are not the Bureau — but it says what the searcher expects to
//      find: a radar loop, rainfall totals, climate statistics, observations. The product words
//      below are chosen with that in mind.
//   4. THE STATE IS A DISAMBIGUATOR IN QUERIES AND A STANDARD IN TITLES. Autocomplete adds it
//      for names that exist elsewhere, not for the big cities: NSW 28/75, VIC 12/36, QLD 6/24,
//      and the hits are Newcastle, Lismore, Orange, Sale, Castlemaine, Portland, Gladstone,
//      Warwick, Maryborough, Albany, Port Pirie, Launceston, Burnie, Palmerston and Katherine.
//      Competitor titles carry it nearly everywhere: "Melbourne, Victoria" (Bureau of
//      Meteorology), "Melbourne, Victoria, Australia Weather Forecast" (AccuWeather), "Weather
//      for Melbourne, VIC 3000" (nine.com.au), "Melbourne, VIC Weather Forecast" (Yahoo),
//      "Newcastle, New South Wales" (Bureau), "Newcastle Weather Forecast, NSW 2300"
//      (WillyWeather, with the postcode), "Brisbane, Queensland, Australia 14 day weather
//      forecast" (timeanddate), "Brisbane, QLD, AU 14 Days Weather" (The Weather Network).
//      Ours named it nowhere. So the abbreviation goes in the title and the spelled-out state
//      into the body — the same split us-city-copy arrived at, from different evidence.
//   5. RADAR IS A FIRST-CLASS PRODUCT HERE, not a tail term. For "brisbane weather" the TOP
//      related query is "brisbane weather radar" at 100, ahead of forecast itself; the rising
//      query for Melbourne is "melbourne weather radar 256 km" at +250%, one of the Bureau's
//      named radar ranges. "rain radar bom" is in 15 of 20 per-view lists at rank 1.
//   6. "BY MONTH" BELONGS ONE LEVEL DOWN. Weak on the plain query (29/162) and dominant on the
//      per-view probes: `average temperature by month` 19/20 at rank 1, `climate by month`
//      19/20, `humidity by month` 13/20, `rainfall by month` 12/20, `uv index by month` 7/20.
//   7. THE FIRE PAGE IS CALLED BUSHFIRE. `bushfire` 20/20, `bushfire map` 19/20 at rank 1,
//      `bushfire today` 18/20 — while `wildfire` collapses after the bare word (3/20 for "map")
//      and drifts to American places, a restaurant and a shoe brand. The shipped title says
//      "Wildfire Risk", which is what the capital measurement put there, and for Australia it is
//      the wrong word. Same shape as the German `aqi` case: technically correct is not findable.
//   8. THE FLOOD PAGE IS CALLED FLOOD MAP. `flood map` 17/20 at rank 1 and `flood zone`/`flood
//      zone map` 12/20, against 4 to 6 for `flood risk` — Australian councils publish flood
//      overlays and flood studies, and that is the vocabulary people bring.
//   9. TWO MORE LOCAL PRODUCT WORDS the other English corpora do not have: `uv rating`, in 16 of
//      20 lists at rank 2 — it appears in no other market measured — and the rainfall family
//      `rainfall last 24 hours` (19/20 rank 1) and `rainfall last 7 days` (17/20 rank 1), which
//      is what rain tracking looks like in a country that counts it.
//  10. WHAT RANKS for "adelaide weather by month" is not the forecast services: the Bureau's
//      "Climate statistics for Australian locations", AccuWeather's monthly page, WeatherSpark,
//      australia.com, Wikipedia's "Climate of Adelaide", holiday-weather.com and Virgin
//      Australia's climate guide. Monthly climate content is the winnable ground; the live
//      forecast is not, because the Bureau sits there and Google's own panel sits above it.
//      Google's People-also-ask on that SERP: "What is the best month to visit Adelaide?",
//      "What is the coldest month in Adelaide?", "Does Adelaide get hot in summer?"
//
// None of that means piling the words up — that stopped being a ranking factor twenty years ago
// and reads like a machine. It means two things, and both are in the templates:
//
//   A. EACH VIEW SPEAKS ITS OWN MEASURED AUSTRALIAN PRODUCT WORD. The radar page says "rain
//      radar" and "loop", the fire page says "bushfire", the flood page says "flood map" and
//      "flood zone", the UV page says "UV rating", the climate page says "by month" and
//      "climate averages", the history page says "rainfall totals" and "records". Until now all
//      of these carried the same latitude-derived paragraph from city-vertical-context, which
//      contains none of those words and barely differs between Darwin and Hobart.
//   B. THE PARAGRAPH NAMES THE STATE, and where the station data allows it, a month. It names it
//      in the FIRST clause, because composeMetaDesc cuts the lead at the first clause boundary
//      and that is what enters the SERP — the defect the American campaign found by reading its
//      own rendered snippets, where Chicago's lead was "On the south-western shore of Lake
//      Michigan" with neither the city nor the state in it.
//
// ── BUILD RULES ───────────────────────────────────────────────────────────────────────────
//
// Carried over from de-, us- and capital-city-copy, where each was learnt from a defect:
//
//   A. A PLACE CLAUSE THAT OPENS A SENTENCE IS CAPITALISED. `signature` and `second` are stored
//      lower case, so a template that puts one after a full stop uses {Signature} / {Second}.
//   B. NOTHING AFTER A PLACE CLAUSE MAY REFER BACK TO ITS CONTENT. Over 158 places and 20 views
//      no template can know what the clause said, so no "that", no "which is why", no "and
//      precisely therefore" may hang off one.
//   C. NO TEMPLATE REPEATS A NUMBER THE PAGE ALREADY PRINTS. The tiles carry the live values.
//      The month names are the exception, and they are evergreen climate rather than a reading.
//   D. A TEMPLATE THAT NEEDS A MONTH IS SKIPPED WHERE NO MONTH IS VERIFIED. Darwin has neither a
//      hottest nor a coldest month that the tolerance band can name, and that is a true
//      statement about Darwin. `fill` returns undefined for a template whose placeholders cannot
//      all be filled and the rotation moves on, rather than printing an empty slot. BOTH month
//      fields are checked on EVERY path: a condition one path tests and its neighbour does not is
//      a sleeping crash, which is how a generator in the American campaign died at the first
//      tropical place after thirty-six batches.
//   E. TWO OF THE EIGHT STATES NEED AN ARTICLE IN A SENTENCE. "across Northern Territory" and
//      "in Australian Capital Territory" are both wrong; "across the Northern Territory" and
//      "in the Australian Capital Territory" are right, while the apposition after a comma drops
//      it ("Darwin, Northern Territory"). So there are two forms and they are not
//      interchangeable — {state} for the apposition and {theState} inside a sentence. The
//      capital layer found the same trap on country names, where 22 of 223 places needed "the",
//      and where the rule "ends in -s" would have been wrong eight times.
//   F. NO TEMPLATE OPENS TWO SENTENCES IN A ROW ON THE SAME WORDS. The American templates all
//      say "The city lies {setting}", which put "The city lies …" next to a `signature` that
//      also began "The city stands …" for thirteen places. Here the place clause is carried by
//      "{name}, {state} sits {setting}" or by a mid-sentence "lies {setting}", and the guard
//      counts how many templates of one view share an opening.
import { localizedCity } from "@/lib/place-i18n";
import { auCityFacts, type AuCityFacts } from "./au-city-facts";
import type { CityFaqOpts } from "./city-faq-opts";
import { formAvoidingNeighbours, resolveNeighbourForms, type FormPlace } from "./neighbour-form";
import { stableHash } from "./stable-hash";
import { clampTitle, titleWidth, TITLE_BODY_BUDGET } from "./title-clamp";

/** The views a paragraph is written for — the same surface capital-city-copy covers, so the
 *  language gates sit on exactly the same set of pages. */
export type AuCityView =
  /**
   * Die HAUPTSEITE `/weather/australia/<ort>` — nachgetragen am 11.10.2026, nach us- und
   * gb-city-copy. Die vier Fenster-Varianten darunter waren seit dem 09.10. versorgt, die
   * Grundseite selbst nicht: sie bekam von den 71 geschriebenen Zeilen nichts.
   *
   * Die 86 VORSTADTZEILEN der Tabelle (Ashfield, Blacktown, Chatswood, Brunswick, Coburg …)
   * tragen bewusst kein `setting` — sie fuehren nur Bundesstaat und Monate. Alle drei
   * Fassungen hier verlangen `setting` und `second`, diese Orte bekommen also KEINEN Absatz,
   * und das ist das richtige Ergebnis: eine Vorstadt zehn Kilometer neben Sydney hat nichts
   * Eigenes ueber ihr Wetter zu sagen. Der Waechter prueft ausdruecklich nur die Orte MIT
   * Prosa (AU_CITY_WRITTEN_KEYS), die Luecke ist also keine, die er zudeckt.
   */
  | "weather"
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
  | "outdoor"
  | "climaterisk"
  | "river"
  // ── THE FOUR FORECAST-WINDOW VARIANTS OF THE MAIN WEATHER PAGE (09.10.2026) ──────────────
  //
  // /tomorrow, /weekend, /14-days and /hourly are not secondary verticals but they are separate
  // indexable URLs with their own <title>, and theirs named no state — the shipped variant
  // template takes the place alone, `metaTitle` is `(c: string) => string`. The capital layer
  // covers them since 09.10.2026 and refuses Australia, so Australian variant pages fell back
  // to the bare template.
  //
  // Measured the same way as everything else here, over 20 collision-free Australian places:
  //
  //   tomorrow   `weather tomorrow` 20/20 at rank 1, then `tomorrow morning` 16/20 r1 and
  //              `tomorrow hourly` 16/20 r1, `tomorrow night` 8/20 r1. The one-day page is read
  //              hour by hour, so the title carries the hour.
  //   weekend    `weather saturday` 20/20 at rank 1 — AHEAD of `weather weekend` (18/20 r1),
  //              with `next weekend` 15/20 and `saturday and sunday` 6/20. The named day beats
  //              the collective noun in this market, which is why the title says both.
  //   14-days    `weather 14 day forecast` 20/20 at rank 1 as a WHOLE PHRASE — not "14 days" on
  //              its own. The brand tails are the market's: `14 day forecast bom` 13/20,
  //              `… accuweather` 12/20.
  //   hourly     `weather hourly` 20/20 at rank 1, with `hourly today` and `hourly tomorrow`
  //              behind it. `radar` is in 18 of 20 of the same lists, which says the hourly
  //              reader is the radar reader.
  | "tomorrow"
  | "weekend"
  // The key is spelled exactly as the route spells it.
  | "14-days"
  | "hourly";

/** The views a PARAGRAPH is written for. /14-days and /hourly get a title and no paragraph: they
 *  render the main weather page's body, which already carries the place's own profile, and
 *  `windowVariantDescription` only routes `tomorrow` and `weekend` through the lead composer.
 *  The same split capital-city-copy makes, for the same reason. */
export type AuCityParagraphView = Exclude<AuCityView, "14-days" | "hourly">;

/** What the caller has to know about the place — a subset of `City`. */
export interface AuCityPlace {
  countryCode: string;
  name: string;
  slug?: string;
  /** A same-name twin in the same country shares the slug and must NEVER inherit the primary
   *  place's text — the same rule the city profile applies. */
  shadowed?: boolean;
}

/** Postal abbreviations for the eight states and territories, keyed by the spelled-out name the
 *  place store returns as `admin1` and au-city-facts stores. The abbreviation rather than the
 *  full name in titles, for the measured reason in the header: every national competitor writes
 *  it that way ("Melbourne, VIC 3000", "Brisbane, QLD, AU", "Newcastle … NSW 2300"), and it
 *  saves two to twenty-six characters against a budget of 49. */
const STATE_ABBR: Record<string, string> = {
  "New South Wales": "NSW",
  Victoria: "VIC",
  Queensland: "QLD",
  "Western Australia": "WA",
  "South Australia": "SA",
  Tasmania: "TAS",
  "Northern Territory": "NT",
  "Australian Capital Territory": "ACT",
};

/** The states whose name takes "the" inside a sentence. Listed rather than derived, because
 *  every derivable rule is wrong somewhere: "ends in Territory" happens to work for both of
 *  these today, and it is one gazetteer rename away from not working, while a list of two is
 *  checked by reading it. The apposition form never takes the article. */
const STATE_ARTICLE = new Set(["Northern Territory", "Australian Capital Territory"]);

/** The state as it stands inside a sentence — "across the Northern Territory", "in Victoria". */
export function stateInSentence(state: string): string {
  return STATE_ARTICLE.has(state) ? `the ${state}` : state;
}

/** Placeholders: {name} {state} {theState} {setting} {signature} {Signature} {second} {Second}
 *  {hottest} {coldest} {wettest} {driest}. */
type Templates = readonly [string, string, string];

const TEMPLATES: Record<AuCityParagraphView, Templates> = {
  // Die Hauptseite. Hausform dieser Datei: „{name}, {state}" zusammen, und `{theState}` dort,
  // wo der Bundesstaat IM Satz steht — `stateInSentence` setzt den Artikel, wo er hingehoert
  // („the Northern Territory", aber „South Australia"). Keine Tageszahl im Fliesstext: das
  // Raster darunter hat sechzehn Zeilen, dieselbe Regel wie in gb- und us-city-copy.
  weather: [
    "Where {name}, {state} lies — {setting} — sets the terms for its weather before any front arrives. {Second}. The hourly forecast on this page is drawn for this location rather than for {theState} as a whole.",
    "For {name}, {state} the weather starts with the ground: {setting}. {Second}. Two places a short drive apart in {theState} can share a forecast on paper and have a different afternoon.",
    "{Name}, {state} sits {setting}. {Second}. The hourly forecast on this page follows the ground rather than the map, which is why {name} and a neighbour down the road in {theState} can read differently on the same day.",
  ],
  nowcast: [
    "The rain radar for {name}, {state} answers a narrower question than the forecast does: whether the next hour here stays dry. {Name} sits {setting}. {Signature}. Watching the loop rather than one frame is the whole trick, because the direction a cell is travelling decides whether it crosses the suburbs or passes a few kilometres to one side.",
    "{Name}, {state} lies {setting}, and storm cells across {theState} broadly travel west to east. {Second}. The live radar shows where the echoes are heading, not merely that rain is somewhere in the district.",
    "Anyone opening the rain radar for {name}, {state} wants the next two hours, not the week. {Name} lies {setting}. {Signature}. Which side of {theState} a cell has come from matters as much as its direction, because that decides how much moisture it is still carrying.",
  ],
  pollen: [
    "The pollen count in {name}, {state} follows the weather, and the weather follows a position {setting}. {Signature}. Grass pollen is the one that matters most across {theState}: it peaks from late spring into summer, and a windy afternoon after a warm week is the worst combination of all.",
    "What the pollen count in {name}, {state} does next follows the weather over ground that lies {setting}. {Second}. For anyone with hay fever in {theState} the timing is the point, because the season moves with warmth and wind rather than with the calendar, and the start of the grass count shifts by weeks from one year to the next.",
    "When the pollen season opens in {name}, {state} depends on how the spring runs. {Name} lies {setting}. {Signature}. A warm early spring pulls the count forward across {theState}, a wet month holds the grasses back, and the four-day outlook names the strongest allergen for each day.",
  ],
  air: [
    "The air quality index for {name}, {state} is less a fixed property of the place than a question of how well the air is being exchanged. {Name} sits {setting}. {Signature}. Fine particles run highest in calm, settled weather, and across {theState} the sharpest readings of all come from bushfire smoke rather than from traffic.",
    "An air quality index reading in {name}, {state} describes the air above ground that lies {setting}. {Second}. The index always names the pollutant currently driving it, which is why the AQI in one part of {theState} can climb while the weather looks unchanged.",
    "What moves the air quality in {name}, {state} is ventilation and what is burning upwind. {Name} lies {setting}. {Signature}. The last 24 hours are the useful window across {theState}: they show whether a reading is climbing or clearing, which a single number cannot.",
  ],
  uv: [
    "The UV index in {name}, {state} is set by the sun's angle, and cloud has the final say. {Name} sits {setting}. {Signature}. Australian ultraviolet is strong enough that the UV rating matters more here than the temperature does, and across {theState} the highest readings fall either side of midsummer, around the middle of the day.",
    "The UV rating in {name}, {state} starts with the sun's angle over ground that lies {setting}. {Second}. The rule across {theState} is that a high UV rating needs no heat at all: a clear, cool day in spring routinely delivers more ultraviolet than a hazy, humid afternoon in late summer.",
    "How strong the ultraviolet gets in {name}, {state} is decided by sun height and cloud together. {Name} lies {setting}. {Signature}. The hourly curve shows when the burn window opens, and in this part of {theState} it opens earlier in the day than most people expect.",
  ],
  climate: [
    "The climate averages for {name}, {state} are the mean of many years rather than a forecast. {Name} sits {setting}. {Signature}. The heat peaks in {hottest} and the cold in {coldest}, and the table below reads the year month by month for anyone planning around the weather in {theState}.",
    "The climate averages by month for {name}, {state} describe a place that lies {setting}. {Second}. The monthly averages therefore look different here from elsewhere in {theState}; temperature and rainfall by month are in the climate table underneath.",
    "The weather in {name}, {state} year round is the sum of position and relief. {Name} lies {setting}. {Signature}. Read as climate rather than as forecast, the figures by month are the yardstick that today's conditions in this part of {theState} are measured against.",
  ],
  history: [
    "The weather history for {name}, {state} is what actually happened, not what was expected. {Name} sits {setting}. {Signature}. Rainfall is the series that gets checked most across {theState} — the totals for the last week, the month and the year to date say more about a season than any single day's reading.",
    "The rainfall and temperature archive for {name}, {state} covers a place that lies {setting}. {Second}. Records for one date say less about the climate of {theState} than the run of years around them, which is why the archive here reaches back decade by decade rather than season by season.",
    "What the archive gives for {name}, {state} is the record this week can be judged against. {Name} lies {setting}. {Signature}. Across {theState} the warmest part of the year falls in {hottest} and the coolest in {coldest}, and a reading only means something against that.",
  ],
  longrange: [
    "A long-range forecast for {name}, {state} is a tendency rather than a day-by-day plan. {Name} sits {setting}. {Signature}. Beyond about a fortnight the useful question stops being the daily top and becomes whether the coming weeks run warmer, cooler, wetter or drier than normal for {theState}.",
    "A long-range outlook for {name}, {state} is drawn for a place that lies {setting}. {Second}. A monthly outlook for anywhere in {theState} is read as a departure from the average rather than as a forecast, and the spread between the model runs matters as much as the line drawn through them.",
    "For the weeks ahead in {name}, {state} the signal is in the pattern, not the detail. {Name} lies {setting}. {Signature}. Climatology still sets the frame: in this part of {theState} the heat peaks in {hottest} and the cold in {coldest}, and no outlook moves either.",
  ],
  besttime: [
    "The best time to visit {name}, {state} depends on what you are willing to put up with. {Name} sits {setting}. {Signature}. The heat peaks in {hottest} and the cold in {coldest}, so the shoulder months are usually where the comfortable weather in {theState} sits.",
    "Choosing the months for a trip to {name}, {state} starts with where it is — {setting}. {Second}. Which months suit a trip to this corner of {theState} has less to do with the calendar than with the local pattern, and the scores below weigh warmth, rain and humidity together month by month rather than ranking temperature alone.",
    "Picking the best months for {name}, {state} means trading heat against rain. {Name} lies {setting}. {Signature}. For most visitors to this part of {theState} the answer is an autumn or spring window rather than the peak of summer.",
  ],
  heat: [
    "How hot it feels in {name}, {state} is a question of humidity as much as temperature. {Name} sits {setting}. {Signature}. The heat peaks in {hottest}, and across {theState} it is the feels-like figure rather than the thermometer that decides what an afternoon actually costs.",
    "The feels-like figure in {name}, {state} is measured over a place that lies {setting}. {Second}. The body cools by evaporation, so a given temperature is harder work in damp air than in dry air — two places in {theState} with identical tops can be a long way apart in how they feel.",
    "What makes a hot spell dangerous in {name}, {state} is how little the night gives back. {Name} lies {setting}. {Signature}. Overnight minima matter more than the peak of the day: across {theState} it is a run of warm nights, not one hot afternoon, that turns heat into a health problem.",
  ],
  fire: [
    "Bushfire weather around {name}, {state} is a drying problem before it is a wind problem. {Name} sits {setting}. {Signature}. Fuels cure through the hottest, clearest weeks, and across {theState} it is the first strong, dry wind after that curing which does the damage.",
    "Bushfire danger around {name}, {state} is read against the country around it, which lies {setting}. {Second}. A dangerous fire day anywhere in {theState} is the combination rather than any single value: cured fuel, low humidity and wind arriving together, and a change in wind direction is what turns a flank into a front.",
    "What raises the bushfire risk around {name}, {state} is the sequence, not one hot day. {Name} lies {setting}. {Signature}. The heat peaks in {hottest} in this corner of {theState}, and the weeks after it are usually when the fuels are driest.",
  ],
  mountain: [
    "For the higher ground around {name}, {state} the constraint is the freezing level rather than the temperature in town. {Name} sits {setting}. {Signature}. Every few hundred metres of climb costs a degree or two, so a mild morning in {theState} can still mean ice on an exposed slope.",
    "The higher ground near {name}, {state} rises out of a place that lies {setting}. {Second}. On the slopes above, daylight is the planning limit long before the cold is, and across {theState} a sun-facing aspect behaves like a different mountain from the shaded side of the same ridge.",
    "Conditions above {name}, {state} are not the conditions in it. {Name} lies {setting}. {Signature}. Down here the cold bottoms out in {coldest}; higher up the freezing level sits lower and holds longer, so that season runs deeper and later across the high country of {theState}.",
  ],
  solar: [
    "What a rooftop array in {name}, {state} earns tracks daylight and cloud rather than warmth. {Name} sits {setting}. {Signature}. Panels across {theState} give their most in the long, clear days either side of midsummer, and a cool bright day beats a hot hazy one.",
    "Rooftop solar yield in {name}, {state} depends on the sky above a place that lies {setting}. {Second}. Output falls with cloud, dust and heat — a panel loses efficiency as it warms — so the best yields in {theState} come from bright cold rather than from the hottest afternoons of the year.",
    "Solar output in {name}, {state} is set by the sun's angle and the sky above it. {Name} lies {setting}. {Signature}. In this part of {theState} the cold bottoms out in {coldest}, which is also the short-day end of the year and where the daily yield is lowest.",
  ],
  wind: [
    "Wind in {name}, {state} is mostly a matter of what the terrain does to it. {Name} sits {setting}. {Signature}. Gusts rather than the mean speed are what a forecast for {theState} has to be read for, because gusts are what move things.",
    "The wind that reaches {name}, {state} is shaped by the ground it crosses, and the place lies {setting}. {Second}. For wind energy anywhere in {theState} the useful figure is the distribution across the year rather than any single reading, since output rises with the cube of the speed.",
    "Whether {name}, {state} is a windy place depends on the season as much as the site. {Name} lies {setting}. {Signature}. Across {theState} the strongest sustained winds come with the spring and early-summer change, when the contrast between the continent and the ocean is sharpest.",
  ],
  farming: [
    "For growing anything around {name}, {state} the limits are rainfall and frost rather than the daily top. {Name} sits {setting}. {Signature}. Across {theState} the cold bottoms out in {coldest}, and that is what sets the ends of the season.",
    "A growing season around {name}, {state} is set by rain and frost over country that lies {setting}. {Second}. Day length is the half of the problem that never varies: the latitude of {theState} decides which crops can flower here at all, whatever a particular year does with the temperature.",
    "What decides a season around {name}, {state} is when the rain falls more than how much of it there is. {Name} lies {setting}. {Signature}. A wet spring and a dry one can carry the same annual total across {theState} and still make an entirely different season.",
  ],
  soaring: [
    "Soaring conditions over {name}, {state} are made by the sun, so the day has both a ceiling and a clock. {Name} sits {setting}. {Signature}. Thermals build through the morning as the ground warms, and across {theState} the strongest lift comes on dry, unstable afternoons.",
    "Thermals over {name}, {state} build above a place that lies {setting}. {Second}. A soaring day in {theState} is bounded at both ends: too early and the ground has not warmed, too late and the lift has already collapsed.",
    "What a soaring day over {name}, {state} offers depends on heating and stability together. {Name} lies {setting}. {Signature}. The heat peaks in {hottest} in this part of {theState}, though the best lift often comes earlier in the year, before the air turns humid.",
  ],
  confidence: [
    "How far ahead a forecast holds for {name}, {state} depends on what is carrying the weather. {Name} sits {setting}. {Signature}. A fortnight's forecast for {theState} is reliable at the start and a tendency by the end, and the drop-off is steeper in some patterns than in others.",
    "How much to trust a forecast for {name}, {state} depends on the place, and this one lies {setting}. {Second}. Forecast confidence is not one number for the whole of {theState}: a settled pattern holds for days, while a thundery one can be wrong about tomorrow afternoon.",
    "The spread between the model runs is what measures a forecast for {name}, {state}. {Name} lies {setting}. {Signature}. Where the runs agree, the outlook for this part of {theState} can be taken at face value; where they diverge, the range itself is the forecast.",
  ],
  flood: [
    "A flood map for {name}, {state} answers where the water goes, which is a different question from how much of it falls. {Name} sits {setting}. {Signature}. River levels across {theState} respond to rain upstream rather than overhead, so a dry day here can still bring a rise.",
    "A flood map for {name}, {state} is drawn over a place that lies {setting}. {Second}. Flash flooding and river flooding are different problems on different clocks across {theState}: one arrives within the hour on a local downpour, the other over days as a catchment fills.",
    "What decides a flood around {name}, {state} is the state of the ground before the rain arrives. {Name} lies {setting}. {Signature}. Saturated soil sheds almost everything that lands on it, so the same storm over {theState} can pass quietly one week and fill a creek the next.",
  ],
  outdoor: [
    "Whether it is a good day outdoors in {name}, {state} is rarely about temperature alone. {Name} sits {setting}. {Signature}. Humidity, wind and the UV rating decide how a run or a ride in {theState} actually feels, and the hourly view is where the window shows up.",
    "Planning an hour outdoors in {name}, {state} starts with where it is — {setting}. {Second}. For a run or a ride the early morning is usually the best of the day in this part of {theState}, and the gap between a comfortable hour outdoors and an unpleasant one can be small.",
    "Timing matters more than the daily top for anyone active in {name}, {state}. {Name} lies {setting}. {Signature}. The heat peaks in {hottest} in this part of {theState}, and then the usable part of the day shifts towards dawn.",
  ],
  climaterisk: [
    "How much hotter {name}, {state} becomes by 2050 depends on the emissions path, and the direction does not. {Name} sits {setting}. {Signature}. What changes first across {theState} is not the average but the tail: more days above the thresholds that matter, and warmer nights behind them.",
    "A warming projection for {name}, {state} applies to a place that lies {setting}. {Second}. What such a projection says about {theState} is a shift in the distribution rather than a new normal, and the number of extreme days moves far more than the annual mean does.",
    "What a warmer decade means for {name}, {state} shows up in the extremes before it shows up in the averages. {Name} lies {setting}. {Signature}. The heat already peaks in {hottest} in this part of {theState}, and it is that end of the year the projections stretch.",
  ],
  tomorrow: [
    "Tomorrow's weather in {name}, {state} is the part of the forecast still worth reading hour by hour. {Name} sits {setting}. {Signature}. By the morning after next the useful question across {theState} has already shifted from the exact top to whether the pattern holds at all.",
    "What tomorrow brings to {name}, {state} is decided over ground that lies {setting}. {Second}. The hourly line is where a single day is read across {theState}, because the daily top says nothing about whether the rain comes at breakfast or at dusk.",
    "A one-day forecast for {name}, {state} is the most reliable one a model makes. {Name} lies {setting}. {Signature}. Tomorrow morning and tomorrow night can sit a long way apart across {theState}, which is what the hour-by-hour view is for.",
  ],
  weekend: [
    "The weekend forecast for {name}, {state} is really two days with two different answers. {Name} sits {setting}. {Signature}. Saturday and Sunday across {theState} often fall on opposite sides of a change, so the two days are worth reading apart.",
    "Whether the weekend holds in {name}, {state} depends on a position {setting}. {Second}. A front crossing {theState} on the Saturday leaves a very different Sunday behind it than one that waits until Sunday night.",
    "Planning a weekend around {name}, {state} starts with which of the two days carries the risk. {Name} lies {setting}. {Signature}. Across {theState} a change usually arrives on one side of the weekend rather than sitting over both days.",
  ],
  river: [
    "River levels around {name}, {state} are set by what fell upstream, not by the sky overhead. {Name} sits {setting}. {Signature}. A catchment across {theState} can take days to pass a peak, which is why a gauge here can still be rising under a clear sky.",
    "The gauges that matter for {name}, {state} drain country that lies {setting}. {Second}. The useful reading for a river in {theState} is the trend rather than the level: whether a gauge is rising, holding or falling says more than the height it is at.",
    "What a river around {name}, {state} is doing depends on the whole catchment above it. {Name} lies {setting}. {Signature}. The wettest part of the year here falls in {wettest}, and that is when the gauges upstream matter most.",
  ],
};

const upperFirst = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

/**
 * Which of the three templates a place-and-view pair draws.
 *
 * `stableHash(...) % 3` ON ITS OWN IS NOT A DRAW. That function computes `h = h * 31 + charCode`,
 * and 31 ≡ 1 (mod 3), so for a modulus dividing 30 — 2, 3, 5, 6, 10, 15, 30 — the result is the
 * sum of the character codes modulo 3 and nothing else. The seed here is a place part plus a view
 * part; the view part is identical for two places, so the difference between them is the
 * difference of their place digit sums, and where that is divisible by three the two places draw
 * the SAME template on EVERY view. Measured in the Dutch layer: Groningen and Leeuwarden shared
 * the skeleton on 14 of 19 views where six were expected.
 *
 * So the high bits are mixed down with a lowbias32 finalizer before the modulus. `Math.imul`
 * rather than `*`, because an ordinary multiplication runs through a float's 53 bits and loses
 * exactly the low bits doing the work here; and the `>>> 0` AFTER the last XOR is mandatory,
 * because XOR yields a SIGNED result in JavaScript and a negative modulo indexes past the array.
 * `stable-hash.ts` itself is deliberately left alone — about ten unrelated surfaces read it, and
 * changing it there would redraw all of them.
 */
function pickIndex(seed: string, view: string, n: number): number {
  let h = stableHash(seed, view);
  h ^= h >>> 16;
  h = Math.imul(h, 0x7feb352d) >>> 0;
  h ^= h >>> 15;
  h = Math.imul(h, 0x846ca68b) >>> 0;
  h ^= h >>> 16;
  return (h >>> 0) % n;
}

/** Fill one template. Returns `undefined` when a placeholder has no value, which is how a
 *  month-bearing template is skipped for a place whose band names no such month. */
function fill(t: string, name: string, f: AuCityFacts): string | undefined {
  const values: Record<string, string | undefined> = {
    name,
    Name: name,
    state: f.state,
    theState: stateInSentence(f.state),
    setting: f.setting,
    signature: f.signature,
    Signature: upperFirst(f.signature ?? ""),
    second: f.second,
    Second: upperFirst(f.second ?? ""),
    hottest: f.hottest,
    coldest: f.coldest,
    wettest: f.wettest,
    driest: f.driest,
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

/** The facts row for a place, or undefined — the gate every entry point here shares. */
function lookup(lang: string, place: AuCityPlace): AuCityFacts | undefined {
  if (lang !== "en") return undefined;
  if ((place.countryCode || "").toUpperCase() !== "AU") return undefined;
  if (place.shadowed) return undefined;
  return auCityFacts(place.slug);
}

/**
 * The English extra paragraph for an Australian place, or `undefined` everywhere else.
 *
 * Four gates in order — language, country, shadowed twin, facts entry — then a template chosen
 * from the slug AND the view, so one place opens differently on two views and two neighbours
 * usually differ on the same view. The rotation walks on from the hashed position, so a place
 * whose first choice needs an unavailable month still gets a paragraph rather than none.
 */
export function auCityCopy(
  view: AuCityView,
  lang: string,
  place: AuCityPlace,
  /**
   * Die Nachbarschaft dieses Ortes, damit zwei Orte unter zehn Kilometern nicht dieselbe
   * Fassung ziehen. `self` traegt Koordinaten und Einwohner (die der Platzhalter oben nicht
   * hat), `nearby` die Liste, die die Seite ohnehin holt. Begruendung und Messung:
   * lib/seo/neighbour-form.ts. Fehlt der Wert, bleibt alles wie bisher.
   */
  near?: { self: FormPlace; nearby: readonly FormPlace[] },
): string | undefined {
  const f = lookup(lang, place);
  if (!f) return undefined;
  // No written prose for this place yet: the derived titles and the month FAQ still apply, the
  // paragraph does not. A batch adds the three clauses and this starts answering.
  if (!f.setting || !f.signature || !f.second) return undefined;
  // A view without templates returns undefined here, and that is the designed behaviour rather
  // than a gap: /14-days and /hourly carry a title and no paragraph. The cast is what says so —
  // TEMPLATES is keyed on the PARAGRAPH views, and tsc rightly refused the wider index until it
  // was made explicit.
  const pool = (TEMPLATES as Partial<Record<AuCityView, Templates>>)[view];
  if (!pool) return undefined;
  // The name goes in LOCALIZED, not raw: the place store carries the canonical spelling, and for
  // English that is what the reader expects to see.
  const name = localizedCity(place.name, "en", place.countryCode);
  const seed = (place.slug || place.name).toLowerCase();
  const own = pickIndex(seed, view, pool.length);
  // Dieselbe `pickIndex` wie oben, auf die Nachbarn angewandt — siehe formAvoidingNeighbours.
  const start = formAvoidingNeighbours(
    pool.length,
    own,
    near ? resolveNeighbourForms(near.self, near.nearby, pool.length, (sl) => pickIndex(sl.toLowerCase(), view, pool.length)) : [],
  );
  for (let i = 0; i < pool.length; i++) {
    const out = fill(pool[(start + i) % pool.length], name, f);
    if (out) return out;
  }
  return undefined;
}

/**
 * The `<title>` for an Australian place's weather page in English, or `undefined` elsewhere.
 *
 * WHY NOT THE SHARED TEMPLATE, and why not the capital one either. `t.metaTitle` reads "<City>
 * Weather — Today, Hourly & 16-Day Forecast", and capitalCityTitle reads "<City>, <Country>
 * Weather — Today, 14-Day & by Month". Three things are wrong for Australia:
 *
 *   * NEITHER NAMES THE STATE, while the Bureau of Meteorology, AccuWeather, Yahoo,
 *     wunderground, nine.com.au, timeanddate, The Weather Network and WillyWeather all do — six
 *     of ten titles on the "melbourne weather" SERP and eight of ten on "brisbane weather 14
 *     days". For a place like Melbourne or Newcastle, whose name belongs to a bigger city
 *     elsewhere, that is also the only thing in the title that says which one this is.
 *   * "16-DAY" HAS ZERO DEMAND. Not one of 162 Australian autocomplete lists contains it. The
 *     Australian horizon words are 14 days (99 lists at median rank 2) and 7 (65 lists).
 *   * "BY MONTH" IS THE CAPITAL CORPUS'S HEAD TERM, NOT THIS ONE. Here it is in 29 of 162 lists
 *     at median rank 7, while "forecast" leads 137 of 162. So the weather page leads with
 *     "Forecast" and "by month" stays on the climate page, where the probe puts it first.
 *
 * SIX RUNGS, and they exist because of what `clampTitle` does rather than as decoration: the
 * clamp cuts at the FIRST separator, so handing it a 54-character title does not shorten the
 * tail, it removes the tail entirely and leaves "Sunshine Coast, QLD Weather Forecast". So this
 * picks the richest form that FITS. The shortest rung still carries place, state and the word
 * "Weather", which is the floor the guard asserts — it exists for
 * "Tuggeranong Administrative District", where the name alone is 35 units of a 49-unit budget.
 */
export function auCityTitle(
  cityLoc: string,
  lang: string,
  place: AuCityPlace,
): string | undefined {
  const f = lookup(lang, place);
  if (!f) return undefined;
  const abbr = STATE_ABBR[f.state];
  if (!abbr) return undefined;
  const head = `${cityLoc}, ${abbr} Weather`;
  const forms = [
    `${head} Forecast — Today, 7 & 14-Day`,
    `${head} Forecast — Today & 14-Day`,
    `${head} Forecast — 14-Day`,
    `${head} — 14-Day Forecast`,
    `${head} Forecast`,
    head,
  ];
  return forms.find((t) => titleWidth(t) <= TITLE_BODY_BUDGET) ?? forms[forms.length - 1];
}

/** For the guard: the states this layer knows, so a missing one is visible rather than silent. */
export const AU_STATE_ABBR: Readonly<Record<string, string>> = STATE_ABBR;

/**
 * The Australian base for the FIRE view's meta description, or `undefined` everywhere else.
 *
 * `auViewTitle` already fixes the title of that page. This is the TAIL of the same SERP row, and
 * it was the one shared English string left carrying a word the Australian probe says actively
 * drifts: `fire.metaDesc` opens "Wildfire-danger weather for {city}, {country}", while
 * `bushfire map` came back in 19 of 20 autocomplete lists at rank 1 against 3 of 20 for
 * `wildfire map`, and the bare word `wildfire` returns American places, a restaurant and a shoe
 * brand. Every other English view description is neutral on this axis and is left alone.
 *
 * NOT a new i18n key, deliberately: `i18n-coverage.test.ts` requires every key in all languages,
 * so a key would demand 34 translations of a string that is English-only by construction. The
 * house pattern for a feature-scoped English string is a self-contained module, which is this one.
 *
 * It also names the STATE rather than the country, because that is the measured modifier here —
 * the same reason the title carries the abbreviation.
 */
export function auFireMetaBase(
  cityLoc: string,
  lang: string,
  place: AuCityPlace,
): string | undefined {
  const f = lookup(lang, place);
  if (!f) return undefined;
  return `Bushfire-danger weather for ${cityLoc}, ${f.state}: a 0–100 fire-danger score from `
    + "heat, humidity, wind and dryness, with a 7-day outlook. Model guidance, not an official "
    + "warning.";
}

/**
 * The `<title>` for an Australian place's SECONDARY view in English, or `undefined` elsewhere.
 *
 * The same per-view probe that produced the body words produced these. Where the shipped English
 * title and the capital title differ from what Australians actually type, the difference is
 * named here:
 *
 *   climate   `by month` leads the climate probe (19/20) and `average temperature by month`
 *             leads its own (19/20), so the head is the query. `climate graph` (16/20) and the
 *             Bureau's own phrase `climate statistics` (7/20) are the tail.
 *   air       `air quality index` is in 14 of 20 lists at rank 1 — ahead of "air quality today"
 *             (13). The capital title says "Air Quality Today — AQI & PM2.5"; here the index IS
 *             the head term, and `air quality map` (5/20) is the tail.
 *   uv        `uv rating` is in 16 of 20 lists at rank 2 and appears in NO other market measured.
 *             It goes in the title beside `uv index today` (17/20).
 *   pollen    `pollen count` 19 of 19 at rank 1, the same as the international corpus.
 *   nowcast   `rain radar live` 16/20 and `rain radar loop` 8/20, both at rank 1. The loop is the
 *             word: a single frame is what the capital title promises and not what is wanted.
 *   besttime  `best time to visit` 20/20, `best month to visit` 6/20.
 *   fire      `bushfire map` 19/20 at rank 1 and `bushfire today` 18/20, against 3/20 for
 *             "wildfire map". The shipped title says "Wildfire Risk".
 *   flood     `flood map` 17/20 at rank 1 and `flood zone` 12/20, against 4-6 for "flood risk".
 *   heat      `humidity by month` 13/20 at rank 1 and `humidity in summer` 7/20.
 *   solar     the capital probe put "Sunshine Hours" here and that holds; Australia adds the
 *             rooftop framing, which is the common case in this market.
 *   river     `river level` is the product word the capital probe found CONTAMINATED by Cairo,
 *             Illinois; in Australia it is unambiguous.
 *   farming   the agricultural probe came back dead in the capital corpus and the Australian
 *             rainfall family is alive instead, so this page leads with rainfall.
 *   climaterisk  `climate change in <place>` and `<place> in 2050` are the live formulas;
 *             "climate risk" is an English finance term, which is what the capital measurement
 *             found and is no different here.
 *
 * Each ladder degrades the same way and for the same reason as the weather title: where the
 * state will not fit, the state goes and the product phrase stays — on these pages the product
 * phrase IS the query, which is the opposite of the weather page.
 *
 * ── THE LADDER IS THIS LAYER'S CLAMP, AND THE LAST RUNG HAD NOTHING BEHIND IT ────────────────
 *
 * Ten routes plus ClimateCityView, BestTimeView and climate-risk-meta write
 * `auViewTitle(…) ?? … ?? ps(…)`, and only the `ps()` branch goes through `maybeClampTitle` —
 * checked in all thirteen, none of them calls clampTitle. So nothing downstream of here cuts
 * anything, which is the same bypass that was found in ten other language layers on 06.–09.10.
 * 2026. This layer is the one that was already defended, because the ladder picks the richest
 * rung that FITS rather than handing a long title to a clamp.
 *
 * What the ladder could not defend is its own `??` fallback: when even the shortest rung
 * overflows, that rung went out unmeasured. Measured 09.10.2026 with the real clampTitle over
 * all 157 table keys × 13 views, using the name the place store writes rather than a title-cased
 * slug: **0 chosen rungs and 0 last rungs over the 49-unit budget**, so `clampTitle` here is a
 * no-op on today's table by construction — it returns its input unchanged whenever the input
 * fits. It is the floor under the row somebody adds tomorrow, which is precisely how
 * "Tuggeranong Administrative District" (35 units of a 49-unit budget) got in and overflowed the
 * last rung of six ladders before the guard was written.
 *
 * `keep` is the place label, so a fallback that does have to be cut keeps its name instead of
 * shipping a title every Australian place would share.
 */
export function auViewTitle(
  view: AuCityView,
  cityLoc: string,
  lang: string,
  place: AuCityPlace,
): string | undefined {
  const f = lookup(lang, place);
  if (!f) return undefined;
  const abbr = STATE_ABBR[f.state];
  if (!abbr) return undefined;
  const forms = titleForms(view, cityLoc, `${cityLoc}, ${abbr}`);
  if (!forms) return undefined;
  const fits = forms.find((t) => titleWidth(t) <= TITLE_BODY_BUDGET);
  return fits ?? clampTitle(forms[forms.length - 1], undefined, cityLoc);
}

/** The ladder of title forms for one view, richest first. `c` is the bare place label, `h` the
 *  place with its state abbreviation. Hoisted out of auViewTitle so the guard can check the
 *  chosen rung against ALL of them. */
function titleForms(view: AuCityView, c: string, h: string): string[] | undefined {
  const FORMS: Partial<Record<AuCityView, string[]>> = {
    climate: [
      `${h} Weather by Month — Climate Averages`,
      `${h} Weather by Month & Averages`,
      `${h} Weather by Month`,
      `${c} Weather by Month — Climate Averages`,
      `${c} Weather by Month`,
    ],
    air: [
      `${h} Air Quality Index — Today & Map`,
      `${h} Air Quality Index — Today`,
      `${h} Air Quality Index`,
      `${c} Air Quality Index — Today & Map`,
      `${c} Air Quality Index`,
    ],
    uv: [
      `${h} UV Index Today — UV Rating by Hour`,
      `${h} UV Index Today — UV Rating`,
      `${h} UV Index Today`,
      `${c} UV Index Today — UV Rating by Hour`,
      `${c} UV Index Today`,
    ],
    pollen: [
      `${h} Pollen Count Today — 4-Day Forecast`,
      `${h} Pollen Count Today — 4 Days`,
      `${h} Pollen Count Today`,
      `${c} Pollen Count Today — 4-Day Forecast`,
      `${c} Pollen Count Today`,
    ],
    nowcast: [
      `${h} Rain Radar — Live Loop, Next 2 Hours`,
      `${h} Rain Radar — Live Loop`,
      `${h} Rain Radar — Live`,
      `${c} Rain Radar — Live Loop, Next 2 Hours`,
      `${c} Rain Radar — Live Loop`,
    ],
    besttime: [
      `Best Time to Visit ${h} — Month by Month`,
      `Best Time to Visit ${h} — by Month`,
      `Best Time to Visit ${h}`,
      `Best Time to Visit ${c} — Month by Month`,
      `Best Time to Visit ${c}`,
    ],
    fire: [
      `${h} Bushfire Risk — Fire Weather Today`,
      `${h} Bushfire Risk — Today`,
      `${h} Bushfire Risk Today`,
      `${c} Bushfire Risk — Fire Weather Today`,
      `${c} Bushfire Risk Today`,
    ],
    flood: [
      `${h} Flood Risk — Flood Zone & Rainfall`,
      `${h} Flood Risk — Flood Zone`,
      `${h} Flood Risk & Flood Zone`,
      `${c} Flood Risk — Flood Zone & Rainfall`,
      `${c} Flood Risk & Flood Zone`,
    ],
    heat: [
      `${h} Humidity & Feels-Like — by Month`,
      `${h} Humidity & Feels-Like Temp`,
      `${h} Humidity & Feels-Like`,
      `${c} Humidity & Feels-Like — by Month`,
      `${c} Humidity & Feels-Like`,
    ],
    solar: [
      `${h} Sunshine Hours — Rooftop Solar Yield`,
      `${h} Sunshine Hours & Solar Yield`,
      `${h} Sunshine Hours`,
      `${c} Sunshine Hours — Rooftop Solar Yield`,
      `${c} Sunshine Hours`,
    ],
    river: [
      `${h} River Levels — Rainfall & Catchment`,
      `${h} River Levels & Rainfall`,
      `${h} River Levels`,
      `${c} River Levels — Rainfall & Catchment`,
      `${c} River Levels`,
    ],
    farming: [
      `${h} Farming Weather — Rainfall & Frost`,
      `${h} Farming Weather — Rainfall`,
      `${h} Farming Weather`,
      `${c} Farming Weather — Rainfall & Frost`,
      `${c} Farming Weather`,
    ],
    // The four forecast-window variants. Each ladder leads with the measured phrase and drops
    // the state before it drops that phrase, like the secondary views — on these pages the
    // phrase IS the query.
    tomorrow: [
      `${h} Weather Tomorrow — Hourly Forecast`,
      `${h} Weather Tomorrow — Hourly`,
      `${h} Weather Tomorrow`,
      `${c} Weather Tomorrow — Hourly Forecast`,
      `${c} Weather Tomorrow`,
    ],
    weekend: [
      `${h} Weekend Weather — Saturday & Sunday`,
      `${h} Weekend Weather — Saturday`,
      `${h} Weekend Weather`,
      `${c} Weekend Weather — Saturday & Sunday`,
      `${c} Weekend Weather`,
    ],
    // "14 day forecast" as a whole phrase, which is how it came back (20/20 at rank 1) — not
    // "14 days" with "forecast" as an afterthought.
    "14-days": [
      `${h} Weather — 14 Day Forecast & Rain`,
      `${h} Weather — 14 Day Forecast`,
      `${h} 14 Day Forecast`,
      `${c} Weather — 14 Day Forecast`,
      `${c} 14 Day Forecast`,
    ],
    hourly: [
      `${h} Hourly Weather — Today & Tomorrow`,
      `${h} Hourly Weather — Today`,
      `${h} Hourly Weather`,
      `${c} Hourly Weather — Today & Tomorrow`,
      `${c} Hourly Weather`,
    ],
    climaterisk: [
      `Climate Change in ${h} — How Hot by 2050`,
      `Climate Change in ${h} — Hotter by 2050`,
      `Climate Change in ${h} by 2050`,
      `Climate Change in ${c} — How Hot by 2050`,
      `Climate Change in ${c} by 2050`,
    ],
  };
  return FORMS[view];
}

/** The ladder itself, for the guard — so it can assert the floor of every rung rather than only
 *  the rung one particular place happened to land on. */
export function auViewTitleRungs(
  view: AuCityView,
  cityLoc: string,
  lang: string,
  place: AuCityPlace,
): string[] | undefined {
  const f = lookup(lang, place);
  if (!f) return undefined;
  const abbr = STATE_ABBR[f.state];
  if (!abbr) return undefined;
  return titleForms(view, cityLoc, `${cityLoc}, ${abbr}`);
}

/** The views a title exists for — for the guard and for callers deciding whether to wire in. */
export const AU_TITLE_VIEWS: AuCityView[] = [
  "climate", "air", "uv", "pollen", "nowcast", "besttime", "climaterisk",
  "solar", "heat", "fire", "flood", "farming", "river",
  // The four forecast-window variants of the main weather page. Not secondary verticals, but
  // separate indexable URLs whose <title> carried no state. The list is therefore NOT a subset
  // of AU_CITY_VIEWS: /14-days and /hourly have a title and no paragraph.
  "tomorrow", "weekend", "14-days", "hourly",
];

/**
 * The evergreen questions Google's own "People also ask" raises for an Australian place,
 * answered — or an empty list for every other page.
 *
 * WHY THESE AND NO MORE. Read off the live SERP for "adelaide weather by month" on 08.10.2026,
 * Google asked "What is the best month to visit Adelaide?", "What is the coldest month in
 * Adelaide?" and "Does Adelaide get hot in summer?" The generated city FAQ answers only live
 * questions — what it is doing now, whether it will rain today — so the question Google actually
 * asks had no answer on the page at all.
 *
 * Each answer leads with the month, because that is the answer, and the wording follows the
 * STATISTIC the month was read off: `stat: "mean"` is the monthly mean of the daily maximum and
 * the overnight minimum, which is what the Bureau calls mean temperature; `stat: "extremes"` is
 * the published normals' own maximum and minimum. Calling one the other would be a false claim
 * dressed as a precise one, and in this corpus 153 of 157 rows are means — the capital layer's
 * wording would have been wrong on nearly every Australian page.
 *
 * The best-month question is deliberately NOT derived. It is the dry season in Darwin and Cairns
 * and the shoulder season in Melbourne, so a mechanical rule from the two temperature months
 * would be wrong in the tropics — where, as it happens, there is often no hottest month to rule
 * from. It is answered only where the place carries written prose, and then from the place's own
 * clause rather than from a rule.
 *
 * The rainfall question is here because the Australian probe put rainfall where the American one
 * put snow: `rainfall last 24 hours` leads 19 of 20 lists, `rainfall by month` 12 of 20. It is
 * answered only where the wettest month survived the tolerance band and the 250 mm floor.
 */
export function auCityFaq(
  lang: string,
  place: AuCityPlace,
  cityLoc?: string,
  opts: CityFaqOpts = {},
): Array<{ q: string; a: string }> {
  const f = lookup(lang, place);
  if (!f) return [];
  const name = cityLoc ?? localizedCity(place.name, "en", place.countryCode);
  const where = `${name}, ${f.state}`;
  // The two month fields are checked on EVERY branch below, never one of the two — a condition
  // one path tests and its neighbour does not is how the American generator died at its first
  // tropical place.
  const mean = f.stat !== "extremes";
  const hotStat = mean
    ? "the highest average monthly temperature of the year"
    : "the highest average daily maximum of the year";
  const coldStat = mean
    ? "the lowest average monthly temperature"
    : "the lowest average overnight minimum";
  const plural = (m: string) => m.includes(" and ");
  const out: Array<{ q: string; a: string }> = [];
  if (f.hottest) {
    out.push({
      q: `What is the hottest month in ${name}?`,
      a: `${f.hottest} — on the 1991–2020 station normals, that ${plural(f.hottest) ? "pair of months carries" : "month carries"} ${hotStat} in ${where}.${f.signature ? ` ${upperFirst(f.signature)}.` : ""}`,
    });
  }
  if (f.coldest) {
    out.push({
      // The GEOGRAPHY rather than the second clause, and that came from reading the American
      // version: Phoenix's coldest-month answer ended on the summer monsoon, because no clause
      // in a facts table knows which question it is standing under. The setting always fits.
      q: `What is the coldest month in ${name}?`,
      a: `${f.coldest} — on the same normals, that ${plural(f.coldest) ? "pair of months has" : "month has"} ${coldStat} in ${where}${f.setting && !opts.settingShown ? `, which lies ${f.setting}` : ""}.`,
    });
  }
  if (f.wettest) {
    out.push({
      q: `What is the wettest month in ${name}?`,
      a: `${f.wettest} — measured as average monthly rainfall on the same station normals, that ${plural(f.wettest) ? "pair of months collects" : "month collects"} the most of the year in ${where}.${f.driest ? ` The driest ${plural(f.driest) ? "months are" : "month is"} ${f.driest}.` : ""}`,
    });
  }
  return out;
}

/** The views a template exists for — for the guard and for callers deciding whether to wire in. */
export const AU_CITY_VIEWS = Object.keys(TEMPLATES) as AuCityParagraphView[];

/** Raw templates, for the guard only: it checks placeholders and product words without having to
 *  infer them from 158 places times 20 rendered paragraphs. */
export const AU_CITY_TEMPLATES: Readonly<Record<AuCityParagraphView, Templates>> = TEMPLATES;
