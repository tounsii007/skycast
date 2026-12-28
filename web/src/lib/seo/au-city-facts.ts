// PER-PLACE FACTS FOR THE AUSTRALIAN ENGLISH LAYER — the data half of au-city-copy.
//
// THIS FILE IS THE SOURCE OF TRUTH. It was first written by a generator in a session scratchpad
// out of the derived months plus written prose batches, and a session's scratchpad does not
// survive the session. So a new batch is added by editing THIS table, and the comment above each
// entry carries what the generator knew — the station, its distance, the reading path, the
// statistic and the gazetteer elevation — so a wrong month or a wrong station is visible in a
// diff instead of needing the generator back.
//
// ── WHY AUSTRALIA GETS ITS OWN LAYER AT ALL ───────────────────────────────────────────────
//
// Two layers already write English city prose: us-city-copy for American places and
// capital-city-copy for the world's capitals plus a curated tier of world cities. Australia sat
// in the second one with exactly two rows, Sydney and Canberra, and every other Australian place
// — Melbourne, Brisbane, Perth, Adelaide, the Gold Coast, Newcastle, Wollongong, Geelong,
// Hobart, Townsville, Cairns — fell through to city-vertical-context, whose single paragraph is
// derived from LATITUDE and so reads nearly the same for two places a thousand kilometres apart.
//
// It is a separate layer rather than more rows in capital-city-facts because the MEASUREMENT
// came back different. Measured on 08.10.2026 over 162 Australian places (Google autocomplete,
// `<place> weather ` with the trailing space, hl=en gl=au, one call each), plus Google Trends
// related queries for four cities and the live SERPs for "melbourne weather", "newcastle
// weather", "brisbane weather 14 days" and "adelaide weather by month":
//
//   Token      places    median best rank   first in list
//   forecast   162/162          1                137     <-- the finding
//   today      137/162          5                  3
//   radar      100/162          6                  1
//   tomorrow    99/162          6                  1
//   14 day      99/162          2                 18
//   bom         92/162          7                  0     <-- no counterpart in any other market
//   7 days      65/162          7                  1
//   by month    29/162          7                  1
//   16 day       0/162          -                  -
//
//   1. "FORECAST" IS THE WORD HERE, not "by month". It leads 137 of 162 lists and is present in
//      all 162. That is a different distribution from the capitals, where `by month` leads 91 of
//      221 and `forecast` only 48 — so the capital layer's title, built around "by month", is
//      the wrong title for an Australian place. Trends agrees: "sydney weather forecast" 100,
//      "sydney weather 14 days" 13, "sydney weather now" 9.
//   2. THE HORIZON WORDS ARE 14 AND 7 DAYS. 14 is the strong one (99 lists at median rank 2),
//      7 the second — it is the window the Bureau of Meteorology itself publishes. Australia
//      also carries 21 and 28 days, which are the Bureau's outlooks. "16-day" draws NOTHING
//      here, as in every other English market; it is the German horizon word.
//   3. THE STATE IS A DISAMBIGUATOR IN QUERIES AND A STANDARD IN TITLES. Autocomplete adds it
//      for names that exist elsewhere, not for the big cities: NSW 28/75, VIC 12/36, QLD 6/24 —
//      Newcastle, Lismore, Orange, Sale, Portland, Gladstone, Warwick, Maryborough, Albany,
//      Launceston, Palmerston. Competitor titles carry it almost everywhere: "Melbourne,
//      Victoria" (BOM), "Melbourne, Victoria, Australia Weather Forecast" (AccuWeather),
//      "Weather for Melbourne, VIC 3000" (nine.com.au), "Newcastle Weather Forecast, NSW 2300"
//      (WillyWeather, with the postcode), "Brisbane, Queensland, Australia 14 day weather
//      forecast" (timeanddate). Ours named it nowhere. So: the abbreviation in the title, the
//      spelled-out state in the body.
//   4. RADAR IS A FIRST-CLASS PRODUCT. For "brisbane weather" the TOP related query on Trends is
//      "brisbane weather radar" at 100 — ahead of forecast. Rising: "melbourne weather radar
//      256 km" at +250%, which is one of the Bureau's named radar ranges.
//   5. "BY MONTH" BELONGS ONE LEVEL DOWN, not on the weather page. On the plain query it is weak
//      (29/162) and on the per-view probes it leads: `average temperature by month` 19/20 at
//      rank 1, `climate by month` 19/20, `humidity by month` 13/20, `rainfall by month` 12/20.
//   6. THE FIRE PAGE IS CALLED BUSHFIRE. `bushfire` 20/20 with `bushfire map` 19/20 at rank 1
//      and `bushfire today` 18/20, while `wildfire` collapses after the bare word (3/20 for
//      "map") and drifts to American places, a restaurant and a shoe brand. "Wildfire Risk" is
//      what the capital measurement put on that page, and for Australia it is the wrong word.
//
// ── WHICH FIELDS ARE DERIVED AND WHICH ARE WRITTEN ────────────────────────────────────────
//
// `state` is DERIVED, never retyped: it is the `admin1` the production place store returns for
// the place, read slug by slug through /api/geocode. It is stored here rather than read off the
// live row at render time for one reason, and it was learnt from a defect in the capital layer —
// the English weather route has a resolved branch AND a fallback branch without the place store,
// and a title that depends on a live field is absent on exactly the branch a crawler gets during
// an outage.
//
// `hottest`, `coldest`, `wettest` and `driest` are DERIVED from Meteostat station data with the
// rules the earlier campaigns arrived at, plus TWO that this corpus forced:
//
//   * the station must be within 35 km, or carry the place name as its own WORD and be within
//     150 km, and THE NEAREST STATION WITH A COMPLETE SERIES DECIDES — its verdict stands even
//     when the verdict is "no nameable month". Walking on to a farther station because the near
//     one was inconclusive MANUFACTURES a reading; that is the Fort-de-France error from the
//     capital corpus and the Walnut Creek error from the American one.
//   * A STATION WHOSE RECORD CONTRADICTS ITSELF IS NOT AN ANSWER. Meteostat's 94585 is named
//     "Caloundra", stands 2.8 km from Caloundra, Queensland — and is filed under region NSW,
//     with a July maximum of 12.9 °C and winter nights near 1 °C against neighbours at 16.1.
//     Both the name test and the distance test pass it. What catches it is its own metadata: a
//     station filed under NSW cannot sit at latitude -26.80, 250 km north of that border. The
//     test is on the station record, not on whether the numbers look agreeable — which matters,
//     because Wodonga legitimately reads a station filed under NSW (Hume Reservoir, on the New
//     South Wales bank of the border lake, at -36.10, and its neighbours confirm it).
//   * AN ELEVATION DIFFERENCE OVER 250 M DISQUALIFIES A STATION, with no distance exemption.
//     "Ferny Creek" stands at 561 m in the Dandenong Ranges and was the nearest station for
//     THIRTEEN places of Melbourne's flat south-east at 50 to 130 m — Rowville at 6.9 km, Glen
//     Waverley, Endeavour Hills, Narre Warren, Ferntree Gully. Their winter mean came out 3.2 K
//     below neighbours three to six kilometres away. All thirteen now read Scoresby, at 13 m.
//     Place elevations come from Open-Meteo's /v1/elevation endpoint.
//
//   The two new rules changed 13 station assignments and 13 month sets, and they COST coverage:
//   `coldest` fell from 103 places to 93, because flat Melbourne genuinely cannot separate June,
//   July and August inside the tolerance band while a hill station could. Ten fewer month claims
//   and thirteen more correct places is the right direction, not a regrettable trade.
//
// ── THE MONTHS ARE MEANS HERE, AND `stat` SAYS SO ─────────────────────────────────────────
//
// The capital and US layers derive the hottest month from the mean daily MAXIMUM and the coldest
// from the mean overnight MINIMUM. Applied to Australia that refuses `coldest` for 81 of 158
// places — Melbourne, Perth, Adelaide, Hobart and the whole maritime south — because there June,
// July and August sit inside 0.4 K of each other on the overnight minimum (Melbourne: Jul 5.9,
// Aug 6.1, Jun 6.3). On the MONTHLY MEAN they separate: coldest 77 -> 103, hottest 137 -> 143.
//
// So this layer reads the mean of the two, which is the quantity the Bureau of Meteorology calls
// "mean temperature" and the quantity Google's own People-also-ask question is about ("What is
// the coldest month in Adelaide?", read off the live SERP). `stat` records which statistic
// answered, and au-city-copy's FAQ MUST name it: a mean reported as a daily maximum is a false
// claim about a true number. The refusal survives either way — three months inside the band and
// there is no such month, which is why Darwin has neither a hottest nor a coldest month and that
// is a true statement about Darwin.
//
// Rainfall extremes are refused outright below 250 mm a year: a wettest month inside the
// measurement error is not a fact about a dry place.
//
// ── THE BANDS ARE MEASURED, NOT INHERITED (09.10.2026) ────────────────────────────────────
//
// The 0.8 K band above came from the capital campaign, and its justification is STABILITY —
// "the month the next thirty years will not move". That is a claim about the future, and it is
// testable, because Meteostat publishes SEVERAL reference periods for many stations (1961-1990,
// 1971-2000, 1991-2020). Two periods of one station are two independent thirty-year windows, so
// the margin in period A can be measured against whether period B names the same month. Over
// 123 normals files and 1,074 period comparisons:
//
//   coldest month    margin < 0.2 K: 50% of rankings flip.   margin >= 0.2 K: 0% of 236 cases.
//   hottest month    28% / 23% / 17% up to 0.6 K — and 12-14% ABOVE 0.8 K. Not monotonic, small
//                    buckets; the margin buys no stability here.
//   rainfall, both   30-75% at EVERY margin, including above 18 mm.
//
// Three different conclusions, one per field, and the asymmetry is the finding:
//
//   1. `coldest` uses a 0.4 K band. The measurement puts the turn at 0.2 K; 0.4 is a factor of
//      two of safety on it. This GAINED coverage — 94 rows to 154 — and the gain is measured
//      rather than wanted: Perth's June, July and August sit 0.5 K apart and were refused by a
//      band twice as wide as the data needs. It also tightens many pairs to a single month,
//      because "June and July" where June is 0.5 K warmer is not a tie.
//   2. `hottest` keeps the 0.8 K band. A narrower one would add claims at a 17-23% flip rate.
//      In the tropics the hottest month genuinely moves between December, January and February,
//      which is why Darwin, Cairns, Townsville and the Gold Coast carry none at all.
//   3. RAINFALL CANNOT BE MADE STABLE BY ANY BAND, and that is worth writing down rather than
//      acting on hastily: a single-month rainfall extreme read off one thirty-year window names
//      a different month in another window about half the time, whatever the margin. Part of
//      that is real change (the drying south, the wetting north) rather than noise. The band is
//      therefore left alone and the WORDING carries the weight: the FAQ says "measured as
//      average monthly rainfall on the same station normals", which is a true statement about a
//      published reference and not a prediction. Any future template that drops that scoping is
//      making a claim this corpus cannot support.
//
// On top of the bands, a RESOLUTION FLOOR on the margin to the first unnamed month: 0.2 K for
// temperature, 1.0 mm for rainfall, below which the field is absent. A month that wins by
// 0.05 mm is the month that happened to round up — the published normal has no more resolution
// than that. Thirteen fields of 467 fell to it. The margin is rounded to the published number of
// decimals BEFORE the comparison, because `Math.abs(21.5 - 21.3)` is 0.19999999999999574 and
// would fail a `>= 0.2` test that is meant to pass.
//
// And a PAIR IS EMITTED WHETHER OR NOT THE TWO MONTHS ARE CALENDAR NEIGHBOURS. The first version
// restricted pairs to adjacent months and fell back to the leader ALONE otherwise — which
// asserted a ranking its own band had just called untellable. That hit 8 `wettest` and 42
// `driest` fields. Sydney is the case that shows why the pair is also the better answer: its
// rainfall has two peaks, February from summer storms and June from the east coast lows, and
// "February and June" says so where "June" quietly dropped half of it.
//
// `setting`, `signature` and `second` are WRITTEN per place, and they have to be — three
// templates per view over one shared fact row would be a doorway pattern. Not every row carries
// them: a row without prose still powers the title, the state in the body of the shared
// templates and the month FAQ, and au-city-copy returns `undefined` for the paragraph rather
// than printing an empty one. 71 of the 157 rows carry prose: every independent place and every
// row above the secondary-view index floor, which is the rule the section below explains.
//
// ── WHAT IS IN THE TABLE, AND WHAT IS DELIBERATELY NOT ────────────────────────────────────
//
// 157 places, every one of them a slug the PRODUCTION SITEMAP actually serves under
// /weather/australia/ — extracted from sitemaps/cities-0..6 rather than guessed, because an
// invented slug for a same-name place is a defect only the sitemap finds, and a row no gate ever
// reads is a trap for the next guard. 62 of them are independent places and all 62 carry
// written prose; the remaining 95 are
// ── WHICH ROWS GET PROSE IS DECIDED BY THE INDEX FLOOR, NOT BY THE FEATURE CODE (09.10.2026) ─
//
// The first rule here was "PPLX is a suburb, so no prose". It was the wrong rule, and measuring
// the live pages is what showed it. `SECONDARY_CITY_MIN_POP` is 50,000: BELOW it every secondary
// view of a place is `noindex, follow`, whatever its feature code. Probed on production:
//
//   sydney    5.5M   /air-quality, /uv-index, /fire-weather, /flood-risk, /rain-nowcast  index
//   geelong   283k   the same                                                            index
//   dubbo      44k   every one of them                                                 NOINDEX
//   gympie     22k   every one of them                                                 NOINDEX
//   ashfield   24k   every one of them                                                 NOINDEX
//
// So only 41 of these 157 rows have indexable secondary views at all — and under the old rule
// NINE of those 41 carried no prose (City of Port Phillip 113k, Blue Mountains 78k, Point Cook
// 67k, Craigieburn 65k, Tarneit 56k, Pakenham 54k, Reservoir 51k, Berwick 50k, Werribee 50k),
// while 30 of the 62 rows that did carry prose sit on places whose views Google is told to skip.
// The prose on those 30 still reaches readers; it just is not SEO. The nine are now written.
//
// The rule is therefore: A ROW ABOVE 50,000 CARRIES PROSE, whatever the gazetteer calls it. The
// feature code still decides nothing on its own — Point Cook and Werribee are PPLX and matter,
// Gympie is PPL and its views are noindex.
//
// Two findings from the same probe, neither of them actionable here:
//   * /pollen is `noindex, follow` even for Sydney and Melbourne, so the population floor is not
//     what stops it — the market has no pollen data. The measured "pollen count" title and
//     paragraph in au-city-copy are therefore written for a page no crawler is invited to.
//   * /climate lives at /climate/<slug> and not under /climate/australia/, and it follows the
//     same 50,000 floor (geelong indexable, dubbo not).
//
// The rest of the table is metropolitan suburbs below the floor, which the gazetteer marks PPLX
// and which are here for their title and their month FAQ rather than for prose of their own.
// Writing a distinct climate paragraph for two suburbs eight kilometres apart is the saturation
// the American campaign hit
// at its 1,645th place.
//
// Superlatives were checked against THIS corpus before being written, not against general
// knowledge — the rule that cost the American campaign two confident sentences. Mackay's
// 1,730 mm is the wettest Queensland row here, so "one of the wetter stretches of the Queensland
// coast" understates it safely; Ballarat is only the sixth-coldest winter in the table (Orange
// 6.4, Goulburn 6.7, Canberra 7.0, Bathurst 7.1, Ballarat 7.2), so it gets "cold winters with
// frequent frosts" and no ranking at all.

