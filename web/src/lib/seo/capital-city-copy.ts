// ENGLISH LAYER FOR THE WORLD'S CAPITALS — the view paragraph, the title and the FAQ.
//
// ── THE GATE, and why it is this narrow ───────────────────────────────────────────────────
//
// Everything here fires ONLY when the page language is English AND the place carries a row in
// capital-city-facts AND the country is not the United States. No other language gets it and no
// other place does. That is the brief, not caution: the English pages of the capitals are to get
// better without anything moving for the 33 other languages or for the English pages of every
// other city. Editing the shared strings (i18n-seo, city-vertical-context) would have done
// exactly that — "Wetter Rom" would have moved with "Rome weather".
//
// The United States is excluded because us-city-copy already owns American places, Washington
// included; two layers on one page would print two paragraphs about the same city. The five
// language gates on the view paragraph — de, fr, us-en, this one, and the shared context — are
// therefore pairwise disjoint by construction, and capital-city-copy.guard.test.ts asserts it.
//
// The table also carries a curated tier of NON-capital world cities (Porto, Rio de Janeiro,
// Istanbul, Casablanca, Cape Town, São Paulo, Sydney, Barcelona, Milan, Munich, Dubai,
// Marrakesh). They are here because the measurement below came back the same for them: the
// search behaviour belongs to "a world city looked up in English", not to the constitutional
// status of the place.
//
// ── WHAT WAS MEASURED, 06.10.2026 ─────────────────────────────────────────────────────────
//
// Google autocomplete for `<city> weather ` — the trailing space is what makes Google complete
// the CONTINUATION instead of the city name — over all 221 capitals that carry a verified city
// profile, plus Google Trends related queries for eleven of them and the live SERP for two:
//
//   Token        cities  median best rank  first in list
//   forecast     196/221       3.0              48
//   by month     183/221       2.0              91     <-- the finding
//   today        180/221       3.0              50
//   <month>      168/221        -                -
//   now           90/221       7.0               0
//   14 day        82/221       6.0               1
//   tomorrow      72/221       6.0               0
//   celsius       57/221       6.0               1
//   radar         56/221       5.0               1
//   30 day        53/221       6.0               0
//   15 day        25/221       7.0               0
//   10 day        23/221       8.0               1
//   16 day         0/221        -                -     <-- what our title says
//
//   1. "BY MONTH" IS THE PHRASE THIS SEGMENT IS SEARCHED WITH. It is the FIRST continuation for
//      91 of 221 capitals and present for 183 at a median best rank of 2 — ahead of "forecast"
//      and "today" on every dimension that matters. The same probe over the per-view prefixes
//      puts it first again: `<city> climate by month` (188/221), `<city> average temperature by
//      month` (the top continuation by a wide margin), `<city> uv index by month` (113),
//      `best time to visit <city> month by month` (222), `<city> weather history by month` (76).
//      Nothing on any city view said "by month" in running text.
//   2. THE MONTH IS THE MODIFIER. 168 of 221 autocomplete lists contain a month name, and
//      Trends agrees in every capital sampled: for "cairo weather" six of the eight top related
//      queries are "cairo weather <month>"; for "tunis weather" and "bangkok weather" the month
//      queries are the entire list. Google's own "People also ask" asked for the hottest or
//      coldest month on both SERPs read, and for "what is the best month to go to Cairo".
//   3. THE COUNTRY IS A PRIMARY QUERY MODIFIER, exactly as the state is in the United States.
//      Trends ranks "portugal lisbon weather" at 100 against "lisbon weather forecast" at 53,
//      and "italy" at 100 for "rome weather" and "vietnam hanoi weather" at 100. On the SERP for
//      "tunis weather" ALL TEN competing titles name the country: "Tunis, Tunis, Tunisia Weather
//      Forecast" (AccuWeather), "Tunis (Tunisia) weather" (Met Office), "Tunis, Tunisia Hourly
//      Weather Forecast" (Wunderground), "Weather for Tunis, Tunisia" (timeanddate). Ours named
//      it nowhere.
//   4. "16-DAY" HAS NO DEMAND HERE. Zero of 221 lists. It is the GERMAN horizon word ("wetter 16
//      tage", and the German SERP titles read "16 Tage Trend"), which is why de-city-title keeps
//      it there — and the shipped English title of every capital says "Today, Hourly & 16-Day
//      Forecast". The international English horizon word is 14 days, then 30.
//   5. CELSIUS, NOT FAHRENHEIT, by 57 lists to 7 — the mirror image of the American corpus, and
//      a reminder that "English" here is not "American".
//   6. WHAT RANKS is not the weather services. For "cairo weather by month" the first page is
//      Weather Spark, Holiday Weather, AccuWeather's monthly page, then Intrepid Travel,
//      timeanddate, U.S. News Travel, cairotourism.org, Agate Travel and Pure Nile Tours.
//      Monthly climate content is the winnable ground; the live forecast is not, because
//      Google's own panel sits above everything there.
//
// None of that means piling the words up — that stopped being a ranking factor twenty years ago
// and reads like a machine. It means two things, and both are in the templates below:
//
//   A. EACH VIEW SPEAKS ITS OWN MEASURED ENGLISH PRODUCT WORD. The pollen page says "pollen
//      count" (154 of the probe's continuations, against zero for the German "Pollenflug"
//      calque), the air page "air quality today" and "air pollution", the nowcast page "rain
//      radar" and "is it raining", the climate page "by month" and "year round", the history
//      page "historical data" and "records", the best-time page "best time to visit" and "month
//      by month". Until now every one of these carried the same latitude-derived paragraph from
//      city-vertical-context, which contains none of those words and barely differs between two
//      cities a thousand kilometres apart.
//   B. THE PARAGRAPH NAMES THE COUNTRY, and where the station data allows it, a month.
//
// ── BUILD RULES ───────────────────────────────────────────────────────────────────────────
//
// Carried over from de-city-copy and us-city-copy, where each was learnt from a defect:
//
//   A. A PLACE CLAUSE THAT OPENS A SENTENCE IS CAPITALISED. `signature` and `second` are stored
//      lower case, so a template that puts one after a full stop uses {Signature} / {Second}.
//   B. NOTHING AFTER A PLACE CLAUSE MAY REFER BACK TO ITS CONTENT. Over 26 cities and 18 views
//      no template can know what the clause said, so no "that", no "which is why", no "and
//      precisely therefore" may hang off one.
//   C. NO TEMPLATE REPEATS A NUMBER THE PAGE ALREADY PRINTS. The tiles carry the live values.
//      The month names are the exception, and they are evergreen climate rather than a reading.
//   D. A TEMPLATE THAT NEEDS A MONTH IS SKIPPED WHERE NO MONTH IS VERIFIED. Singapore, Mexico
//      City and Rio de Janeiro have no coldest month that the next thirty years would not move,
//      and that is a true statement about those places. `fill` returns undefined for a template
//      whose placeholders cannot all be filled and the rotation moves on, rather than printing
//      an empty slot. Both of the month fields are checked on EVERY path: a condition that one
//      path tests and its neighbour does not is a sleeping crash, which is how a generator in
//      the US campaign died at the first tropical place after thirty-six batches.
import { localizedCity } from "@/lib/place-i18n";
import { countryName as intlCountryName } from "./country";
import { capitalCityFacts, type CapitalCityFacts } from "./capital-city-facts";
import { stableHash } from "./stable-hash";
import { clampTitle, titleWidth, TITLE_BODY_BUDGET } from "./title-clamp";
import { slugify } from "@/lib/slug";

/** The views a paragraph is written for — the same surface de-city-copy and us-city-copy cover,
 *  so all three language gates sit on exactly the same set of pages. */
