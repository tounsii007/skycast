// ENGLISH EXTRA PARAGRAPH FOR UK PLACES — on every secondary city view, in exactly one language.
//
// ── THE GATE, and why it is this narrow ───────────────────────────────────────────────────
//
// This paragraph appears ONLY when both hold: the page language is English AND the place is in
// the United Kingdom. No other market gets it and no other language does. That is the brief,
// not caution: the English pages of UK cities are to get better without anything changing for
// the 33 other languages or for the English pages of cities elsewhere. Editing the shared
// strings (i18n-seo, i18n-seo-pages, city-vertical-context) would have done exactly that —
// "Rome weather" would have moved with it.
//
// `gbCityCopy` is therefore the only door, and it checks four things in this order: language,
// country, the shadowed-twin flag, the facts entry. If any fails it returns `undefined` and the
// caller renders as before. The downside is bounded: at worst a paragraph is missing, never is
// a wrong one anywhere. This mirrors us-city-copy and de-city-copy, which do the same for
// American and German places; all three language-and-country gates are disjoint.
//
// LONDON IS DELIBERATELY NOT HERE. capital-city-facts already carries it, and ViewProse renders
// every non-undefined paragraph it is handed — so a gb-city-facts entry for "london" would put
// TWO evergreen paragraphs on the same view. The absence of the key is the whole mechanism; see
// the note on gb/london in gb-city-facts.
//
// ── WHAT THE PARAGRAPH IS FOR ─────────────────────────────────────────────────────────────
//
// Measured on 08.10.2026 through Google's autocomplete (one call per city over all 96 UK cities
// with a verified portrait, gl=gb), Google Trends (geo=GB) and the live competitor SERP. The UK
// model is NOT the American one and it is not the international-English one either:
//
//   • "FORECAST" IS THE BRITISH FORMULA. It is the first completion of "<city> weather " for 81
//     of the 96 cities and present for all 96. In the US corpus "forecast" was present for 196
//     of 221 but led only 48; here it dominates outright.
//   • THE HORIZON WORD IS 14 DAYS — 91 of 96. Not 10, which is the American number (14 of 96
//     here), and not 16, which is the German one (1 of 96). The BBC's own sitelinks read
//     "14-day weather forecast for Leeds" on every one of them. The shared title template said
//     "16-Day" on every UK page.
//   • THE MARKET IS BRAND-LED IN A WAY NO OTHER IS. "bbc" appears for 94 of 96 cities and "met
//     office" for 84; Trends returns "bbc leeds weather" at 100 against "leeds weather
//     forecast" at 21. Those are not words to chase — they are a warning that the live-forecast
//     query is occupied, and that the winnable ground is the evergreen material underneath it.
//   • "BY MONTH" IS THE LONG TAIL, AND THE FIRST PROBE HID IT. In the undifferentiated
//     "<city> weather " list it shows for only 3 of 96, which reads like no demand. Probing
//     "<city> weather by " directly puts "by month" FIRST for 27 of 30 and present for 28 —
//     the head terms were simply crowding it out of a ten-item list. The conclusion from the
//     first probe would have been exactly wrong.
//   • THE QUESTION THE BRITISH MARKET ASKS IS CAUSAL, NOT CALENDRICAL. American PAA asked "what
//     is the coldest month in <city>" for every city checked. Here the autocompletions are "why
//     is glasgow so rainy", "why is edinburgh so windy", "why is leeds so cold", "why is
//     glasgow so humid". That is a different kind of answer and it is why GbCityFacts carries a
//     written `why` for the 15 cities that genuinely have the reputation.
//
// None of that means piling the words up. It means two things, and both are in the templates:
//
//   1. EACH VIEW SPEAKS ITS OWN BRITISH PRODUCT WORD, and several differ from the American one.
//      The nowcast page says "rain radar" (the UK form; the US corpus says plain "radar"). The
//      pollen page says "pollen count" — the first completion for 30 of 30 cities — and names
//      BIRCH AND GRASS rather than the ragweed the American template names, because ragweed is
//      not a British allergen and grass is the one that affects most British hay-fever
//      sufferers. The air page says "air pollution" (28 of 30) alongside "air quality index"
//      (22 of 30). The long-range page says 14 days and 30 days, not 10.
//   2. THE PARAGRAPH NAMES THE COUNTY AND THE NATION. Every competitor title carries one or the
//      other — "Leeds (West Yorkshire) weather" at the Met Office, "Leeds, West Yorkshire" on
//      MSN, "Bristol, City of Bristol, United Kingdom" at AccuWeather, "Bristol, England" at
//      weather.com. Ours named neither anywhere in running text.
//
// A NEGATIVE FINDING WORTH KEEPING: unlike the American state, the British county is NOT a query
// modifier. Trends shows "phoenix az weather" at 65 against "weather in phoenix" at 100, but no
// UK city returns a county form at all. So the county earns its place here for disambiguation
// and local specificity — which is why the competitors use it — and NOT as a search term. That
// is also why it is not what the title carries; see gbCityTitle.
//
// ── FOUR BUILD RULES ──────────────────────────────────────────────────────────────────────
//
// The first three are carried over from us-city-copy and de-city-copy, where each was learnt
// from a defect; they apply here unchanged, because they are about composition rather than about
// any one language:
//
//   A. A PLACE CLAUSE THAT OPENS A SENTENCE IS CAPITALISED. `signature` and `second` are
//      complete main clauses stored lower case, so every template that puts one after a full
//      stop uses {Signature} / {Second}. The lower-case forms are for mid-sentence positions.
//   B. NOTHING AFTER A PLACE CLAUSE MAY REFER BACK TO ITS CONTENT. Over four hundred places no
//      template can know what the clause said.
//   C. NO TEMPLATE REPEATS A NUMBER THE PAGE ALREADY PRINTS. The tiles carry the live values.
//      The month names are the exception, and they are evergreen climate, not a reading.
//   D. ONLY THE MONTHS MAY GATE A TEMPLATE, AND ONLY ONE TEMPLATE PER VIEW MAY USE THEM.
//      `fill` returns undefined when a placeholder has no value and the rotation moves on, so
//      every gating placeholder narrows the pool. That is why there is no {region} slot: nine
//      cities have no county, and a {region} in the first template of every view gated it for
//      exactly those nine — they then served ONE template across all eighteen views, with
//      Aberdeen down to six distinct openings and thirteen of the eighteen identical. {area}
//      falls back to the nation instead, so it never gates. The month fields still do, because
//      inventing a month is worse than varying less; they are therefore confined to the THIRD
//      template of each view, which leaves two always-fillable forms for a city with no record
//      at all. The measured result is a worst-case share at or under the shipped US layer's.
import { localizedCity } from "@/lib/place-i18n";
import { gbCityFacts, type GbCityFacts } from "./gb-city-facts";
import type { CityFaqOpts } from "./city-faq-opts";
import { formAvoidingNeighbours, resolveNeighbourForms, type FormPlace } from "./neighbour-form";
import { titleWidth, TITLE_BODY_BUDGET, clampTitle } from "./title-clamp";

/** The views this paragraph is written for — the same set us-city-copy and de-city-copy cover,
 *  so the language gates all sit on exactly the same surface. */
export type GbCityView =
  /**
   * Die HAUPTSEITE `/weather/united-kingdom/<ort>` — nachgetragen am 11.10.2026, aus demselben
   * Grund wie bei us-city-copy einen Commit zuvor: dieses Korpus belieferte nur die
   * Nebenansichten, und von den 476 handgeschriebenen Zeilen erreichte die Hauptseite nur das,
   * was `gbCityFaq` unten herausgibt.
   *
   * Zwei britische Besonderheiten gegenueber der US-Fassung: hier gibt es `{Place}` (die Tabelle
   * fuehrt `city: true`), die Ortsklasse darf also benannt werden — und es gibt KEIN `state`,
   * dafuer `{area}`, das immer einen Wert hat (Grafschaft, sonst Landesteil). Und keine
   * Tageszahl: das Raster darunter hat sechzehn Zeilen.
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
  | "river"
  | "outdoor";

/** What the caller has to know about the place — a subset of `City`. */
export interface GbCityPlace {
  countryCode: string;
  name: string;
  slug?: string;
  /** A same-name twin in the same country shares the slug and must NEVER inherit the main
   *  city's text — the same rule as the city profile. */
  shadowed?: boolean;
}