/** One place's evergreen facts. Everything optional except the state, because a row may exist
 *  for the title and the FAQ alone. */
export interface AuCityFacts {
  /** The state or territory, spelled out as the place store spells it. */
  state: string;
  /** Prepositional phrase, no place name, lower case, no final stop. */
  setting?: string;
  /** Complete main clause, no place name, lower case, no final stop. */
  signature?: string;
  /** A second clause on a different aspect, so two views do not repeat each other. */
  second?: string;
  /** Hottest month, "January" or "January and February" for a near-tie. Absent where the
   *  tolerance band leaves three months indistinguishable, or where no station stands close
   *  enough to answer. */
  hottest?: string;
  /** Coldest month, same rule. */
  coldest?: string;
  /** Wettest month. Absent below 250 mm a year. */
  wettest?: string;
  /** Driest month, same rule. */
  driest?: string;
  /** Which statistic the two temperature months came from. "mean" is the monthly mean of the
   *  daily maximum and the overnight minimum — what the Bureau calls mean temperature — and
   *  "extremes" is the published normals' own maximum and minimum, used where only one of the
   *  two series is complete. The FAQ wording depends on this. */
  stat?: "mean" | "extremes";
}

/** Key is the canonical slug WITHOUT the country prefix — the same half city-desc-overrides
 *  carries behind "au/", and the half the production sitemap serves under /weather/australia/. */