export type CapitalCityView =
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
  // Added 07.10.2026. /climate-risk was the one LIVE, sitemap-advertised per-city family with
  // no evergreen place paragraph from ANY layer — not even the latitude one from
  // city-vertical-context, which every other secondary view has, in all 34 languages.
  | "climaterisk"
  // Added 07.10.2026 with the six missing titles. /river-weather and /flood-risk render the
  // SAME component with a `variant`, and every language layer in it — this one included —
  // called its paragraph with the fixed key "flood", so both indexable families printed the
  // identical paragraph. The river page's subject is the river; the flood page's is the risk.
  | "river"
  // Added 08.10.2026. These two are VARIANTS of the main weather page (/weather/<cc>/<city>/
  // tomorrow and /weekend), the only indexable per-place families de-city-copy covers and this
  // layer did not, so English capitals fell through to cityVerticalContext — the latitude
  // paragraph, which as the German note next to it says names neither tomorrow nor the weekend.
  //
  // THE DEMAND IS REAL BUT SECOND-TIER, and the number matters because the first thing said
  // about it here was wrong. Over the 221-capital probe `tomorrow` is 72/221 with a median best
  // rank of 6 and NO first position, well behind `forecast` 196, `by month` 183 and `today` 180;
  // `weekend` never surfaced at all. A 34-capital re-probe on 08.10.2026 put the bare
  // continuation at 1/34 for tomorrow and 0/34 for weekend — neither is a query Google
  // volunteers. Typed as a prefix it completes 34/34 and 29/34, and Google completes nothing
  // with no volume, so the pages are worth a real paragraph. They are not a ranking lever.
  //
  // What the same probe DID settle is the wording. For `<city> weather tomorrow ` all 24 cities
  // return suggestions and the two dominant continuations are `hourly` (18-20/24) and `morning`
  // (15-16/24) — the within-day breakdown is the ask, which is also why the shipped title's
  // "— Hourly Forecast" tail stays. For `<city> weekend weather ` there is no dominant
  // continuation (`forecast` 2/24); the differentiators are `saturday`, `sunday` and
  // `next weekend`, so the two days are named rather than summed.
  | "tomorrow"
  | "weekend"
  // Added 09.10.2026, and these two are TITLE-ONLY — the first views in this layer that carry no
  // paragraph, which is why the type below splits. /14-days and /hourly are the remaining two
  // variants of the main weather page, and their shipped titles name only the city:
  // "{c} 14-Day Weather Forecast" and "{c} Hourly Weather Forecast". The country is the strongest
  // search add-on this corpus has measured — it beats every horizon word over 221 capitals, and
  // on the SERP for "tunis weather" all ten competitor titles carry it — so a title without it
  // is the same defect /tomorrow and /weekend had until v1.40.11. `14 day` draws 82 of 221
  // autocomplete lists, which is MORE than `tomorrow` at 72; `hourly` draws 28.
  //
  // No paragraph for either, deliberately and on a measurement: CityWeather records that the
  // 14-day and hourly pages run 882 and 982 words at 0.164 and 0.096 similarity, so they are
  // neither thin nor duplicate and need nothing added to the body. Hence no entry in TEMPLATES,
  // none in VIEW_CAP, and none in windowVariantDescription.
  //
  // The key is spelled exactly as the route spells it. "14-days" is a perfectly good string
  // literal type and a perfectly good quoted object key, and ForecastVariant already uses it, so
  // the narrowing in the route needs no translation step between the two vocabularies.
  | "14-days"
  | "hourly";

/** The subset that carries written paragraphs — every view except the two title-only ones.
 *
 *  This exists because TEMPLATES is a total Record and CAPITAL_CITY_VIEWS is its key list, so
 *  without the split, adding a title-only view would either fail the type or force a Partial on
 *  every guard that indexes the table. Naming the subset keeps both honest: `CAPITAL_CITY_VIEWS`
 *  still means "views with three paragraph variants", and the count guard over it stays true. */
export type CapitalCityParagraphView = Exclude<CapitalCityView, "14-days" | "hourly">;

/** What the caller has to know about the place — a subset of `City`. */
export interface CapitalCityPlace {
  countryCode: string;
  name: string;
  slug?: string;
  /** A same-name twin in the same country shares the slug and must NEVER inherit the primary
   *  city's text — the same rule the city profile applies. */
  shadowed?: boolean;
}

/**
 * The country name as an ENGLISH SEARCHER WRITES IT, where that differs from CLDR's.
 *
 * Four entries, each for a measured reason rather than a preference:
 *
 *   TR  CLDR says "Türkiye". Typing "turkiye weather" into Google returns "turkey weather" as
 *       its own first suggestion — Google rewrites the one into the other, so the query form is
 *       Turkey and a title that says Türkiye is spelling a word nobody typed.
 *   CD  "Congo - Kinshasa" contains " - ", which is in title-clamp's SEPARATORS. The clamp cuts
 *       the title at the first separator it finds, so this country name would amputate its own
 *       title and leave "Kinshasa, Congo".
 *   CG  "Congo - Brazzaville", the same mechanism.
 *   MM  "Myanmar (Burma)" puts a parenthesis inside a title that already uses parentheses to
 *       disambiguate same-name places, so one title would carry two unrelated brackets.
 *
 * Everything else comes from lib/seo/country, which is the spelling the whole URL layer is
 * already built on. capital-city-copy.guard.test.ts re-scans the table for any country name
 * that contains a SEPARATOR, so a CLDR update that introduces another one is visible.
 */
const SEARCH_COUNTRY: Record<string, string> = {
  TR: "Turkey",
  CD: "DR Congo",
  CG: "Congo",
  MM: "Myanmar",
};

/** The country name as a bare label — for the title and for an apposition after a comma, both
 *  of which drop the article in English ("Dubai, United Arab Emirates"). */
export function capitalCountryName(cc: string): string {
  return SEARCH_COUNTRY[cc.toUpperCase()] ?? intlCountryName(cc);
}

/**
 * The twenty-one country names that take a definite article inside a sentence.
 *
 * This is not a nicety. Every template here puts the country in a prepositional phrase — "across
 * {country}", "in this part of {country}", "a trip to {country}" — and the first rendering read
 * "the comfortable window in this part of United Arab Emirates" and "across United Kingdom".
 * Twenty-two of the 223 places in the table are in such a country, among them Dubai, Abu Dhabi,
 * London, Amsterdam and Manila: the most-searched end of the corpus.
 *
 * The rule is derived rather than listed by hand, and then checked against the whole table: a
 * name ending in "Islands", or carrying Republic / Kingdom / Emirates / States, or appearing in
 * the short set of plural-sounding singulars below. "Ends in -s" would have been the obvious
 * rule and it is wrong eight times over — Barbados, Belarus, Cyprus, Honduras, Laos, Mauritius,
 * St. Kitts & Nevis and St. Vincent & Grenadines all take none.
 *
 * Vatican City is deliberately absent: English says "in Vatican City" or "in the Vatican", never
 * "in the Vatican City".
 */
const ARTICLE_EXTRA = new Set([
  "Bahamas", "Gambia", "Netherlands", "Caribbean Netherlands",
  "Philippines", "Maldives", "Comoros", "Seychelles", "Isle of Man",
]);

function takesArticle(name: string): boolean {
  return /Islands$/.test(name)
    // A plural "Territories" always takes the article; the singular "Territory" never does, which
    // is why this is anchored on the plural. Found on 08.10.2026 with ps/gaza, whose paragraph
    // read "elsewhere in Palestinian Territories" — the same defect class as the UAE and the UK
    // before it, and one no entry in the set below would have generalised.
    || /Territories$/.test(name)
    || /\b(Republic|Kingdom|Emirates|States)\b/.test(name)
    || ARTICLE_EXTRA.has(name);
}

/**
 * Country names whose SENTENCE form is not the label form plus an article. Only the title and an
 * apposition after a comma drop the article; a prepositional phrase does not, and for one country
 * the article sits INSIDE the name, where no prefix can put it.
 *
 * VC is that country. Its full name is "Saint Vincent and the Grenadines"; CLDR's short name is
 * "St. Vincent & Grenadines", which drops the article that belongs to the second half, and
 * prefixing gives "the St. Vincent & Grenadines" — worse than the thing it was fixing. Putting
 * the full name in SEARCH_COUNTRY instead would fix the sentence and cost the title: at 41
 * characters it leaves nothing inside the 49-character body budget, so Kingstown's rungs would
 * fall back to the city alone and lose the country — the strongest measured search add-on there
 * is. Two surfaces, two constraints, two tables.
 */