/** Placeholders: {name} {area} {nation} {place} {Place} {setting} {signature} {Signature}
 *  {second} {Second} {hottest} {coldest} {wettest} {driest}.
 *
 *  {place} IS NOT OPTIONAL AND NEVER GATES: it resolves to "the town" or, for the sixty-odd
 *  entries that hold city status, to "the city". The templates said "the city" outright until
 *  the table grew past the 96 places that were nearly all cities; after that it rendered "The
 *  city lies on a reclaimed island in the Thames estuary" over Canvey Island, and the same
 *  mistake on some three hundred other towns. No guard saw it, because every rule it breaks is
 *  a rule about the place and not about the sentence. It was found by reading a rendered page.
 *
 *  Only the four MONTHS can be absent, and they appear only in the THIRD form of each triple —
 *  so the first two are always fillable and a city with no station record still varies between
 *  two shapes. See build rule D. */
type Templates = readonly [string, string, string];

const TEMPLATES: Record<GbCityView, Templates> = {
  // Die Hauptseite. Alle drei tragen `setting` UND `second` — die Eindeutigkeit haengt damit
  // an zwei ortseigenen Feldern, was der Waechter („never gives two places the same
  // paragraph") ueber 476 Orte auch verlangt. KEINE Tageszahl, siehe oben. Und `{area}` steht
  // nie als Suchbegriff da, sondern als Bezug: die Grafschaft ist im britischen Modell
  // gemessen KEIN Suchzusatz, sie ordnet den Ort nur ein.
  weather: [
    "Where {name} lies — {setting} — decides more about its weather than its position in {area} does. {Second}. The hourly forecast on this page is drawn for {place} itself.",
    "For {name} the weather starts with the ground: {setting}. {Second}. Two places a few miles apart in {area} can share a forecast on paper and have a different afternoon.",
    "{name} sits {setting}. {Second}. The hourly forecast on this page follows the ground rather than the map, which is why {place} and a neighbour a few miles off in {area} can read differently on the same day.",
  ],
  nowcast: [
    "What matters about {name} for the rain radar is that it lies {setting}. {Signature}. Whether a band of rain crosses {place} or clips the edge of it is decided over minutes rather than hours across {area}, and that short window is what the next two hours of this map are for.",
    "{name} lies {setting}, and weather systems cross {nation} broadly from west to east. {Second}. The radar shows which way a band is travelling, not merely that rain is somewhere in the area.",
    "Anyone checking whether it is raining in {name} wants the next hour, not the next week. {Place} sits {setting}. {Signature}. Alongside the direction of travel it is worth watching how far a band has come over open water before reaching {nation}, because that decides how much it still has to drop.",
  ],
  pollen: [
    "The pollen count in {name} follows the weather, and the weather follows a position {setting}. {Signature}. Across {area} birch and the other tree pollens open the season in spring, grass takes over from late May, and it is grass that affects the great majority of British hay-fever sufferers.",
    "{name} lies {setting}. {Second}. For anyone with hay fever in {nation} the timing is the point: the grass season moves with warmth and rainfall rather than with the calendar, so its start shifts by a fortnight or more from one year to the next.",
    "When the pollen season starts in {name} depends on how the spring runs. {Place} sits {setting}. {Signature}. A warm, early spring pulls the birch count forward across {nation}, a cold May holds the grasses back, and the four-day outlook names the strongest allergen for each day.",
  ],
  air: [
    "Air pollution in {name} is less a fixed property of the place than a question of how well the air is being exchanged. {Place} lies {setting}. {Signature}. Particulates run highest in calm, settled weather, while ground-level ozone peaks on hot, clear afternoons — so {area} has a different pollutant to watch in January than in July.",
    "{name} lies {setting}. {Second}. The air quality index always names the pollutant currently driving it, which is why a reading anywhere in {nation} can climb while the weather looks unchanged.",
    "For air quality in {name} the wind matters more than the source. {Place} lies {setting}. {Signature}. The last 24 hours show whether the air across this part of {nation} is clearing or filling up, which a single current value cannot.",
  ],
  uv: [
    "The UV index in {name} today follows the sun's angle, but cloud has the final say. {Place} lies {setting}. {Signature}. Across {area} the strongest readings fall between late May and mid-July, around the middle of the day — and at this latitude the index is low enough for most of the winter to be no concern at all.",
    "{name} lies {setting}. {Second}. For sun protection the rule in {nation} is that high ultraviolet needs no heat whatever: a clear, cold April day regularly delivers more of it than a humid, hazy afternoon in August.",
    "How strong the ultraviolet gets in {name} is settled by sun height and cloud together. {Place} lies {setting}. {Signature}. The hourly curve shows when the burn window opens, which at this latitude in {nation} is a narrower part of the day than most people expect.",
  ],
  climate: [
    // THE WORD ORDER IS "WEATHER IN <PLACE> IN <MONTH>", and it was measured rather than assumed.
    // Probed 09.10.2026 over 20 UK cities without a US twin (gl=gb): the prefix "<city> weather
    // in " returns a list that is ALL MONTHS — september 19/20 and the FIRST completion for 15 of
    // them, august 20/20, july 20/20, october 19/20, december 18/20. The two candidate orders
    // share the prefix "<city> weather ", so each was probed in its own narrower space: under
    // "<city> weather i" the month form is rank 1 for 19 of 20 and owns the whole list, while
    // under "<city> weather s" the bare form ("leeds weather september") sits BEHIND "weather
    // saturday" and "weather sunday" at rank 2 or 3. The preposition form owns its prefix; the
    // bare one competes with the weekdays. In the US corpus the same form survives head crowding
    // outright — six of the ten slots of the undifferentiated "phoenix weather " list are
    // "in <month>" — which is why us-city-copy carries the identical construction.
    //
    // THE MONTH NAMED HERE IS A LITERAL, NOT A FIELD, and that is deliberate twice over. First,
    // {hottest}/{coldest} would gate the template, and 340 of the 476 places hold no month at
    // all — they would never see the measured wording. Second, the demand is not for the record
    // month: it is for SEPTEMBER, the month after the season, which no station record will ever
    // name. What answers that query is the monthly table, so the sentence carries the reader's
    // own word order and points at it. The sentence makes no claim about September's values.
    "The weather in {name} in September, or in any other single month, is a question about climate rather than about the forecast. {Place} lies {setting}. {Signature}. The table below sets out month by month what that means for anyone planning around the weather in {area}, and read that way the averages say more than any single day's reading can.",
    "{name} lies {setting}. {Second}. The monthly averages therefore read differently here than elsewhere in {nation}; what the weather in {name} is like in a given month, temperature and rainfall both, is in the climate table underneath.",
    // NO {wettest}/{driest} HERE, and the reason is the page rather than the data.
    //
    // /climate/<place> already states a wettest and a driest month TWICE, both computed from
    // ERA5: the rain FAQ in ClimateCityView (from clim.monthlyPrecipNormal) and
    // climateCityParagraph, which is handed the same array. Our month comes from STATION
    // normals — a better source for Britain, and ERA5 was explicitly refused for the facts table
    // because its grid box smooths a coastal site — but on THIS page it is the minority voice,
    // and a reader sees two months where there should be one.
    //
    // Measured independently before changing anything, rebuilding lib/climate.ts' formula over
    // ERA5 1991-2020 for eight places: the wettest month disagrees for FIVE of eight, the driest
    // for five. Bedford ERA5=July against station October, Birmingham ERA5=June against December
    // — ERA5 overstates summer convection over the UK, which is the very weakness the facts
    // table refused it for. The stronger number is therefore the one that has to go, because the
    // page is not ours to contradict in passing: a paragraph that disagrees with the FAQ beside
    // it is a worse defect than a page that uses the weaker of two good sources consistently.
    //
    // The station months keep their place on the six views where nothing else speaks about rain
    // (farming, fire, flood, history, outdoor, river) and in gbCityFaq on the city page. Only
    // `climate` and `besttime` render an ERA5 rain month, and only those two gave it up.
    "Read year round rather than day to day, the climate of {name} is the sum of position and relief. {Place} lies {setting}. {Signature}. In {nation} the gap between the wettest month and the driest is usually narrower than visitors expect, which is why the weather in {name} in July and in December is better read off the monthly averages than off any single day.",
  ],
  history: [
    "The weather history for {name} is what actually happened, not what was expected — what the weather in {name} in August was really like, year by year. {Place} lies {setting}. {Signature}. Comparing one day with the long-run average for the same date is what makes a reading mean anything, and in {area} a single warm week says very little on its own.",
    "{name} lies {setting}. {Second}. Historical weather data for a single date is a fact about that year rather than about the climate of {nation}: what the weather in {name} in September was like in one year says little about the next, which is why this archive reaches back decade by decade rather than season by season.",
    // TWO DEFECTS IN ONE SENTENCE, both found by rendering all 476 places and reading the result.
    // It used to say "the coldest month is {coldest} and the driest {driest}".
    //
    //   1. A SINGULAR NOUN ON A TIED PAIR. `coldest` is a tie for 60 of the 95 places that hold
    //      it, so Ipswich rendered "the coldest month is January and February and the driest
    //      March and April" — a singular "month is" over two months, twice, in a chain of three
    //      "and"s. The guard for exactly this defect was already here and GREEN: it looks for a
    //      singular verb AFTER the pair ("July and August is …"), which is the shape the US run
    //      shipped, and the verb here comes BEFORE it. Phrased with the month at the end of the
    //      clause, no word has to agree with it at all.
    //   2. IT NEEDED BOTH FIELDS. {coldest} and {driest} together are held by 70 of 476 places,
    //      {coldest} alone by 95, so requiring the pair gated the only month-bearing form of this
    //      view for 25 places that could have filled it.
    //
    // The station rain month keeps its place on farming, fire, flood, outdoor and river, which
    // are the views where nothing else on the page speaks about rain.
    "What the archive gives for {name} is the record this week can be judged against. {Place} lies {setting}. {Signature}. The long-run figures for this part of {nation} put the coldest weather in {coldest}, and that is the frame any single reading sits in.",
  ],
  longrange: [
    // SIXTEEN here, not fourteen, and the difference is a rule rather than a preference. A
    // number in a PARAGRAPH labels what is on the page, and `buildLongRange` feeds the grid
    // `daily.slice(0, 16)` — a reader can count the rows, so a smaller number understates it.
    // A number in the TITLE advertises a query instead, and there fourteen is right because it
    // is what the British market types (91 of 96 cities) while sixteen is the German word. The
    // Spanish layer shipped "la previsión a 14 días" as a paragraph over a sixteen-row table and
    // had to take it back; the same mistake was in this template's first draft.
    "A long-range forecast for {name} is a tendency rather than a day-by-day plan, and the grid below runs sixteen days out. {Place} lies {setting}. {Signature}. Beyond about a week the useful question across {area} stops being the daily maximum and becomes whether the coming fortnight runs milder, colder, wetter or drier than normal.",
    // "A 30-day outlook" was the first draft and it OVERSTATED: buildLongRange carries sixteen
    // daily rows and a four-week outlook, not thirty days of forecast. Four weeks is what the
    // page actually holds.
    "{name} lies {setting}. {Second}. A four-week outlook anywhere in {nation} is read as a departure from the average rather than as a forecast, and the spread between the model runs matters as much as the line drawn through them.",
    // "the warmest month is {hottest} and the coldest {coldest}" was the same defect as the one
    // in history[2] above, and the same render found it: Chelmsford read "the warmest month is
    // July and August and the coldest January and February". Recast so the month closes its
    // clause and no singular noun or verb has to agree with a pair. This view is not part of the
    // month-keyword brief — it is here because it was the identical sentence.
    "For the weeks ahead in {name} the signal is in the pattern, not the detail. {Place} lies {setting}. {Signature}. Climatology still sets the frame for this part of {nation}: it puts the warmest weather in {hottest}, and the coldest in {coldest}, and no long-range outlook moves either.",
  ],
  besttime: [
    "The best time to visit {name} depends on what the visit is for, and {place} lies {setting}. {Signature}. For long daylight and the warmest afternoons that means high summer; for fewer crowds and a fair chance of dry weather the shoulder months either side of it usually serve better across {area}, and the weather in {name} in September is the compromise most plans settle on.",
    // "midsummer brings sixteen hours of light this far north, and midwinter barely eight" was
    // here before this run and it is true of SOUTHERN ENGLAND only. Daylight at the solstices
    // runs 16h22m/8h08m at Penzance, 16h58m/7h25m at Leeds and 17h45m/6h30m at Inverness, so
    // "barely eight" overstated a Scottish midwinter by up to an hour and a half — on a template
    // that renders for any of the 476 places whose draw lands here. Recast as a floor and a
    // ceiling, which hold everywhere in the corpus: sixteen or more, and eight at the very best.
    "{name} lies {setting}. {Second}. What the weather in {name} is like in any given month turns on daylight against rainfall rather than heat against heat — midsummer brings sixteen hours of light or more anywhere in {nation}, midwinter eight at best — so the best time to visit is a question about both at once.",
    // NO {driest} here either: BestTimeView computes `driestMonth` and `wettestMonth` from the
    // same ERA5 array and renders them in its rain bands, so naming the station month put two
    // answers on one page. See the note on the climate template above.
    "Read month by month, choosing a time to visit {name} is mostly about how much daylight and how much rain the plan can absorb. {Place} lies {setting}. {Signature}. In {nation} no month is reliably dry and a dry fortnight can fall anywhere in the year, so the weather in {name} in May and in September often comes out much the same, and the question becomes which of those weeks carries the longer daylight.",
  ],
  heat: [
    "A heatwave in {name} is felt differently from one further south, and {place} lies {setting}. {Signature}. Across {area} it is the humidity and the warm nights that make the spell hard rather than the afternoon figure itself, because very little housing here is built to shed heat.",
    "{name} lies {setting}. {Second}. What the body responds to in {nation} is the combination of temperature, humidity and wind rather than the air temperature alone, which is why a muggy 27 degrees can feel worse than a dry 30 — and why a heat warning rests on more than the forecast maximum.",
    // "heatwave" is the British word for this view — 16 of 20 cities, FIRST suggestion for 9 —
    // and the templates carried only "heat warning" (8/20). It also happens to be the accurate
    // framing: the Met Office heatwave threshold is a county-by-county figure, not a national
    // one, so "set against what this place is used to" is literally how it is defined.
    // NOT "heat-health alert": that is the UKHSA's own term and I assumed it would lead, but it
    // measured 0 of 20. Watch out for the contamination here too — "heat network" (district
    // heating) scored 16/20 and "heat pump" 10/20 on the same prefix.
    "What counts as a heatwave in {name} is set against what this place is used to rather than against an absolute. {Place} lies {setting}. {Signature}. The warmest month on the long-run figures is {hottest}, and the threshold {nation} uses is a local figure for exactly that reason.",
  ],
  fire: [
    "Wildfire in {name} is a moorland and heath risk rather than a forest one, and {place} lies {setting}. {Signature}. Across {area} the dangerous weeks are usually in early spring, when last year's dead grass and heather have dried out and this year's green growth has not yet come through.",
    "{name} lies {setting}. {Second}. Fire risk in {nation} tracks a run of dry, breezy days rather than heat on its own, and it can be high in March with the air still cold.",
    "What drives the fire risk around {name} is how long it has been since the last real rain. {Place} lies {setting}. {Signature}. The driest month on the long-run figures is {driest}, but anywhere in {nation} the risk follows the current dry spell rather than the calendar.",
  ],
  mountain: [
    "The hills around {name} carry their own weather, and {place} itself lies {setting}. {Signature}. Across {area} the rule on high ground is that the wind rises and the temperature falls faster with height than the valley forecast suggests, and hill fog can close a top that was clear an hour earlier.",
    "{name} lies {setting}. {Second}. A mountain forecast in {nation} is read for the summit rather than the car park: a few hundred metres of ascent regularly means a different season.",
    "Going up from {name} means leaving the forecast for {place} behind. {Place} sits {setting}. {Signature}. Wind chill on an exposed top in {nation} can take the felt temperature well below freezing in months when the lowlands never do.",
  ],
  solar: [
    "What a solar panel yields in {name} is set by the sun's angle and the cloud above it, and {place} lies {setting}. {Signature}. Across {area} the useful months run from March to September, and the winter output is a fraction of the summer one simply because the sun never gets far above the horizon.",
    "{name} lies {setting}. {Second}. Panels in {nation} give their best on a cool, bright day rather than a hot one, because cell efficiency falls as the panel heats up.",
    "Solar output in {name} follows the season harder than it does further south. {Place} lies {setting}. {Signature}. The brightest part of the year falls either side of {hottest}, and diffuse light through thin cloud still produces usefully — which matters a great deal in {nation}, given how much thin cloud there is.",
  ],
  wind: [
    // WIND SPEED and DIRECTION, not the gust. Measured over 20 UK cities: wind speed 20/20,
    // wind today 18/20, wind forecast 16/20 (first for 4), wind direction 11/20 — and "gust"
    // 0 of 20. The first draft led on the gust, which is the right thing meteorologically and
    // the wrong thing for a reader who is typing "leeds wind speed".
    "Wind is the quantity {name} is most often judged by, and {place} lies {setting}. {Signature}. Across {area} the strongest spells come with Atlantic depressions between October and February, and a wind forecast is read for direction as much as for speed — the same wind speed arrives very differently off the sea and off the land.",
    "{name} lies {setting}. {Second}. Wind in {nation} is steered by the shape of the ground as much as by the pressure pattern, so two sites a few miles apart can record very different wind speeds in the same system.",
    "How much wind {name} gets depends on the season and on what stands upwind of it. {Place} lies {setting}. {Signature}. The highest wind speeds across {nation} come in the months around {coldest}, when the Atlantic storm track runs closest to these islands.",
  ],
  farming: [
    "Farm weather around {name} is about windows rather than averages, and {place} lies {setting}. {Signature}. Across {area} the questions are when the ground is dry enough to travel on, when the soil is warm enough to drill into, and how many consecutive dry hours a spray or a cut will get.",
    "{name} lies {setting}. {Second}. Soil temperature and soil moisture in {nation} lag the air by days to weeks, which is why a warm week in March does not yet mean a seedbed.",
    "What the land around {name} needs from a forecast is the gap between the showers. {Place} sits {setting}. {Signature}. The wettest month on the long-run figures is {wettest}, and harvest in {nation} is usually a race against the return of that pattern.",
  ],
  soaring: [
    "Soaring conditions over {name} depend on how hard the ground heats, and {place} lies {setting}. {Signature}. Across {area} the good days are the ones behind a cold front, when the air is cold aloft and the sun can get to work on a dry surface.",
    "{name} lies {setting}. {Second}. Thermals in {nation} are modest by continental standards and the season is short, so the cloudbase and the wind gradient decide a day more than the temperature does.",
    "A soaring forecast for {name} is read for the air above {place} rather than at it. {Place} sits {setting}. {Signature}. The best weeks cluster around {hottest}, but anywhere in {nation} a bright, unstable April day can beat a hazy one in high summer.",
  ],
  confidence: [
    "How far ahead a forecast for {name} can be trusted depends on the pattern, and {place} lies {setting}. {Signature}. Across {area} a settled block is predictable for a week or more, while a run of Atlantic lows can make the timing of tomorrow's rain genuinely uncertain.",
    "{name} lies {setting}. {Second}. Forecast confidence in {nation} is lower than in a continental climate for a structural reason: these islands sit under the storm track, where small differences in a depression's path change the day entirely.",
    "Forecast accuracy for {name} is not one number but a different number for each quantity. {Place} lies {setting}. {Signature}. Temperature holds up further ahead than rainfall does, and the position of a shower band in {nation} is the first thing to become unreliable.",
  ],
  flood: [
    // THE BRITISH FLOOD VOCABULARY, measured 09.10.2026 over 20 UK cities without a US twin:
    //   flood map       19/20, median rank 1, FIRST suggestion for 11 of them
    //   flood risk      19/20, median 3
    //   flood warning   16/20  ·  flood alert 15/20  ·  flood defences 8/20
    // "flood map" is the strongest single term in this whole view and the templates carried it
    // nowhere. ALERT and DEFENCES are Environment Agency words and have no US counterpart — the
    // American market says "flood zone", "flood watch" and "floodplain" instead (see
    // us-city-copy), which is why these two template sets cannot be shared.
    //
    // NOT "and the coast follows a surge" as a property of this city: the template runs over 95
    // places and most of them are inland, so Cambridge was being told about its coast. Phrased
    // as the three mechanisms that exist in {area}, it is true wherever it renders.
    // THE SAME MISTAKE, CAUGHT TWICE. The first draft told inland Cambridge about its coast; the
    // rewrite moved the claim up one level to {area} and told landlocked Staffordshire about its
    // tidal reaches. A template that runs over 95 counties may assert a mechanism EXISTS in
    // Britain and that a flood map distinguishes them — it may not assert that this place has
    // all three. "where there is one" is doing real work in that last clause.
    "Flood risk around {name} has more than one source, and {place} lies {setting}. {Signature}. A flood map for {area} is worth reading for that reason: a river responds to days of rain on already wet ground, surface water to a single intense hour, and a tidal reach, where there is one, to a surge arriving at high water.",
    // The alert/warning distinction is the Environment Agency's own and it is what the two
    // measured terms actually MEAN, so naming both earns them honestly rather than by repetition:
    // a flood alert is "flooding is possible, be prepared", a flood warning is "flooding is
    // expected, act now".
    "{name} lies {setting}. {Second}. In {nation} a flood alert means flooding is possible and a flood warning means it is expected, and both are issued against a river level rather than a rainfall total — because what matters is how saturated the catchment already was when the rain arrived.",
    "What floods around {name} is decided by the catchment upstream as much as by the rain overhead. {Place} sits {setting}. {Signature}. The wettest month on the long-run figures is {wettest}, and the flood defences along a river in {nation} are built to a return period rather than to the worst thing that can happen.",
  ],
  // RiverFlood.tsx renders TWO routes — /flood-risk and /river-weather — and takes a `variant`
  // prop for it. Until now gbCityCopy was called with a hard-wired "flood", so a reader who
  // landed on /river-weather/<city> got a paragraph about flood risk instead of about the river.
  //
  // THIS IS A READING FIX, NOT A RANKING ONE, and the distinction is worth stating because the
  // memory note on this defect overstates it. /river-weather carries a CROSS-CANONICAL onto its
  // flood-risk twin — the route's own comment says it "consolidates ALL ranking signals to its
  // flood-risk twin so the two never self-cannibalise". So the duplicate paragraph was never
  // competing with itself in the index; it was simply the wrong text for the page a visitor had
  // opened. Eleven of the twelve layers still pass "flood" here; five (ch, capital, au, maghreb,
  // it) already pass the variant through.
  river: [
    "What a river level near {name} is doing is a question about the catchment rather than about the sky overhead. {Place} lies {setting}. {Signature}. Across {area} the level answers to rain that fell upstream, which is why it can still be climbing on a day that is dry here.",
    "{name} lies {setting}. {Second}. A river level in {nation} is read as a trend and not as a reading: the direction over the past few days says more than the number on any one of them.",
    // NO month placeholder here, deliberately, and it is the pair with `flood` that decides it.
    // flood[2] needs {wettest}; if this one needed it too, then for a city without a rain record
    // BOTH views would be down to the same two fillable forms and the two pages would open
    // alike again — which is the very thing passing the variant through was meant to end. Read
    // for Sheffield and Leeds, who have no {wettest}: with three fillable forms here the pair
    // diverges from the first sentence.
    "Water passing {name} is fed from upstream and arrives with a lag. {Place} sits {setting}. {Signature}. Across {nation} the size of the catchment sets that lag — hours on a short, steep river and days on a long, flat one — so a crest can pass through after the sky has cleared.",
  ],
  outdoor: [
    "Being outdoors in {name} is mostly a question of rain and wind rather than temperature, and {place} lies {setting}. {Signature}. Across {area} the planning problem is that a day is rarely wet all through: the useful thing to know is which hours are dry.",
    "{name} lies {setting}. {Second}. Conditions underfoot in {nation} lag the weather by a day or two, so a path can still be heavy after the rain has gone and the sun has come out.",
    // "there is barely eight hours of it" was in the first draft and shipped past every guard —
    // found by reading the rendered Sheffield page. Recast so no verb has to agree with a count.
    "What a day outdoors in {name} turns on is the gap between the showers and how exposed the route is. {Place} sits {setting}. {Signature}. Daylight is the other half of it: around {coldest} it runs to barely eight hours at this latitude in {nation}, and at midsummer to twice that.",
  ],
};

