// PER-PLACE FACTS FOR THE ENGLISH CAPITAL-CITY LAYER — the data half of capital-city-copy.
//
// THIS FILE IS THE SOURCE OF TRUTH. It was first written by a generator in a session scratchpad
// out of the derived months plus three JSON prose batches, and that scratchpad is gone — a
// session's scratchpad does not survive the session. So the header no longer points at files
// that exist: a new batch is added by editing THIS table, and the comment above each entry
// carries what the generator knew — the station, its distance, the reading path, the reference
// period and the gazetteer elevation — so a wrong month or a wrong rounding is visible in a diff
// instead of needing the generator back. Re-deriving a month means re-running the Meteostat
// walk described below, not reading it off a neighbour.
//
// ── WHICH FIELDS ARE DERIVED AND WHICH ARE WRITTEN ────────────────────────────────────────
//
// `hottest`, `coldest`, `wettest` and `driest` are DERIVED from Meteostat station data, read
// station by station with the rules the US campaign arrived at:
//
//   * the station must be in the SAME COUNTRY as the city — for an island or micro state the
//     nearest station is routinely across a border and in another climate;
//   * within 35 km, or the city's name standing as its own WORD in the station name and still
//     within 150 km. The word boundary matters: a substring test matched "port" inside
//     "Airport" and shipped four wrong months in the US corpus, and here it would have given
//     Norfolk Island a station 7,756 km away;
//   * candidates are walked nearest-first, because the station INVENTORY LIES. Vaduz and
//     Bratislava Ivanka both advertise 1961-1990 normals and both answer 404.
//
// Three reading paths, and the record says which one it was:
//
//   1. the published normals (tmax / tmin) — 134 places;
//   2. the monthly SERIES averaged over 1991-2020 where the normals carry no temperature at
//      all — 14 places. For 84 capitals, among them Amman, Havana, Dhaka, Baghdad and Harare,
//      every tmin and tmax cell of the normals is empty in every reference period while the
//      series is complete. A gap in one product is not a gap in the data;
//   3. the MEAN monthly temperature from that series, where neither of the above has a daily
//      extreme — 20 places. This is a different statistic and `stat: "mean"` says so, because
//      the copy must not call a monthly mean an average daily maximum.
//
// A month is only named when all twelve months carry the field AND the extreme stands clear of
// a tolerance band — 0.8 K for temperature, a tenth of the annual span for rain. Where three or
// more months sit inside the band there is NO such month, and that is the measurement rather
// than a gap: Singapore, Mexico City and Rio de Janeiro have no coldest month that the next
// thirty years would not move. For precipitation the band is refused outright below 250 mm a
// year, because Cairo's normals put its maximum in March at a couple of millimetres — inside
// the gauge's own error.
//
// `setting`, `signature` and `second` are WRITTEN per city and only exist for the places a
// campaign batch has covered. Form rules the templates depend on:
//
//   * `setting` is a prepositional phrase with NO city name, lower case, no final stop:
//     "on the Nile where the river begins to open into its delta".
//   * `signature` and `second` are complete main clauses with NO city name, lower case, no
//     final stop. The templates supply the stop and, where one opens a sentence, the capital —
//     hence the {Signature} / {Second} placeholders beside the small ones.
//   * NO field may contain the bare city name. The caller interpolates the localized name; a
//     name baked in here would survive into the German or Japanese page of the same city.
//   * `second` must address a DIFFERENT aspect from `signature`, so that two views of one city
//     do not say the same thing twice.
//
// The comment above each entry carries the station, its distance and the reading path, so a
// wrong month is visible in a diff instead of being buried in a number.

/** What a capital brings to the English view paragraph, the title and the FAQ. */
export interface CapitalCityFacts {
  /** ISO-3166 alpha-2, so the copy can name the country without a second lookup. */
  cc: string;
  /** Prepositional phrase, no city name, lower case, no final stop. */
  setting?: string;
  /** Complete main clause, no city name, lower case, no final stop. */
  signature?: string;
  /** A second clause on a different aspect, so views do not repeat each other. */
  second?: string;
  /** Hottest month, "July" or "July and August" for a two-month tie. Absent where the station
   *  data names none — on an equatorial plateau that is the measurement, not a gap. */
  hottest?: string;
  /** Coldest month, same shape. */
  coldest?: string;
  /** Wettest month. Absent below 250 mm a year, where the ranking of months is noise. */
  wettest?: string;
  /** Driest month, same shape. */
  driest?: string;
  /** Which statistic the two temperature months are read off: "extremes" = the average daily
   *  maximum and the average overnight minimum; "mean" = the average monthly temperature. The
   *  FAQ wording differs between the two and must not be swapped. */
  stat?: "extremes" | "mean";
}

/** Keyed by `<cc>/<canonical slug>` in lower case — the DB's canonical URL slug, the same key
 *  space as city-desc-overrides, verified against that corpus before a batch is merged. */