const SENTENCE_COUNTRY: Record<string, string> = {
  VC: "Saint Vincent and the Grenadines",
};

/** The country name as it belongs inside a sentence, article and all. */
export function capitalCountryPhrase(cc: string): string {
  const own = SENTENCE_COUNTRY[cc.toUpperCase()];
  if (own) return own;
  const name = capitalCountryName(cc);
  return takesArticle(name) ? `the ${name}` : name;
}

/**
 * The city with its country — EXCEPT where the two are the same name.
 *
 * "Monaco, Monaco Weather" shipped from v1.38.38, and so did "Singapore, Singapore", "Hong Kong,
 * Hong Kong", "Luxembourg, Luxembourg", "Djibouti, Djibouti", "Gibraltar, Gibraltar", "San
 * Marino, San Marino" and "Vatican City, Vatican City" — eight city states saying their own name
 * twice. It is the same trap the German layer hit with "Hamburg liegt in Hamburg", and the
 * Spanish one notes the tautology is the NORMAL case there rather than the exception.
 *
 * Only an EXACT match counts, on letters alone. The near misses are all correct English and must
 * not be touched: "Mexico City, Mexico", "Kuwait City, Kuwait", "Guatemala City, Guatemala",
 * "Panama City, Panama", "Andorra la Vella, Andorra", "Bissau, Guinea-Bissau", "Tunis, Tunisia".
 * Measured over the table: eight identical, seven contained-but-fine.
 */
function cityWithCountry(cityLoc: string, country: string): string {
  const bare = (x: string) => x.toLowerCase().replace(/[^a-z]/g, "");
  return bare(cityLoc) === bare(country) ? cityLoc : `${cityLoc}, ${country}`;
}

/** Placeholders: {name} {country} {setting} {signature} {Signature} {second} {Second}
 *  {hottest} {coldest} {wettest} {driest}. */
type Templates = readonly [string, string, string];