/**
 * FNV-1a, local to this module so the shared `stable-hash.ts` is untouched: it is read in about
 * ten unrelated places (comparison geometry, continent suggestions, the holiday strip, the other
 * language layers) and changing it would redraw all of them.
 */
function fnv(...parts: string[]): number {
  let h = 2166136261;
  for (const p of parts) {
    for (let i = 0; i < p.length; i++) {
      h ^= p.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
  }
  return h >>> 0;
}

/**
 * Pick a template index, with a finalizer, and the finalizer is the point.
 *
 * `stableHash(seed) % 3` is a known trap in this codebase: `lib/seo/stable-hash.ts` computes
 * `h * 31 + c`, and because 31 ≡ 1 (mod 3) that expression collapses to the digit sum of the
 * character codes — two seeds in the same residue class then draw the SAME variant on EVERY
 * view. It was measured in the Dutch layer, where Groningen and Leeuwarden shared a skeleton on
 * 14 of 19 views against an expected six.
 *
 * This module uses FNV-1a rather than that function, and 16777619 ≡ 2 (mod 3), so the specific
 * collapse does not apply here — but FNV's low bits are weak on short, similar seeds, which is
 * exactly what several hundred British place slugs are. So the lowbias32 finalizer pulls the high bits down before the
 * modulus. `Math.imul` rather than `*`, because an ordinary multiply goes through a double's 53
 * bits and loses precisely the low bits doing the work; and the final `>>> 0` is mandatory,
 * since XOR yields a SIGNED result in JavaScript and a negative modulus indexes nothing.
 */
function pick(n: number, ...seed: string[]): number {
  let h = fnv(...seed);
  h ^= h >>> 16;
  h = Math.imul(h, 0x7feb352d) >>> 0;
  h ^= h >>> 15;
  h = Math.imul(h, 0x846ca68b) >>> 0;
  h ^= h >>> 16;
  return (h >>> 0) % n;
}

const upperFirst = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

/** Fill one template. Returns `undefined` when a placeholder has no value, which is how a
 *  template needing {area} is skipped for the nine city-regions and a month-bearing one for
 *  the cities whose nearest station could not answer. */
function fill(tpl: string, name: string, f: GbCityFacts): string | undefined {
  const map: Record<string, string | undefined> = {
    "{name}": name,
    // {area} is "the administrative area the reader sorts this place by", and it ALWAYS has a
    // value: the county where there is one, the nation for the nine city-regions whose council
    // area is just the city's own name. That is the whole point of the slot. An earlier version
    // had a bare {region} here, and because nine cities leave it empty it gated the first
    // template of every view — those nine then fell through to the one month-free form and used
    // a SINGLE template across all eighteen views. Measured: Aberdeen had six distinct openings
    // for eighteen views, thirteen of them identical. The shipped US layer manages twelve or so.
    "{area}": f.region ?? f.nation,
    // Always present, so this slot can never gate a template. "town" is the default because
    // the table is now mostly towns; see the note on {place} above.
    "{place}": f.city ? "the city" : "the town",
    "{Place}": f.city ? "The city" : "The town",
    "{nation}": f.nation,
    "{setting}": f.setting,
    "{signature}": f.signature,
    "{Signature}": upperFirst(f.signature),
    "{second}": f.second,
    "{Second}": upperFirst(f.second),
    "{hottest}": f.hottest,
    "{coldest}": f.coldest,
    "{wettest}": f.wettest,
    "{driest}": f.driest,
  };
  let out = tpl;
  for (const [token, value] of Object.entries(map)) {
    if (!out.includes(token)) continue;
    if (!value) return undefined;
    out = out.split(token).join(value);
  }
  // A leftover brace means a placeholder was added to a template and not to this map.
  if (/[{}]/.test(out)) return undefined;
  // And the collision check, which is why this returns undefined rather than a string: see
  // repeatsOpener.
  return repeatsOpener(out) ? undefined : out;
}

/**
 * True when two consecutive sentences open with the same noun phrase.
 *
 * This is the defect the US run shipped and a reader caught: "The city lies at the eastern end
 * of Lake Erie. The city stands directly downwind …" — thirteen place clauses there began with
 * "the city" and so did the templates. That run fixed it by rewriting the thirteen clauses.
 *
 * It is fixed STRUCTURALLY here instead, because over four hundred British places the clash is not a
 * property of any one clause. British geographic prose genuinely opens with "the moors", "the
 * valley", "the estuary", "the plateau", "the vale" — some sixty of the clauses in
 * gb-city-facts do, and that is the right way to write them. Rewriting them all to dodge a
 * template would make them worse, and the next city added would reintroduce the clash anyway.
 *
 * So the template is skipped instead: `fill` returns undefined, the rotation in gbCityCopy
 * moves to the next form, and the guard asserts no rendered paragraph repeats an opener. The
 * middle template of every view is "{name} lies {setting}. {Second}.", whose first opener is
 * the city's own name, so the rotation can always land somewhere — which is the same floor
 * rule D relies on.
 */
function repeatsOpener(s: string): boolean {
  // "The city"/"The town" is called out separately: it is the one phrase both the templates and a
  // place clause may reach for, and twice in one paragraph reads like a generator even when the
  // two sentences are not adjacent.
  if ((s.match(/\bThe (?:city|town)\b/g) ?? []).length > 1) return true;
  const openers = (s.match(/(?:^|[.!?]\s+)([A-Z][a-z]+ [a-z]+)/g) ?? []).map((o) =>
    o.replace(/^[.!?]\s+/, "").toLowerCase(),
  );
  for (let i = 1; i < openers.length; i++) {
    if (openers[i] === openers[i - 1]) return true;
  }
  return false;
}

/**
 * The extra English paragraph for one UK city view, or `undefined` for every other page.
 *
 * Four gates in order — language, country, shadowed twin, facts entry — then a template chosen
 * from the slug AND the view, so one city opens differently on two views and two neighbours
 * usually differ on the same view.
 */
export function gbCityCopy(
  view: GbCityView,
  lang: string,
  place: GbCityPlace,
  /**
   * Die Nachbarschaft dieses Ortes, damit zwei Orte unter zehn Kilometern nicht dieselbe
   * Fassung ziehen. `self` traegt Koordinaten und Einwohner (die der Platzhalter oben nicht
   * hat), `nearby` die Liste, die die Seite ohnehin holt. Begruendung und Messung:
   * lib/seo/neighbour-form.ts. Fehlt der Wert, bleibt alles wie bisher.
   */
  near?: { self: FormPlace; nearby: readonly FormPlace[] },
): string | undefined {
  if (lang !== "en") return undefined;
  if (place.countryCode?.toUpperCase() !== "GB") return undefined;
  if (place.shadowed) return undefined;
  const f = gbCityFacts(place.slug);
  if (!f) return undefined;
  const pool = TEMPLATES[view];
  if (!pool) return undefined;
  // The name goes in LOCALIZED, not raw: the place store carries the canonical spelling, and
  // for English that is what the reader expects to see.
  const name = localizedCity(place.name, "en", place.countryCode);
  // `river` is OFFSET AGAINST `flood` rather than drawn independently, and this is the one
  // coupling in the file. The two views are rendered by the same component from the same data,
  // and a visitor moving from /flood-risk to /river-weather sees both — so with independent
  // draws a third of the cities opened those two pages on the same template (read for Sheffield,
  // which did). Taking flood's index and stepping one past it guarantees a different shape for
  // every city, at no cost to the spread within either view.
  const seedView = view === "river" ? "flood" : view;
  const drawn = pick(pool.length, place.slug!.toLowerCase(), seedView);
  const own = view === "river" ? (drawn + 1) % pool.length : drawn;
  // Dieselbe `pick` wie oben, auf die Nachbarn angewandt — siehe formAvoidingNeighbours.
  const start = formAvoidingNeighbours(
    pool.length,
    own,
    near ? resolveNeighbourForms(near.self, near.nearby, pool.length, (sl) => pick(pool.length, sl.toLowerCase(), seedView)) : [],
  );
  // Rotate from the picked position so a city whose first choice needs an absent field still
  // gets a paragraph rather than none. The middle template needs no optional field, so the
  // rotation always terminates in a filled string.
  for (let i = 0; i < pool.length; i++) {
    const out = fill(pool[(start + i) % pool.length], name, f);
    if (out) return out;
  }
  return undefined;
}

/**
 * The `<title>` for a UK city page in English, or `undefined` for every other page.
 *
 * WHY NOT THE SHARED TEMPLATE: `t.metaTitle` reads "<City> Weather — Today, Hourly & 16-Day
 * Forecast" and it also carries /weather/italy/rome. One thing about it is plainly wrong for the
 * United Kingdom, and it was measured on 08.10.2026 over all 96 cities:
 *
 *   • "16-DAY" IS NOT A BRITISH SEARCH TERM. It appears in the autocomplete of ONE of the 96
 *     cities. The British horizon word is FOURTEEN days — 91 of 96 — and it is also the phrase
 *     the market's dominant brand uses in its own sitelinks ("14-day weather forecast for
 *     Leeds", on every BBC result in the SERP). 16 days is the GERMAN horizon word ("wetter 16
 *     tage", and the German SERP titles read "16 Tage Trend"), which is why de-city-title keeps
 *     it there. Naming fourteen days understates a page that serves sixteen; it does not
 *     misstate it, and no British query asks for the longer number.
 *
 * AND ONE THING THAT IS DELIBERATELY NOT CHANGED: the county stays out of the title. The
 * American title carries the state abbreviation because Trends ranks "phoenix az weather" at 65
 * against "weather in phoenix" at 100 — the state is a query modifier there. The British county
 * is not: no UK city in this measurement returns a county form at all, in autocomplete or in
 * Trends. Copying the US pattern here would spend four to eighteen characters of a 49-character
 * budget on a term nobody types. The county is in the body paragraph and the description lead
 * instead, which is where it does its work.
 *
 * WHAT THE TITLE DOES CARRY, per city, is ", UK" — and only for the 43 of 96 cities where
 * Google's own autocomplete for "<city> weather " offers "<city> weather uk" inside the top ten.
 * Those are overwhelmingly the names with a larger American twin (Birmingham, Bristol,
 * Manchester, Boston-adjacent Lincoln, Worcester at rank 4, Cambridge, Plymouth, Preston,
 * Reading), where the searcher is disambiguating and the token earns its five characters. The
 * other 53 cities do not get it, because for them it is five characters of noise.
 *
 * FIVE RUNGS, for the same reason the American title has them: `clampTitle` cuts at the FIRST
 * separator, so handing it a 52-character title returns "<City> Weather" with the whole intent
 * tail gone. This picks the richest form that FITS instead. The shortest rung still carries the
 * city and the horizon term, which is the floor the guard asserts.
 */
export function gbCityTitle(
  cityLoc: string,
  lang: string,
  place: { countryCode: string; slug?: string },
): string | undefined {
  if (lang !== "en") return undefined;
  if (place.countryCode?.toUpperCase() !== "GB") return undefined;
  const f = gbCityFacts(place.slug);
  if (!f) return undefined;
  const head = f.ukSuffix ? `${cityLoc}, UK Weather` : `${cityLoc} Weather`;
  const forms = [
    `${head} — Today, Hourly & 14-Day Forecast`,
    `${head} — Hourly & 14-Day Forecast`,
    `${head} — 14-Day Forecast`,
    `${head} — 14-Day & Hourly`,
    `${head} — 14-Day`,
  ];
  return forms.find((t) => titleWidth(t) <= TITLE_BODY_BUDGET) ?? forms[forms.length - 1];
}

/**
 * The evergreen questions the British market actually asks about a city's weather, answered —
 * or an empty list for every other page.
 *
 * WHY THESE AND NOT THE AMERICAN ONES. us-city-faq answers "what is the hottest month in …"
 * and "what is the coldest month in …", because Google's own People-also-ask raised one or the
 * other for every American city checked. The British autocompletions are a different shape:
 * "why is glasgow so rainy", "why is edinburgh so windy", "why is leeds so cold", "why is
 * glasgow so humid" — CAUSAL questions, not calendrical ones.
 *
 * So this returns up to three entries:
 *
 *   1. THE WETTEST MONTH, where the record answers it. Rain is the British variable: it is what
 *      the market asks about and it is what actually differs between these cities (October on
 *      the western and northern side, November across the south-east, December through the
 *      Midlands, January in the Scottish central belt). The hottest month is NOT asked here
 *      and would be near-useless anyway — the derivation returned July for almost every city
 *      in the country, so 96 identical answers.
 *   2. THE COLDEST MONTH, which does vary, and in an interesting direction: February rather
 *      than January over much of the south and east, because the surrounding sea reaches its
 *      own minimum late.
 *   3. THE WRITTEN "WHY", for the 15 cities that genuinely carry that reputation, and ONLY
 *      those. This is the one answer that cannot be derived: a mechanical "why is it so wet"
 *      would be absurd on Cambridge, which is one of the driest places in the country. The
 *      temptation is to generate it from the signature clause for all 96; that is refused for
 *      the same reason us-city-faq refuses "when is the best time to visit" — guessing it would
 *      read exactly like knowing it.
 *
 * Both month answers lead with the month, because that is the answer, and then carry the city's
 * own clause so the two are not interchangeable between cities.
 */
export function gbCityFaq(
  lang: string,
  place: GbCityPlace,
  cityLoc?: string,
  opts: CityFaqOpts = {},
): Array<{ q: string; a: string }> {
  if (lang !== "en") return [];
  if (place.countryCode?.toUpperCase() !== "GB") return [];
  if (place.shadowed) return [];
  const f = gbCityFacts(place.slug);
  if (!f) return [];
  const name = cityLoc ?? localizedCity(place.name, "en", place.countryCode);
  // The month fields carry a tie honestly as "October and November", and a template that put a
  // singular verb on that read "October and November is the wettest month". These are phrased
  // so that no verb has to agree with the month at all.
  const pair = (m: string) => m.includes(" and ");
  const where = f.region ? `${name}, ${f.region}` : `${name}, ${f.nation}`;
  const out: Array<{ q: string; a: string }> = [];

  if (f.wettest) {
    out.push({
      q: `What is the wettest month in ${name}?`,
      a: `${f.wettest} — on the long-run station record the heaviest rainfall of the year falls in ${pair(f.wettest) ? "those two months" : "that month"} in ${where}. ${upperFirst(f.signature)}.`,
    });
  }
  // Der TROCKENSTE Monat. Gemessen am 12.10.2026, bevor diese Frage dazukam: die Tabelle fuehrt
  // `driest` fuer 104 Orte, und die FAQ fragte ihn nie — 104 Antworten lagen ungenutzt in den
  // Daten. Die Streuung tragt sie: 13 verschiedene Werte, groesster Anteil 40 % (March). Das ist
  // BESSER als `coldest`, das mit 5 verschiedenen Werten und 57 % auf „January and February"
  // schon gefragt wird, und fast so gut wie `wettest` (9 Werte, 43 % October).
  //
  // Der HEISSESTE Monat bleibt draussen, und das ist keine Inkonsequenz: dort liefert die
  // Ableitung fuer 85 % der Orte „July" — 100 gleiche Antworten waeren genau die Duplizitaet,
  // gegen die diese ganze Runde arbeitet. Der Waechter haelt das fest.
  //
  // Die Formulierung ist ABSICHTLICH anders gebaut als die der Regenfrage darueber: beide
  // Antworten stehen auf DERSELBEN Seite untereinander, und zweimal „on the long-run station
  // record the … rainfall of the year falls in" waere eine sichtbare Wiederholung. Sie nimmt
  // stattdessen Bezug auf dieselbe Quelle, ohne sie neu zu beschreiben.
  if (f.driest) {
    out.push({
      q: `What is the driest month in ${name}?`,
      a: `${f.driest} — at the other end of the same record, ${pair(f.driest) ? "those two months collect" : "that month collects"} the least rain of the year in ${where}.`,
    });
  }
  if (f.coldest) {
    out.push({
      q: `What is the coldest month in ${name}?`,
      a: `${f.coldest} — the lowest average overnight minimum of the year comes in ${pair(f.coldest) ? "those months" : "that month"} in ${where}${opts.settingShown ? "" : `, which lies ${f.setting}`}.`,
    });
  }
  if (f.why) {
    out.push({ q: f.why.q.split("{name}").join(name), a: f.why.a.split("{name}").join(name) });
  }
  return out;
}

/** The views a template exists for — for the guard and for callers deciding whether to wire in. */
export const GB_CITY_VIEWS = Object.keys(TEMPLATES) as GbCityView[];

/** Raw templates, for the guard only: it checks placeholders and product words without having
 *  to infer them from several thousand rendered paragraphs. */
export const GB_CITY_TEMPLATES: Readonly<Record<GbCityView, Templates>> = TEMPLATES;

// ── THE SECONDARY-VIEW TITLES ────────────────────────────────────────────────────────────────
//
// Until now the 476 British places had NO title of their own on any secondary view: every one of
// them fell through to the shared English template, which is a literal translation of the German
// one. Two things were measured before a word of this was written.
//
// ── FIRST: WHAT THE SHARED TEMPLATE COSTS TODAY ─────────────────────────────────────────────
//
// Run with the real `clampTitle` over all 476 keys (title-cased slug as the name, which is what
// the existing gb-city-copy tests use and what the store spells to the same WIDTH), the shared
// English template is cut on:
//
//   farming   476 of 476 (100 %)   "… Farming Weather — Soil Temperature"
//   fire      476 of 476 (100 %)
//   heat      465 of 476  (98 %)   "Aberdare Heat Stress — Feels-Like"
//   climate   465 of 476  (98 %)
//   besttime  437 of 476  (92 %)   "Best Time to Visit Aberdare" — the MONTH gone, and the month
//                                  is the whole point of that page
//   pollen    247 of 476  (52 %)
//   uv/solar/flood  108 each (23 %)
//   nowcast    82 of 476  (17 %)
//   air        29 of 476   (6 %)
//
// So on five of eleven views the tail is gone for nearly every British place. That is the half
// of the problem a ladder fixes mechanically.
//
// ── SECOND: THE WORDS THEMSELVES ────────────────────────────────────────────────────────────
//
// Probed 09.10.2026 with Google's own autocomplete (gl=gb, hl=en) over 20 British cities chosen
// to avoid a larger American twin — Leeds, Glasgow, Edinburgh, Sheffield, Liverpool, Cardiff,
// Belfast, Newcastle, Nottingham, Southampton, Brighton, York, Aberdeen, Swansea, Norwich,
// Leicester, Coventry, Hull, Ipswich, Exeter. Each phrase was read in ITS OWN prefix space,
// because the two candidate orders of a phrase share a prefix and the broader one buries the
// narrower: under the bare "<city> air " the list is airbnb, air conditioning and the air
// ambulance, and "air quality" looks like a minority term at 17/20; under "<city> air q" it is
// 20/20 at rank 1. Reading the broad prefix only would have mismeasured four of these views.
//
// What the shared template says, against what the market types:
//
//   air       "AQI, PM2.5" — **0 of 20 lists contain either token.** What they contain is
//             `air quality` 20/20 rank 1, `air quality index` 19/20 rank 2, `air quality today`
//             17/20 rank 3. `air quality map` is 9/20, and THIS PAGE HAS NO MAP (AirQuality.tsx
//             renders a 24-hour trend strip and per-pollutant peaks), so the title does not
//             claim one — the 24-hour trend is what it does have and what the tail names.
//   uv        "Sun Safety" — 0/20. `uv index today` is 19/20 at rank 1 inside "uv index ";
//             `uv index now` 8/20 and `uv index tomorrow` 10/20 are the tail. `uv rating` is
//             10/20 here against 16/20 in Australia, so it is NOT the British word and stays out.
//   pollen    "Grass, Birch & Ragweed" — **`ragweed` is 0 of 20.** It is not a British allergen
//             and the body paragraph has said so since this layer was written. The head is
//             `pollen count` (20/20 rank 1) and not "pollen forecast" (11/20, rank 4); the
//             British allergen words are `tree pollen` 12/20 and `grass pollen` 10/20.
//   solar     "PV Yield & Irradiance" — 0/20 for both. `sunshine hours` is 18/20 at rank 1 in
//             its own prefix (and invisible under "<city> sun", which belongs to sunset, sunrise
//             and Sunday league). `sunshine hours per year` 10/20 is the second.
//   heat      "Heat Stress — Feels-Like & Wet-Bulb" — `heat stress` and `wet bulb` are both
//             0/20. `humidity today` is 20/20 at rank 1. `humidity by month` is 5/20 in Britain
//             against 19/20 in the United States, so the British tail is NOT the monthly one —
//             and HeatStress.tsx has no monthly humidity to promise anyway.
//   farming   "Soil Temperature, Moisture & Water Balance" — none of it is typed. The British
//             farming query is frost: `last frost date` 18/20 rank 3, `last frost` 14/20,
//             `first frost` 7/20, bare `frost` 16/20 rank 1. **The title still does not say
//             "last frost date", and that is deliberate**: Farming.tsx carries a frost WATCH
//             over the forecast window (frost nights, frost hours, a minimum), not a
//             climatological last-frost date. The leading query is one this page cannot answer,
//             which is a content gap and not a wording one. The head is the word the market
//             uses for what the page does have.
//   flood     "River Discharge & Outlook" — 0/20. `flood map` is 20/20 at rank 1 and
//             `flood risk map` 17/20 at rank 3 — **and RiverFlood.tsx has no map either**, only
//             EnsembleChart, MonthlyFlowChart and a discharge sparkline. So the strongest
//             measured phrase in this market is again unanswerable, the title claims no map, and
//             what is left is `flood risk` (17/20) with the monthly flow behind it. `flood zone`
//             is 6/20 here against the American 18/20, so Australia's "Flood Zone" tail is wrong
//             for Britain twice over.
//   climate   "Monthly Averages, Records & Trends" — `weather by month` is 20/20 at rank 1 and
//             `average temperature by month` 20/20 at rank 1 in its own prefix; "monthly
//             averages" is nobody's phrasing. The month formula this layer's PARAGRAPHS carry
//             ("weather in <place> in September") shows here too — `weather july` 15/20,
//             `weather january` 13/20.
//   nowcast   `rain radar` is 20 of 20 at rank 1, the single strongest secondary phrase in the
//             British market — **and there is no British radar.** lib/radar/coverage.ts carries
//             DWD (Germany), FMI (Finland), NOAA (contiguous US) and MSC (Canada) and nothing
//             else, so `nowcastRadarProvider` is null for every one of these 476 places and the
//             page serves the `_noradar` wording by design. Claiming a radar here would undo
//             exactly the fix nowcast-title.ts exists for. Second best and answerable:
//             `rain today` 19/20 and `rain forecast` 20/20, both at rank 3. `rain map` 14/20 is
//             refused for the same reason as the radar.
//   besttime  the shared template already carries the right phrase — `best time to visit` 16/20
//             at rank 2 — so here the ladder buys only the two things the template cannot: the
//             ", UK" token and the 92 % of places whose month tail the clamp was removing.
//
// ── AND NO LITERAL MONTH IN ANY TITLE ───────────────────────────────────────────────────────
//
// The month formula is measured and it lives in the BODY, where a sentence can say what it is
// doing. A literal "September" in a <title> would be a claim about one month on a page that
// singles out a different one: /climate states this city's own wettest and coldest months from
// the station record, and the FAQ answers them. Two different months in one SERP row is a
// contradiction the reader has to resolve. "by Month" and "Month by Month" carry the same
// intent and claim nothing.
//
// ── WHICH VIEWS ARE MISSING, AND WHY ────────────────────────────────────────────────────────
//
//   fire          OMITTED on the measurement, not for want of a page. "<city> fire " returns the
//                 fire brigade (fire department/station/service 19-20 of 20) and "<city> fire ri"
//                 returns `fire right now` 19/20 and `fire risk assessment` 11/20 — a live-
//                 incident query and a building-regulations one. `wildfire risk` appears in 0 of
//                 20 British lists against 11 of 20 American ones, and `wildfire map` in 3.
//                 There is no British fire-weather query for a title to carry.
//   river         /river-weather cross-canonicalises onto its /flood-risk twin (the route sets
//                 `alternates.canonical` to the flood URL), so its own <title> can never appear
//                 as a SERP row — whatever it says. `river levels` is alive here (12/20 at rank 1
//                 inside "<city> river l", against the contaminated broad prefix where River
//                 Island, the clothing shop, takes rank 4), so the words exist; the surface does
//                 not. The flood ladder carries them instead.
//   surf          gated on a live marine-data check per place, and the twenty-city sample is
//                 overwhelmingly inland: `surf report` and `surf forecast` sit at 8/20 each
//                 behind the surf shop and the university surf society. Measuring this needs a
//                 coastal sample, which is its own pass.
//   climaterisk   measured in this house already and twice: `<place> in 2050` came back 10/10
//                 for capitals and **0 of 20 for British regional cities**, where `flood map`
//                 leads instead. My own probe agrees from the other side — under "<city> climate "
//                 the list is `climate by month` 15/20 and `climate today` 19/20, i.e. the
//                 /climate page's demand, not the projection page's.
//   mountain, history, longrange, outdoor, soaring, confidence, air-history, windenergy
//                 all nine are in RETIRED_VIEWS (lib/seo/retired-views.ts) and answer
//                 RETIRED_ROBOTS — noindex for every place, so a title is invisible by
//                 construction. The brief for this work listed four of them as indexable; the
//                 source says otherwise, which is why it was checked.
//   faq, the four /climate/<slug>/* sub-pages
//                 noindex for every place, same reason.
//
// ── THE SECONDARY FLOOR IS 50,000 WITH NO SEAT EXEMPTION ────────────────────────────────────
//
// Worth stating because the brief for this work had it the other way round: `cityDataRobots`
// calls `cityIndexRobots` with `seatExemption` DEFAULTED OFF, and only `primaryCityRobots`
// passes it true (robots.ts, and the comment there dates the change to 07.09.2026 with the
// word-count measurement that justified it). An administrative seat with no population on
// record therefore clears the floor on /weather and on nothing else.

// ── WHAT THE LADDERS ACTUALLY DELIVER, MEASURED ─────────────────────────────────────────────
//
// With the real `clampTitle` over all 476 keys × 10 views — which rung each place lands on, and
// whether anything overflows:
//
//   view      rung 1   rung 2   rung 3   over budget   last rung over budget
//   climate      415       59        2        0              0
//   air          283      193        –        0              0
//   uv           462       14        –        0              0
//   pollen       209      236       31        0              0
//   nowcast      389       87        –        0              0
//   heat         389       85        2        0              0
//   flood        436       40        –        0              0
//   solar        436       37        3        0              0
//   farming      453       23        –        0              0
//   besttime     415       55        6        0              0
//
// No place reaches rung 4 or 5, so the ", UK" token survives for **42 of the 42** places the
// market was measured to type it for, on every one of the ten views — against the shared
// template, which has no such token at all. The measured HEAD phrase survives on **476 of 476**
// for all ten (the guard asserts it per rung, not per delivered title). And `clampTitle` behind
// the ladder is a no-op on today's table by measurement rather than by hope: 0 last rungs over
// budget. It is the floor under the place somebody adds tomorrow.

/** The views a British secondary-view title exists for. Not a subset of GB_CITY_VIEWS in spirit
 *  — it is the measured intersection of "indexable" and "has a phrase this page can answer". */
export const GB_TITLE_VIEWS: GbCityView[] = [
  "climate", "air", "uv", "pollen", "nowcast", "heat", "flood", "solar", "farming", "besttime",
];

/** The ladder of title forms for one view, richest first. `c` is the bare place label, `h` the
 *  label with its ", UK" token where the market was measured to type one. Hoisted out of
 *  gbViewTitle so the guard can check EVERY rung and not just the one a place lands on.
 *
 *  The degradation rule is the same one the Australian layer measured: where something has to
 *  go, the ", UK" goes and the product phrase stays. On these pages the product phrase IS the
 *  query, which is the opposite of the main weather page, where the place is. */
function gbTitleForms(view: GbCityView, c: string, h: string): string[] | undefined {
  const FORMS: Partial<Record<GbCityView, string[]>> = {
    climate: [
      `${h} Weather by Month — Climate Averages`,
      `${h} Weather by Month & Averages`,
      `${h} Weather by Month`,
      `${c} Weather by Month — Climate Averages`,
      `${c} Weather by Month`,
    ],
    air: [
      `${h} Air Quality Index Today — 24-Hour Trend`,
      `${h} Air Quality Index Today`,
      `${h} Air Quality Index`,
      `${c} Air Quality Index Today — 24-Hour Trend`,
      `${c} Air Quality Index Today`,
    ],
    uv: [
      `${h} UV Index Today — Now & Tomorrow`,
      `${h} UV Index Today — Tomorrow`,
      `${h} UV Index Today`,
      `${c} UV Index Today — Now & Tomorrow`,
      `${c} UV Index Today`,
    ],
    pollen: [
      `${h} Pollen Count Today — Grass & Tree Pollen`,
      `${h} Pollen Count Today — Grass & Tree`,
      `${h} Pollen Count Today`,
      `${c} Pollen Count Today — Grass & Tree Pollen`,
      `${c} Pollen Count Today`,
    ],
    nowcast: [
      `${h} Rain Today — Next 2 Hours & Forecast`,
      `${h} Rain Today — Next 2 Hours`,
      `${h} Rain Today`,
      `${c} Rain Today — Next 2 Hours & Forecast`,
      `${c} Rain Today — Next 2 Hours`,
    ],
    heat: [
      `${h} Humidity Today — Feels-Like Forecast`,
      `${h} Humidity Today — Feels-Like`,
      `${h} Humidity Today`,
      `${c} Humidity Today — Feels-Like Forecast`,
      `${c} Humidity Today`,
    ],
    flood: [
      `${h} Flood Risk — River Levels by Month`,
      `${h} Flood Risk — River Levels`,
      `${h} Flood Risk`,
      `${c} Flood Risk — River Levels by Month`,
      `${c} Flood Risk & River Levels`,
    ],
    solar: [
      `${h} Sunshine Hours — Solar Panel Yield`,
      `${h} Sunshine Hours & Solar Yield`,
      `${h} Sunshine Hours`,
      `${c} Sunshine Hours — Solar Panel Yield`,
      `${c} Sunshine Hours`,
    ],
    farming: [
      `${h} Frost Forecast — Farming Weather`,
      `${h} Frost Forecast`,
      `${c} Frost Forecast — Farming Weather`,
      `${c} Frost Forecast`,
    ],
    // The place token sits after "Visit" and never after an article: "a {place}" would read
    // "a Aberdare" for most of this table. See the guard that asserts it for every rung.
    besttime: [
      `Best Time to Visit ${h} — Month by Month`,
      `Best Time to Visit ${h} — by Month`,
      `Best Time to Visit ${h}`,
      `Best Time to Visit ${c} — Month by Month`,
      `Best Time to Visit ${c}`,
    ],
  };
  return FORMS[view];
}

/**
 * The `<title>` for a British place's SECONDARY view in English, or `undefined` everywhere else.
 *
 * Gated exactly like `gbCityTitle`: English, GB, and a row in the facts table. Picks the richest
 * rung that FITS the 49-unit body budget, because the secondary-view routes do NOT clamp their
 * title chain — only the `ps()` branch at the end of it goes through `maybeClampTitle`. The
 * `?? clampTitle(last)` behind the ladder is the floor under the place somebody adds tomorrow:
 * on today's 476 keys it is a no-op, and that is a measurement rather than a hope — see the
 * survival table below.
 *
 * `keep` is the place label, so a fallback that does have to be cut keeps the name instead of
 * shipping a title every British place would share.
 */
export function gbViewTitle(
  view: GbCityView,
  cityLoc: string,
  lang: string,
  place: { countryCode: string; slug?: string },
): string | undefined {
  if (lang !== "en") return undefined;
  if (place.countryCode?.toUpperCase() !== "GB") return undefined;
  const f = gbCityFacts(place.slug);
  if (!f) return undefined;
  const forms = gbTitleForms(view, cityLoc, f.ukSuffix ? `${cityLoc}, UK` : cityLoc);
  if (!forms) return undefined;
  const fits = forms.find((t) => titleWidth(t) <= TITLE_BODY_BUDGET);
  return fits ?? clampTitle(forms[forms.length - 1], undefined, cityLoc);
}

/** The ladder itself, for the guard — so it can assert the floor of every rung rather than only
 *  the rung one particular place happened to land on. */
export function gbViewTitleRungs(
  view: GbCityView,
  cityLoc: string,
  lang: string,
  place: { countryCode: string; slug?: string },
): string[] | undefined {
  if (lang !== "en") return undefined;
  if (place.countryCode?.toUpperCase() !== "GB") return undefined;
  const f = gbCityFacts(place.slug);
  if (!f) return undefined;
  return gbTitleForms(view, cityLoc, f.ukSuffix ? `${cityLoc}, UK` : cityLoc);
}