const FACTS: Record<string, CapitalCityFacts> = {
  // no station with usable normals or series inside the rule, 1037 m
  "ad/andorra-la-vella": { cc: "AD" },
  // Abu Dhabi International Airport (25.7 km), normals 1991-2020, 6 m
  "ae/abu-dhabi": { cc: "AE", setting: "on a low island at the edge of the Gulf, with desert beginning a few kilometres inland", signature: "the Gulf is shallow and warms through the summer, which loads the air with moisture and makes the hot months feel far heavier than the thermometer suggests", second: "a sea breeze turns in most afternoons and brings humidity rather than relief, while the desert a short way inland stays dry", hottest: "July and August", coldest: "January", stat: "extremes" },
  // Dubai International Airport (19.4 km), normals 1991-2020, 24 m
  "ae/dubai": { cc: "AE", setting: "along a tidal creek on the southern shore of the Gulf, with dunes close behind the built-up strip", signature: "the water offshore is warm and shallow, so humidity rather than air temperature is what makes the summer afternoons hard going", second: "the shamal out of the north-west can raise dust over the whole coast and is the main thing that interrupts an otherwise settled sky", hottest: "July and August", coldest: "January", stat: "extremes" },
  // Kabul Airport (12 km), monthly 1991-2020, 1798 m
  "af/kabul": { cc: "AF", setting: "in a narrow valley at around eighteen hundred metres, ringed by the ridges of the Hindu Kush", signature: "the altitude turns the latitude on its head: the summers are hot but dry and the winters bring real snow, with a day-to-night swing that stays wide all year", second: "most of the year's water arrives as winter and spring snow in the mountains above rather than as rain on the city, and the melt is what the valley lives on", hottest: "July", coldest: "January", wettest: "March", stat: "mean" },
  // Coolidge Field, Antigua Aux. Afb (6.4 km), normals null, 12 m — names no month
  "ag/saint-johns": { cc: "AG", setting: "on a deep natural harbour on the north side of a low island in the Leeward chain", signature: "the island is low and has no mountains to wring rain out of the trade wind, which makes it one of the driest in the eastern Caribbean", second: "the harbour is enclosed enough to have served as a naval base, and the same shelter keeps the sea breeze gentler here than on the Atlantic shore" },
  // no station with usable normals or series inside the rule, 19 m
  "ai/the-valley": { cc: "AI", setting: "in the middle of a flat coral island at the northern end of the Leeward chain", signature: "there is no relief at all to lift the trade wind, so what rain falls comes from systems passing offshore rather than from the island itself", second: "the sea is never more than a couple of kilometres away in any direction, which holds the night temperature up and keeps the daily range narrow" },
  // Tirana (3 km), normals 1961-1990, 113 m
  "al/tirana": { cc: "AL", hottest: "July and August", coldest: "January and February", wettest: "November", driest: "July and August", stat: "extremes" },
  // Yerevan (6.3 km), normals 1991-2020, 1002 m
  "am/yerevan": { cc: "AM", hottest: "July and August", coldest: "January", wettest: "April", driest: "August", stat: "extremes" },
  // Luanda (1.5 km), normals 1971-2000, 73 m
  "ao/luanda": { cc: "AO", setting: "on a bay on the Atlantic coast, where the cold Benguela Current runs offshore", signature: "that cold current suppresses the rain, so this tropical coast is far drier than its latitude implies and the cool season brings fog rather than showers", second: "the wet months are the warm ones and the rain arrives as short heavy bursts, which the flat coastal ground drains slowly", wettest: "April" },
  // Aeroparque Bs. As. Aerodrome (6.3 km), normals 1991-2020, 31 m
  "ar/buenos-aires": { cc: "AR", setting: "on the Río de la Plata, on flat pampas with no relief in any direction", signature: "the pampero, a cold front out of the south-west, is what breaks the humid heat of summer, and it usually arrives with a line of storms", second: "the river is wide enough to be felt and shallow enough not to moderate much, so the air stays humid while the temperature still swings", hottest: "January", coldest: "July", wettest: "January", stat: "extremes" },
  // no station with usable normals or series inside the rule, 144 m
  "as/pago-pago": { cc: "AS", setting: "at the head of a deep harbour that is a drowned volcanic crater, under a steep ridge", signature: "the ridge above the harbour forces the trade wind upward so sharply that the water below it is among the rainiest anywhere", second: "the crater walls shelter the water almost completely, so the air over the harbour can feel still while the ridge above is in cloud" },
  // Wien / Hohe Warte (4.6 km), normals 1991-2020, 193 m
  "at/vienna": { cc: "AT", setting: "where the Danube leaves the gap between the Alps and the Carpathians", signature: "that gap funnels the wind, and the city sits on the boundary between Atlantic air from the west and dry continental air from the east", second: "the heaviest rain falls in the warm half of the year, when moist air is lifted over the wooded hills along the western edge", hottest: "July and August", coldest: "January", wettest: "May and July", stat: "extremes" },
  // Canberra (6.8 km), normals 1991-2020, 571 m
  "au/canberra": { cc: "AU", setting: "on an inland tableland at around six hundred metres, east of the Brindabella Range", signature: "the altitude and the distance from the coast give frosty winter nights and hot dry summer afternoons, both sharper than anything the coastal cities see", second: "the air is dry enough for the day-to-night swing to be wide in every season, so a hot afternoon still gives way to a cool evening", hottest: "January", coldest: "July and August", wettest: "November", driest: "April and May", stat: "extremes" },
  // Sydney Airport (3.6 km), normals 1991-2020, 58 m
  "au/sydney": { cc: "AU", setting: "around a drowned river valley on the Pacific coast, with the Blue Mountains well inland", signature: "a sea breeze turns in on most summer afternoons and takes several degrees off the coastal suburbs while the western ones stay hot", second: "the easterly troughs of autumn and winter deliver the heaviest falls, which is why the wettest part of the year here is not the warmest", hottest: "January and February", coldest: "July and August", wettest: "February and June", driest: "September and October", stat: "extremes" },
  // no station with usable normals or series inside the rule, 22 m
  "aw/oranjestad": { cc: "AW", setting: "on the leeward coast of a flat island a short way off the Venezuelan shore", signature: "the island lies south of the belt the Atlantic hurricanes track through, and the trade wind crosses it with little interruption all year", second: "the rainfall is low enough for cactus and divi-divi to be the natural cover, and most of what comes falls in the last months of the year" },
  // no station with usable normals or series inside the rule, 11 m
  "ax/mariehamn": { cc: "AX" },
  // Mashtaga (19.6 km), normals 1991-2020, -23 m
  "az/baku": { cc: "AZ", setting: "on a peninsula on the western shore of the Caspian, about twenty metres below sea level", signature: "wind is the defining feature here, and a strong northerly off the open water can drop the feel of a day far below what the thermometer reads", second: "the Caspian moderates the winters and the surrounding semi-desert keeps the rainfall low, so the year is windy and dry rather than wet and mild", hottest: "July and August", coldest: "January and February", wettest: "November", stat: "extremes" },
  // Sarajevo-Bejelave (6.5 km), normals 1991-2020, 509 m
  "ba/sarajevo": { cc: "BA", hottest: "July and August", coldest: "January", stat: "extremes" },
  // Grantley Adams (15.5 km), normals 1991-2020, 10 m
  "bb/bridgetown": { cc: "BB", setting: "on Carlisle Bay on the sheltered west coast of the easternmost island in the Antilles", signature: "the island stands out into the Atlantic ahead of the rest of the chain, so the trade wind arrives off open ocean and blows steady and clean", second: "the land rises only gently inland, which gives the western coast a dry lee that the windward side never gets", wettest: "October and November", driest: "February and March" },
  // Dhaka (6.7 km), monthly 1991-2020, 23 m
  "bd/dhaka": { cc: "BD", setting: "on the flat deltaic plain of the Buriganga, a few metres above sea level", signature: "the year is cut in two by the monsoon, and the pre-monsoon weeks bring the most violent weather of all — the nor'wester squalls that build over the plain", second: "the ground is so low and so flat that the rivers rise across the whole delta rather than in one channel, which is why a wet season is measured in water levels and not only in millimetres", coldest: "January", wettest: "July", stat: "mean" },
  // Uccle (5.6 km), monthly 1991-2020, 28 m
  "be/brussels": { cc: "BE", setting: "in the valley of the Senne, on low ground between the North Sea coast and the Ardennes", signature: "systems off the Atlantic cross with nothing to slow them, so the weather changes quickly and no season has a monopoly on rain", second: "the city lies close enough to the sea for its winters to stay mild and far enough inland for a summer afternoon to build real heat", hottest: "July and August", wettest: "August and December", driest: "April", stat: "extremes" },
  // Ouagadougou (2.6 km), normals 1991-2020, 299 m
  "bf/ouagadougou": { cc: "BF", setting: "on the flat central plateau of the West African Sahel", signature: "the year has one rainy season and one long dry one, and the fiercest heat falls in the weeks before the rain rather than during it", second: "the harmattan dominates the dry months with dust and a very wide day-to-night spread, while the humid monsoon narrows that spread sharply", hottest: "March and April", coldest: "January and December", wettest: "July and August", stat: "extremes" },
  // Sofia Observ. (7.2 km), normals 1991-2020, 562 m
  "bg/sofia": { cc: "BG", setting: "in a high basin at around five hundred and fifty metres, with Vitosha rising on its southern edge", signature: "the basin holds cold air in winter and traps whatever is in it, so the valley floor can sit under an inversion while the mountain above is clear", second: "the mountain on the doorstep makes the local contrast steep: a thousand metres of height difference lies within sight of the centre", hottest: "July and August", coldest: "January", wettest: "May and June", stat: "extremes" },
  // Bahrain International Airport (7.7 km), normals 1991-2020, 12 m
  "bh/manama": { cc: "BH", hottest: "July and August", coldest: "January", stat: "extremes" },
  // no station with usable normals or series inside the rule, 1684 m
  "bi/gitega": { cc: "BI", setting: "in the hills at the geographic centre of Burundi, on the country's central plateau", signature: "the plateau stands most of a kilometre above the Rift valley floor to the west, so the lake shore and these hills are several degrees apart in every month", second: "the year is cut by rain rather than by temperature, into a long wet season and a dry one of clear bright days and sharply cool nights" },
  // Cotonou (29.3 km), normals 1991-2020, 20 m
  "bj/porto-novo": { cc: "BJ", setting: "on the north shore of a coastal lagoon, behind the sand bar that closes it off from the sea", signature: "the rains come in two seasons with a short dry break in the middle of the wet half, which is a pattern this coast has and the interior does not", second: "the lagoon behind the town is brackish and shallow, and the air over it stays humid even through the dry months", wettest: "June" },
  // Bermuda (12.3 km), monthly 1991-2020, 22 m
  "bm/hamilton": { cc: "BM", setting: "on a hook-shaped harbour in a chain of limestone islands far out in the North Atlantic", signature: "the Gulf Stream passes to the west and keeps the winters mild for a latitude level with the Carolinas", second: "there are no rivers and no streams on the islands, so the fresh water comes from rain caught on roofs and held in tanks", hottest: "July and August", wettest: "August", driest: "April and May", stat: "extremes" },
  // Brunei Airport (4.8 km), normals 1991-2020, 10 m
  "bn/bandar-seri-begawan": { cc: "BN", wettest: "December", driest: "March" },
  // Sucre (4.3 km), monthly 1991-2020, 2798 m
  "bo/sucre": { cc: "BO", coldest: "June and July", wettest: "January and February", stat: "mean" },
  // Brasilia (0.6 km), normals 1991-2020, 1136 m
  "br/brasilia": { cc: "BR", setting: "on the cerrado plateau at around eleven hundred metres, far from any coast", signature: "the year splits cleanly into a wet half and a dry one, and the dry half is dry enough for the humidity to fall to levels unusual in the tropics", second: "the altitude keeps the afternoons from reaching what the lowland interior reaches, and the nights of the dry season are the coolest of the year", hottest: "September and October", coldest: "June and July", wettest: "November and December", stat: "extremes" },
  // Rio De Janeiro (2 km), normals 1981-2010, 12 m
  "br/rio-de-janeiro": { cc: "BR", setting: "between granite peaks and the Atlantic on the western shore of Guanabara Bay", signature: "peaks rise straight out of the built-up area and force the moist sea air upward, so one district can be under a downpour while another stays dry", second: "the heavy rain belongs to the southern summer and often arrives as an afternoon storm built over the hills behind the beaches", wettest: "December", driest: "August" },
  // Sao Paulo (5.6 km), monthly 1991-2020, 769 m
  "br/sao-paulo": { cc: "BR", setting: "on a plateau around seven hundred and seventy metres up, behind the coastal escarpment", signature: "the altitude takes the edge off the tropical latitude, so the nights are cool for the tropics and a cold front from the south can drop the temperature within hours", second: "the escarpment between the city and the sea lifts the moist coastal air, which is why the summer afternoons so often end in a downpour", coldest: "June and July", wettest: "January", driest: "August", stat: "mean" },
  // Nassau Airport (12.5 km), monthly 1991-2020, 5 m
  "bs/nassau": { cc: "BS", setting: "on the north shore of a long low island at the edge of the Bahama Banks", signature: "the water on the banks around is shallow and warms quickly, which lifts the humidity through the summer and keeps the winter nights mild", second: "the islands are limestone and nearly flat, so heavy rain drains straight down into the rock instead of running off", coldest: "January and February", wettest: "June and August", stat: "mean" },
  // no station with usable normals or series inside the rule, 2307 m
  "bt/thimphu": { cc: "BT" },
  // Gaborone (1.6 km), normals 1981-2010, 1011 m
  "bw/gaborone": { cc: "BW", setting: "in a valley on the eastern edge of Botswana, at the margin of the Kalahari", signature: "the Kalahari to the west is semi-desert and the air that crosses it is dry, which gives the city clear skies and a wide day-to-night swing", second: "the rain comes in the southern summer as thunderstorms, and a dry year here means a dam standing visibly lower rather than a month without a shower", wettest: "January and November" },
  // Minsk (5.7 km), normals 1991-2020, 222 m
  "by/minsk": { cc: "BY", setting: "on a low morainic upland in the middle of the East European Plain", signature: "the city sits between maritime and continental influence, so a winter month can bring Atlantic thaw or a hard eastern frost and often both", second: "the rain is concentrated in the warm half of the year and falls mostly as showers, while the winter precipitation arrives as a long-lasting snow cover", hottest: "July and August", coldest: "January and February", wettest: "July", stat: "extremes" },
  // no station with usable normals or series inside the rule, 56 m
  "bz/belmopan": { cc: "BZ", setting: "inland on the Belize River, back from the Caribbean coast", signature: "the move inland was itself a weather decision, made after a hurricane flattened the coastal capital it replaced", second: "being off the shoreline takes the edge off the sea humidity and gives a wider day-to-night swing than the coast has" },
  // Ottawa CDA RCS (3.9 km), normals 1991-2020, 71 m
  "ca/ottawa": { cc: "CA", setting: "where the Rideau meets the Ottawa River, inland on the edge of the Canadian Shield", signature: "the distance from any ocean gives one of the widest annual ranges of any capital — deep cold in winter and humid heat in summer", second: "the rivers freeze over and the snow cover holds for months, and a continuous snowpack keeps the air above it colder than bare ground would", hottest: "July", coldest: "January and February", wettest: "August and October", driest: "February and March", stat: "extremes" },
  // Kinshasa / N'Djili (14.6 km), normals 1991-2020, 281 m
  "cd/kinshasa": { cc: "CD", setting: "on the south bank of the Congo where the river widens into the Pool Malebo, just south of the equator", signature: "the temperature hardly moves across the year and the rain is what marks the seasons, with a long wet half and a cooler dry one", second: "the river itself is wide enough here to behave like a lake, and the air above it stays humid even in the drier months", wettest: "November" },
  // Bangui (6 km), normals 1991-2020, 351 m
  "cf/bangui": { cc: "CF", setting: "on the north bank of the Ubangi, where the forest of the Congo basin gives way to savanna", signature: "the city sits on that boundary, so the forest to the south keeps the air humid while the savanna to the north supplies the dry season", second: "the river is wide and its level rises and falls by metres with the rains far upstream, on a rhythm the daily weather does not show", coldest: "January and December", wettest: "July and August", stat: "extremes" },
  // Brazzaville / Maya-Maya (4.1 km), normals 1991-2020, 284 m
  "cg/brazzaville": { cc: "CG", setting: "on the north bank of the Congo at the Pool Malebo, a few degrees south of the equator", signature: "the hottest weeks come at the end of the long rains rather than in the dry season, because the dry season here is also the cloudy and cooler one", second: "the dry season here brings weeks of low grey cloud with very little rain in it, which is not what a tropical dry season is usually imagined to be", hottest: "March and April", coldest: "July and August", wettest: "November", stat: "extremes" },
  // no station with usable normals or series inside the rule, 549 m
  "ch/bern": { cc: "CH", setting: "in a loop of the Aare, on a terrace between the Jura and the Alps", signature: "the Alpine wall to the south is the dominant feature: it blocks much of the Mediterranean air and returns it as the föhn, a warm dry downslope wind", second: "the plateau collects fog in the cool half of the year, and a layer that sits over the lowland can leave the mountains above it in full sun" },
  // Yamoussoukro (12 km), monthly 1991-2020, 214 m
  "ci/yamoussoukro": { cc: "CI", setting: "on the savanna of central Ivory Coast, inland from the forest belt", signature: "the move inland from the coast put the city in the transition zone, where the two rainy seasons of the south merge into the one of the north", second: "the harmattan reaches this far in the dry months and brings a haze that cuts the visibility without cooling the air", hottest: "February and March", wettest: "May and June", driest: "January and December", stat: "mean" },
  // Rarotonga (4.4 km), normals 1991-2020, 7 m
  "ck/avarua": { cc: "CK", setting: "on the north coast of a volcanic island ringed by a reef", signature: "the peaks rise steeply inland and divide the rain between the windward and leeward coasts within a few kilometres", second: "the cyclone season belongs to the southern summer, which is the same half of the year that brings most of the rain", wettest: "January and April" },
  // Santiago Q. Normal (4.2 km), normals 1991-2020, 556 m
  "cl/santiago": { cc: "CL", setting: "in a basin between the Andes and the coastal range, about five hundred and fifty metres up", signature: "two mountain walls enclose the valley, which is what keeps the air still and lets whatever is in it accumulate", second: "the rain falls almost entirely in the southern winter and reaches the city as fronts that have already crossed the coastal range", hottest: "January and December", coldest: "June and July", wettest: "June", stat: "extremes" },
  // Yaounde (3.7 km), normals 1971-2000, 726 m
  "cm/yaounde": { cc: "CM", setting: "across seven hills in the forest zone of southern Cameroon, around seven hundred metres up", signature: "the hills and the height make this markedly cooler than the coast at Douala, which lies at sea level a short distance south-west", second: "the year has two rainy seasons separated by a short drier spell, and the heavier of the two falls in the autumn", wettest: "October" },
  // Beijing (10.1 km), normals 1991-2020, 49 m
  "cn/beijing": { cc: "CN", hottest: "July", coldest: "January", wettest: "July", stat: "extremes" },
  // no station with usable normals or series inside the rule, 2582 m
  "co/bogota": { cc: "CO", setting: "on a high plateau in the Eastern Cordillera, around two thousand six hundred metres up", signature: "the altitude is the whole climate: close to the equator, yet the afternoons stay cool and the nights are genuinely cold the year round", second: "the rain comes in two wet seasons rather than one, following the sun across the equator twice, and a dry month here is a matter of degree rather than of drought" },
  // Juan Santamaria (16.2 km), monthly 1991-2020, 1133 m
  "cr/san-jose": { cc: "CR", setting: "in the Central Valley at around eleven hundred metres, between two volcanic ranges", signature: "the altitude turns a tropical latitude into a mild one, and the ranges on either side decide which slope the rain falls on", second: "the year divides into a dry season and a wet one, and through the wet half the rain arrives almost daily in the afternoon", hottest: "March and April", wettest: "September and October", stat: "extremes" },
  // Casa Blanca, La Habana (5 km), monthly 1991-2020, 41 m
  "cu/havana": { cc: "CU", setting: "on the north-west coast of Cuba, around a deep natural harbour", signature: "the trade wind reaches the north coast all year and is what keeps the summer bearable, while the winter brings occasional cold fronts down from the north", second: "the wet half of the year is the warm one, and its rain comes largely as afternoon thunderstorms built over the island", coldest: "January and February", wettest: "September", driest: "March", stat: "mean" },
  // no station with usable normals or series inside the rule, 18 m
  "cv/praia": { cc: "CV", setting: "on the south coast of Santiago, on a plateau above the harbour", signature: "the islands lie in the path of the harmattan rather than of the monsoon, which makes them far drier than the African coast at the same latitude", second: "the rain arrives in a short late-summer season and fails often enough that drought is part of the archipelago's history" },
  // Hato Airport, Curacao (12.3 km), monthly 1991-2020, 1 m
  "cw/willemstad": { cc: "CW", setting: "around a narrow inlet on the south coast of an island off the Venezuelan shore", signature: "cool water upwelling along this coast holds the sea surface below what the latitude suggests, which suppresses the showers and leaves the island dry", second: "the inlet is deep enough for ocean ships and narrow enough to be bridged, and the afternoon breeze funnels along it", hottest: "August and September", wettest: "November", stat: "extremes" },
  // no station with usable normals or series inside the rule, 155 m
  "cy/nicosia": { cc: "CY" },
  // Praha-Libus (8.2 km), normals 1991-2020, 202 m
  "cz/prague": { cc: "CZ", setting: "in a bend of the Vltava, in a basin cut below the surrounding plateau", signature: "the valley collects cold air on a clear winter night, so the riverside streets can sit several degrees below the ridges above them", second: "the mountains along the western border take much of the Atlantic rain, which leaves the basin in a partial rain shadow", hottest: "July and August", coldest: "January", stat: "extremes" },
  // Berlin / Alexanderplatz (0.9 km), normals 1991-2020, 43 m
  "de/berlin": { cc: "DE", setting: "on the sandy plain of the North German Lowland, on the Spree", signature: "the city lies where maritime and continental air meet, so the same month can bring Atlantic mildness one year and a cold eastern block the next", second: "the summer rain falls mostly out of thunderstorms, which is why the wettest month of the year here is a warm one rather than a winter one", hottest: "July and August", coldest: "January", wettest: "July", driest: "April", stat: "extremes" },
  // München (1.9 km), normals 1991-2020, 524 m
  "de/munich": { cc: "DE", setting: "on a gravel plain at around five hundred and twenty metres, with the Alps visible to the south", signature: "the föhn is the feature that sets this place apart: a warm dry downslope wind off the Alps that can lift the temperature sharply and make the mountains look close enough to touch", second: "the altitude and the proximity of the Alps give more summer thunderstorms and a longer-lying snow cover than the rest of the country at the same latitude", hottest: "July and August", coldest: "January and February", driest: "January and February", stat: "extremes" },
  // Djibouti (4.4 km), normals 1981-2010, 6 m
  "dj/djibouti": { cc: "DJ", setting: "on the Gulf of Tadjoura, where the Red Sea opens into the Gulf of Aden", signature: "the surrounding land is volcanic desert well below sea level in places, and the summer here is among the hottest any capital endures", second: "the rainfall is so small that it is counted in a handful of days a year, and what falls comes in the cool season in short violent bursts", wettest: "April", driest: "June and September" },
  // Koebenhavn / Landbohoejskolen (2.2 km), normals 1991-2020, 14 m
  "dk/copenhagen": { cc: "DK", setting: "on the Øresund, the strait between the Baltic and the Kattegat", signature: "the surrounding water keeps the winters mild for the latitude and the summers modest, so the yearly range is narrower than the map suggests", second: "wind is the constant, and an onshore breeze over cold water can take several degrees off what the thermometer reads", hottest: "July and August", coldest: "January and February", wettest: "August", stat: "extremes" },
  // no station with usable normals or series inside the rule, 11 m
  "dm/roseau": { cc: "DM", setting: "on a narrow shelf between the sea and the mountains on the leeward side of a steep volcanic island", signature: "the island's spine rises high enough to wring the trade wind dry, which makes its interior one of the wettest places in the Caribbean", second: "the mountains behind leave the western shore in a rain shadow, so the town is markedly drier than the forest a few kilometres uphill" },
  // Santo Domingo (4.4 km), normals 1991-2020, 24 m
  "do/santo-domingo": { cc: "DO", setting: "on the south coast of Hispaniola at the mouth of the Ozama", signature: "the trade wind blows across the island all year and keeps the coast from getting as hot as the interior valleys", second: "the rainfall is spread over most of the year rather than gathered into one monsoon, and the heaviest falls belong to the hurricane season", wettest: "August" },
  // Alger Port (4 km), normals 1991-2020, 113 m
  "dz/algiers": { cc: "DZ", setting: "on hills above a bay on the Mediterranean, with the Atlas ranges inland", signature: "the sea moderates the coast while the mountains behind cut it off from the Sahara, and the sirocco is what happens when that barrier is overtopped", second: "the rain belongs almost entirely to the cool months and arrives on westerly systems, leaving the summer reliably dry", hottest: "July and August", coldest: "January and February", wettest: "November", stat: "extremes" },
  // Inaquito / Hacienda Merizalde (8.4 km), normals 1981-2010, 2854 m
  "ec/quito": { cc: "EC", setting: "in a narrow Andean valley at around two thousand eight hundred and fifty metres, almost exactly on the equator", signature: "being on the equator at this height gives one length of day all year and one temperature all year, so a season here is a matter of rain and not of warmth", second: "the thin air makes the sun fierce and the shade cold at the same moment, and a passing cloud is felt immediately", wettest: "March and April" },
  // Tallin / Harku (11.3 km), normals 1991-2020, 12 m
  "ee/tallinn": { cc: "EE", hottest: "July", coldest: "February", stat: "extremes" },
  // Cairo International Airport (16.5 km), monthly 1991-2020, 23 m
  "eg/cairo": { cc: "EG", setting: "on the Nile where the river begins to open into its delta, with desert on both banks", signature: "the desert on either side lets the nights fall a long way below the afternoons, and the air that moves over the city carries dust rather than moisture", second: "in spring the khamsin blows up out of the south and can raise the temperature and the dust together within a few hours", hottest: "July and August", coldest: "January", stat: "mean" },
  // no station with usable normals or series inside the rule, 2334 m
  "er/asmara": { cc: "ER", setting: "on the edge of the escarpment at around two thousand three hundred metres, above the Red Sea coast", signature: "the ground falls away by more than two kilometres between here and the coast, and the shore below is one of the hottest inhabited places on earth while the plateau stays temperate", second: "the rain arrives in a short summer season carried up the escarpment, and the rest of the year is dry and bright" },
  // Barcelona / Aeropuerto (14 km), monthly 1991-2020, 47 m
  "es/barcelona": { cc: "ES", setting: "on a coastal plain between the Collserola ridge and the Mediterranean", signature: "the ridge behind the city shelters it from the north, and the sea in front keeps the winters mild and the summer nights warm", second: "the heaviest rain belongs to autumn, when the sea is still warm and a cold upper disturbance can turn that warmth into a few hours of violent downpour", hottest: "July and August", wettest: "September and October", stat: "extremes" },
  // Madrid (1.6 km), monthly 1991-2020, 665 m
  "es/madrid": { cc: "ES", setting: "on the Meseta, the high plateau at the centre of the Iberian Peninsula, with the Sierra de Guadarrama to the north-west", signature: "the altitude and the distance from any sea give the day-to-night swing of a continental climate", second: "the sierra stands in the way of Atlantic air on its way in, and that is what dries the summers out so completely", hottest: "July and August", wettest: "October", driest: "July and August", stat: "extremes" },
  // Addis Ababa (7.4 km), normals 1991-2020, 2405 m
  "et/addis-ababa": { cc: "ET", setting: "on the western escarpment of the Ethiopian highlands, between two and two and a half thousand metres up", signature: "the altitude cancels the equatorial latitude: afternoons are mild rather than hot and the nights are genuinely cool all year", second: "the year is divided by rain rather than by temperature, into a long wet season and a dry one with bright, sharply cool nights", coldest: "November and December", wettest: "August", stat: "extremes" },
  // Helsinki Kaisaniemi / Harju (1.7 km), normals 1991-2020, 26 m
  "fi/helsinki": { cc: "FI", setting: "on a granite peninsula on the northern shore of the Gulf of Finland", signature: "the sea freezes in a hard winter and that changes the weather itself: open water moderates the air, ice does not, so late winter can run colder than early winter", second: "the swing in day length is extreme, from a few hours of low sun at midwinter to nights that never fully darken in June", hottest: "July", coldest: "February", wettest: "August", driest: "March and April", stat: "extremes" },
  // Nausori (17.8 km), normals 1991-2020
  "fj/suva": { cc: "FJ", setting: "on a peninsula on the wet south-eastern side of Viti Levu", signature: "the trade wind reaches this coast first and the mountains behind lift it, which makes the city far wetter than the leeward side of the same island", second: "the drier season is cooler and clearer, and it is the half of the year when the trade wind blows steadiest", coldest: "July and August", driest: "July and August", stat: "extremes" },
  // no station with usable normals or series inside the rule, 28 m
  "fk/stanley": { cc: "FK" },
  // Pohnpei Island, Pohnpei Int. Airp. (7.8 km), normals 1991-2020, 92 m
  "fm/palikir": { cc: "FM", setting: "in a valley on Pohnpei, a high volcanic island a few degrees north of the equator", signature: "the trade wind runs straight into steep forested slopes here, which makes the island's interior among the wettest places on earth", second: "there is no dry season worth the name, only months that are wetter than the others", wettest: "May", driest: "February" },
  // no station with usable normals or series inside the rule, 1 m
  "fo/torshavn": { cc: "FO" },
  // Paris-Montsouris (4.2 km), normals 1991-2020, 42 m
  "fr/paris": { cc: "FR", setting: "in a broad basin on the Seine, with no coast and no range near enough to shelter it", signature: "weather arrives from the Atlantic with nothing in the way, which is why a settled week can turn inside a day", second: "the rain is spread across the whole year rather than gathered into a season, so no month here is reliably dry", hottest: "July and August", coldest: "January and February", wettest: "May", driest: "February and March", stat: "extremes" },
  // Libreville (7.6 km), monthly 1991-2020, 8 m
  "ga/libreville": { cc: "GA", setting: "on the north shore of the Gabon estuary, almost exactly on the equator", signature: "the long dry season falls in the middle of the year and is the coolest and cloudiest part of it, which on the equator is the opposite of what the word suggests", second: "cool water offshore suppresses the rain for months in the middle of the year, and when it retreats the rains return with the heat", coldest: "July and August", wettest: "October and November", stat: "mean" },
  // London Heathrow Airport (22.6 km), monthly 1991-2020, 25 m
  "gb/london": { cc: "GB", setting: "low in the Thames basin, inland but open to the sea down the estuary", signature: "the city stands far enough from the coast for the sea's hand to be weak and close enough for Atlantic fronts to arrive undiminished", second: "the built-up centre holds the day's warmth after dark and regularly stays several degrees above the countryside around it", hottest: "July and August", wettest: "October and November", driest: "March", stat: "extremes" },
  // no station with usable normals or series inside the rule, 26 m
  "gd/saint-georges": { cc: "GD", setting: "around a horseshoe harbour that is the flooded crater of an old volcano, near the southern end of the chain", signature: "the island lies close to the southern limit of the hurricane belt, so the storms that define the season further north pass it in most years", second: "the hills behind rise steeply enough to turn the trade wind upward, which is why the rain is heaviest a short way inland" },
  // Tbilisi (9.7 km), normals 1991-2020, 433 m
  "ge/tbilisi": { cc: "GE", hottest: "July and August", coldest: "January and February", wettest: "June", driest: "January", stat: "extremes" },
  // Cayenne / Rochambeau (12.2 km), normals 1991-2020, 7 m
  "gf/cayenne": { cc: "GF", wettest: "May", driest: "September and October" },
  // no station with usable normals or series inside the rule, 10 m
  "gg/saint-peter-port": { cc: "GG" },
  // Accra (5.9 km), normals 1991-2020, 33 m
  "gh/accra": { cc: "GH", setting: "on a low coastal plain on the Gulf of Guinea", signature: "the shoreline runs along the monsoon flow rather than across it, so the moist air passes the coast instead of being lifted over it — which leaves this stretch drier than the forest a short way inland", second: "the rain comes in two seasons rather than one, and the gap between them is the driest and least humid part of the year", wettest: "June" },
  // Gibraltar (0.6 km), normals 1991-2020, 11 m
  "gi/gibraltar": { cc: "GI", hottest: "July and August", coldest: "January and February", wettest: "December", stat: "extremes" },
  // Godthaab / Nuuk (2.3 km), normals 1991-2020, 1 m
  "gl/nuuk": { cc: "GL", setting: "at the mouth of a long fjord system on the south-west coast of Greenland", signature: "the open water of the Davis Strait keeps the winters milder than the latitude implies, while the ice sheet inland supplies the cold whenever the wind turns off it", second: "the sun does not set for weeks around midsummer and barely clears the horizon at midwinter, and the day length shapes the year more than the temperature does", hottest: "July", coldest: "February", wettest: "November", stat: "extremes" },
  // Banjul / Yundum (26.6 km), monthly 1991-2020, 5 m
  "gm/banjul": { cc: "GM", setting: "on an island at the mouth of the Gambia, with the river opening out behind it", signature: "the river is wide and tidal for a long way inland, and the sea air follows it, which keeps the coast cooler than the country upstream", second: "there is one rainy season and it is short, so the dry months run long and the harmattan reaches the coast through them", coldest: "January", wettest: "August", stat: "mean" },
  // Conakry / Gbessia (7.4 km), normals 1981-2010, 13 m
  "gn/conakry": { cc: "GN", setting: "on a peninsula and offshore islands on the Atlantic coast of West Africa", signature: "the coast here faces the monsoon flow squarely, which makes it one of the wettest stretches of the continent during the rainy months", second: "the dry season is governed by the harmattan and the wet one by a south-westerly off the ocean, and the two could hardly be more different", wettest: "July and August" },
  // Athens / Athenai / Pláka (2.1 km), normals 1991-2020, 84 m
  "gr/athens": { cc: "GR", setting: "on a plain ringed by mountains and open to the Saronic Gulf on one side", signature: "the ring of mountains holds the heat in through summer and keeps the rain-bearing winds out", second: "the meltemi, the northerly of the Aegean summer, reaches the plain and is most of the relief the hot months have to offer", hottest: "July and August", coldest: "January and February", wettest: "December", stat: "extremes" },
  // Guatemala Observa-Torio Nacional (6.4 km), normals 1981-2010, 1508 m
  "gt/guatemala-city": { cc: "GT", setting: "in a highland valley at around fifteen hundred metres, ringed by volcanoes", signature: "the altitude gives a mild year at a tropical latitude, with warm days and cool nights in every month", second: "the rains have a mid-season lull, a stretch of drier weeks in the middle of the wet half that growers plan around", wettest: "June and September" },
  // Agana, Guam International Airport (5.6 km), normals 1991-2020, 5 m
  "gu/hagatna": { cc: "GU", setting: "on a narrow coastal plain below a limestone terrace on the west side of Guam", signature: "the island sits in the part of the Pacific where typhoons form, and the wet half of the year is also the season those storms cross it", second: "the limestone of the northern half takes rain straight down into the ground, so the island's water comes from an aquifer rather than from rivers", wettest: "August" },
  // Bissau Aeroport (6.1 km), normals 1971-2000, 13 m
  "gw/bissau": { cc: "GW", setting: "on an estuary in a maze of tidal channels and islands on the Atlantic coast", signature: "the year has one rainy season and it is intense, delivering in a few months what some capitals receive across a whole year", second: "the tide runs far up these channels, so the water around the city is brackish and its level answers to the sea as much as to the rain", wettest: "August" },
  // Georgetown (0.8 km), normals 1991-2020, 3 m
  "gy/georgetown": { cc: "GY", wettest: "May and June" },
  // Royal Observatory (2.5 km), normals 1981-2010, 60 m
  "hk/hong-kong": { cc: "HK", wettest: "May and August" },
  // Tegucigalpa (3.7 km), monthly 1991-2020, 944 m
  "hn/tegucigalpa": { cc: "HN", setting: "in a mountain valley at around nine hundred metres in the interior highlands", signature: "the mountains around cut the valley off from both coasts, which leaves it drier and cooler than either of them", second: "the ground inside the city is steep enough that the hillside districts and the valley floor do not have the same afternoon", hottest: "April and May", coldest: "January and December", stat: "mean" },
  // Zagreb / Donji Bukovec (0.5 km), normals 1981-2010, 135 m
  "hr/zagreb": { cc: "HR", setting: "between the slopes of Medvednica and the Sava floodplain", signature: "the hill on the northern side shelters the city from the colder air behind it, and the flat ground to the south lets the humid Pannonian air in", second: "the rain is spread through the warm half of the year and falls largely as showers, so a monthly figure hides how it actually arrives", wettest: "June and August" },
  // no station with usable normals or series inside the rule, 27 m
  "ht/port-au-prince": { cc: "HT", setting: "at the head of a deep bay with mountains rising on both sides of it", signature: "those mountains put the bay in a rain shadow, so this is one of the drier corners of a mountainous island", second: "the bay narrows inland and funnels the afternoon sea breeze, which is most of what moves the air over the city" },
  // Budapest Met Center (2.1 km), normals 1991-2020, 104 m
  "hu/budapest": { cc: "HU", setting: "on the Danube where the hills of the right bank meet the flat plain of the left", signature: "the open plain to the east lets continental air in, and that lengthens the hot spells of summer and the cold ones of winter", second: "the river divides a hilly half from a level one, and on a summer afternoon the hills stay the cooler of the two", hottest: "July and August", coldest: "January", stat: "extremes" },
  // Jakarta / Observatory (3.7 km), normals 1991-2020, 16 m
  "id/jakarta": { cc: "ID", setting: "on flat, partly reclaimed ground at the mouth of the Ciliwung, six degrees south of the equator", signature: "the temperature barely shifts across the year and the wind direction is what changes — a wet north-westerly monsoon, then a drier south-easterly one", second: "much of the built-up area sits at or below sea level, so a heavy downpour at high tide has nowhere to drain to", wettest: "January and February" },
  // Dublin Airport (11.1 km), monthly 1991-2020, 17 m
  "ie/dublin": { cc: "IE", setting: "on the Irish Sea at the mouth of the Liffey, with the Wicklow Mountains to the south", signature: "those mountains take the weight out of the Atlantic systems before they arrive, which makes this one of the drier corners of the island", second: "the sea holds the year inside a narrow band, so hard frost and real heat are both uncommon", hottest: "July and August", wettest: "October and November", stat: "extremes" },
  // no station with usable normals or series inside the rule, 31 m
  "im/douglas": { cc: "IM" },
  // New Delhi / Safdarjung (4.5 km), normals 1991-2020, 211 m
  "in/new-delhi": { cc: "IN", setting: "on the plain of the Yamuna, between the Thar Desert and the Himalayan foothills", signature: "the year runs in three parts: a dry heat that builds to its peak before the monsoon, the monsoon itself, and a cool dry winter", second: "the winter months bring a haze of smoke and dust that settles under calm stable air and can hold for days together", hottest: "May", coldest: "January", wettest: "August", stat: "extremes" },
  // no station with usable normals or series inside the rule, 41 m
  "iq/baghdad": { cc: "IQ", setting: "on the Tigris in the flat alluvial plain between the two rivers", signature: "there is no relief and no sea within reach, so summer heat builds without check and the air stays very dry through it", second: "the shamal, a north-westerly down the plain, can fill the sky with dust for days and drops visibility far more than it drops the temperature" },
  // Tehran-Mehrabad (6.6 km), normals 1991-2020, 1178 m
  "ir/tehran": { cc: "IR", setting: "on an alluvial slope at the southern foot of the Alborz, around twelve hundred metres up", signature: "the ground rises steeply towards the mountains, so the northern districts sit several hundred metres above the southern ones and run measurably cooler", second: "the range to the north blocks the moist Caspian air, which is what leaves the city on the dry side of the mountains", hottest: "July", coldest: "January", stat: "extremes" },
  // Reykjavik (0.3 km), monthly 1991-2020, 37 m
  "is/reykjavik": { cc: "IS", hottest: "July and August", wettest: "December", driest: "June", stat: "extremes" },
  // Milano / Linate (8.1 km), normals 1971-2000, 127 m
  "it/milan": { cc: "IT", setting: "in the middle of the Po plain, with the Alps to the north and the Apennines to the south", signature: "the plain is enclosed on three sides, so the air stagnates easily: a still winter day holds fog and whatever else is in the air for as long as the calm lasts", second: "the rain is concentrated in spring and autumn rather than in winter, and the summer humidity over the plain is what makes the heat feel heavier than the reading", wettest: "May and October", driest: "February and June" },
  // Roma / Ciampino (13.5 km), normals 1991-2020, 52 m
  "it/rome": { cc: "IT", setting: "on the Tiber a short way inland from the Tyrrhenian Sea, among low hills", signature: "a sea breeze reaches the streets on a summer afternoon and takes the edge off the heat, and the hills to the east stop it going further", second: "the wet half of the year runs from autumn into spring and arrives in bursts rather than as steady drizzle", hottest: "July and August", coldest: "January and February", wettest: "November", driest: "July", stat: "extremes" },
  // no station with usable normals or series inside the rule, 11 m
  "je/saint-helier": { cc: "JE" },
  // Kingston / Norman Manley (7.2 km), normals 1991-2020, 65 m
  "jm/kingston": { cc: "JM", setting: "on a plain between the Blue Mountains and a large natural harbour", signature: "the mountains behind take the rain out of the trade wind before it arrives, which leaves this coast dry while the north of the island is green", second: "the harbour is closed off by a long sand spit, and the water inside it warms enough to make the summer nights heavy", wettest: "September and October" },
  // Amman Airport (4.8 km), normals 1981-2010, 757 m
  "jo/amman": { cc: "JO", setting: "across a cluster of hills on the edge of the eastern plateau, around eight hundred metres up", signature: "the altitude is what separates the climate here from the desert beyond and from the Jordan Valley below, both of which run far warmer", second: "the steep ground inside the city means two neighbourhoods a few hundred metres apart can differ noticeably on the same afternoon", wettest: "February" },
  // Tokyo (6.8 km), normals 1991-2020, 44 m
  "jp/tokyo": { cc: "JP", setting: "on the Kanto Plain at the head of Tokyo Bay", signature: "the year is built around the East Asian monsoon: a wet early summer, a hot and humid high summer, and a dry bright winter", second: "the typhoon season runs through late summer into autumn, and that is when the heaviest rain of the year usually arrives", hottest: "August", coldest: "January and February", wettest: "September and October", stat: "extremes" },
  // Nairobi ACC/FIC/RCC/MET/COM/ (13.5 km), normals 1991-2020, 1684 m
  "ke/nairobi": { cc: "KE", setting: "on a highland plateau around seventeen hundred metres up, just south of the equator", signature: "the height is what makes the climate: equatorial sun, but temperate afternoons and cool nights the whole year through", second: "the rain comes in two seasons rather than one, following the sun's passage overhead twice a year", hottest: "February and March", coldest: "July and August", wettest: "April and November", stat: "extremes" },
  // Bishkek (5.1 km), normals 1991-2020, 767 m
  "kg/bishkek": { cc: "KG", hottest: "July", coldest: "January", wettest: "April", stat: "extremes" },
  // Phnom-Penh / Pochentong (7.3 km), monthly 1991-2020, 20 m
  "kh/phnom-penh": { cc: "KH", setting: "where the Tonle Sap meets the Mekong, on flat land barely above the river", signature: "the monsoon divides the year into a wet half and a dry one, and the hottest weeks fall just before the rain arrives", second: "the Tonle Sap reverses its flow with the season, so the water around the city rises and falls on a scale that has nothing to do with the day's forecast", hottest: "April and May", coldest: "January and December", wettest: "September and October", stat: "extremes" },
  // Tarawa (7.1 km), normals 1991-2020, 6 m
  "ki/tarawa": { cc: "KI", setting: "on a coral atoll barely above the sea, a degree north of the equator", signature: "the land is so narrow and so low that the ocean lies on both sides of it almost everywhere, and the sea sets the temperature", second: "the rainfall here swings with the Pacific's own cycles rather than with the calendar, so a wet year and a dry one differ far more than two months do", wettest: "March", driest: "September and November" },
  // no station with usable normals or series inside the rule, 27 m
  "km/moroni": { cc: "KM", setting: "on the west coast of Grande Comore, below an active volcano", signature: "the island is young lava and porous, so there are no rivers at all and the rain disappears into the rock as soon as it falls", second: "the volcano behind the town is high enough to hold cloud on its slopes while the shore below stays clear" },
  // no station with usable normals or series inside the rule, 12 m
  "kn/basseterre": { cc: "KN", setting: "on a bay on the sheltered south-west coast, below a volcanic cone", signature: "the cone behind the town lifts the trade wind and drops most of its rain on the windward slopes, leaving the shore drier", second: "the island is narrow enough that the sea lies on both sides of any point on it, which holds the daily temperature range unusually tight" },
  // Pyongyang (2.5 km), normals 1991-2020, 43 m
  "kp/pyongyang": { cc: "KP", setting: "on the Taedong River in the plain of the peninsula's west coast", signature: "the monsoon reversal governs the year: bitter dry air out of the north all winter, then a humid flow that delivers most of the annual rain in a few summer weeks", second: "the winter cold here is continental rather than maritime, so a clear January night falls much further than the sea a short way west would suggest", hottest: "July and August", coldest: "January", wettest: "July", stat: "extremes" },
  // Seoul (1 km), normals 1991-2020, 38 m
  "kr/seoul": { cc: "KR", setting: "in a ring of granite hills on the Han River, some sixty kilometres inland from the Yellow Sea", signature: "the year is governed by the monsoon reversal: dry continental air out of Siberia all winter, then a wet south-easterly flow from midsummer", second: "the hills that enclose the built-up area slow the air at ground level, so a summer afternoon holds its heat longer than the open country beyond them", hottest: "August", coldest: "January", wettest: "July and August", stat: "extremes" },
  // Kuwait International Airport (16.7 km), normals 1991-2020, 11 m
  "kw/kuwait-city": { cc: "KW", hottest: "July and August", coldest: "January", stat: "extremes" },
  // Owen Roberts Airportgrand Cayman (2.6 km), normals 1971-2000, 3 m
  "ky/george-town": { cc: "KY", setting: "on a sheltered sound on the west side of a flat limestone island", signature: "nothing on the island rises high enough to force the trade wind upward, so the rain comes from passing systems and the dry season is reliably dry", second: "the highest ground is a few metres above the sea, which is why a storm's surge matters here more than the wind that brings it", wettest: "October", driest: "February and March" },
  // Akmola (7.6 km), normals 1991-2020, 358 m
  "kz/astana": { cc: "KZ", setting: "on the open steppe of the Kazakh plain, on the Ishim", signature: "nothing stands between the city and the Arctic air to the north or the dry heat to the south, which gives one of the widest annual ranges of any capital", second: "the wind over flat open steppe is what turns a cold day into a dangerous one, and a snow cover that holds for months keeps the air above it colder still", hottest: "June and July", coldest: "January and February", wettest: "July", stat: "extremes" },
  // Vientiane (4 km), normals 1991-2020, 174 m
  "la/vientiane": { cc: "LA", hottest: "April", coldest: "January and December", wettest: "August", stat: "extremes" },
  // Beyrouth Aeroport (8.7 km), monthly 1991-2020, 40 m
  "lb/beirut": { cc: "LB", setting: "on a headland between the eastern Mediterranean and the Mount Lebanon range", signature: "the mountains rise immediately behind the shore and wring the rain out of the sea air, so the coast is wet in the cool season while the slopes above it hold snow", second: "the sea keeps the winters mild for the latitude and the summers humid, and the contrast with the interior is sharp over a very short distance", hottest: "August", coldest: "January and February", wettest: "January", stat: "mean" },
  // no station with usable normals or series inside the rule, 119 m
  "lc/castries": { cc: "LC", setting: "around a deep sheltered harbour on the leeward coast of a steep volcanic island", signature: "the ridge along the island's spine catches the trade wind and leaves the western harbour in its lee", second: "the wet half of the year coincides with the hurricane season, and the heaviest falls come from systems tracking to the north" },
  // no station with usable normals or series inside the rule, 465 m
  "li/vaduz": { cc: "LI" },
  // Colombo (4.4 km), normals 1991-2020, 7 m
  "lk/colombo": { cc: "LK", wettest: "October and November" },
  // no station with usable normals or series inside the rule, 32 m
  "lr/monrovia": { cc: "LR", setting: "on a spit between the Mesurado estuary and the Atlantic", signature: "this coast takes the full force of the monsoon and the rainfall is among the heaviest anywhere in Africa", second: "the wet season has a pronounced mid-season lull, a few drier weeks around the middle of it that interrupt the rain without ending it" },
  // no station with usable normals or series inside the rule, 1552 m
  "ls/maseru": { cc: "LS", setting: "on the Caledon River at the western edge of Lesotho, where the country drops to its lowest ground", signature: "even this lowest corner sits well above fifteen hundred metres, and the mountains behind rise nearly two kilometres higher again", second: "the winters bring hard frost and the mountains behind hold snow, which is unusual enough at this latitude to be the thing the country is known for" },
  // Vilnius (13.1 km), normals 1991-2020, 98 m
  "lt/vilnius": { cc: "LT", hottest: "July", coldest: "January and February", wettest: "July", stat: "extremes" },
  // Luxembourg / Luxembourg (6.1 km), normals 1991-2020, 259 m
  "lu/luxembourg": { cc: "LU", hottest: "July and August", coldest: "January and February", wettest: "December", driest: "April", stat: "extremes" },
  // Riga (4.1 km), normals 1991-2020, 6 m
  "lv/riga": { cc: "LV", hottest: "July", coldest: "February", wettest: "July and October", driest: "March and April", stat: "extremes" },
  // Tripoli Inter-National Airport (24.8 km), normals 1991-2020, 15 m
  "ly/tripoli": { cc: "LY", setting: "on the Mediterranean shore of Libya, with the Sahara beginning a short way inland", signature: "the sea moderates the coast while the desert behind supplies the ghibli, a hot dry southerly that can raise the temperature and the dust together in hours", second: "the rain belongs entirely to the cool half of the year and arrives on westerly systems, leaving the summer without any", hottest: "July and August", coldest: "January and February", stat: "extremes" },
  // Casablanca (5.7 km), monthly 1991-2020, 27 m
  "ma/casablanca": { cc: "MA", setting: "on the Atlantic coast of the Moroccan plain, with the Atlas ranges far inland", signature: "the cold current offshore holds the summer afternoons far below what the interior reaches, and the sea keeps the winter nights mild", second: "morning fog and low cloud off the ocean are a normal part of the warm season here and usually clear by the middle of the day", hottest: "July and August", coldest: "January", wettest: "November", stat: "mean" },
  // Marrakech (3.7 km), normals 1991-2020, 457 m
  "ma/marrakesh": { cc: "MA", setting: "on the Haouz plain below the High Atlas, around four hundred and fifty metres up", signature: "the mountains to the south hold snow through the spring and the water that reaches the plain comes from it, not from the rain that falls here", second: "the city lies on the desert side of those mountains, so the summer afternoons are far hotter than the Atlantic coast at the same latitude", hottest: "July and August", coldest: "January", stat: "extremes" },
  // Rabat-Sale (7.3 km), normals 1991-2020, 46 m
  "ma/rabat": { cc: "MA", setting: "on the Atlantic at the mouth of the Bou Regreg", signature: "the cold Canary Current runs offshore and keeps the summer afternoons well below those of the interior", second: "sea fog can push inland on a summer morning and burn back before noon, which is why the early hours look cooler here than the day turns out to be", hottest: "July and August", coldest: "January and February", wettest: "November and December", stat: "extremes" },
  // no station: the nearest ones are foreign and name neither the place nor the territory
  "mc/monaco": { cc: "MC" },
  // Kisinev (9.4 km), normals 1991-2020, 24 m
  "md/chisinau": { cc: "MD", hottest: "July and August", coldest: "January and February", wettest: "July", driest: "February and March", stat: "extremes" },
  // no station with usable normals or series inside the rule, 49 m
  "me/podgorica": { cc: "ME" },
  // Ambohimanarina (6.5 km), normals 1961-1990, 1274 m
  "mg/antananarivo": { cc: "MG", setting: "along a ridge in the central highlands of Madagascar at around twelve hundred and seventy metres", signature: "the cyclones that strike the east coast have to cross an escarpment to reach here, and they arrive weakened but still carrying the rain", second: "the highland year has a warm wet half and a cool dry one, and the dry nights can fall close to freezing", wettest: "December" },
  // no station with usable normals or series inside the rule, 6 m
  "mh/majuro": { cc: "MH", setting: "strung along a narrow coral atoll in the central Pacific", signature: "the atoll is a few hundred metres wide in most places, so nothing on it can modify the weather the ocean delivers", second: "the trade wind crosses it almost without interruption, and the rain arrives as short heavy showers rather than long spells" },
  // Skopje-Petrovec (18.4 km), normals 1981-2010, 247 m
  "mk/skopje": { cc: "MK", wettest: "November and December", driest: "August" },
  // Bamako / Senou (8.9 km), normals 1991-2020, 374 m
  "ml/bamako": { cc: "ML", setting: "along the Niger where the river cuts between low sandstone hills", signature: "the hottest part of the year comes before the rain, not with it: the heat builds through the dry spring and the monsoon then breaks it", second: "the harmattan out of the Sahara dominates the dry months, filling the air with dust and widening the gap between day and night", hottest: "April", coldest: "January and December", wettest: "August", stat: "extremes" },
  // no station with usable normals or series inside the rule, 122 m
  "mm/nay-pyi-taw": { cc: "MM" },
  // Ulaan-Baator (1.6 km), normals 1991-2020, 1284 m
  "mn/ulan-bator": { cc: "MN", hottest: "July", coldest: "January", wettest: "July and August", stat: "extremes" },
  // Taipa (4.3 km), monthly 1991-2020, 28 m
  "mo/macau": { cc: "MO", coldest: "January", wettest: "June and August", stat: "extremes" },
  // Saipan Island, Saipan International Airport (10.9 km), normals 1991-2020, 211 m
  "mp/saipan": { cc: "MP", setting: "on the western lee of a limestone island in the Mariana chain", signature: "the ridge along the island's spine shelters the western shore from the trade wind, which is why the settlements sit on that side", second: "the typhoon season and the wet season are the same months here, and a single storm can deliver a large share of a year's rain", wettest: "August and September" },
  // Le Lamentin (8 km), normals 1991-2020, 5 m — names no month
  "mq/fort-de-france": { cc: "MQ", setting: "on a wide bay on the sheltered west coast, with Montagne Pelée to the north", signature: "the mountain and the ridge behind it keep the trade wind's rain on the windward side, so the bay is the drier half of the island", second: "the bay is deep and nearly enclosed, which calms the water and lets the afternoon heat build over the town" },
  // Nouakchott (3.4 km), normals 1991-2020, 10 m
  "mr/nouakchott": { cc: "MR", setting: "on the Atlantic edge of the Sahara, a few kilometres back from the shore", signature: "cool water offshore keeps the coast well below what the desert behind it reaches, and the hottest weeks come in the autumn rather than at midsummer", second: "sand is the recurring hazard rather than rain, and the dunes move with the wind close enough to the built-up edge to need holding back", hottest: "October", coldest: "January", stat: "extremes" },
  // Geralds / Gerald's (1.8 km), normals null, 52 m — names no month
  "ms/brades": { cc: "MS", setting: "on the north-west coast of a volcanic island, in the half of it that is still inhabited", signature: "the volcano at the island's southern end has been active since 1995, and its ash and gas are part of the local air whenever the wind turns from the south", second: "the northern end is lower and drier than the forested slopes behind it, and the trade wind reaches this coast with little to slow it" },
  // Luqa (6.2 km), normals 1991-2020, 44 m
  "mt/valletta": { cc: "MT", hottest: "July and August", coldest: "February", wettest: "November and December", driest: "June and July", stat: "extremes" },
  // Plaisance Mauritius (34.9 km), normals 1991-2020, 3 m
  "mu/port-louis": { cc: "MU", setting: "on the sheltered north-west coast of Mauritius, in a basin ringed by hills", signature: "the central plateau takes the trade wind's rain before it arrives, which makes this the driest and hottest corner of a wet island", second: "the hills behind the town cut off the breeze on a still day, so the heat can sit in the basin while the uplands are comfortable", wettest: "February and March", driest: "September and October" },
  // Male (3.8 km), normals 1991-2020, 8 m
  "mv/male": { cc: "MV", wettest: "October", driest: "February and March" },
  // Lilongwe / Nchesi (1.9 km), normals 1961-1990, 1056 m
  "mw/lilongwe": { cc: "MW", setting: "on the plateau of central Malawi at around a thousand metres, west of the Rift", signature: "the Rift valley and its lake lie to the east and are several degrees warmer than the plateau, which is why the two feel like different countries in the same month", second: "the year runs in three parts, a cool dry season, a hot dry one, and the rains, and almost the whole year's water falls in the third", wettest: "January" },
  // Mexico City Airport (4.7 km), normals 1961-1990, 2240 m
  "mx/mexico-city": { cc: "MX", setting: "in a high basin above two thousand metres, ringed by volcanoes", signature: "the altitude cancels the latitude: the days stay spring-like the year round and the nights are cool even in the warm season", second: "the rain is gathered into the summer half of the year and falls mostly in the late afternoon", wettest: "July and August" },
  // no station with usable normals or series inside the rule, 56 m
  "my/kuala-lumpur": { cc: "MY", setting: "at the confluence of two rivers in a valley with the Titiwangsa range to the east", signature: "the temperature barely moves across the year while the rain does the work, and the convergence of the two monsoons gives two wetter peaks rather than one", second: "the range to the east and the hills around the valley trigger the late-afternoon storms that are the normal shape of a day here" },
  // Windhoek (1.9 km), normals 1991-2020, 1656 m
  "na/windhoek": { cc: "NA", setting: "in a basin on the central plateau of Namibia at around sixteen hundred and fifty metres", signature: "the plateau stands between the Namib desert on one side and the Kalahari on the other, and both are dry enough to leave the air thin of moisture all year", second: "the rain comes in the southern summer as scattered thunderstorms, and whether a year is wet or dry depends on how far south the tropical rain belt reaches", hottest: "December", coldest: "June and July", wettest: "January and February", stat: "extremes" },
  // Noumea Nlle-Caledonie (0.8 km), monthly 1991-2020, 26 m
  "nc/noumea": { cc: "NC", setting: "on a peninsula at the southern end of New Caledonia's main island", signature: "the mountain chain down the island's middle puts this coast in a rain shadow, which makes it dry and sunny for the tropics", second: "the island lies far enough south for the seasons to be real, with a hot humid summer and a mild clear winter", hottest: "January and February", coldest: "July and August", wettest: "March", stat: "extremes" },
  // Niamey-Aero (7 km), normals 1991-2020, 206 m
  "ne/niamey": { cc: "NE", setting: "on the Niger in the Sahel, where the river swings through a belt of dry savanna", signature: "the fiercest heat of the year arrives before the rains, not with them, and the monsoon when it comes breaks it within days", second: "the harmattan rules the dry months with dust and a wide spread between day and night, and the humid monsoon closes that spread sharply", hottest: "April and May", coldest: "January", wettest: "August", stat: "extremes" },
  // no station with usable normals or series inside the rule, 71 m
  "nf/kingston": { cc: "NF", setting: "in a valley behind the only landing place on a small subtropical island in the Tasman Sea", signature: "the island is a weathered volcano far from any mainland, and the ocean around it holds the year inside a narrow band", second: "there is no harbour at all, and whether a ship can land depends on which way the swell is running that day" },
  // no station with usable normals or series inside the rule, 476 m
  "ng/abuja": { cc: "NG", setting: "on the savanna of the central plateau, with granite inselbergs standing out of the plain around it", signature: "the year is set by the shift between the moist south-westerly off the Atlantic and the dry harmattan out of the Sahara", second: "the harmattan months bring dust and a wide day-to-night spread, and visibility falls far more than the temperature does" },
  // Managua A. C. Sandino (9.3 km), monthly 1991-2020, 108 m
  "ni/managua": { cc: "NI", setting: "on the southern shore of a large lake, among low volcanic craters", signature: "the lake moderates the nights a little, and the year splits firmly into a dry season and a wet one", second: "the hottest weeks fall at the end of the dry season, before the rains arrive to break the heat", hottest: "April and May", wettest: "October", stat: "mean" },
  // no station with usable normals or series inside the rule, 13 m
  "nl/amsterdam": { cc: "NL", setting: "barely above sea level behind the dunes of the North Sea coast", signature: "the North Sea is close enough to flatten the year: the winters stay mild and the summers rarely run far", second: "wind is a constant rather than an event, and a westerly off the water can make a mild day feel raw" },
  // Oslo-Blindern (4.5 km), normals 1991-2020, 26 m
  "no/oslo": { cc: "NO", setting: "at the head of a long fjord, ringed by forested hills", signature: "the fjord carries mild Atlantic water far inland while the hills around hold the cold, so the city sits between two influences that pull in opposite directions", second: "on a clear winter night cold air settles in the lower districts, leaving the slopes above them warmer than the shoreline", hottest: "July", coldest: "January and February", wettest: "August", driest: "February and March", stat: "extremes" },
  // Kathmandu Airport (4.5 km), monthly 1991-2020, 1296 m
  "np/kathmandu": { cc: "NP", setting: "in a bowl-shaped valley at around thirteen hundred metres, surrounded by hills with the Himalaya beyond", signature: "the valley is enclosed on every side, which traps cold air on winter mornings and whatever is in it, and the monsoon rain arrives from the south-east in the summer half", second: "the altitude gives a temperate year inside a subtropical latitude, with sharply cool nights in the dry winter and a warm, wet summer", coldest: "January", wettest: "July", stat: "extremes" },
  // no station with usable normals or series inside the rule, 6 m
  "nr/yaren": { cc: "NR", setting: "on the narrow coastal flat of a raised coral island close to the equator", signature: "the island is a single raised platform with a plateau in the middle, and its rainfall swings hard between wet years and years of drought", second: "the sea is within a few hundred metres of anywhere on it, which keeps the temperature almost unchanged from month to month" },
  // no station with usable normals or series inside the rule, 51 m
  "nu/alofi": { cc: "NU", setting: "on the west coast of a raised coral island, on a terrace above the sea cliffs", signature: "the whole island is porous limestone, so rain disappears underground instead of gathering into streams", second: "the cyclone season belongs to the southern summer, and that is also when most of the year's rain falls" },
  // Wellington Aerodrome Aws (5.6 km), monthly 1991-2020, 31 m
  "nz/wellington": { cc: "NZ", setting: "around a harbour at the southern end of the North Island, on the Cook Strait", signature: "the strait funnels the prevailing westerlies between two islands, which makes this one of the windiest cities anywhere and the wind the first thing any forecast is read for", second: "the surrounding sea holds the yearly range unusually narrow, so neither real heat nor hard frost is part of the pattern", hottest: "January and February", coldest: "July and August", wettest: "July", driest: "January and February", stat: "mean" },
  // Seeb, International Airport (12.7 km), normals 1991-2020, 14 m
  "om/muscat": { cc: "OM", hottest: "May and June", coldest: "January", stat: "extremes" },
  // no station with usable normals or series inside the rule, 17 m
  "pa/panama-city": { cc: "PA", setting: "on the Pacific side of the isthmus, at the entrance to the canal", signature: "the isthmus is narrow enough for both oceans to reach the weather, and the Pacific side is the drier of the two", second: "the dry season is driven by a strong northerly flow across the isthmus, and when that flow breaks down the rains begin" },
  // Lima-Callao / Aerop. Internacional Jorgechavez (10.8 km), monthly 1991-2020, 152 m
  "pe/lima": { cc: "PE", setting: "on a desert coast at the foot of the Andes, where the cold Humboldt Current runs offshore", signature: "that cold current puts a persistent low cloud deck over the coast for months while supplying almost no rain, which is why the city is both grey and arid", second: "the garúa, a fine coastal drizzle, is the nearest thing to winter precipitation here and never amounts to much in a gauge", hottest: "February and March", stat: "mean" },
  // Tahiti-Faaa (5.4 km), normals 1991-2020, 42 m
  "pf/papeete": { cc: "PF", setting: "on the north-west coast of Tahiti, between the sea and a wall of volcanic peaks", signature: "the peaks behind rise steeply enough to hold cloud on most days, and the rain they catch is far heavier inland than on the shore", second: "the wet season belongs to the southern summer, when the trade wind weakens and the air turns humid and still", wettest: "December" },
  // Moresby (8.7 km), normals 1981-2010, 25 m
  "pg/port-moresby": { cc: "PG", setting: "on a harbour on the south coast of New Guinea, in the lee of the central ranges", signature: "the ranges inland take the rain out of the south-easterly, which makes this one of the driest spots in a country known for its rainfall", second: "the year divides into a dry south-easterly season and a wet north-westerly one, and the change between them is abrupt", wettest: "March" },
  // Manila (2.3 km), normals 1991-2020, 13 m
  "ph/manila": { cc: "PH", setting: "on a wide bay at the mouth of the Pasig, with a shallow inland lake behind it", signature: "the year divides into a dry stretch and a wet one, and the wet one coincides with the season when tropical cyclones cross the archipelago", second: "the bay and the lake either side keep the humidity high, so the nights give back little of the day's heat", hottest: "April and May", wettest: "August", stat: "extremes" },
  // Islamabad Airport (12.8 km), normals 1991-2020, 579 m
  "pk/islamabad": { cc: "PK", hottest: "June", coldest: "January", wettest: "August", stat: "extremes" },
  // Warszawa-Okecie (7.7 km), normals 1991-2020, 113 m
  "pl/warsaw": { cc: "PL", setting: "on the Vistula in the middle of the North European Plain, with no relief in any direction", signature: "nothing stands between the city and either air mass, so the same week can bring Atlantic mildness or a cold block out of the east", second: "the river valley is the one piece of local relief, and on a still night it collects colder air than the terraces above it", hottest: "July and August", coldest: "January and February", wettest: "July", stat: "extremes" },
  // Saint-Pierre (1.6 km), normals 1991-2020, 30 m
  "pm/saint-pierre": { cc: "PM", setting: "on a small island off the southern coast of Newfoundland, out in the North Atlantic", signature: "the cold Labrador Current runs past and warmer air meets it, which makes this one of the foggiest places anywhere in early summer", second: "the sea holds the winters milder and the summers cooler than the Canadian mainland a short distance away", hottest: "August", coldest: "January and February", wettest: "September and October", driest: "April", stat: "extremes" },
  // San Juan / Int., Puerto Rico (11.7 km), normals 1991-2020, 11 m
  "pr/san-juan": { cc: "PR", setting: "on the windward north coast, on a narrow island guarding a large bay", signature: "the trade wind arrives here off open Atlantic, which keeps the humidity high and the showers frequent but brief", second: "the mountains inland rise fast enough to more than triple the rainfall within a short distance of the coast", wettest: "November", driest: "February and March" },
  // Lisboa / Geof (0.9 km), normals 1991-2020, 68 m
  "pt/lisbon": { cc: "PT", setting: "on the north bank of the Tagus estuary, a few kilometres from the open Atlantic", signature: "the nortada, a northerly that builds through the summer afternoon, is what keeps the heat short of what the interior reaches", second: "steep hills divide the streets into exposed ridges and sheltered valleys, and the same wind is felt very differently on each", hottest: "July and August", coldest: "January and February", wettest: "November", stat: "extremes" },
  // Porto / Serra Do Pilar (1.9 km), normals 1991-2020, 91 m
  "pt/porto": { cc: "PT", setting: "on granite slopes above the mouth of the Douro", signature: "the Atlantic is the whole of it: mild summers for the latitude, and winters wet enough to be the reason the hills inland are green", second: "the rain travels in on the fronts of the cool season and arrives from the west, so the slopes behind the city collect more of it than the shore does", hottest: "July and August", coldest: "January and February", wettest: "November and December", stat: "extremes" },
  // Babelthuap Island, Babelthuap/Koror Airport (17.9 km), normals 1991-2020, 72 m
  "pw/ngerulmud": { cc: "PW", setting: "on a hillside on Babeldaob, the largest island of the Palau group", signature: "the island is high and forested enough to lift the trade wind, which keeps the rainfall heavy through most of the year", second: "the group lies south of the main typhoon track, so the storms that shape the Marianas usually pass to the north of it", wettest: "June and July", driest: "March" },
  // Asuncion / Aeropuerto (2.6 km), monthly 1991-2020, 113 m
  "py/asuncion": { cc: "PY", hottest: "January and February", coldest: "June and July", wettest: "November and December", driest: "July and August", stat: "mean" },
  // Doha International Airport (5.3 km), normals 1991-2020, 11 m
  "qa/doha": { cc: "QA", setting: "on the eastern shore of a low desert peninsula that reaches into the Gulf", signature: "water on three sides keeps the humidity high all summer while the land itself supplies almost no rain", second: "the little rain that does fall belongs to the cool months and arrives as short heavy bursts rather than as steady weather", hottest: "June and July", coldest: "January and February", stat: "extremes" },
  // Saint-Denis / Gillot (6.9 km), normals 1991-2020, 44 m — names no month
  "re/saint-denis": { cc: "RE", setting: "on the north coast of Réunion, below the slopes of a high volcanic interior", signature: "the island's windward east side holds world records for rainfall in a day, while this northern shore sits far enough round to stay comparatively dry", second: "the cyclone season belongs to the southern summer, and a storm passing offshore matters here more than one making landfall" },
  // Bucuresti / Imh (7.8 km), normals 1991-2020, 83 m
  "ro/bucharest": { cc: "RO", setting: "on the Wallachian Plain, open to the east and with the Carpathians well to the north", signature: "the open plain lets both extremes through — cold air off the steppe in winter and a dry continental heat in summer", second: "the mountains to the north keep the Atlantic rain away, so the summer thunderstorms supply much of the year's water", hottest: "July and August", coldest: "January", wettest: "June", driest: "February", stat: "extremes" },
  // Beograd (0.5 km), normals 1991-2020, 120 m
  "rs/belgrade": { cc: "RS", setting: "on the ridge where the Sava joins the Danube, at the edge of the Pannonian Plain", signature: "the košava, a strong dry south-easterly out of the Carpathian gap, is the wind that defines the cool season here", second: "the plain to the north and the hills to the south meet at the city, which is why a front can stall overhead instead of passing through", hottest: "July and August", coldest: "January", wettest: "June", stat: "extremes" },
  // Moskva (9 km), normals 1991-2020, 155 m
  "ru/moscow": { cc: "RU", setting: "on the East European Plain, far from any moderating sea", signature: "nothing stands between the city and the Arctic air to the north or the dry continental air to the south-east", second: "the summer rain falls mainly as showers and storms, so the wettest month of the year is one of the warm ones", hottest: "July", coldest: "January and February", wettest: "July", driest: "March and April", stat: "extremes" },
  // no station with usable normals or series inside the rule, 1542 m
  "rw/kigali": { cc: "RW", setting: "across a series of steep hills and the valleys between them, in the centre of Rwanda", signature: "the built-up area climbs and drops by two hundred metres within a few kilometres, so a ridge-top district and a valley floor are not having the same afternoon", second: "there are two rainy seasons rather than one, following the sun's passage overhead, with a short dry gap between them" },
  // Riyadh (3.4 km), monthly 1991-2020, 612 m
  "sa/riyadh": { cc: "SA", setting: "on a limestone plateau in the interior of the Arabian Peninsula, far from any coast", signature: "the distance from the sea is what shapes everything: very dry air, fierce afternoons in the hot season and nights that fall away sharply", second: "dust is the recurring hazard rather than rain, raised by the same winds that cross the open desert around the city", hottest: "July and August", coldest: "January", stat: "mean" },
  // Honiara (2.6 km), normals 1961-1990, 49 m
  "sb/honiara": { cc: "SB", setting: "on the northern coast of Guadalcanal, on a narrow plain below the island's spine", signature: "the spine behind the town shelters it from the south-easterly, so this coast is markedly drier than the windward side", second: "the wet season arrives with the north-westerly monsoon of the southern summer, and the cyclone risk comes with it", wettest: "January and February" },
  // Seychelles International Airport (8.6 km), normals 1991-2020, 4 m
  "sc/victoria": { cc: "SC", setting: "on the north-east coast of Mahé, below granite peaks that rise straight from the sea", signature: "the islands lie outside the belt the Indian Ocean cyclones track through, which is rare for the tropics and the reason the year has no violent season", second: "the two monsoons divide it instead: a wetter north-westerly half and a drier, breezier south-easterly one", hottest: "March and April", wettest: "January", driest: "July and August", stat: "extremes" },
  // Khartoum (5.7 km), normals 1991-2020, 381 m
  "sd/khartoum": { cc: "SD", setting: "at the junction of the Blue and White Nile, in open desert", signature: "the fiercest heat comes before the short rains, and the air is dry enough through most of the year for the nights to fall a long way", second: "the haboob, a wall of dust driven ahead of a storm, is a recurring feature of the months around the rains and can cut visibility to nothing in minutes", hottest: "May and June", coldest: "January", stat: "extremes" },
  // Stockholm Observatoriet (26.4 km), normals 1991-2020, 17 m
  "se/stockholm": { cc: "SE", setting: "across a chain of islands where Lake Mälaren drains into the Baltic", signature: "water on all sides slows the turn of the seasons, so spring arrives late here and autumn holds on longer than it does inland", second: "the day length is the dominant variable rather than the temperature: midsummer light runs most of the night and midwinter gives only a few usable hours", hottest: "July", coldest: "January and February", wettest: "June and August", stat: "extremes" },
  // Singapore / Paya Lebar (11.3 km), normals 1961-1990, 23 m
  "sg/singapore": { cc: "SG", setting: "on an island off the southern tip of the Malay Peninsula, one degree north of the equator", signature: "the sun's angle barely changes across the year, so the temperature hardly moves and the rain is what marks one season from another", second: "the afternoon thunderstorm is the ordinary shape of a day here, built by the morning's heat over the island", wettest: "December" },
  // no station with usable normals or series inside the rule, 256 m
  "sh/jamestown": { cc: "SH", setting: "in a narrow valley cut through the cliffs of a remote South Atlantic island", signature: "the island is a weathered volcano with open ocean on every side, and the trade wind reaches it with nothing upwind to change it", second: "the valley the town sits in is sheltered and warm while the interior uplands a few kilometres above are green and cool" },
  // Ljubljana / Stožice (2 km), normals 1981-2010, 295 m
  "si/ljubljana": { cc: "SI", wettest: "June and October" },
  // no station with usable normals or series inside the rule, 1 m
  "sj/longyearbyen": { cc: "SJ" },
  // no station with usable normals or series inside the rule, 157 m
  "sk/bratislava": { cc: "SK" },
  // Lungi (14.9 km), normals 1981-2010, 38 m
  "sl/freetown": { cc: "SL", setting: "on a mountainous peninsula below forested slopes, on the Atlantic coast of West Africa", signature: "those slopes rise straight out of the sea and force the monsoon upward, which makes this one of the wettest capitals on the continent", second: "the dry season is governed by the harmattan off the Sahara and the wet one by a south-westerly off the ocean, and nothing in between resembles either", wettest: "July and August" },
  // no station with usable normals or series inside the rule, 683 m
  "sm/san-marino": { cc: "SM" },
  // Dakar / Yoff (7.5 km), monthly 1991-2020, 12 m
  "sn/dakar": { cc: "SN", setting: "on the Cap-Vert peninsula, the westernmost point of the African mainland, with ocean on three sides", signature: "the ocean on three sides narrows the yearly range more than anywhere inland, and the hottest weeks come after the rains rather than before them", second: "the dry season is governed by a steady maritime trade wind, and the harmattan reaches the peninsula only when that wind turns round", hottest: "September and October", wettest: "August", stat: "extremes" },
  // Mogadiscio (0.8 km), normals 1961-1990, 12 m
  "so/mogadishu": { cc: "SO", setting: "on the Indian Ocean coast of the Horn of Africa, on a low sandy shore", signature: "the monsoon decides the year: a south-westerly half and a north-easterly one, and the changeovers between them carry what rain there is", second: "the offshore current keeps this coast much drier than a tropical shore usually is, so the rainfall is modest and unreliable from year to year", wettest: "June and July" },
  // no station with usable normals or series inside the rule, 5 m
  "sr/paramaribo": { cc: "SR" },
  // no station with usable normals or series inside the rule, 518 m
  "ss/juba": { cc: "SS", setting: "on the west bank of the White Nile, where the river leaves the hills for the clay plains", signature: "the surrounding plains are flat and treeless enough for the heat to build without obstruction, and the dry season brings dust with it", second: "the rains arrive from the south and the wet season is short, but the clay underfoot holds water long after the rain has stopped" },
  // S. Tome (5.3 km), normals 1971-2000, 140 m
  "st/sao-tome": { cc: "ST", setting: "on the north-east coast of a steep volcanic island in the Gulf of Guinea", signature: "the island's peak stands in the path of the monsoon and divides the rain unevenly, so the south is drenched while this northern shore stays comparatively dry", second: "the year has a long wet season and a short cool dry one, and the dry spell is cloudier rather than brighter", wettest: "June", driest: "July and August" },
  // no station with usable normals or series inside the rule, 653 m
  "sv/san-salvador": { cc: "SV", setting: "in a valley at around six hundred and fifty metres, below a volcano on the Pacific slope", signature: "the altitude takes the worst of the tropical heat off, and the volcano beside the city decides which districts catch the afternoon cloud", second: "the year has one rainy season and one dry one, and the wet half delivers its water as late-day thunderstorms" },
  // no station with usable normals or series inside the rule, 0 m
  "sx/philipsburg": { cc: "SX", setting: "on a narrow strip of sand between the open sea and a large salt lagoon", signature: "the lagoon behind heats up through the day while the sea in front cools at night, so the breeze reverses between daylight and dark", second: "there is no high ground to lift the trade wind, which leaves the dry months very dry and the wet ones dependent on what passes offshore" },
  // Damascus Int. Airport (23.4 km), normals 1991-2020, 701 m
  "sy/damascus": { cc: "SY", setting: "in an oasis on the Barada at the eastern foot of the Anti-Lebanon, around seven hundred metres up", signature: "the mountains to the west take the Mediterranean rain before it arrives, which is what leaves the city on the desert's edge", second: "the altitude and the dry air give a wide day-to-night swing in every season, so a hot afternoon still ends in a cool evening", hottest: "July and August", coldest: "January", stat: "extremes" },
  // Manzini / Matsapa Airport (29.3 km), normals 1981-2010, 1209 m
  "sz/mbabane": { cc: "SZ", setting: "on the Highveld escarpment in western Eswatini at around twelve hundred metres", signature: "the country drops through four distinct altitude belts between its western border and its eastern one, and this is the coolest and wettest of them", second: "the Lowveld a short drive east is hot and dry by comparison, so a day that is mild here is uncomfortable there", wettest: "February" },
  // no station with usable normals or series inside the rule, 7 m
  "tc/cockburn-town": { cc: "TC", setting: "on the west shore of a small flat island at the south-eastern edge of the Bahama platform", signature: "the island is low, dry salt-making country with no relief to squeeze rain out of the trade wind", second: "deep water drops away just offshore, which keeps the sea temperature steady and the air above it with it" },
  // Ndjamena (3.2 km), normals 1991-2020, 299 m
  "td/ndjamena": { cc: "TD", setting: "at the confluence of the Chari and the Logone, on the plain south-east of Lake Chad", signature: "the lake and the two rivers are the only water in a very dry landscape, and their level swings with rains that fall hundreds of kilometres upstream", second: "the single rainy season is short and the rest of the year is dust and heat, with the hottest weeks falling just before the rain arrives", hottest: "April", coldest: "January and December", wettest: "August", stat: "extremes" },
  // Lome (5.3 km), normals 1991-2020, 13 m
  "tg/lome": { cc: "TG", setting: "on the Gulf of Guinea coast, on a narrow strip between the ocean and a lagoon", signature: "this stretch of coast is markedly drier than the country inland, because the shoreline runs along the monsoon flow instead of across it", second: "the rain comes in two seasons with a short dry break between them, and the humidity stays high even when the rain stops", wettest: "May and June" },
  // Bangkok (7.4 km), normals 1991-2020, 12 m
  "th/bangkok": { cc: "TH", setting: "on the flat delta of the Chao Phraya, close to the Gulf of Thailand", signature: "the monsoon divides the year rather than the temperature: a wet south-westerly half and a dry north-easterly half", second: "the ground is barely above sea level, so heavy rain stands in the streets rather than running off them", hottest: "April and May", coldest: "January and December", wettest: "September", stat: "extremes" },
  // Dushanbe (1.6 km), monthly 1991-2020, 767 m
  "tj/dushanbe": { cc: "TJ", hottest: "July", coldest: "January", wettest: "April", stat: "mean" },
  // Dilli / Dilli Airport (1.2 km), normals 1961-1990, 3 m
  "tl/dili": { cc: "TL", setting: "on the north coast of Timor, on a narrow plain under a steep range", signature: "the range behind takes the monsoon rain and leaves this coast with a short wet season and a long dry one", second: "the dry months are hot and dusty here, and the contrast with the southern side of the same island is sharp", wettest: "January and March" },
  // Ashgabat Keshi (4.8 km), normals 1991-2020, 219 m
  "tm/ashgabat": { cc: "TM", hottest: "July", coldest: "January", stat: "extremes" },
  // Tunis-Carthage (6.2 km), normals 1991-2020, 23 m
  "tn/tunis": { cc: "TN", setting: "around a shallow lagoon between the Gulf of Tunis and the hills behind it", signature: "the sea holds the summer afternoons short of what the interior reaches, and a sirocco out of the Sahara can undo that in a single day", second: "almost all of the rain belongs to the cool half of the year and is delivered by Atlantic lows that reach this coast from the west", hottest: "July and August", coldest: "January and February", wettest: "January and December", driest: "July", stat: "extremes" },
  // Fua'Amotu (12 km), normals null, 1 m — names no month
  "to/nuku-alofa": { cc: "TO", setting: "on the north shore of Tongatapu, a low raised-coral island with a large lagoon behind it", signature: "the island is flat limestone with no streams, so rain soaks away and the fresh water sits in a lens beneath the surface", second: "the cyclone season runs through the southern summer, and the same months bring the humid north-westerly flow" },
  // Ankara / Central (4.2 km), normals 1991-2020, 874 m
  "tr/ankara": { cc: "TR", setting: "in a basin on the Anatolian plateau, about nine hundred metres above sea level", signature: "the plateau and the distance from every coast give a continental swing the Turkish shoreline never sees — hard winters and dry, hot summers", second: "the surrounding ranges cut the city off from the sea air, which is why the annual rainfall is a fraction of what the coasts receive", hottest: "July and August", coldest: "January and February", wettest: "April and May", driest: "July and August", stat: "extremes" },
  // Istanbul / Goztepe (12.4 km), normals 1991-2020, 39 m
  "tr/istanbul": { cc: "TR", setting: "on both sides of the Bosphorus, where the Black Sea drains towards the Sea of Marmara", signature: "the strait channels the wind, and air coming down from the Black Sea is cooler and damper than air coming up from the Marmara", second: "the heaviest rain belongs to the cool half of the year, and the northern districts take more of it than the shore", hottest: "July and August", coldest: "January and February", wettest: "December", stat: "extremes" },
  // Piarco International Airport, Trinidad (19.3 km), normals 1991-2020, 21 m
  "tt/port-of-spain": { cc: "TT", setting: "on the Gulf of Paria, with the Northern Range rising immediately behind the city", signature: "the island lies far enough south to sit below the usual hurricane track, which makes the wet season heavy but rarely violent", second: "the range behind lifts the moist air and gives its slopes a great deal more rain than the waterfront receives", wettest: "June and August" },
  // Funafuti (2.6 km), normals 1991-2020, 7 m
  "tv/funafuti": { cc: "TV", setting: "on a strip of an atoll enclosing one of the larger lagoons in the Pacific", signature: "the land is a few metres above the sea at its highest, so a high tide and a storm arriving together are the hazard rather than the wind alone", second: "the lagoon inside is shallow and warm, and the air over the atoll takes its temperature from the water on both sides", wettest: "January and March" },
  // no station with usable normals or series inside the rule, 5 m
  "tw/taipei": { cc: "TW", setting: "in a basin ringed by hills at the northern end of the island, near the mouth of the Tamsui", signature: "the basin traps the heat and the humidity together, so the summer afternoons feel heavier here than on the coast a short way away", second: "the north-east monsoon brings weeks of damp, grey weather to this end of the island through the cool season, and the typhoon season runs from midsummer into autumn" },
  // Dodoma (3.1 km), normals 1991-2020, 1125 m
  "tz/dodoma": { cc: "TZ", setting: "on the semi-arid plateau of central Tanzania at around eleven hundred metres", signature: "the centre of the country is in the lee of the highlands on either side, which makes this one of the drier parts of Tanzania and its rains unreliable", second: "the hottest weeks come before the rains rather than with them, and the single wet season is short enough that its timing matters more than its total", hottest: "October and November", coldest: "July", wettest: "January and December", stat: "extremes" },
  // Kyiv (6.8 km), normals 1991-2020, 187 m
  "ua/kyiv": { cc: "UA", setting: "on both banks of the Dnieper, where wooded uplands on the right bank meet flat lowland on the left", signature: "the position between Atlantic and continental air makes the winters unpredictable rather than simply cold: a mild wet spell and a hard frost can belong to the same month", second: "the summer rain arrives mainly as thunderstorms, which is why the wettest part of the year here is a warm one", hottest: "July and August", coldest: "January and February", wettest: "June", stat: "extremes" },
  // Entebbe Airport (33.1 km), normals 1971-2000, 1223 m
  "ug/kampala": { cc: "UG", setting: "on hills above the northern shore of Lake Victoria, around twelve hundred metres up", signature: "the lake drives the weather: it feeds the atmosphere all day and returns it as thunderstorms, which is why this shore has some of the highest storm frequencies anywhere", second: "the altitude keeps an equatorial latitude mild, and the two rainy seasons rather than one follow the sun's passage overhead twice a year", wettest: "May", driest: "August and September" },
  // Prado (6 km), normals 1971-2000, 34 m
  "uy/montevideo": { cc: "UY", wettest: "October", driest: "April and December" },
  // Tashkent (4.2 km), normals 1991-2020, 424 m
  "uz/tashkent": { cc: "UZ", setting: "on the edge of the Chirchiq valley at the western foot of the Tian Shan, around four hundred metres up", signature: "the position deep inside the continent gives hot dry summers and cold winters, with the mountains to the east supplying the water the plain does not get", second: "most of the modest annual rainfall belongs to the late winter and spring, and the summer can pass with virtually none at all", hottest: "July", coldest: "January", wettest: "February and April", stat: "extremes" },
  // no station with usable normals or series inside the rule, 61 m
  "va/vatican-city": { cc: "VA" },
  // no station with usable normals or series inside the rule, 9 m
  "vc/kingstown": { cc: "VC", setting: "around a bay on the leeward south coast, under a long volcanic ridge", signature: "the island's volcano stands at the northern end and its slopes take most of the rain the trade wind carries in", second: "the leeward coast where the town sits is the sheltered side, drier and calmer than the Atlantic shore opposite" },
  // Caracas / La Carlota (1.4 km), monthly 1991-2020, 887 m
  "ve/caracas": { cc: "VE", setting: "in a narrow valley at around nine hundred metres, separated from the Caribbean by a coastal range", signature: "the range between the city and the sea is what makes the climate: the altitude keeps the afternoons mild while the coast below stays hot", second: "the valley runs east to west and channels the trade wind along it, so the eastern end and the western end of the city are not having the same day", coldest: "January and February", stat: "mean" },
  // no station with usable normals or series inside the rule, 9 m
  "vg/road-town": { cc: "VG", setting: "in a bay at the foot of a central ridge, on the southern shore of the largest island in the Virgin group", signature: "the ridge is high enough to catch some of the trade wind's moisture but not enough to make the island wet, so the dry season runs long", second: "the islands around form a sheltered channel, and the water inside it stays calm when the open Atlantic does not" },
  // C. Amalie / St. Thomas Airport (5.6 km), normals 1991-2020, 10 m
  "vi/charlotte-amalie": { cc: "VI", setting: "around a deep harbour on the south coast of a steep island in the Virgin group", signature: "the ridge behind the harbour shelters it from the trade wind, which is why the anchorage has been in use for centuries", second: "these islands are small and dry for the tropics, and the wet months owe most of their rain to systems passing to the north", wettest: "November" },
  // Ha Noi (4.4 km), normals 1991-2020, 10 m
  "vn/hanoi": { cc: "VN", setting: "on the flat Red River delta, inland from the Gulf of Tonkin", signature: "the winter here is a real season, unlike the south of the country: dry continental air reaches this far and brings grey, cool weeks that the tropics are not supposed to have", second: "the crachin, a fine persistent drizzle under low cloud, belongs to late winter and spring and leaves very little in a rain gauge for how grey it makes the day", hottest: "June and July", coldest: "January", wettest: "July and August", stat: "extremes" },
  // Bauerfield Efate (4.3 km), normals 1991-2020, 10 m
  "vu/port-vila": { cc: "VU", setting: "around a sheltered bay on the south-west coast of Efate", signature: "the country is one of the most cyclone-exposed anywhere, and the storm season falls in the same half of the year as the rain", second: "the island is high enough for its windward side to be wetter than the bay, and the difference shows within a few kilometres", wettest: "March" },
  // no station with usable normals or series inside the rule, 15 m
  "wf/mata-utu": { cc: "WF", setting: "on the east coast of Wallis, a low island inside a wide reef lagoon", signature: "the island is small and low and the ocean decides its weather, which leaves the year almost without a temperature season", second: "the wet half belongs to the southern summer, when the trade wind gives way to a humid northerly flow" },
  // Apia (4.1 km), normals null, 9 m — names no month
  "ws/apia": { cc: "WS", setting: "on a bay on the north coast of Upolu, below steep volcanic slopes", signature: "the slopes behind the bay lift the trade wind and catch its rain, so the hills a short way inland are much wetter than the shore", second: "the year divides into a wetter and a drier half rather than into warm and cold, and the cyclone risk belongs to the wet one" },
  // no station with usable normals or series inside the rule, 597 m
  "xk/pristina": { cc: "XK" },
  // no station with usable normals or series inside the rule, 2253 m
  "ye/sanaa": { cc: "YE", setting: "in a high mountain basin at around two thousand two hundred and fifty metres", signature: "the altitude makes this one of the mildest places at its latitude: the afternoons are temperate and the winter nights can fall to freezing", second: "the rain comes in two short seasons tied to the monsoon and is light enough that the year reads as dry whatever month it is" },
  // Dzaoudzi / Pamanzi Mayotte (6.2 km), monthly 1991-2020, 23 m
  "yt/mamoudzou": { cc: "YT", setting: "on the east coast of Mayotte, inside one of the largest reef lagoons anywhere", signature: "the lagoon around the island is wide and shallow, which calms the water and holds the air above it humid through every month", second: "the year has a hot wet season and a cooler drier one, and the cyclone risk belongs to the first", coldest: "August and September", wettest: "January", stat: "extremes" },
  // Cape Town Airport (17.5 km), monthly 1991-2020, 25 m
  "za/cape-town": { cc: "ZA", setting: "between Table Mountain and the Atlantic, on a narrow strip at the end of the peninsula", signature: "the mountain splits the weather in two: the south-easterly of summer piles cloud against its upper slopes while the city below stays clear", second: "the rain comes in the southern winter on westerly fronts, which makes the seasonal pattern the opposite of most of the country", hottest: "January and February", wettest: "June and July", stat: "extremes" },
  // Pretoria (1.4 km), monthly 1991-2020, 1332 m
  "za/pretoria": { cc: "ZA", setting: "in a sheltered valley in the Magaliesberg hills, around thirteen hundred metres up", signature: "the hills around the valley hold the warmth, so this is consistently milder in winter than the high plateau a short way south", second: "the rain falls in the southern summer and almost entirely as thunderstorms, which build in the afternoon and clear by evening", coldest: "June and July", stat: "extremes" },
  // no station with usable normals or series inside the rule, 1277 m
  "zm/lusaka": { cc: "ZM", setting: "on a plateau at around twelve hundred and eighty metres in the centre of the country", signature: "the height is what makes this latitude comfortable: the hot season is warm rather than fierce and the dry season nights are properly cool", second: "the year runs in three parts — a cool dry season, a hot dry one, and the rains — and the hottest weeks are the ones just before the rain arrives" },
  // Harare Belvedere (3.9 km), normals 1961-1990, 1494 m
  "zw/harare": { cc: "ZW", setting: "on the high veld at around fifteen hundred metres, on the watershed between two river systems", signature: "the height is what makes this latitude temperate: the warm season is pleasant rather than hot and the dry season nights can approach freezing", second: "the year has three parts — cool and dry, hot and dry, then the rains — and almost all of the annual water falls in the third", wettest: "January" },
};

/** Facts for a place by its canonical `<cc>/<slug>` key, or undefined. */
export function capitalCityFacts(key: string | undefined): CapitalCityFacts | undefined {
  if (!key) return undefined;
  return FACTS[key.toLowerCase()];
}

/** Every key this table covers — for the guards and the coverage report. */
export const CAPITAL_CITY_KEYS: readonly string[] = Object.freeze(Object.keys(FACTS));

/** The keys that carry written prose, i.e. the ones a view paragraph exists for. */
export const CAPITAL_CITY_WRITTEN_KEYS: readonly string[] = Object.freeze(
  Object.keys(FACTS).filter((k) => FACTS[k].setting && FACTS[k].signature && FACTS[k].second),
);