const TEMPLATES: Record<CapitalCityParagraphView, Templates> = {
  nowcast: [
    "For the rain radar what matters about {name} is that it lies {setting}. {Signature}. Whether a shower crosses the centre or passes a few kilometres to one side is settled in the short term, which is what the next two hours of this map are for rather than any forecast for {country}.",
    "{name} lies {setting}. {Second}. The radar answers the question people actually ask — is it raining there now, and is the band moving towards the city or away from it — which a daily outlook for {country} cannot.",
    "Anyone opening the rain radar for {name} wants the next hour, not the week. The city lies {setting}. {Signature}. Worth watching alongside the direction of travel is which side of {country} a band has come in from, because that decides how much moisture it is still carrying.",
  ],
  pollen: [
    "The pollen count in {name} follows the weather, and the weather follows a position {setting}. {Signature}. Tree pollen opens the season, grasses take over as the warmth builds, and the four-day outlook names the strongest allergen for each day rather than a single index for {country}.",
    "{name} lies {setting}. {Second}. For hay fever the timing is the whole point: the pollen season moves with warmth and wind rather than with the calendar, so the start of the tree count shifts by weeks between one year and the next in this part of {country}.",
    "When the pollen count climbs in {name} depends on how the spring runs. The city lies {setting}. {Signature}. A warm early spring pulls the tree season forward across {country}, a wet spell holds the grasses back, and neither is visible in an annual average.",
  ],
  air: [
    "Air quality in {name} is less a fixed property of the place than a question of how well the air gets exchanged. The city lies {setting}. {Signature}. Fine particles run highest in calm settled weather and ground-level ozone peaks on hot clear afternoons, so the pollutant driving the index in {country} is not the same one in January as in July.",
    "{name} lies {setting}. {Second}. The air quality index always names the pollutant currently behind it, which is why air pollution here can climb while the weather looks unchanged — and why one district of a city in {country} can read worse than another on the same day.",
    "For air quality today in {name} the question is ventilation. The city lies {setting}. {Signature}. The last 24 hours show whether the reading is building or clearing, which a national figure for {country} cannot.",
  ],
  uv: [
    "The UV index in {name} follows the sun's angle, and cloud has the last word. The city lies {setting}. {Signature}. Read month by month the pattern is plain: the strongest ultraviolet of the year in this part of {country} falls around midday in the high-sun months, whatever the temperature is doing.",
    "{name} lies {setting}. {Second}. For sun protection the rule across {country} is that a high UV index needs no heat at all — a clear day in spring regularly delivers more ultraviolet than a hazy humid afternoon in high summer.",
    "How strong the ultraviolet gets in {name} is settled by sun height and cloud together. The city lies {setting}. {Signature}. The hourly curve shows when the burn window opens, which in {country} is earlier in the day than most visitors expect.",
  ],
  climate: [
    "The climate of {name} read by month is the average of many years, not a forecast. The city lies {setting}. {Signature}. The heat peaks in {hottest} and the cold in {coldest}, and the table below sets out month by month what that means for anyone planning around the weather in {country}.",
    "{name} lies {setting}. {Second}. The monthly averages therefore look different here from elsewhere in {country}: temperature and rainfall month by month are in the climate table underneath, which is the yardstick today's conditions are measured against.",
    "The weather in {name} year round is the sum of position and relief. The city lies {setting}. {Signature}. Read as climate rather than as forecast, the monthly figures are what tells a visitor to {country} which months are comfortable and which are not.",
  ],
  history: [
    "The weather history of {name} is what actually happened, not what was expected. The city lies {setting}. {Signature}. A single day only means something against the long-run average for the same date, which is what the historical data below supplies for this part of {country}.",
    "{name} lies {setting}. {Second}. Records for one date say less about the climate of {country} than the run of years around them, which is why the archive here reaches back decade by decade rather than season by season.",
    "What the archive gives for {name} is the record this week can be judged against. The city lies {setting}. {Signature}. Read month by month across the years it also shows the direction of travel, which no single reading in {country} can.",
  ],
  longrange: [
    "A long-range forecast for {name} is a tendency, not a day-by-day plan. The city lies {setting}. {Signature}. Beyond about ten days the useful question stops being the daily high and becomes whether the coming weeks run warmer, cooler, wetter or drier than normal for this part of {country}.",
    "{name} lies {setting}. {Second}. A 30-day outlook anywhere in {country} is read as a departure from the average rather than as a forecast, and the spread between the model runs matters as much as the line drawn through them.",
    "For the weeks ahead in {name} the signal sits in the pattern rather than the detail. The city lies {setting}. {Signature}. Climatology still sets the frame: the heat here peaks in {hottest} and the cold in {coldest}, and no outlook for {country} moves either.",
  ],
  // A NOTE ON THE SECOND VARIANT: it used to read "the same month that is too hot for walking a
  // city all day", which assumes a hot place. The assumption sat there unnoticed until Nuuk,
  // Saint-Pierre, Reykjavik, Torshavn and Longyearbyen joined the table — on the Arctic Circle
  // there is no month too hot to walk in, and the sentence read as nonsense. It now contrasts
  // comfort with reliability, which holds at every latitude.
  besttime: [
    "The best time to visit {name} is a question about months, and the answer starts with where the city is: {setting}. {Signature}. Taken month by month the shoulder seasons usually win in {country} — the heat of {hottest} and the cold of {coldest} are the two ends the calendar has to work around.",
    "{name} lies {setting}. {Second}. Which months suit a trip to {country} depends on what the visit is for: the month that is most comfortable to walk a city in is not always the one with the most reliable skies, and the scores below weigh the two against each other.",
    "Anyone asking when to go to {name} is really asking which month to book. The city lies {setting}. {Signature}. Month by month the comfortable window in this part of {country} is set less by the midday temperature than by how much of the day is usable, which is what these scores measure.",
  ],
  heat: [
    "How hot {name} feels is not the same question as how hot it is. The city lies {setting}. {Signature}. Humidity and wind decide whether the air temperature understates or overstates the load on the body, and in {country} the hottest reading of the year in {hottest} is rarely the most uncomfortable hour.",
    "{name} lies {setting}. {Second}. Heat stress builds over days rather than hours: a run of warm nights leaves a city in {country} with no chance to cool down, which is what turns an ordinary hot spell into a heatwave.",
    "The heat index for {name} combines temperature with moisture. The city lies {setting}. {Signature}. For anyone outdoors in this part of {country} the practical measure is the shade temperature plus the humidity, which is what the hourly curve below carries.",
  ],
  fire: [
    "Fire weather around {name} is a question of three things at once — how dry the fuel is, how low the humidity has fallen and how hard the wind is blowing. The city lies {setting}. {Signature}. In {country} a single hot day raises the risk far less than a dry spell followed by wind.",
    "{name} lies {setting}. {Second}. Fire risk in {country} follows the dry season rather than the hottest month: vegetation that has had weeks without rain carries fire even on a mild afternoon.",
    "What the fire weather index around {name} tracks is the state of the vegetation, not the forecast. The city lies {setting}. {Signature}. The driest stretch of the year in this part of {country} is when the readings climb, and wind is what turns a high reading into a bad day.",
  ],
  mountain: [
    "The high ground near {name} has its own weather, and it is not the city's. The city lies {setting}. {Signature}. Temperature falls with height at a rate the valley reading never shows, so a comfortable afternoon in {country} can sit under freezing cloud a thousand metres up.",
    "{name} lies {setting}. {Second}. On the slopes above a city in {country} wind and cloud base matter more than the daily high: the same front that brings rain to the streets brings snow to the ridges.",
    "For the mountains near {name} the forecast is read by altitude band. The city lies {setting}. {Signature}. In {country} the freezing level moves hundreds of metres between one day and the next, which decides whether a route is wet or iced.",
  ],
  solar: [
    "What a solar panel in {name} produces depends on sun angle, day length and cloud. The city lies {setting}. {Signature}. Across the year the yield in {country} follows the clear-sky months rather than the warm ones, because heat itself slightly reduces a panel's output.",
    "{name} lies {setting}. {Second}. Read month by month, solar output in {country} is set by how many hours of usable sun a day carries, not by the temperature the thermometer reaches.",
    "Solar yield in {name} is a question of irradiance, not warmth. The city lies {setting}. {Signature}. The brightest stretch of the year in this part of {country} is the one to plan around, and the hourly curve below shows where the day's peak sits.",
  ],
  wind: [
    "The wind over {name} is shaped by what stands around it. The city lies {setting}. {Signature}. For anything wind-driven in {country} the direction matters as much as the speed, because the same strength from two quarters arrives as two different days.",
    "{name} lies {setting}. {Second}. Wind in {country} runs in spells rather than evenly: a windy week and a calm one belong to the same month, which is why a monthly average says so little.",
    "Wind energy around {name} follows the pressure pattern, not the season. The city lies {setting}. {Signature}. The windiest part of the year in this corner of {country} is usually the stormiest, and the gust column below is the one that decides whether work outdoors is possible.",
  ],
  farming: [
    "For growing anything around {name} the weather question is soil, not air. The city lies {setting}. {Signature}. In {country} the balance between rain and evaporation across the season decides more than any single month's temperature.",
    "{name} lies {setting}. {Second}. Farming weather in {country} is read as a water balance: what fell, what evaporated, and what is left in the root zone — which is why a wet month and a dry one can end in the same place.",
    "The growing season around {name} is set by frost at one end and water at the other. The city lies {setting}. {Signature}. Across {country} the cold of {coldest} marks one boundary and the dry stretch of the year the other.",
  ],
  soaring: [
    "Soaring near {name} depends on how the day builds. The city lies {setting}. {Signature}. In {country} the usable window opens when the ground has warmed enough to set thermals going and closes when the cloud base drops or the wind gets too strong.",
    "{name} lies {setting}. {Second}. Thermal strength over {country} follows sunshine and lapse rate rather than the daily high, which is why a cool bright day can out-fly a warm hazy one.",
    "What a soaring forecast for {name} is really showing is the depth of the convective layer. The city lies {setting}. {Signature}. Over this part of {country} the best days are the ones with strong heating and a high cloud base together.",
  ],
  confidence: [
    "How much to trust a forecast for {name} varies by day, not by source. The city lies {setting}. {Signature}. Where the models in {country} agree, the outlook is worth planning on; where they diverge, the spread is the information.",
    "{name} lies {setting}. {Second}. Forecast confidence in {country} is lowest where small-scale effects decide the outcome, which is exactly the situation a city's own setting creates.",
    "Forecast confidence for {name} is a statement about the models, not about the weather. The city lies {setting}. {Signature}. Across {country} a settled pattern is predictable a week out while a showery one is uncertain by tomorrow afternoon.",
  ],
  flood: [
    "River levels around {name} respond to rain that fell upstream, sometimes a day or two earlier and often far away. The city lies {setting}. {Signature}. In {country} the catchment decides the lag, which is why a dry day in a city can still be a rising one on its river.",
    "{name} lies {setting}. {Second}. Flood risk in {country} is built from saturated ground plus fresh rain: the same storm that runs off harmlessly in a dry season fills a river at the end of a wet one.",
    "What the river gauges near {name} show is the catchment, not the sky overhead. The city lies {setting}. {Signature}. The wet part of the year in this part of {country} is when the levels matter, and the trend over the last days matters more than any single reading.",
  ],
  river: [
    "What a river level near {name} is doing is a question about the catchment, not about the sky overhead. The city lies {setting}. {Signature}. In {country} the level responds to rain that fell upstream, which is why it can still be rising on a day that is dry here.",
    "{name} lies {setting}. {Second}. A river level in {country} is read as a trend rather than as a reading: the direction over the last days says more than the number on any one of them.",
    "Water that passes {name} is fed from upstream and arrives with a lag. The city lies {setting}. {Signature}. Across {country} the size of the catchment sets that lag, from hours on a short steep one to days on a long flat one.",
  ],
  // `hourly` and `morning` are the measured continuations, so all three say which HOUR rather
  // than which day. None of them may presume what tomorrow holds: these sentences sit over 242
  // places from 78 north to 41 south and have to be true before the forecast is read.
  tomorrow: [
    "A one-day outlook for {name} is a question about hours rather than about the day, and the city lies {setting}. {Signature}. That is what the hourly column is for: the morning and the late afternoon in this part of {country} are often set by different air, and a single figure for the day averages the difference away.",
    "{name} lies {setting}. {Second}. Tomorrow is where that becomes practical. An outlook for {country} gives one number for the day, while the hourly line separates the morning from the middle hours and from the evening — and those are the parts anyone actually plans around.",
    "What people want from tomorrow in {name} is the hour, not the average. The city lies {setting}. {Signature}. Read the hourly figures from the morning onward and the useful detail is which part of the day a change arrives in, because the daily summary any forecast for {country} prints is a mean of all of them.",
  ],
  // The two days are NAMED, never summed: `saturday`, `sunday` and `next weekend` are the
  // differentiators the probe returned, and `forecast` was the only generic continuation at all
  // (2 of 24). Nothing here may assume which of the two days is the better one.
  weekend: [
    "A weekend in {name} is two days that need not resemble one another, and the city lies {setting}. {Signature}. Saturday and Sunday are listed apart here for that reason — across {country} one weekend figure hides which of the two is the day to build plans around.",
    "{name} lies {setting}. {Second}. It is why Saturday and Sunday are worth reading one at a time rather than as a weekend average: in this part of {country} the two days are frequently governed by different air, and a figure for the pair says nothing about which.",
    "Planning a weekend in {name} starts with where the city sits: {setting}. {Signature}. Taking Saturday and Sunday separately is the useful way through it, because a weekend summary for {country} averages out precisely the difference between them that a plan turns on.",
  ],
  outdoor: [
    "Whether a day in {name} is a good one to be outside depends on more than the temperature. The city lies {setting}. {Signature}. Wind, humidity and the chance of rain decide the hours that are actually usable, which in {country} can differ sharply between the morning and the afternoon.",
    "{name} lies {setting}. {Second}. For anything planned outdoors in {country} the practical question is which hours of the day work, not what the daily high will be.",
    "Planning time outdoors in {name} is a question of windows. The city lies {setting}. {Signature}. Month by month the comfortable stretch in this part of {country} shifts across the day, earlier in the warm season and around midday in the cool one.",
  ],
  // ── /climate-risk ─────────────────────────────────────────────────────────────────────────
  //
  // THE PAGE'S OWN NAME IS ITS WEAKEST TERM. Probed 07.10.2026 the same way as the rest:
  // `<city> climate risk ` returned suggestions for only 8 of 24 capitals, and where it did
  // they were "climate risk map", "climate risk assessment", "climate risk jobs" and
  // "environmental risk management guidelines" — in English this is a FINANCE and compliance
  // phrase, not something a reader types about a city. What readers type is:
  //
  //     climate change in <city>        10/10, and it is the first suggestion
  //     <city> in 2050                  10/10 ("london in 2050")
  //     is <city> getting hotter/warmer  9/10 ("is london getting hotter")
  //     will <city> be underwater        7/10 ("will london be underwater in 2050")
  //     how hot will <city> be in 2050   5/10, the first suggestion for London
  //     <city> climate change effects    1/10
  //     <city> climate in the future     0/10
  //
  // So these three say "climate change", "by 2050" and "warmer", and the question forms are
  // answered in the running text rather than piled into a keyword list. "2050" earns its place
  // — it is in four of the five live formulas, and the page genuinely projects to 2050.
  //
  // WHAT THEY DO NOT DO is answer "will <city> be underwater". It is a real query and a
  // tempting one, and it cannot be answered from anything in this table: a sea-level statement
  // needs the local projection, the coastal defences and a scenario, and the gazetteer
  // elevation beside each entry is nowhere near enough. A guess there would read exactly like
  // a finding, which is the one thing this layer refuses.
  climaterisk: [
    "Climate change in {name} is not one number but a set of trends, and where the city sits decides which of them bite. It lies {setting}. {Signature}. The projections below are read as a departure from the recent past rather than as a forecast for a date, which is the only way a 2050 figure for anywhere in {country} means anything.",
    "{name} lies {setting}. {Second}. What a warmer atmosphere does to a place depends on that setting rather than on the global average: the same half-degree over {country} lands differently on a coast, in a basin and on a plateau, and the metrics below separate the ones that move from the ones that do not.",
    "How much hotter {name} gets by 2050 is only half the question — the other half is what else moves with it. The city lies {setting}. {Signature}. Across {country} the counts that matter to a person are the hot days, the nights that stay warm and the length of the dry spells, and those three can diverge even where the annual mean barely shifts.",
  ],
};