export const AU_CITY_FACTS: Record<string, AuCityFacts> = {
  // adelaide (west terrace /  ngayirdapira) (3.2 km, meteostat, mean, 1991-2020); Ort 48 m; PPLA, 1469163
  "adelaide": { state: "South Australia", setting: "on a narrow plain between Gulf St Vincent and the Mount Lofty Ranges", signature: "the rain belongs to the winter fronts and the summer is dry, and a northerly ahead of a front can stack up a run of days in the forties", second: "the ranges immediately east lift the rainfall sharply within a few kilometres, so the hills gauges collect far more over a year than the city gauge does", hottest: "January and February", coldest: "July", wettest: "June", driest: "January and February", stat: "mean" },
  // mount barker (22.6 km, meteostat, mean, 1991-2020); Ort 406 m; PPL, 72260
  "adelaide-hills": { state: "South Australia", setting: "on the Mount Lofty Ranges above the Adelaide plain, at around four hundred metres", signature: "the height lifts the rainfall well above the city's and brings frost to the valleys, so a winter morning here starts several degrees colder than on the coast", second: "the same elevation takes the edge off a summer afternoon, and the gap to the plain below is widest on the hottest days", hottest: "January and February", coldest: "July", wettest: "July", stat: "mean" },
  // albany (3.3 km, meteostat, mean, 1991-2020); Ort 12 m; PPLA2, 35053
  "albany": { state: "Western Australia", setting: "on King George Sound where the Southern Ocean meets the south coast of Western Australia", signature: "the ocean on three sides keeps the year unusually narrow, and the gap between the warmest and the coolest month is the smallest of any temperate city on this coast", second: "the rain belongs to the winter fronts coming off the Southern Ocean, and the summers are dry, mild and windy", coldest: "July and August", driest: "January and February", stat: "mean" },
  // alice springs airport (11.5 km, meteostat, mean, 1991-2020); Ort 580 m; PPLA2, 25186
  "alice-springs": { state: "Northern Territory", setting: "in a gap in the MacDonnell Ranges at the centre of the continent, at around six hundred metres", signature: "the desert position gives hot summer afternoons, a day-to-night swing wider than any coastal city's, and winter nights that fall close to freezing", second: "the rain is rare and unreliable, arriving mostly as summer thunderstorms, so a single afternoon can deliver a large part of the year's total", hottest: "January", coldest: "June and July", wettest: "January", driest: "August and September", stat: "mean" },
  // canterbury (2.5 km, meteostat, mean, 1991-2020); Ort 25 m; PPLX, 23749
  "ashfield": { state: "New South Wales", hottest: "January and February", coldest: "July", wettest: "February", stat: "mean" },
  // melbourne airport (32.0 km, meteostat, mean, 1991-2020); Ort 108 m; PPL, 24717
  "bacchus-marsh": { state: "Victoria", setting: "in a valley of market gardens between Melbourne and the Central Highlands", signature: "the valley sits below the highlands to the west, so it misses some of their rain and runs hotter than Ballarat on a summer afternoon", second: "cold air drains into the valley overnight and frost is common on the flats, while the ridges on either side stay a few degrees warmer", hottest: "January and February", coldest: "July", wettest: "November", driest: "May and July", stat: "mean" },
  // garden island (18.9 km, meteostat, mean, 1991-2020); Ort 6 m; PPLX, 37697
  "baldivis": { state: "Western Australia", hottest: "February", coldest: "July and August", wettest: "June and July", stat: "mean" },
  // ballarat (8.6 km, meteostat, mean, 1991-2020); Ort 441 m; PPL, 111973
  "ballarat": { state: "Victoria", setting: "on the Central Highlands at around four hundred and forty metres, west of Melbourne", signature: "the height gives cold winters with frequent frosts and the occasional flurry of snow, and it keeps summer afternoons below Melbourne's", second: "the same elevation makes the nights cool off quickly once the sun is down, in summer as much as in winter", hottest: "January and February", coldest: "July", wettest: "August and September", driest: "March", stat: "mean" },
  // bankstown (3.6 km, meteostat, mean, 1991-2020); Ort 33 m; PPLX, 34933
  "bankstown": { state: "New South Wales", hottest: "January and February", coldest: "July", wettest: "February", stat: "mean" },
  // bathurst (2.6 km, meteostat, mean, 1991-2020); Ort 669 m; PPLA2, 36230
  "bathurst": { state: "New South Wales", setting: "in a basin on the Macquarie River at around six hundred and seventy metres, on the central tablelands", signature: "cold air settles in the basin overnight, so the frosts are frequent and sharp through winter while summer afternoons stay below the western plains'", second: "the rain is spread fairly evenly across the year with a summer edge, and the tablelands take more of it than the country further west", hottest: "January", coldest: "July", wettest: "December", driest: "April and May", stat: "mean" },
  // parramatta (4.6 km, meteostat, mean, 1991-2020); Ort 110 m; PPLX, 36792
  "baulkham-hills": { state: "New South Wales", hottest: "January and February", coldest: "July", wettest: "February", stat: "mean" },
  // bendigo (6.7 km, meteostat, mean, 1991-2020); Ort 220 m; PPLA2, 103034
  "bendigo": { state: "Victoria", setting: "on the dry box-ironbark country of the Victorian goldfields, north of the Great Dividing Range", signature: "the inland position gives a wide spread between a hot summer afternoon and a frosty winter morning, with none of the sea's moderation", second: "the range to the south takes the moisture out of a southerly stream, so this country stays dry while the coast beyond it is wet", hottest: "January and February", coldest: "July", wettest: "July and August", driest: "February and March", stat: "mean" },
  // moorabbin airport (9.9 km, meteostat, mean, 1991-2020); Ort 43 m; PPLX, 30159
  "bentleigh-east": { state: "Victoria", hottest: "January and February", coldest: "July", wettest: "November and December", driest: "January and March", stat: "mean" },
  // scoresby (15.5 km, meteostat, mean, 1991-2020); Ort 92 m; PPLX, 50298
  "berwick": { state: "Victoria", setting: "on the first rise of the hills above the Cardinia flats, south-east of Melbourne", signature: "the ground here sits high enough to stand above the frost that settles on the flats below, which is the difference a few dozen metres make on a clear winter night", second: "the ranges immediately inland lift the westerly fronts, so this corner of the city collects noticeably more rain over a year than the plains on the far side of it", hottest: "January and February", coldest: "June and July", wettest: "November and December", driest: "January and March", stat: "mean" },
  // prospect dam / girraween (5.9 km, meteostat, mean, 1991-2020); Ort 74 m; PPLX, 46942
  "blacktown": { state: "New South Wales", hottest: "January and February", coldest: "July", wettest: "February", stat: "mean" },
  // katoomba (3.2 km, meteostat, mean, 1991-2020); Ort 971 m; PPLX, 78121
  "blue-mountains": { state: "New South Wales", setting: "on a sandstone plateau at around a thousand metres, west of Sydney and high above the Cumberland Plain", signature: "a thousand metres of height turns the Sydney basin's subtropical year into a cool-temperate one, with frost through winter, the occasional snowfall and summer afternoons well below the coast's", second: "the plateau collects considerably more rain than the plain below, and the valleys beneath the escarpment fill with cloud on a still morning while the ridge above stands in sun", hottest: "January", coldest: "July", wettest: "February", driest: "July and September", stat: "mean" },
  // scoresby (4.0 km, meteostat, mean, 1991-2020); Ort 104 m; PPLX, 23607
  "boronia": { state: "Victoria", hottest: "January and February", coldest: "June and July", wettest: "November and December", driest: "January and March", stat: "mean" },
  // adelaide airport (2.9 km, meteostat, mean, 1991-2020); Ort 14 m; PPL, 3465
  "brighton": { state: "South Australia", setting: "on the Gulf St Vincent beaches south of the Adelaide city centre", signature: "the gulf holds the summer nights milder here than on the plain inland, and the afternoon sea breeze reaches the beach first", second: "the rain belongs to the winter fronts and the annual total is low even by Adelaide's standards, so the dry summer runs long", hottest: "January and February", coldest: "July", wettest: "June", stat: "mean" },
  // brisbane (4.5 km, meteostat, mean, 1991-2020); Ort 27 m; PPLA, 2780063
  "brisbane": { state: "Queensland", setting: "on a looping river some thirty kilometres upstream of Moreton Bay, with the D'Aguilar Range closing off the west", signature: "the warm half of the year carries the humidity and nearly all of the rain, and storms build over the range in the afternoon before moving out across the suburbs", second: "the bay holds the nights up near the water while the inland valleys keep cooling, so two suburbs can part by several degrees before dawn", hottest: "January and February", coldest: "July", wettest: "February", stat: "mean" },
  // latrobe university / kingsbury (8.9 km, meteostat, mean, 1991-2020); Ort 47 m; PPLX, 24896
  "brunswick": { state: "Victoria", hottest: "January and February", coldest: "July", wettest: "November", stat: "mean" },
  // sunshine coast airport (10.3 km, meteostat, mean, 1991-2020); Ort 147 m; PPLX, 28774
  "buderim": { state: "Queensland", hottest: "January and February", coldest: "July", wettest: "February", stat: "mean" },
  // bunbury (9.0 km, meteostat, mean, 1991-2020); Ort 4 m; PPLA2, 76452
  "bunbury": { state: "Western Australia", setting: "on the Leschenault estuary and the Indian Ocean, at the northern edge of the South West", signature: "the winter half of the year brings the fronts and almost all of the rain, and the summers are dry, bright and tempered by the afternoon sea breeze", second: "the rainfall climbs steeply inland and south of here towards the karri country, so a short drive changes the annual total substantially", hottest: "January and February", coldest: "July", wettest: "June and July", stat: "mean" },
  // bundaberg (6.1 km, meteostat, mean, 1991-2020); Ort 17 m; PPL, 73747
  "bundaberg": { state: "Queensland", setting: "on the Burnett River a short way in from the Coral Sea, on the cane flats south of the Great Barrier Reef", signature: "the subtropical position gives warm humid summers and mild dry winters, with the rain concentrated in the first months of the year", second: "the Burnett has flooded the town more than once, and it is the slow-moving tropical systems rather than the afternoon storms that do it", hottest: "January and February", coldest: "July", wettest: "February", stat: "mean" },
  // latrobe university / kingsbury (2.4 km, meteostat, mean, 1991-2020); Ort 91 m; PPLX, 28068
  "bundoora": { state: "Victoria", hottest: "January and February", coldest: "July", wettest: "November", stat: "mean" },
  // busselton airport (7.3 km, meteostat, mean, 1991-2020); Ort 6 m; PPLA2, 21898
  "busselton": { state: "Western Australia", setting: "on the sheltered curve of Geographe Bay at the northern edge of the Margaret River country", signature: "the bay faces north, which shelters it from the Southern Ocean swell and leaves the water calmer than the coast west of the cape", second: "the rain belongs to the winter fronts and the summers are dry and bright, with the sea breeze arriving on most afternoons", hottest: "January and February", coldest: "July and August", wettest: "June and July", stat: "mean" },
  // beerburrum (10.6 km, meteostat, mean, 1991-2020); Ort 21 m; PPLX, 26341
  "caboolture": { state: "Queensland", coldest: "July", wettest: "February", stat: "mean" },
  // cairns (wikipedia weather box, 1991-2020) (0 km, wikibox, mean, 1991-2020); Ort 5 m; PPL, 153075
  "cairns": { state: "Queensland", setting: "on a wet tropical coast with the Great Dividing Range rising steeply within a few kilometres of the shore", signature: "the wet season from December to April delivers the great majority of the year's rain, and the range beside the town turns an onshore wind into a downpour", second: "the dry months are warm, bright and far less humid, and that contrast rather than temperature is what separates one part of the year from another here", coldest: "July", wettest: "February", stat: "mean" },
  // sunshine coast airport (22.7 km, meteostat, mean, 1991-2020); Ort 10 m; PPL, 96305
  "caloundra": { state: "Queensland", setting: "at the southern end of the Sunshine Coast, on the Pumicestone Passage behind Bribie Island", signature: "the passage and the island shelter the water here, while the open beaches a few kilometres north take the full onshore swell and breeze", second: "the warm half of the year brings the humidity, the storms and most of the rain, and the sea keeps the winter mild", hottest: "January and February", coldest: "July", wettest: "February", stat: "mean" },
  // latrobe university / kingsbury (14.1 km, meteostat, mean, 1991-2020); Ort 46 m; PPLX, 21965
  "camberwell": { state: "Victoria", hottest: "January and February", coldest: "July", wettest: "November", stat: "mean" },
  // canterbury (1.4 km, meteostat, mean, 1991-2020); Ort 26 m; PPLX, 24487
  "campsie": { state: "New South Wales", hottest: "January and February", coldest: "July", wettest: "February", stat: "mean" },
  // canberra (6.8 km, meteostat, mean, 1991-2020); Ort 568 m; PPLC, 367752
  "canberra": { state: "Australian Capital Territory", setting: "on an inland tableland at around six hundred metres, east of the Brindabella Range", signature: "the altitude and the distance from the coast give frosty winter nights and hot dry summer afternoons, both sharper than anything the coastal cities see", second: "the air is dry enough for the day-to-night swing to be wide in every season, so a hot afternoon still gives way to a cool evening", hottest: "January", coldest: "July", wettest: "November", driest: "April and May", stat: "mean" },
  // jandakot (5.0 km, meteostat, mean, 1991-2020); Ort 25 m; PPLX, 34504
  "canning-vale": { state: "Western Australia", hottest: "January and February", coldest: "July", wettest: "June and July", stat: "mean" },
  // parramatta (4.9 km, meteostat, mean, 1991-2020); Ort 107 m; PPLX, 24131
  "carlingford": { state: "New South Wales", hottest: "January and February", coldest: "July", wettest: "February", stat: "mean" },
  // melbourne airport (7.2 km, meteostat, mean, 1991-2020); Ort 81 m; PPLX, 24488
  "caroline-springs": { state: "Victoria", hottest: "January and February", coldest: "July", wettest: "November", driest: "May and July", stat: "mean" },
  // frankston beach (6.3 km, meteostat, mean, 1991-2020); Ort 26 m; PPLX, 21976
  "carrum-downs": { state: "Victoria", hottest: "January and February", coldest: "July", stat: "mean" },
  // parramatta (7.4 km, meteostat, mean, 1991-2020); Ort 131 m; PPLX, 39284
  "castle-hill": { state: "New South Wales", hottest: "January and February", coldest: "July", wettest: "February", stat: "mean" },
  // norah head (25.7 km, meteostat, mean, 1991-2020); Ort 16 m; PPL, 346596
  "central-coast": { state: "New South Wales", setting: "on a string of coastal lakes and surf beaches between Sydney and Newcastle", signature: "the ocean keeps the extremes narrower on the beaches than a few kilometres inland, and the heaviest falls arrive with the east coast lows of autumn and winter", second: "the lakes and the sandstone ridges behind them pool cold air overnight, so the valleys inland from the surf record the coldest mornings of the district", hottest: "January and February", coldest: "July", wettest: "June", stat: "mean" },
  // cessnock (4.2 km, meteostat, mean, 1991-2020); Ort 69 m; PPL, 23211
  "cessnock": { state: "New South Wales", setting: "at the foot of the Brokenback Range in the Hunter Valley vineyards", signature: "the valley runs hotter and drier than the coast an hour away, and the summer afternoons here are what the vineyards were planted for", second: "cold air runs off the range on clear nights, so frost reaches the valley floor while the slopes above it stay clear", hottest: "January and February", coldest: "July", wettest: "February", driest: "July and August", stat: "mean" },
  // riverview observatory (4.8 km, meteostat, extremes, 1991-2020); Ort 96 m; PPLX, 25140
  "chatswood": { state: "New South Wales", wettest: "January and April", driest: "December", stat: "extremes" },
  // moorabbin airport (5.7 km, meteostat, mean, 1991-2020); Ort 41 m; PPLX, 23992
  "cheltenham": { state: "Victoria", hottest: "January and February", coldest: "July", wettest: "November and December", driest: "January and March", stat: "mean" },
  // point cook (14.2 km, meteostat, mean, 1991-2020); Ort 5 m; PPLX, 112669
  "city-of-port-phillip": { state: "Victoria", setting: "on the Port Phillip shore immediately south of central Melbourne, barely above sea level", signature: "the bay narrows the extremes on this shore more than anywhere else in the city, and a southerly change arrives off the water before it reaches the suburbs inland", second: "this is the dry side of Melbourne, with an annual rainfall well below the eastern foothills', because the fronts reach it across open water rather than rising ground", hottest: "January and February", coldest: "July", wettest: "November", driest: "March and July", stat: "mean" },
  // latrobe university / kingsbury (7.9 km, meteostat, mean, 1991-2020); Ort 58 m; PPLX, 26574
  "coburg": { state: "Victoria", hottest: "January and February", coldest: "July", wettest: "November", stat: "mean" },
  // coffs harbour airport (1.4 km, meteostat, mean, 1991-2020); Ort 9 m; PPL, 78759
  "coffs-harbour": { state: "New South Wales", setting: "where the Great Dividing Range comes closest to the sea, with the ranges rising directly behind the beaches", signature: "that meeting of range and ocean makes this one of the wettest stretches of the New South Wales coast, and the heaviest falls arrive on an easterly stream", second: "the subtropical position keeps the winters mild and the summers humid, and the mountains immediately inland run cooler in every month", hottest: "January and February", coldest: "July", wettest: "February and March", driest: "September", stat: "mean" },
  // essendon airport (12.0 km, meteostat, mean, 1991-2020); Ort 183 m; PPLX, 65178
  "craigieburn": { state: "Victoria", setting: "on Melbourne's northern edge, where the plains begin to rise towards the Macedon Ranges", signature: "the hot northerlies of summer arrive here first and undiluted, with no water at all between this ground and the interior", second: "the extra height shows as cooler nights than the inner suburbs, and the annual rainfall sits above the western plains' and below the eastern foothills'", hottest: "January and February", coldest: "June and July", wettest: "November", driest: "March", stat: "mean" },
  // frankston (ballam park) (12.7 km, meteostat, mean, 1991-2020); Ort 47 m; PPLX, 24679
  "cranbourne-east": { state: "Victoria", hottest: "January and February", coldest: "July", wettest: "September", driest: "February", stat: "mean" },
  // frankston (ballam park) (16.1 km, meteostat, mean, 1991-2020); Ort 50 m; PPLX, 24683
  "cranbourne-north": { state: "Victoria", hottest: "January and February", coldest: "July", wettest: "September", driest: "February", stat: "mean" },
  // scoresby (11.2 km, meteostat, mean, 1991-2020); Ort 107 m; PPLX, 26502
  "croydon": { state: "Victoria", hottest: "January and February", coldest: "June and July", wettest: "November and December", driest: "January and March", stat: "mean" },
  // moorabbin airport (9.0 km, meteostat, mean, 1991-2020); Ort 28 m; PPLX, 30127
  "dandenong": { state: "Victoria", hottest: "January and February", coldest: "July", wettest: "November and December", driest: "January and March", stat: "mean" },
  // moorabbin airport (10.2 km, meteostat, mean, 1991-2020); Ort 52 m; PPLX, 22550
  "dandenong-north": { state: "Victoria", hottest: "January and February", coldest: "July", wettest: "November and December", driest: "January and March", stat: "mean" },
  // darwin airport (9.3 km, meteostat, mean, 1991-2020); Ort 29 m; PPLA, 139902
  "darwin": { state: "Northern Territory", setting: "on a harbour at the top of the Northern Territory, deep in the tropics", signature: "the year is divided into a wet season and a dry one rather than into warm and cold months, and the humid build-up before the rains arrive is the hardest part of it", second: "the dry season brings months of clear skies and south-easterly winds, while the wet brings monsoon bursts, afternoon storms and the risk of a tropical cyclone", coldest: "June and July", wettest: "January", stat: "mean" },
  // devonport airport (4.8 km, meteostat, mean, 1991-2020); Ort 26 m; PPL, 26150
  "devonport": { state: "Tasmania", setting: "at the mouth of the Mersey River on the Bass Strait coast of northern Tasmania", signature: "the strait keeps the year mild and the wind steady, and the westerly fronts arrive with little warning off the water", second: "the rain belongs to the winter half of the year, and the ranges inland take far more of it than the coastal strip", hottest: "January and February", coldest: "July and August", wettest: "July", driest: "February", stat: "mean" },
  // perth (3.0 km, meteostat, mean, 1991-2020); Ort 30 m; PPLX, 24169
  "dianella": { state: "Western Australia", hottest: "January and February", coldest: "July", wettest: "July", stat: "mean" },
  // viewbank (10.0 km, meteostat, mean, 1991-2020); Ort 107 m; PPLX, 25020
  "doncaster": { state: "Victoria", hottest: "January and February", coldest: "June and July", wettest: "November", driest: "January and March", stat: "mean" },
  // viewbank (10.6 km, meteostat, mean, 1991-2020); Ort 115 m; PPLX, 30926
  "doncaster-east": { state: "Victoria", hottest: "January and February", coldest: "June and July", wettest: "November", driest: "January and March", stat: "mean" },
  // viewbank (12.0 km, meteostat, mean, 1991-2020); Ort 148 m; PPLX, 27122
  "doreen": { state: "Victoria", hottest: "January and February", coldest: "June and July", wettest: "November", driest: "January and March", stat: "mean" },
  // dubbo (4.8 km, meteostat, mean, 1991-2020); Ort 265 m; PPL, 43516
  "dubbo": { state: "New South Wales", setting: "on the Macquarie River where the central-west slopes flatten into the western plains", signature: "summer afternoons here are among the hottest in the state and the winter nights among the coldest, because nothing between the ranges and the interior moderates either", second: "the rain comes mostly as summer storms, so a wet year and a dry one can look alike until the thunderstorms decide it", hottest: "January", coldest: "July", wettest: "December", driest: "April and May", stat: "mean" },
  // pearce (8.0 km, meteostat, mean, 1991-2020); Ort 56 m; PPLX, 24668
  "ellenbrook": { state: "Western Australia", hottest: "January and February", coldest: "July", wettest: "July", stat: "mean" },
  // scoresby (9.3 km, meteostat, mean, 1991-2020); Ort 88 m; PPLX, 24455
  "endeavour-hills": { state: "Victoria", hottest: "January and February", coldest: "June and July", wettest: "November and December", driest: "January and March", stat: "mean" },
  // latrobe university / kingsbury (7.5 km, meteostat, mean, 1991-2020); Ort 126 m; PPLX, 33489
  "epping": { state: "Victoria", hottest: "January and February", coldest: "July", wettest: "November", stat: "mean" },
  // scoresby (1.8 km, meteostat, mean, 1991-2020); Ort 128 m; PPLX, 27398
  "ferntree-gully": { state: "Victoria", hottest: "January and February", coldest: "June and July", wettest: "November and December", driest: "January and March", stat: "mean" },
  // archerfield (4.2 km, meteostat, mean, 1991-2020); Ort 60 m; PPLX, 22581
  "forest-lake": { state: "Queensland", hottest: "January and February", coldest: "July", wettest: "January", driest: "July and September", stat: "mean" },
  // frankston beach (5.3 km, meteostat, mean, 1991-2020); Ort 13 m; PPLX, 37331
  "frankston": { state: "Victoria", hottest: "January and February", coldest: "July", stat: "mean" },
  // frankston beach (4.7 km, meteostat, mean, 1991-2020); Ort 6 m; PPL, 34457
  "frankston-east": { state: "Victoria", setting: "on the eastern shore of Port Phillip at the foot of the Mornington Peninsula", signature: "the bay narrows the extremes against the inland suburbs, and a southerly change crossing Melbourne reaches the water here first", second: "the peninsula to the south and the Dandenongs to the north-east split the rainfall, so a shower can cross one and miss the other", hottest: "January and February", coldest: "July", stat: "mean" },
  // geelong racecourse (6.8 km, meteostat, mean, 1991-2020); Ort 16 m; PPL, 282809
  "geelong": { state: "Victoria", setting: "on Corio Bay at the western end of Port Phillip, with the Otway Ranges away to the south-west", signature: "the Southern Ocean fronts that cross Melbourne arrive here first, and the bay holds the nights a little milder than the plains inland", second: "the Otways take the heavier falls out of a westerly stream before it arrives, which leaves this stretch of coast dry over a year", hottest: "January and February", coldest: "July", wettest: "October and November", driest: "March", stat: "mean" },
  // geraldton airport (8.6 km, meteostat, mean, 1991-2020); Ort 9 m; PPLA2, 38595
  "geraldton": { state: "Western Australia", setting: "on the Indian Ocean at the southern edge of the Mid West, where the coast turns north", signature: "the southerly sea breeze blows hard through spring and summer, steadily enough to have made the town a wind sports destination", second: "the rain is confined to the winter months and the annual total is low, so the dry half of the year is long, bright and reliable", hottest: "February", coldest: "July and August", wettest: "June and July", stat: "mean" },
  // gladstone (7.2 km, meteostat, mean, 1991-2020); Ort 23 m; PPLA2, 45185
  "gladstone": { state: "Queensland", setting: "on a deep harbour behind Curtis Island, at the southern end of the Great Barrier Reef", signature: "the rain belongs to the summer half of the year and arrives in bursts, often from a tropical low that has tracked down the coast", second: "the harbour and the island shelter the water, while the south-easterly trades keep the dry months breezy and clear", coldest: "July", wettest: "January and February", stat: "mean" },
  // moorabbin airport (15.1 km, meteostat, mean, 1991-2020); Ort 27 m; PPLX, 26131
  "glen-iris": { state: "Victoria", hottest: "January and February", coldest: "July", wettest: "November and December", driest: "January and March", stat: "mean" },
  // scoresby (12.1 km, meteostat, mean, 1991-2020); Ort 120 m; PPLX, 42642
  "glen-waverley": { state: "Victoria", hottest: "January and February", coldest: "June and July", wettest: "November and December", driest: "January and March", stat: "mean" },
  // penrith (10.5 km, meteostat, mean, 1991-2020); Ort 46 m; PPLX, 22863
  "glenmore-park": { state: "New South Wales", hottest: "January", coldest: "July", wettest: "February", stat: "mean" },
  // essendon airport (2.9 km, meteostat, mean, 1991-2020); Ort 101 m; PPLX, 23792
  "glenroy": { state: "Victoria", hottest: "January and February", coldest: "June and July", wettest: "November", driest: "March", stat: "mean" },
  // gold coast seaway (11.6 km, meteostat, mean, 1991-2020); Ort 7 m; PPL, 640778
  "gold-coast": { state: "Queensland", setting: "on a surf coast backed within twenty kilometres by the McPherson Range and the Lamington plateau", signature: "the warm half of the year carries the humidity and the heavy falls, and an east coast low off the Coral Sea can deliver more in a day than a dry month brings", second: "the hinterland ranges catch several times the rain of the beachfront strip, so a wet afternoon up there can leave the sand untouched", coldest: "July", wettest: "February", stat: "mean" },
  // goulburn airport (5.7 km, meteostat, mean, 1991-2020); Ort 640 m; PPL, 24565
  "goulburn": { state: "New South Wales", setting: "on the Southern Tablelands at around six hundred and forty metres, inland from the Illawarra escarpment", signature: "the altitude and the distance from the coast make the winter nights among the coldest of any Australian city, with frost through much of the season", second: "the same height keeps the summer afternoons below the coastal plain's, and the wind across the open tableland makes a cold day feel colder", hottest: "January", coldest: "July", wettest: "February and June", driest: "May", stat: "mean" },
  // canterbury (4.1 km, meteostat, mean, 1991-2020); Ort 36 m; PPLX, 24361
  "greenacre": { state: "New South Wales", hottest: "January and February", coldest: "July", wettest: "February", stat: "mean" },
  // prospect dam / girraween (3.1 km, meteostat, mean, 1991-2020); Ort 71 m; PPLX, 23511
  "greystanes": { state: "New South Wales", hottest: "January and February", coldest: "July", wettest: "February", stat: "mean" },
  // gympie (6.6 km, meteostat, mean, 1991-2020); Ort 83 m; PPL, 22424
  "gympie": { state: "Queensland", setting: "on the Mary River in the hills behind the Sunshine Coast", signature: "the rain is concentrated in the warm months and the river has flooded the town repeatedly, so the gauge upstream is watched more closely here than the sky", second: "the inland position gives cooler nights than the coast an hour east, and the winter months are dry, mild and settled", hottest: "January and February", coldest: "July", wettest: "February", stat: "mean" },
  // moorabbin airport (13.7 km, meteostat, mean, 1991-2020); Ort 22 m; PPLX, 26082
  "hampton-park": { state: "Victoria", hottest: "January and February", coldest: "July", wettest: "November and December", driest: "January and March", stat: "mean" },
  // latrobe university / kingsbury (11.5 km, meteostat, mean, 1991-2020); Ort 29 m; PPLX, 22322
  "hawthorn": { state: "Victoria", hottest: "January and February", coldest: "July", wettest: "November", stat: "mean" },
  // hervey bay (13.2 km, meteostat, mean, 1991-2020); Ort 11 m; PPL, 52230
  "hervey-bay": { state: "Queensland", setting: "on a bay sheltered the whole way along its seaward side by K'gari, the long sand island offshore", signature: "the island takes the ocean swell and much of the onshore wind, which leaves the bay calm and this stretch of coast drier than the open beaches to the south", second: "the warm half of the year carries the humidity and the rain, and the winters are mild, dry and settled enough to have built the town's reputation", hottest: "January and February", coldest: "July", wettest: "January and March", driest: "July and September", stat: "mean" },
  // hobart (3.3 km, meteostat, mean, 1991-2020); Ort 21 m; PPLA, 252639
  "hobart": { state: "Tasmania", setting: "on the Derwent estuary beneath kunanyi / Mount Wellington, which rises more than a thousand metres above the waterfront", signature: "the mountain shelters the town from the westerly stream, and the annual rainfall here is lower than the latitude would suggest", second: "the estuary and the mountain together make the weather local: the western suburbs on the slopes run cooler and wetter than the eastern shore", hottest: "January and February", coldest: "June and July", wettest: "August", driest: "February and March", stat: "mean" },
  // point cook (9.0 km, meteostat, mean, 1991-2020); Ort 27 m; PPLX, 37216
  "hoppers-crossing": { state: "Victoria", hottest: "January and February", coldest: "July", wettest: "November", driest: "March and July", stat: "mean" },
  // terrey hills (9.3 km, meteostat, mean, 1991-2020); Ort 183 m; PPL, 22462
  "hornsby": { state: "New South Wales", setting: "on a sandstone ridge at the northern edge of Sydney, above the Hawkesbury gorges", signature: "the ridge sits high enough for the mornings to run cooler than the harbour's, and the gorges below hold cold air and fog after a clear night", second: "the bush around the town dries out through summer, which is why the fire season matters more here than in the suburbs closer to the water", hottest: "January and February", coldest: "July", stat: "mean" },
  // canterbury (7.5 km, meteostat, mean, 1991-2020); Ort 73 m; PPLX, 29744
  "hurstville": { state: "New South Wales", hottest: "January and February", coldest: "July", wettest: "February", stat: "mean" },
  // kalgoorlie-boulder (6.5 km, meteostat, mean, 1991-2020); Ort 384 m; PPL, 29072
  "kalgoorlie": { state: "Western Australia", setting: "in the Goldfields on the edge of the Western Australian desert, at around three hundred and eighty metres", signature: "this is desert weather: hot dry summer days, cold clear winter nights, and an annual rainfall that can arrive in two or three thunderstorms", second: "the rain has no reliable season here, because a summer thunderstorm and a winter front are equally likely to supply a month's total in an afternoon", hottest: "January", coldest: "July", wettest: "February", driest: "September and October", stat: "mean" },
  // parramatta (11.0 km, meteostat, mean, 1991-2020); Ort 66 m; PPLX, 27676
  "kellyville": { state: "New South Wales", hottest: "January and February", coldest: "July", wettest: "February", stat: "mean" },
  // latrobe university / kingsbury (10.1 km, meteostat, mean, 1991-2020); Ort 64 m; PPLX, 24499
  "kew": { state: "Victoria", hottest: "January and February", coldest: "July", wettest: "November", stat: "mean" },
  // moorabbin airport (6.5 km, meteostat, mean, 1991-2020); Ort 22 m; PPLX, 30018
  "keysborough": { state: "Victoria", hottest: "January and February", coldest: "July", wettest: "November and December", driest: "January and March", stat: "mean" },
  // garden island (8.3 km, meteostat, mean, 1991-2020); Ort 8 m; PPL, 30433
  "kwinana": { state: "Western Australia", setting: "on Cockburn Sound at the southern end of the Swan coastal plain", signature: "the sea breeze reaches the Sound early on a summer afternoon and takes several degrees off a hot morning", second: "nearly all of the rain falls between late autumn and early spring, and the summer months are dry enough that the fire season runs long", hottest: "February", coldest: "July and August", wettest: "June and July", stat: "mean" },
  // latrobe university / kingsbury (6.1 km, meteostat, mean, 1991-2020); Ort 120 m; PPLX, 23219
  "lalor": { state: "Victoria", hottest: "January and February", coldest: "July", wettest: "November", stat: "mean" },
  // frankston (ballam park) (4.7 km, meteostat, mean, 1991-2020); Ort 102 m; PPLX, 22146
  "langwarrin": { state: "Victoria", hottest: "January and February", coldest: "July", wettest: "September", driest: "February", stat: "mean" },
  // launceston (5.2 km, meteostat, mean, 1991-2020); Ort 18 m; PPLA2, 90953
  "launceston": { state: "Tasmania", setting: "at the head of the Tamar Valley, where two rivers meet some fifty kilometres inland from Bass Strait", signature: "the valley pools cold air overnight, so frosts and morning fog are sharper and more frequent here than on the Tasmanian coast", second: "the surrounding hills shelter the town from the westerlies, which makes the afternoons calmer and the summer days warmer than the island's exposed shores", hottest: "January and February", coldest: "July", wettest: "July and August", driest: "February and March", stat: "mean" },
  // horsley park (3.2 km, meteostat, mean, 1991-2020); Ort 18 m; PPLA2, 27545
  "liverpool": { state: "New South Wales", setting: "on the Georges River in Sydney's western suburbs, well back from the coast", signature: "the sea breeze that cools the eastern suburbs arrives here late and weakened, so a summer afternoon can run many degrees hotter than at the harbour", second: "the same distance from the water makes the winter mornings colder, and the river flats hold fog after a clear night", hottest: "January", coldest: "July", wettest: "February", stat: "mean" },
  // logan city (11.2 km, meteostat, mean, 1991-2020); Ort 35 m; PPL, 345098
  "logan-city": { state: "Queensland", setting: "on the Logan and Albert rivers between Brisbane and the Gold Coast, away from the moderating water of Moreton Bay", signature: "the inland position sharpens both ends of the day, so summer afternoons run hotter and winter mornings colder than at either city on the coast", second: "the heaviest rain comes in the warm half of the year, and the two rivers that drain the district rise quickly under it", hottest: "January and February", coldest: "July", wettest: "February", stat: "mean" },
  // te kowai exp stn (5.0 km, meteostat, extremes, 1991-2020); Ort 9 m; PPLA2, 121691
  "mackay": { state: "Queensland", setting: "on a tropical coast at the mouth of the Pioneer River, with the Clarke Range inland behind the cane country", signature: "the wet season carries almost all of the year's rain, and the ranges behind the river make this one of the wetter stretches of the Queensland coast", second: "the dry months are mild and bright, and the sea holds the nights warmer here than in the towns west of the range", wettest: "February and March", stat: "extremes" },
  // maitland airport (6.5 km, meteostat, extremes, 1991-2020); Ort 10 m; PPLA2, 89597
  "maitland": { state: "New South Wales", setting: "on the Hunter River some thirty kilometres inland from the coast, on the floodplain below the vineyards", signature: "the inland position makes the summer afternoons hotter and the winter mornings colder than at the river mouth, with fog common in the valley", second: "the river has a long flood history here, and the heaviest falls come with the east coast lows that park off this coast rather than with summer storms", hottest: "January", coldest: "July", wettest: "February", driest: "August and September", stat: "extremes" },
  // moorabbin airport (14.9 km, meteostat, mean, 1991-2020); Ort 57 m; PPLX, 22296
  "malvern-east": { state: "Victoria", hottest: "January and February", coldest: "July", wettest: "November and December", driest: "January and March", stat: "mean" },
  // mandurah (3.6 km, meteostat, mean, 1991-2020); Ort 4 m; PPLA2, 90306
  "mandurah": { state: "Western Australia", setting: "on the Peel-Harvey estuary south of Perth, where the coastal plain is at its widest", signature: "the winter fronts bring the rain and the summer is dry, and the afternoon sea breeze reaches the estuary reliably enough to decide what a summer evening feels like", second: "the shallow estuary water warms through the summer and cools slowly into autumn, which keeps the nights here milder than on the plain inland", hottest: "January and February", coldest: "July", wettest: "June and July", stat: "mean" },
  // sydney airport (6.4 km, meteostat, mean, 1991-2020); Ort 20 m; PPLX, 30224
  "maroubra": { state: "New South Wales", hottest: "January and February", coldest: "July", wettest: "February and June", driest: "September and October", stat: "mean" },
  // sydney airport (4.2 km, meteostat, mean, 1991-2020); Ort 13 m; PPLX, 26140
  "marrickville": { state: "New South Wales", hottest: "January and February", coldest: "July", wettest: "February and June", driest: "September and October", stat: "mean" },
  // maryborough (4.6 km, meteostat, mean, 1991-2020); Ort 12 m; PPL, 27489
  "maryborough": { state: "Queensland", setting: "on the Mary River a short way upstream from Hervey Bay, on the Fraser Coast", signature: "the town stands far enough up a tidal river to miss the sea breeze that reaches the coast, so the summer afternoons run hotter here and the nights cooler than on the bay", second: "the Mary River has a long flood history here, and it is the slow tropical systems rather than the afternoon storms that fill it", hottest: "January and February", coldest: "July", wettest: "February", stat: "mean" },
  // latrobe university / kingsbury (13.0 km, meteostat, mean, 1991-2020); Ort 19 m; PPLA, 5350705
  "melbourne": { state: "Victoria", setting: "at the head of Port Phillip, on flat ground between the bay and the Dandenong Ranges", signature: "cold fronts cross from the Southern Ocean in quick succession, and a northerly drawing desert air can give way to a cool southerly change within the hour", second: "the bay and the ranges divide the rainfall, so the eastern suburbs in the foothills collect noticeably more over a year than the western plains do", hottest: "January and February", coldest: "July", wettest: "November", stat: "mean" },
  // viewbank (11.0 km, meteostat, mean, 1991-2020); Ort 169 m; PPLX, 23369
  "mernda": { state: "Victoria", hottest: "January and February", coldest: "June and July", wettest: "November", driest: "January and March", stat: "mean" },
  // parramatta (4.0 km, meteostat, mean, 1991-2020); Ort 24 m; PPLX, 29508
  "merrylands": { state: "New South Wales", hottest: "January and February", coldest: "July", wettest: "February", stat: "mean" },
  // mildura (6.0 km, meteostat, mean, 1991-2020); Ort 54 m; PPL, 34565
  "mildura": { state: "Victoria", setting: "on the Murray in the dry Sunraysia country of Victoria's far north-west", signature: "this is the driest corner of the state, with hot summer afternoons, cold clear winter nights and an annual rainfall the irrigation here exists to make up for", second: "the air is dry enough that the day-to-night swing stays wide all year, so even a very hot day gives way to a cool evening", hottest: "January and February", coldest: "July", wettest: "December", driest: "March and April", stat: "mean" },
  // viewbank (4.7 km, meteostat, mean, 1991-2020); Ort 132 m; PPLX, 28712
  "mill-park": { state: "Victoria", hottest: "January and February", coldest: "June and July", wettest: "November", driest: "January and March", stat: "mean" },
  // coldstream (11.7 km, meteostat, mean, 1991-2020); Ort 126 m; PPLX, 23059
  "mooroolbark": { state: "Victoria", hottest: "January and February", coldest: "June and July", driest: "January", stat: "mean" },
  // perth (1.7 km, meteostat, mean, 1991-2020); Ort 29 m; PPLX, 22539
  "morley": { state: "Western Australia", hottest: "January and February", coldest: "July", wettest: "July", stat: "mean" },
  // frankston beach (14.2 km, meteostat, mean, 1991-2020); Ort 19 m; PPLX, 25759
  "mornington": { state: "Victoria", hottest: "January and February", coldest: "July", stat: "mean" },
  // noarlunga (7.6 km, meteostat, mean, 1991-2020); Ort 90 m; PPLX, 24002
  "morphett-vale": { state: "South Australia", hottest: "January and February", coldest: "July", wettest: "July", stat: "mean" },
  // sydney harbour (7.1 km, meteostat, mean, 1991-2020); Ort 27 m; PPLX, 27844
  "mosman": { state: "New South Wales", hottest: "January and February", coldest: "July", stat: "mean" },
  // mount gambier (14.8 km, meteostat, mean, 1991-2020); Ort 41 m; PPL, 25591
  "mount-gambier": { state: "South Australia", setting: "between volcanic crater lakes on the limestone coast of south-eastern South Australia", signature: "the rain comes with the winter fronts off the Southern Ocean and the annual total is high for this state, which is what keeps the surrounding country green", second: "the ocean a short way south holds the summers mild by South Australian standards and keeps the frosts light", hottest: "January and February", coldest: "July", stat: "mean" },
  // moorabbin airport (13.9 km, meteostat, mean, 1991-2020); Ort 118 m; PPLX, 35340
  "mount-waverley": { state: "Victoria", hottest: "January and February", coldest: "July", wettest: "November and December", driest: "January and March", stat: "mean" },
  // scoresby (14.8 km, meteostat, mean, 1991-2020); Ort 17 m; PPLX, 27689
  "narre-warren": { state: "Victoria", hottest: "January and February", coldest: "June and July", wettest: "November and December", driest: "January and March", stat: "mean" },
  // scoresby (16.0 km, meteostat, mean, 1991-2020); Ort 43 m; PPLX, 30909
  "narre-warren-south": { state: "Victoria", hottest: "January and February", coldest: "June and July", wettest: "November and December", driest: "January and March", stat: "mean" },
  // newcastle nobbys (3.8 km, meteostat, mean, 1991-2020); Ort 44 m; PPLA2, 508437
  "newcastle": { state: "New South Wales", setting: "at the mouth of the Hunter River on the Pacific coast, with the Hunter Valley opening inland to the west", signature: "southerly changes run up this coast through the warm months and can drop the temperature sharply within the hour, while the east coast lows bring the heaviest rain and the worst seas", second: "the valley behind the harbour runs hotter and drier than the waterfront, and the gap between the two is widest on a summer afternoon", hottest: "January and February", coldest: "July", wettest: "June", stat: "mean" },
  // moorabbin airport (6.9 km, meteostat, mean, 1991-2020); Ort 42 m; PPLX, 30921
  "noble-park": { state: "Victoria", hottest: "January and February", coldest: "July", wettest: "November and December", driest: "January and March", stat: "mean" },
  // latrobe university / kingsbury (6.9 km, meteostat, mean, 1991-2020); Ort 49 m; PPLX, 25276
  "northcote": { state: "Victoria", hottest: "January and February", coldest: "July", wettest: "November", stat: "mean" },
  // orange agricultural institute / bloomfield (4.4 km, meteostat, mean, 1991-2020); Ort 869 m; PPL, 41920
  "orange": { state: "New South Wales", setting: "on the slopes of Mount Canobolas at around eight hundred and seventy metres, high on the central tablelands", signature: "the altitude makes this one of the coldest places in the state, with hard frosts, occasional snow and a growing season short enough to suit apples and cool-climate wine", second: "the same height brings more rain than the plains to the west, and summer afternoons stay well below what the lowlands reach", hottest: "January", coldest: "July", wettest: "December", driest: "April", stat: "mean" },
  // scoresby (24.3 km, meteostat, mean, 1991-2020); Ort 42 m; PPLX, 54118
  "pakenham": { state: "Victoria", setting: "on the flats at the foot of the ranges, where the Koo Wee Rup swamp was drained for farmland", signature: "the drained flats make a frost hollow: cold air runs off the hills after dark and settles on ground with nowhere to drain, so the mornings here are colder than the slopes above", second: "this is the wet side of Melbourne, with an annual rainfall well above the western plains', because the fronts have to climb the ranges just inland", hottest: "January and February", coldest: "June and July", wettest: "November and December", driest: "January and March", stat: "mean" },
  // darwin airport (13.2 km, meteostat, mean, 1991-2020); Ort 33 m; PPL, 33695
  "palmerston": { state: "Northern Territory", setting: "on the coastal plain inland of Darwin harbour, deep in the tropics", signature: "the year is a wet season and a dry one rather than warm and cold months, and the inland position makes the build-up before the rains hotter than on the harbour", second: "the dry months bring clear skies and steady south-easterlies, while the wet brings monsoon bursts, afternoon storms and the risk of a cyclone", coldest: "June and July", wettest: "January", stat: "mean" },
  // parramatta (2.0 km, meteostat, mean, 1991-2020); Ort 31 m; PPLA2, 26876
  "parramatta": { state: "New South Wales", setting: "at the head of the Parramatta River, on the Cumberland Plain west of Sydney Harbour", signature: "the plain heats up through a summer day and the sea breeze reaches it hours after the coast, so the hottest afternoons in the basin belong to the west rather than to the shore", second: "being this far back from the ocean widens the day-to-night swing, which makes the winter mornings sharper than on the harbour", hottest: "January and February", coldest: "July", wettest: "February", stat: "mean" },
  // perth (6.9 km, meteostat, mean, 1991-2020); Ort 23 m; PPLA, 2309338
  "perth": { state: "Western Australia", setting: "on the Swan coastal plain between the Indian Ocean and the Darling Scarp", signature: "the winter fronts bring nearly all of the rain, and summer afternoons are turned around by the sea breeze off the Indian Ocean that is known here as the Fremantle Doctor", second: "summer mornings run hot and still before that breeze arrives, and the suburbs below the scarp feel it later and more weakly than the coast does", hottest: "January and February", coldest: "July", wettest: "July", stat: "mean" },
  // point cook (4.6 km, meteostat, mean, 1991-2020); Ort 7 m; PPLX, 66781
  "point-cook": { state: "Victoria", setting: "on a low basalt point jutting into Port Phillip, west of the Werribee River mouth", signature: "the point is open to the bay on three sides, so the wind off the water reaches it unobstructed and the afternoon southerly is felt here before it is felt inland", second: "the plains around it are the driest ground in greater Melbourne, while the water alongside keeps away the frosts that the inland suburbs still get", hottest: "January and February", coldest: "July", wettest: "November", driest: "March and July", stat: "mean" },
  // port macquarie airport (5.6 km, meteostat, mean, 1991-2020); Ort 9 m; PPL, 51965
  "port-macquarie": { state: "New South Wales", setting: "at the mouth of the Hastings River on the mid-north coast, with the ranges a short way inland", signature: "the subtropical position and the ocean together keep the year narrow, and the heaviest rain comes with the east coast lows rather than with summer storms", second: "the river mouth and the headlands make the wind local, so the swell and the breeze can differ between two beaches a few kilometres apart", hottest: "January and February", coldest: "July", wettest: "February", stat: "mean" },
  // prospect dam / girraween (9.9 km, meteostat, mean, 1991-2020); Ort 38 m; PPLX, 26904
  "quakers-hill": { state: "New South Wales", hottest: "January and February", coldest: "July", wettest: "February", stat: "mean" },
  // sydney airport (4.8 km, meteostat, mean, 1991-2020); Ort 35 m; PPLX, 28943
  "randwick": { state: "New South Wales", hottest: "January and February", coldest: "July", wettest: "February and June", driest: "September and October", stat: "mean" },
  // latrobe university / kingsbury (4.0 km, meteostat, mean, 1991-2020); Ort 86 m; PPLX, 51096
  "reservoir": { state: "Victoria", setting: "in Melbourne's northern middle suburbs, on the Darebin Creek between the basalt plains and the Yarra", signature: "the station Melbourne's own averages are read from stands on this ground, so the figures that describe the city describe these streets first", second: "the creek valleys hold cold air after a clear night, so frost reaches the low ground here while the ridges on either side stay above it", hottest: "January and February", coldest: "July", wettest: "November", stat: "mean" },
  // hinze dam nerang river (11.0 km, meteostat, extremes, 1991-2020); Ort 15 m; PPLX, 23140
  "robina": { state: "Queensland", wettest: "January and February", stat: "extremes" },
  // rockhampton (2.3 km, meteostat, mean, 1991-2020); Ort 13 m; PPL, 81021
  "rockhampton": { state: "Queensland", setting: "on the Fitzroy River almost exactly on the Tropic of Capricorn, some forty kilometres inland from the coast", signature: "the distance from the sea leaves the summer afternoons among the hottest of any city on this coast, with the humidity of the tropics behind them", second: "the wet season carries the rain and the dry months are reliably clear, and the Fitzroy drains a catchment large enough to flood here days after the rain has stopped", coldest: "July", wettest: "February", stat: "mean" },
  // scoresby (6.9 km, meteostat, mean, 1991-2020); Ort 64 m; PPLX, 33571
  "rowville": { state: "Victoria", hottest: "January and February", coldest: "June and July", wettest: "November and December", driest: "January and March", stat: "mean" },
  // essendon airport (8.6 km, meteostat, mean, 1991-2020); Ort 187 m; PPLX, 24129
  "roxburgh-park": { state: "Victoria", hottest: "January and February", coldest: "June and July", wettest: "November", driest: "March", stat: "mean" },
  // sydney olympic park (2.2 km, meteostat, mean, 1991-2020); Ort 46 m; PPLX, 26385
  "ryde": { state: "New South Wales", hottest: "January and February", coldest: "July", wettest: "February", driest: "August and September", stat: "mean" },
  // shepparton (2.2 km, meteostat, mean, 1991-2020); Ort 117 m; PPL, 32067
  "shepparton": { state: "Victoria", setting: "on the Goulburn River in the irrigated orchard country of northern Victoria", signature: "the rain falls mostly in winter and the summer is hot and dry, which is why the fruit country here runs on irrigation rather than on rainfall", second: "cold air pools on the flat river plain overnight, so frost and winter fog are more frequent than the latitude suggests", hottest: "January and February", coldest: "July", wettest: "August", driest: "January", stat: "mean" },
  // viewbank (5.6 km, meteostat, mean, 1991-2020); Ort 143 m; PPLX, 24989
  "south-morang": { state: "Victoria", hottest: "January and February", coldest: "June and July", wettest: "November", driest: "January and March", stat: "mean" },
  // latrobe university / kingsbury (14.4 km, meteostat, mean, 1991-2020); Ort 15 m; PPLX, 25237
  "south-yarra": { state: "Victoria", hottest: "January and February", coldest: "July", wettest: "November", stat: "mean" },
  // latrobe university / kingsbury (13.8 km, meteostat, mean, 1991-2020); Ort 9 m; PPLX, 22631
  "southbank": { state: "Victoria", hottest: "January and February", coldest: "July", wettest: "November", stat: "mean" },
  // gold coast seaway (7.5 km, meteostat, mean, 1991-2020); Ort 8 m; PPLX, 32965
  "southport": { state: "Queensland", coldest: "July", wettest: "February", stat: "mean" },
  // moorabbin airport (7.4 km, meteostat, mean, 1991-2020); Ort 51 m; PPLX, 22174
  "springvale": { state: "Victoria", hottest: "January and February", coldest: "July", wettest: "November and December", driest: "January and March", stat: "mean" },
  // geelong racecourse (1.5 km, meteostat, mean, 1991-2020); Ort 10 m; PPLX, 4775
  "st-albans": { state: "Victoria", hottest: "January and February", coldest: "July", wettest: "October and November", driest: "March", stat: "mean" },
  // canterbury (2.8 km, meteostat, mean, 1991-2020); Ort 41 m; PPLX, 25769
  "strathfield": { state: "New South Wales", hottest: "January and February", coldest: "July", wettest: "February", stat: "mean" },
  // melbourne airport (15.1 km, meteostat, mean, 1991-2020); Ort 216 m; PPLX, 38851
  "sunbury": { state: "Victoria", hottest: "January and February", coldest: "July", wettest: "November", driest: "May and July", stat: "mean" },
  // sunshine coast airport (6.6 km, meteostat, mean, 1991-2020); Ort 8 m; PPLA2, 346522
  "sunshine-coast": { state: "Queensland", setting: "on a subtropical beach coast with the Blackall Range rising behind it within thirty kilometres", signature: "the warm half of the year carries the heat, the humidity and the storms, and the range behind the beaches can turn an onshore breeze into an afternoon downpour", second: "the hinterland towns along the range sit several degrees cooler than the coast and collect more rain over a year", hottest: "January and February", coldest: "July", wettest: "February", stat: "mean" },
  // gold coast seaway (11.8 km, meteostat, mean, 1991-2020); Ort 15 m; PPLX, 31073
  "surfers-paradise": { state: "Queensland", coldest: "July", wettest: "February", stat: "mean" },
  // sydney airport (3.6 km, meteostat, mean, 1991-2020); Ort 51 m; PPLA, 5557233
  "sydney": { state: "New South Wales", setting: "around a drowned river valley on the Pacific coast, with the Blue Mountains well inland", signature: "a sea breeze turns in on most summer afternoons and takes several degrees off the coastal suburbs while the western ones stay hot", second: "the easterly troughs of autumn and winter deliver the heaviest falls, and the wettest part of the year here is therefore not the warmest", hottest: "January and February", coldest: "July", wettest: "February and June", driest: "September and October", stat: "mean" },
  // tamworth airport (9.2 km, meteostat, mean, 1991-2020); Ort 380 m; PPLA2, 43874
  "tamworth": { state: "New South Wales", setting: "on the Peel River where the north-western slopes fall away from the New England tableland", signature: "the inland position gives hot dry summer afternoons and frosty winter mornings, with most of the rain falling as summer storms", second: "the tableland rising to the east is cooler and wetter in every month, so a short drive changes the weather more than the season does", hottest: "January and February", coldest: "July", wettest: "February", stat: "mean" },
  // point cook (14.2 km, meteostat, mean, 1991-2020); Ort 49 m; PPLX, 56370
  "tarneit": { state: "Victoria", setting: "on the open basalt plains of Melbourne's west, far enough back from Port Phillip to lose its moderation", signature: "the plains heat through a summer day with nothing to break a northerly, and away from the water the day-to-night swing is wider than it is on the bay", second: "out here the annual total is among the lowest of any part of the city, because the westerlies arrive across flat ground instead of being lifted over it", hottest: "January and February", coldest: "July", wettest: "November", driest: "March and July", stat: "mean" },
  // jandakot (6.8 km, meteostat, mean, 1991-2020); Ort 16 m; PPLX, 23665
  "thornlie": { state: "Western Australia", hottest: "January and February", coldest: "July", wettest: "June and July", stat: "mean" },
  // toowoomba (8.6 km, meteostat, mean, 1991-2020); Ort 598 m; PPL, 142163
  "toowoomba": { state: "Queensland", setting: "on the crest of the Great Dividing Range at around six hundred metres, where the range falls away sharply to the east", signature: "the height holds the temperature below the coastal plain in every month, and winter mornings here are cold by Queensland standards", second: "moist air pushed up the escarpment from the east gives the range crest more rain than the Darling Downs farmland immediately west of it", hottest: "January and February", coldest: "July", wettest: "February", stat: "mean" },
  // townsville (7.4 km, meteostat, mean, 1991-2020); Ort 17 m; PPL, 201313
  "townsville": { state: "Queensland", setting: "on a dry tropical coast beneath Castle Hill, with Magnetic Island offshore", signature: "the year splits into a short wet season and a long dry one, and the wet is concentrated enough that much of the annual rain can fall in a handful of weeks", second: "the trade winds blow through the dry months and hold the humidity below what the coast further north carries, which is what the name dry tropics refers to", coldest: "July", wettest: "February", stat: "mean" },
  // latrobe valley (3.7 km, meteostat, mean, 1991-2020); Ort 41 m; PPL, 26907
  "traralgon": { state: "Victoria", setting: "in the Latrobe Valley between the Strzelecki Ranges and the Victorian alps", signature: "the valley holds cold air and moisture, so winter fog can sit here for most of a short day while the ridges above are clear", second: "the rain is spread through the year with a spring maximum, and the ranges on both sides take considerably more of it than the valley floor", hottest: "January and February", coldest: "July", wettest: "September and November", driest: "March", stat: "mean" },
  // point cook (10.3 km, meteostat, mean, 1991-2020); Ort 36 m; PPLX, 36305
  "truganina": { state: "Victoria", hottest: "January and February", coldest: "July", wettest: "November", driest: "March and July", stat: "mean" },
  // DELIBERATELY ABSENT: "tuggeranong-administrative-district". The sitemap serves the slug and
  // the station answers it (Tuggeranong, 3.3 km), but the NAME is a statistical-district label
  // of 35 characters against a title budget of 49 — the next longest name in this table is 20 —
  // and it overflows the shortest rung of EVERY secondary-view ladder, so each one would be
  // handed to clampTitle to amputate. Contorting thirteen ladders for one gazetteer artefact is
  // worse than leaving the page on the shared template, which is where the thousand other
  // Australian places not in this table already sit. The settlement people actually search is
  // "Tuggeranong", and Canberra is covered 12 km away. A guard asserts that no row's name
  // overflows the shortest rung, so the next batch cannot reintroduce one of these quietly.
  // gold coast seaway (11.5 km, meteostat, mean, 1991-2020); Ort 53 m; PPLX, 24956
  "upper-coomera": { state: "Queensland", coldest: "July", wettest: "February", stat: "mean" },
  // wangaratta (5.0 km, meteostat, mean, 1991-2020); Ort 154 m; PPL, 29808
  "wangaratta": { state: "Victoria", setting: "where the Ovens and King rivers meet, on the plain below Victoria's alpine country", signature: "the rivers draw cold air off the mountains on clear nights, so frosts and valley fog are common while the ranges above stay clearer", second: "the rain is a winter pattern and the summers are hot and dry, with the alps to the south-east taking several times the annual total", hottest: "January and February", coldest: "July", wettest: "June and July", driest: "April", stat: "mean" },
  // warrnambool (9.2 km, meteostat, mean, 1991-2020); Ort 20 m; PPL, 32894
  "warrnambool": { state: "Victoria", setting: "on the Shipwreck Coast where the Southern Ocean meets the south-west of Victoria", signature: "the ocean keeps the year narrow and the wind constant, and the winter fronts arrive here before they reach Melbourne", second: "the rain belongs to those winter fronts and the summers are comparatively dry, which is the reverse of the east coast's pattern", hottest: "January and February", coldest: "July", wettest: "July and August", driest: "January and February", stat: "mean" },
  // point cook (11.7 km, meteostat, mean, 1991-2020); Ort 25 m; PPLX, 50027
  "werribee": { state: "Victoria", setting: "on the Werribee River where the basalt plains run out to Port Phillip, half way to Geelong", signature: "this stretch of plain lies in the rain shadow of the ranges to the west, which is why the market gardens here run on irrigation rather than on rainfall", second: "the bay a few kilometres south keeps the frosts light, while the open ground inland lets a northerly cross the whole district unchecked", hottest: "January and February", coldest: "July", wettest: "November", driest: "March and July", stat: "mean" },
  // hume reservoir (10.3 km, meteostat, mean, 1991-2020); Ort 166 m; PPL, 38949
  "wodonga": { state: "Victoria", setting: "on the Victorian bank of the Murray, opposite Albury and below the Hume reservoir", signature: "the rain falls mostly in winter and the summers run hot and dry, which is the pattern of the inland south-east rather than of the coast", second: "cold air pools along the river on clear winter nights, so fog and frost are common on the flats while the hills above stay clear", hottest: "January and February", coldest: "July", wettest: "July and August", driest: "February and April", stat: "mean" },
  // viewbank (14.2 km, meteostat, mean, 1991-2020); Ort 200 m; PPLX, 24407
  "wollert": { state: "Victoria", hottest: "January and February", coldest: "June and July", wettest: "November", driest: "January and March", stat: "mean" },
  // bellambi (2.7 km, meteostat, mean, 1991-2020); Ort 25 m; PPLA2, 280153
  "wollongong": { state: "New South Wales", setting: "on a narrow coastal strip with the Illawarra Escarpment rising directly behind the suburbs", signature: "an easterly stream lifted by the escarpment turns ordinary coastal rain into some of the heaviest falls on this coast", second: "the strip between the cliff and the sea is narrow enough that the ocean holds the temperature steady all year, while the plateau above the escarpment runs markedly cooler", hottest: "January and February", coldest: "July", wettest: "February and March", driest: "May and September", stat: "mean" },
};

/** Facts for a slug, or `undefined` — the caller then leaves the paragraph out entirely. */
export function auCityFacts(slug: string | undefined): AuCityFacts | undefined {
  return slug ? AU_CITY_FACTS[slug.toLowerCase()] : undefined;
}

/** Every slug this table covers — for the guards and the coverage report. */
export const AU_CITY_KEYS: readonly string[] = Object.freeze(Object.keys(AU_CITY_FACTS));

/** The slugs that carry written prose, i.e. the ones a view paragraph exists for. */
export const AU_CITY_WRITTEN_KEYS: readonly string[] = Object.freeze(
  Object.keys(AU_CITY_FACTS).filter(
    (k) => AU_CITY_FACTS[k].setting && AU_CITY_FACTS[k].signature && AU_CITY_FACTS[k].second,
  ),
);