const upperFirst = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

/** Fill one template. Returns `undefined` as soon as a placeholder has no value, which is how
 *  a month-bearing template is skipped for a city whose station names no such month. */
function fill(t: string, name: string, country: string, f: CapitalCityFacts): string | undefined {
  const values: Record<string, string | undefined> = {
    name,
    country,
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

/** Candidate keys for a place, most specific first — the DB canonical slug, then slugify(name)
 *  for places that arrived without one (live-geocoded fallbacks). The same two-step the city
 *  profile uses, so the two tables answer for the same set of URLs. */
export function capitalKeys(place: CapitalCityPlace): string[] {
  const cc = (place.countryCode || "").toLowerCase();
  const keys: string[] = [];
  if (place.slug) keys.push(`${cc}/${place.slug.toLowerCase()}`);
  const bySlugify = `${cc}/${slugify(place.name)}`;
  if (!keys.includes(bySlugify)) keys.push(bySlugify);
  return keys;
}

/** The facts row for a place, or undefined — the gate every entry point here shares. */
function lookup(lang: string, place: CapitalCityPlace): CapitalCityFacts | undefined {
  if (lang !== "en") return undefined;
  const cc = (place.countryCode || "").toUpperCase();
  if (!cc) return undefined;
  // us-city-copy owns American places, Washington included. Two layers would print twice.
  if (cc === "US") return undefined;
  // And au-city-copy owns Australian places, Canberra included, since 08.10.2026. Same reason as
  // the United States, and the same consequence if it were missing: this table used to carry
  // au/sydney and au/canberra in its curated tier, and both rows MOVED to au-city-facts rather
  // than being left here behind a gate that no longer reads them. The Australian measurement is
  // not this one — "forecast" leads 137 of 162 Australian autocomplete lists where "by month"
  // leads 91 of 221 capital lists, the horizon words are 14 and 7 rather than 14 and 30, the
  // state rather than the country is the modifier every competing title carries, and the fire
  // page is called bushfire there. A title built on this corpus's head term would be the wrong
  // title for Melbourne. capital-city-copy.guard.test.ts asserts no AU row is left in the table.
  if (cc === "AU") return undefined;
  if (place.shadowed) return undefined;
  for (const key of capitalKeys(place)) {
    const f = capitalCityFacts(key);
    if (f) return f;
  }
  return undefined;
}

/**
 * The English extra paragraph for a capital, or `undefined` everywhere else.
 *
 * The template is chosen from the slug AND the view, so one city opens differently on two views
 * and two capitals usually differ on the same view. The rotation walks on from the hashed
 * position, so a city whose first choice needs an unavailable month still gets a paragraph
 * instead of none.
 */
export function capitalCityCopy(
  view: CapitalCityView,
  lang: string,
  place: CapitalCityPlace,
): string | undefined {
  const f = lookup(lang, place);
  if (!f) return undefined;
  // No written prose yet for this city: the derived title and FAQ still apply, the paragraph
  // does not. A batch adds the three clauses and this starts answering.
  if (!f.setting || !f.signature || !f.second) return undefined;
  // The cast is the title-only views: /14-days and /hourly are CapitalCityView members with no
  // row in TEMPLATES, so the lookup has to be allowed to miss. It returns undefined for them,
  // which is the right answer - they get a title and no paragraph.
  const pool = (TEMPLATES as Partial<Record<CapitalCityView, Templates>>)[view];
  if (!pool) return undefined;
  const name = localizedCity(place.name, "en", place.countryCode);
  const country = capitalCountryPhrase(f.cc);
  const seed = (place.slug || slugify(place.name)).toLowerCase();
  let start = stableHash(seed, view) % pool.length;
  // A SIBLING view may not land on the same index as the one it sits beside. Every view's second
  // variant opens with the house form "{name} lies {setting}. {Second}." — view-neutral by
  // design, so that a reader crossing from /pollen to /uv-index meets a familiar frame on two
  // pages about different things. Between /tomorrow and /weekend that argument fails: they are
  // two windows on the SAME stem, and measured over the table 29 of 242 places drew the second
  // variant for both, i.e. two sibling URLs whose first two sentences were identical. One in
  // nine, which is what independent hashes over a pool of three give. Stepping one past the
  // sibling costs nothing — the pool is a rotation either way — and the pairing is declared
  // rather than inferred, so adding a third window will not silently start colliding.
  const beside = SIBLING_OF[view];
  if (beside && (stableHash(seed, beside) % pool.length) === start) {
    start = (start + 1) % pool.length;
  }
  for (let i = 0; i < pool.length; i++) {
    const out = fill(pool[(start + i) % pool.length], name, country, f);
    if (out) return out;
  }
  return undefined;
}

/** Views that share a URL stem and must therefore not share an opening. One-directional on
 *  purpose: /tomorrow keeps the draw it would have had, /weekend is the one that moves, so the
 *  rule is a step aside rather than a mutual dependency with no fixed point. */
const SIBLING_OF: Partial<Record<CapitalCityView, CapitalCityView>> = {
  weekend: "tomorrow",
};

/**
 * The `<title>` for a capital's weather page in English, or `undefined` for every other page.
 *
 * WHY NOT THE SHARED TEMPLATE. `t.metaTitle` reads "<City> Weather — Today, Hourly & 16-Day
 * Forecast". Two things about it are wrong for this segment, and both were measured:
 *
 *   * IT NEVER NAMES THE COUNTRY, while all ten competing titles on the "tunis weather" SERP do,
 *     and Trends puts "portugal lisbon weather" at 100 against "lisbon weather forecast" at 53.
 *   * "16-DAY" HAS ZERO DEMAND — not one of 221 capitals' autocomplete lists contains it. The
 *     international English horizon word is 14 days (82 of 221), then 30 (53). Naming fourteen
 *     days understates a page that serves sixteen; it does not misstate it, and no English query
 *     asks for the longer number.
 *
 * FIVE RUNGS, and they exist because of what `clampTitle` does rather than as decoration: the
 * clamp cuts at the FIRST separator, so handing it a 54-character title does not shorten the
 * tail — it removes the tail entirely and leaves "Antananarivo, Madagascar Weather". So this
 * picks the richest form that FITS. The shortest rung still carries city, country and one intent
 * word, which is the floor the guard asserts.
 *
 * "by month" rides in the second rung rather than the first because the first rung's two intent
 * words answer the two biggest continuations ("forecast" 196/221, "today" 180/221) while the
 * /climate page's own title is where "by month" belongs as a head term. Where the city and
 * country are short enough for three intent words, it is there too.
 */
export function capitalCityTitle(
  cityLoc: string,
  lang: string,
  place: CapitalCityPlace,
): string | undefined {
  const f = lookup(lang, place);
  if (!f) return undefined;
  const country = capitalCountryName(f.cc);
  const head = `${cityWithCountry(cityLoc, country)} Weather`;
  const forms = [
    `${head} — Today, 14-Day & by Month`,
    `${head} — Today & 14-Day Forecast`,
    `${head} — 14-Day Forecast`,
    `${head} — Today & 14-Day`,
    `${head} — 14-Day`,
    // The sixth rung exists for six places whose COUNTRY NAME alone runs past the budget:
    // "Cockburn Town, Turks & Caicos Islands Weather — 14-Day" is 54 units against 49. Where
    // something has to go, the horizon word goes and the country stays — the country is the
    // measured query modifier (Trends puts "portugal lisbon weather" at 100 and every competing
    // SERP title carries it), while the horizon word is a tail term the page serves either way.
    head,
  ];
  return forms.find((t) => titleWidth(t) <= TITLE_BODY_BUDGET) ?? forms[forms.length - 1];
}

/**
 * The `<title>` for a capital's SECONDARY view in English, or `undefined` for every other page.
 *
 * The weather page's title was the loudest gap but not the only one. The same probe run per view
 * — `<city> <product> ` over all 221 capitals — says what each of these pages should be called,
 * and in five of the seven the shipped English title names neither the country nor the phrase
 * that is actually typed:
 *
 *   climate   `<city> Climate — Monthly Averages, Records & Trends`. "Monthly Averages" is the
 *             statistician's phrase; `climate by month` came back for 188 of 221 capitals and
 *             `average temperature by month` was the top continuation by a wide margin. This is
 *             THE page for the finding that drives this whole layer, and it did not carry it.
 *   air       `<city> Air Quality — AQI, PM2.5 & Pollen`. `air quality today` returned 193
 *             continuations and `air pollution` 141; "AQI" alone draws nothing on its own.
 *   uv        `<city> UV Index — Sun Safety & 7-Day Forecast`. `uv index today` 186,
 *             `uv index by month` 113. "Sun Safety" and the seven-day frame draw neither.
 *   pollen    `<city> Pollen Forecast — Grass, Birch & Ragweed`. The English product word is
 *             `pollen count` (154 continuations) and not "pollen forecast" (29) — the mirror
 *             image of German, where "Pollenflug" is the word and a calque of it draws nothing.
 *   nowcast   `<city> Rain Radar — Rain in the Next 2 Hours`. "rain radar" is right (182) and
 *             `live` is its first continuation (103); only the country is missing.
 *   besttime  `Best Time to Visit <city> — Month-by-Month Weather` is already the measured
 *             phrasing on both halves (`best time to visit … is` 224, `… month by month` 222).
 *             Only the country is added.
 * /weather-history is deliberately absent even though the probe gives it a phrasing too: the
 * family is in RETIRED_VIEWS, so a better title there would be advertised to nobody.
 *
 * Each list degrades the same way and for the same reason as the weather title: `clampTitle` cuts
 * at the FIRST separator, so a title over budget loses its whole tail rather than a word. Where a
 * long country name will not fit, the country goes and the product phrase stays — on these pages
 * the product phrase IS the query, which is the opposite of the weather page, where the country
 * outranks the horizon word.
 */
export function capitalViewTitle(
  view: CapitalCityView,
  cityLoc: string,
  lang: string,
  place: CapitalCityPlace,
): string | undefined {
  const f = lookup(lang, place);
  if (!f) return undefined;
  const forms = titleForms(view, cityLoc, cityWithCountry(cityLoc, capitalCountryName(f.cc)));
  if (!forms) return undefined;
  // ── THE LADDER IS THIS LAYER'S CLAMP, AND THE LAST RUNG HAD NOTHING BEHIND IT ──────────────
  //
  // The fifteen call sites write `… ?? capitalViewTitle(…) ?? ps("en", "<key>.metaTitle", …)`,
  // and only the `ps()` branch goes through `maybeClampTitle` — so nothing downstream of here
  // cuts anything. That is the same bypass found in ten language layers on 06.–09.10.2026; this
  // layer was already defended against it, because the ladder picks the richest rung that FITS
  // instead of handing a long title to a clamp.
  //
  // What the ladder could not defend is its own `??` fallback: when even the shortest rung
  // overflows, that rung went out unmeasured. Measured 09.10.2026 over all 251 table keys × 15
  // views: **0 chosen rungs and 0 last rungs over the 49-unit budget**, so this `clampTitle` is a
  // no-op on today's table by construction — it returns its input unchanged whenever the input
  // fits. It is the floor under the row somebody adds tomorrow, and this table is the one where
  // that matters most: its tail carries a COUNTRY name, and "Bosnia and Herzegovina" is the
  // worked example in title-clamp.ts of a value that pushes a good template one unit past the
  // budget.
  //
  // `keep` is the place label, so a fallback that does have to be cut keeps its name rather than
  // shipping a title every capital would share.
  const fits = forms.find((t) => titleWidth(t) <= TITLE_BODY_BUDGET);
  return fits ?? clampTitle(forms[forms.length - 1], undefined, cityLoc);
}

/** The ladder of title forms for one view, richest first. `c` is the bare city label, `h` the
 *  city with its country. Hoisted out of capitalViewTitle so the guard can check the chosen rung
 *  against ALL of them. */
function titleForms(view: CapitalCityView, c: string, h: string): string[] | undefined {
  const FORMS: Partial<Record<CapitalCityView, string[]>> = {
    climate: [
      `${h} Weather by Month — Climate Averages`,
      `${h} Weather by Month & Averages`,
      `${h} Weather by Month`,
      `${c} Weather by Month — Climate Averages`,
      `${c} Weather by Month`,
    ],
    air: [
      `${h} Air Quality Today — AQI & PM2.5`,
      `${h} Air Quality Today — AQI`,
      `${h} Air Quality Today`,
      `${c} Air Quality Today — AQI & PM2.5`,
      `${c} Air Quality Today`,
    ],
    uv: [
      `${h} UV Index Today — Hourly & by Month`,
      `${h} UV Index Today — Hourly`,
      `${h} UV Index Today`,
      `${c} UV Index Today — Hourly & by Month`,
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
      `${h} Rain Radar — Live, Next 2 Hours`,
      `${h} Rain Radar — Live`,
      `${h} Rain Radar`,
      `${c} Rain Radar — Live, Next 2 Hours`,
      `${c} Rain Radar — Live`,
    ],
    // The shipped English title is `{city} Climate Risk to 2050 — Heat, Drought & Rainfall
    // Outlook`. The "to 2050" half is right — "2050" is in four of the five live formulas. The
    // "Climate Risk" half is the finance phrase (8 of 24 capitals, and then as "climate risk
    // jobs"), and the country is missing. So the head becomes the query itself.
    climaterisk: [
      `Climate Change in ${h} — How Hot by 2050`,
      `Climate Change in ${h} — Warmer by 2050`,
      `Climate Change in ${h} by 2050`,
      `Climate Change in ${c} — How Hot by 2050`,
      `Climate Change in ${c} by 2050`,
    ],
    // ── THE SIX THAT HAD A PARAGRAPH BUT NO TITLE ───────────────────────────────────────────
    //
    // Probed 07.10.2026, and the first run had to be thrown away: `cairo river level` returns
    // Cairo, ILLINOIS on the Mississippi, and `cairo smoke` a smoke shop. Re-run over twelve
    // capitals with no US twin and no brand collision (Lisbon, Madrid, Nairobi, Bangkok,
    // Sydney, Buenos Aires, Jakarta, Warsaw, Vienna, Budapest, Prague, Athens):
    //
    //     sunshine hours    12/12   "lisbon sunshine hours per year"
    //     feels like        12/12   "lisbon feels like temperature"
    //     humidity          12/12   "lisbon humidity BY MONTH" — the first continuation again
    //     flooding          12/12   "lisbon flooding 2026 / today"
    //     wildfire          11/12   "lisbon wildfire map / smoke"
    //     solar panels      10/12   drifts to prices and to the country
    //     river level        9/12   CONTAMINATED — "new madrid mississippi river level"
    //     flood risk         8/12   "flood risk", "flood warning"
    //     fire risk          6/12
    //     heat stress        3/12   drifts to "heat stroke" and to occupational safety
    //     soil temperature   2/12   dead
    //     frost dates        1/12   dead
    //     farming weather    1/12   dead
    //     smoke             12/12   UNUSABLE — "smoke shop", "smoking area airport"
    //
    // Four of the six therefore change their product phrase on evidence: solar leads on
    // "Sunshine Hours" instead of "PV Yield & Irradiance", heat on "Feels-Like Temperature &
    // Humidity" instead of "Heat Stress" (3/12, and the drift to heat stroke is the wrong
    // audience), fire on "Wildfire" (11/12) instead of "Fire Weather" (4/12), flood on
    // "Flooding" beside "Flood Risk".
    //
    // TWO KEEP THEIR PHRASE AND GAIN ONLY THE COUNTRY, deliberately. Farming has no measurable
    // city-level demand in English at all — three separate probes came back 1 to 2 of 12 — and
    // the river page's own term is the contaminated one. Inventing a phrase where the probe says
    // nothing is how a keyword list gets written instead of a title; the country is the part
    // that IS measured (every competing SERP title carries it), so that is the part that moves.
    solar: [
      `${h} Sunshine Hours — Solar Yield by Month`,
      `${h} Sunshine Hours & Solar Yield`,
      `${h} Sunshine Hours`,
      `${c} Sunshine Hours — Solar Yield by Month`,
      `${c} Sunshine Hours & Solar Yield`,
      `${c} Sunshine Hours`,
    ],
    heat: [
      `${h} Feels-Like Temperature & Humidity`,
      `${h} Feels-Like & Humidity by Month`,
      `${h} Feels-Like Temperature`,
      `${c} Feels-Like Temperature & Humidity`,
      `${c} Feels-Like & Humidity by Month`,
      `${c} Feels-Like Temperature`,
    ],
    fire: [
      `${h} Wildfire Risk — Fire Danger Today`,
      `${h} Wildfire Risk & Fire Danger`,
      `${h} Wildfire Risk`,
      `${c} Wildfire Risk — Fire Danger Today`,
      `${c} Wildfire Risk & Fire Danger`,
      `${c} Wildfire Risk`,
    ],
    flood: [
      `${h} Flood Risk — Flooding & River Levels`,
      `${h} Flood Risk & Flooding Today`,
      `${h} Flood Risk`,
      `${c} Flood Risk — Flooding & River Levels`,
      `${c} Flood Risk & Flooding Today`,
      `${c} Flood Risk`,
    ],
    farming: [
      `${h} Farming Weather — Soil & Water Balance`,
      `${h} Farming Weather — Soil Moisture`,
      `${h} Farming Weather`,
      `${c} Farming Weather — Soil & Water Balance`,
      `${c} Farming Weather — Soil Moisture`,
      `${c} Farming Weather`,
    ],
    river: [
      `${h} River Weather — Discharge & Flow`,
      `${h} River Weather — Flow Outlook`,
      `${h} River Weather`,
      `${c} River Weather — Discharge & Flow`,
      `${c} River Weather — Flow Outlook`,
      `${c} River Weather`,
    ],
    // The shipped variant title is "{c} Weather Tomorrow — Hourly Forecast" and the tail is
    // KEPT: `hourly` is the top continuation of `<city> weather tomorrow ` at 18-20 of 24, so
    // it is the measured phrase and not decoration. What the shipped title lacks is the
    // country, which the same 221-capital probe put ahead of every horizon word, and which the
    // variant branch never had because it reads a template that takes the city alone.
    tomorrow: [
      `${h} Weather Tomorrow — Hourly Forecast`,
      `${h} Weather Tomorrow — Hourly`,
      `${h} Weather Tomorrow`,
      `${c} Weather Tomorrow — Hourly Forecast`,
      `${c} Weather Tomorrow — Hourly`,
      `${c} Weather Tomorrow`,
    ],
    // No dominant continuation here, so the tail names the two days the suggestions single out
    // (`saturday`, `sunday`) rather than repeating "Forecast", which drew 2 of 24.
    weekend: [
      `${h} Weekend Weather — Saturday & Sunday`,
      `${h} Weekend Weather Forecast`,
      `${h} Weekend Weather`,
      `${c} Weekend Weather — Saturday & Sunday`,
      `${c} Weekend Weather Forecast`,
      `${c} Weekend Weather`,
    ],
    // "14-Day" is the horizon word this market actually uses and the one the layer may print:
    // `16 day` drew 0 of 221 lists (it is the German habit, and a separate guard forbids it
    // anywhere in this file), while `14 day` drew 82 — more than `tomorrow`. The ladder sheds
    // "Weather" before it sheds "Forecast", because the page's own name is the horizon and the
    // generic noun is what a reader can infer.
    "14-days": [
      `${h} 14-Day Weather Forecast`,
      `${h} 14-Day Forecast`,
      `${h} 14-Day Weather`,
      `${c} 14-Day Weather Forecast`,
      `${c} 14-Day Forecast`,
      `${c} 14-Day Weather`,
    ],
    hourly: [
      `${h} Hourly Weather Forecast`,
      `${h} Hourly Forecast`,
      `${h} Hourly Weather`,
      `${c} Hourly Weather Forecast`,
      `${c} Hourly Forecast`,
      `${c} Hourly Weather`,
    ],
    besttime: [
      `Best Time to Visit ${h} — Month by Month`,
      `Best Time to Visit ${h} — by Month`,
      `Best Time to Visit ${h}`,
      `Best Time to Visit ${c} — Month by Month`,
      `Best Time to Visit ${c}`,
    ],
    // NO `history` ENTRY, although the probe gives it one (`historical data` 97, `by month` 76).
    // /weather-history is in RETIRED_VIEWS: noindex, out of the sitemap, kept whole for anyone
    // who opens it but no longer advertised. A title fix on a noindex family buys nothing — that
    // is a gate question, not a copy question, and the German campaign reached the same verdict
    // about /long-range-forecast. The BODY paragraph still reaches the page through ViewProse.
  };
  return FORMS[view];
}

/** Every rung of a view's title ladder, in preference order — for the guard, which checks that
 *  the chosen one is not shorter than a LATER rung that would also have fitted. The order
 *  encodes preference (the country outranks the tail), so the list is not sorted by width, and
 *  a missing middle rung is exactly how Cockburn Town fell from the shipped 48 characters to a
 *  bare 29 on /farming-weather: rung four missed the budget by two and the next carried no tail
 *  at all. The guard finds that mechanically instead of someone having to read 223 x 13 titles. */
export function capitalViewTitleRungs(
  view: CapitalCityView,
  cityLoc: string,
  lang: string,
  place: CapitalCityPlace,
): string[] | undefined {
  const f = lookup(lang, place);
  if (!f) return undefined;
  const country = capitalCountryName(f.cc);
  return titleForms(view, cityLoc, cityWithCountry(cityLoc, country));
}

/** The views a title exists for — for the guard and for callers deciding whether to wire in. */
export const CAPITAL_TITLE_VIEWS: CapitalCityView[] = [
  "climate", "air", "uv", "pollen", "nowcast", "besttime", "climaterisk",
  "solar", "heat", "fire", "flood", "farming", "river",
  // The two forecast-window variants of the main weather page. They are not secondary verticals
  // but they are separate indexable URLs with their own <title>, and theirs carried no country.
  "tomorrow", "weekend",
  // And since 09.10.2026 the other two variants. These are the only entries here with no row in
  // TEMPLATES: title, no paragraph. The list is therefore NOT a subset of CAPITAL_CITY_VIEWS any
  // more, which is the whole reason CapitalCityParagraphView exists.
  "14-days", "hourly",
];

/**
 * The evergreen questions Google's own "People also ask" raises for a capital, answered — or an
 * empty list for every other page.
 *
 * WHY THESE AND NO MORE. On both SERPs read on 06.10.2026 Google asked for a month: "Which is
 * the coldest month in Cairo?", "What is Egypt's hottest month?", "What is the best month to go
 * to Cairo?" on one, "What is the hottest month in Tunis?", "What is the best month to go to
 * Tunisia?" on the other. The generated city FAQ answers only live questions — what it is doing
 * now, whether it will rain today — so the question Google actually asks had no answer on the
 * page at all.
 *
 * Each answer leads with the month, because that is the answer, and the wording follows the
 * STATISTIC the month was read off: `stat: "extremes"` means the average daily maximum and the
 * average overnight minimum, `stat: "mean"` means the average monthly temperature. Calling one
 * the other would be a false claim dressed as a precise one.
 *
 * The best-month question is deliberately NOT derived. It is the dry season in Cairo and the
 * shoulder season in Rome, so a mechanical rule from the two temperature months would be wrong
 * in the tropics — where, as it happens, there is often no hottest month to rule from. It is
 * answered only where the city carries written prose, and then from the city's own clause.
 */
export function capitalCityFaq(
  lang: string,
  place: CapitalCityPlace,
  cityLoc?: string,
): Array<{ q: string; a: string }> {
  const f = lookup(lang, place);
  if (!f) return [];
  const name = cityLoc ?? localizedCity(place.name, "en", place.countryCode);
  // Two forms, and they are not interchangeable: "in Dubai, United Arab Emirates" is an
  // apposition and drops the article, while "the comfortable months in the United Arab
  // Emirates" is a prepositional phrase and requires it.
  const country = capitalCountryName(f.cc);
  const countryIn = capitalCountryPhrase(f.cc);
  const pair = (m: string) => m.includes(" and ");
  const out: Array<{ q: string; a: string }> = [];
  const mean = f.stat === "mean";
  if (f.hottest) {
    const what = mean
      ? `the highest average monthly temperature of the year`
      : `the highest average daily maximum of the year`;
    out.push({
      q: `What is the hottest month in ${name}?`,
      a: `${f.hottest} — on the long-run monthly averages for the nearest station, ${pair(f.hottest) ? "those two months share" : "that month carries"} ${what} in ${cityWithCountry(name, country)}.${f.setting ? ` The city lies ${f.setting}.` : ""}`,
    });
  }
  if (f.coldest) {
    const what = mean
      ? `the lowest average monthly temperature`
      : `the lowest average overnight minimum`;
    out.push({
      q: `What is the coldest month in ${name}?`,
      // The GEOGRAPHY rather than a weather clause, because no clause in this table knows which
      // question it is standing under: in the US corpus the coldest-month answer for Phoenix
      // ended on the summer monsoon. The setting fits whichever month is being asked about.
      // "the same" ONLY where the hottest answer stood before it. Maputo, Suva, Addis Ababa,
      // Pretoria and Sao Paulo have a coldest month and no hottest one — the tolerance band
      // refuses the warm end — so on their pages this is the FIRST answer and a back-reference
      // would point at nothing. us-city-copy never meets the case because it demands both
      // months or neither; this layer deliberately does not.
      a: `${f.coldest} — on ${f.hottest ? "the same averages" : "the long-run monthly averages for the nearest station"}, ${pair(f.coldest) ? "those two months have" : "that month has"} ${what} in ${cityWithCountry(name, country)}.${f.setting ? ` The city lies ${f.setting}.` : ""}`,
    });
  }
  if (f.wettest || f.driest) {
    // EITHER MONTH ALONE IS ENOUGH, and both one-sided cases are the data rather than an
    // oversight. Both months come out of the same reading with the same tolerance band, but a
    // monsoon climate has one unmistakable maximum and six months that are equally dry — a
    // wettest month and no driest one — while Munich is the mirror image: a clear February
    // minimum under a summer maximum spread across three months that the band cannot separate.
    // Requiring the pair cost 62 capitals an answer on one side and Munich one on the other.
    const tail = f.second
      ? `${upperFirst(f.second)}.`
      : "The ranking of months is read as climate rather than as a forecast for any one year.";
    const q = f.wettest
      ? `Which month is the wettest in ${name}?`
      : `Which month is the driest in ${name}?`;
    const wet = f.wettest
      ? `${f.wettest} ${pair(f.wettest) ? "are the wettest months" : "is the wettest month"}`
      : "";
    const dry = f.driest
      ? `${f.driest} ${pair(f.driest) ? "are the driest" : "is the driest"}`
      : "";
    const both = f.wettest && f.driest ? `${wet} and ${f.driest} ${pair(f.driest) ? "the driest" : "the driest"}` : wet || dry;
    out.push({
      q,
      a: `${both}, measured on the long-run monthly totals for ${cityWithCountry(name, country)}. ${tail}`,
    });
  }
  if (f.setting && f.signature) {
    out.push({
      q: `What is the best time to visit ${name}?`,
      // Answered from the city's own two clauses plus the months it actually has, never from a
      // rule over the temperature months: the comfortable window is the dry season in one
      // capital and the shoulder season in the next.
      a: `It depends on what the trip is for, and the months to plan around are set by where the city is: ${f.setting}. ${upperFirst(f.signature)}.${f.hottest ? ` The heat peaks in ${f.hottest}${f.coldest ? ` and the cold in ${f.coldest}` : ""}, so the months either side of ${pair(f.hottest) ? "those" : "that"} are usually the comfortable ones in ${countryIn}.` : ""}`,
    });
  }
  return out;
}

/** The views a template exists for — for the guard and for callers deciding whether to wire in. */
export const CAPITAL_CITY_VIEWS = Object.keys(TEMPLATES) as CapitalCityParagraphView[];

/** Raw templates, for the guard only: it checks placeholders and product words without having
 *  to infer them from rendered paragraphs. */
export const CAPITAL_CITY_TEMPLATES: Readonly<Record<CapitalCityParagraphView, Templates>> = TEMPLATES;

/** The search-facing country overrides, for the guard. */
export const CAPITAL_SEARCH_COUNTRY: Readonly<Record<string, string>> = SEARCH_COUNTRY;
