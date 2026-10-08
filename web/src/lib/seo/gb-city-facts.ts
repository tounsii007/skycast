// PER-PLACE FACTS FOR THE UK ENGLISH VIEW PARAGRAPH — the data half of gb-city-copy.
//
// The British counterpart of us-city-facts and de-city-facts. Before this, 95 of the 96 UK
// cities with a verified portrait had NO place-specific evergreen text on any secondary view:
// only gb/london was covered, by capital-city-facts. Everything else fell back to
// city-vertical-context, which is derived from LATITUDE — so Plymouth and Aberdeen differed
// mainly by a number, and none of it contained a word a British searcher types.
//
// ── WHICH FIELDS ARE DERIVED AND WHICH ARE WRITTEN ────────────────────────────────────────
//
// `hottest`, `coldest`, `wettest` and `driest` are DERIVED from Meteostat station records,
// never retyped. `region`, `nation`, `setting`, `signature`, `second` and `why` are WRITTEN
// per city — they have to be, because three templates per view over one shared fact row is a
// doorway pattern. The guard counts them.
//
// ── WHY FOUR MONTH FIELDS AND NOT TWO ────────────────────────────────────────────────────
//
// The first derivation pass took hottest and coldest only, the way the US table does, and came
// back with "July" for every single city it resolved. That is true, and as content it is
// worthless: a hottest-month answer identical across 96 pages is exactly the thin-content
// pattern. Britain's differentiating climate variable is RAIN — Manchester against Cambridge is
// a rainfall story, not a temperature story — so `wettest` and `driest` were derived too, and
// those do vary: October on the western and northern side, November across the south-east,
// December through the Midlands and the south-west, January in the central belt of Scotland.
//
// `coldest` turned out to carry real variation as well, and in a direction worth having:
// February rather than January over much of the south and east, because the surrounding sea
// reaches its own minimum late.
//
// ── THE DISTANCE RULE, WHICH IS PER FIELD ────────────────────────────────────────────────
//
// WHICH month is warmest or coldest is a continental-scale signal, so a station up to 60 km away
// in the same regime is allowed to answer it; the 35 km and 65 km passes never disagreed where
// both could answer. HOW MUCH rain falls, and when it peaks, changes across a ridge, so that
// is capped at 35 km. The caps are not caution — the first pass, which had no per-field cap,
// read Sheffield from Manchester Airport at 54 km across the Pennine watershed and Glasgow from
// Edinburgh at 57 km, which is some 400 mm a year out. ERA5 was the other candidate and was
// refused: the grid box measured 4.7 K off at a coastal site in an earlier audit, and Britain
// is an island.
//
// A field with no station inside its cap is ABSENT. That is a result, not a gap to fill:
// gb-city-copy's template rotation skips the forms that need it, and the FAQ only answers a
// month question it can actually answer. A guess would read exactly like a fact.
//
// ── FORM RULES THE TEMPLATES DEPEND ON ────────────────────────────────────────────────────
//
//   • `setting` is a prepositional phrase with NO city name, lower case, no final stop:
//     "in a bowl at the foot of the Pennines, open to the Irish Sea to the west".
//   • `signature` and `second` are complete main clauses with NO city name, lower case, no
//     final stop. The templates supply the stop and, where one opens a sentence, the capital —
//     hence the {Signature} / {Second} placeholders beside the small ones.
//   • `second` addresses a DIFFERENT aspect from `signature`, so two views of one city do not
//     say the same thing twice.
//   • NOTHING after a place clause may refer back to its content: no template can know what the
//     clause said.
//   • `region` is ABSENT for the six city-regions whose council area is just the city's own
//     name (Bristol, Glasgow, Edinburgh, Aberdeen, Dundee, Cardiff, Swansea, Newport, Belfast).
//     "Bristol, City of Bristol" is how AccuWeather writes it and it reads like a database row.
//     `nation` always carries, and for those places it is the qualifier that does the work —
//     which is also what weather.com uses ("Bristol, England").
//
// ── WHY THERE IS NO "london" KEY ──────────────────────────────────────────────────────────
//
// capital-city-facts already carries gb/london, and ViewProse renders every non-undefined
// paragraph handed to it — so an entry here would put TWO evergreen paragraphs on the same
// view. The absence of the key is the mechanism, because gbCityCopy's last gate is this
// lookup. Anyone adding London here must remove it from capital-city-facts in the same change.
//
// AUTO-GENERATED from scratchpad/gb-city-prose{,-2}.json + gb-months3.json + gb-uk-suffix.json.
// Edit those and regenerate; do not hand-patch this file.

/** What a UK city brings to the English view paragraph. */
export interface GbCityFacts {
  /** Ceremonial county or equivalent, spelled out. Absent where it would repeat the city name. */
  region?: string;
  /** England | Scotland | Wales | Northern Ireland — always present. */
  nation: string;
  /** Prepositional phrase, no city name, lower case, no final stop. */
  setting: string;
  /** Complete main clause, no city name, lower case, no final stop. */
  signature: string;
  /** A second clause on a different aspect, so views do not repeat each other. */
  second: string;
  /** Hottest month by mean daily maximum; "July and August" for a tie. Absent where no station
   *  inside 60 km has a usable record. */
  hottest?: string;
  /** Coldest month by mean daily minimum, same rule. */
  coldest?: string;
  /** Wettest month by mean monthly precipitation; capped at 35 km, so absent more often. */
  wettest?: string;
  /** Driest month, same record and same cap. */
  driest?: string;
  /** True where Google's own autocomplete for "<city> weather " offers "<city> weather uk" in
   *  its top ten — 43 of the 96, measured 08.10.2026. Only those get ", UK" in the title. */
  ukSuffix?: boolean;
  /** One written question-and-answer for a causal question the British market actually asks
   *  ("why is <city> so windy / rainy / dry"), where the city genuinely has that reputation.
   *  Absent otherwise: a generated "why" would be absurd on a city it does not fit. */
  why?: { q: string; a: string };
}

/** Key is the canonical DB slug WITHOUT the country prefix — the same half city-desc-overrides
 *  carries behind "gb/". */
export const GB_CITY_FACTS: Record<string, GbCityFacts> = {
  "aberdeen": {
    nation: "Scotland",
    setting: "on the North Sea coast between the mouths of the Dee and the Don",
    signature: "the cold sea holds the summer back and sends haar in over the harbour on an easterly",
    second: "the granite and the open coast together make this one of the breeziest city centres in the country",
    hottest: "July",
    wettest: "October",
    driest: "May",
    why: {
      q: "Why is {name} so cold in summer?",
      a: "The North Sea. Water off this coast is still near its winter temperature in June, and any wind with east in it arrives over that water rather than over land, which is why a July afternoon here can run several degrees below one inland at the same latitude.",
    },
  },
  "basildon": {
    region: "Essex",
    nation: "England",
    setting: "on the low ground north of the Thames estuary",
    signature: "the estuary keeps frost light and the summers among the driest in the country",
    second: "the land rises gently to the north, enough to turn a summer shower into a slow thundery one",
  },
  "basingstoke": {
    region: "Hampshire",
    nation: "England",
    setting: "in a shallow chalk valley on the northern edge of the Hampshire Downs",
    signature: "the chalk drains so freely that standing water is rare even after a wet week",
    second: "the surrounding downland sits high enough for a frost hollow to form on a clear, still night",
    hottest: "July",
    coldest: "January and February",
  },
  "bath": {
    region: "Somerset",
    nation: "England",
    setting: "in a steep bowl of the Avon valley among the southern Cotswold hills",
    signature: "the bowl traps cold air on still nights and holds mist over the river into the morning",
    second: "the slopes face every direction at once, so one side of the city is in sun while the other is not",
    hottest: "July",
    coldest: "February",
    wettest: "October",
    driest: "March",
    ukSuffix: true,
    why: {
      q: "Why is {name} so misty in the mornings?",
      a: "The shape of the ground. The city sits in a tight bowl with the river on its floor, and on a clear, still night the cold air that forms on the Cotswold slopes slides down into it and condenses over the water. The mist usually clears once the sun reaches the valley floor.",
    },
  },
  "bedford": {
    region: "Bedfordshire",
    nation: "England",
    setting: "on the Great Ouse where it crosses the low clay vale of the east Midlands",
    signature: "this is some of the driest ground in the country, with the hills too far west to help the rain along",
    second: "the river flats hold fog in autumn long after the higher ground has cleared",
    ukSuffix: true,
  },
  "belfast": {
    nation: "Northern Ireland",
    setting: "at the head of a sea lough with the basalt scarp of the Antrim hills behind",
    signature: "the hills on the north-western side wring out the Atlantic air before it reaches the lough",
    second: "the lough funnels wind straight down onto the city whenever the flow turns north-east",
    hottest: "July",
    coldest: "February",
    wettest: "October",
    driest: "April and May",
  },
  "birmingham": {
    region: "West Midlands",
    nation: "England",
    setting: "on a plateau at the watershed of England, further from the sea than anywhere else in the country",
    signature: "the distance from the coast widens the gap between day and night and between summer and winter",
    second: "the plateau stands high enough to turn winter rain to sleet while the lowlands around stay wet",
    wettest: "December",
    driest: "February",
    ukSuffix: true,
    why: {
      q: "Why is {name} colder than the towns around it?",
      a: "Height and distance from the sea. The city sits on a plateau around 150 metres up at the watershed between the Severn and the Trent, with no coast within about 110 kilometres in any direction, so neither the Irish Sea nor the North Sea moderates it the way they do the lowlands on either side.",
    },
  },
  "blackburn": {
    region: "Lancashire",
    nation: "England",
    setting: "in a valley between the West Pennine Moors and the Ribble lowlands",
    signature: "the moors immediately to the east lift every westerly and squeeze the rain out of it",
    second: "the valley sides channel the wind along one axis, so the gusts come from a narrower range than the forecast suggests",
    hottest: "July",
    coldest: "January and February",
  },
  "blackpool": {
    region: "Lancashire",
    nation: "England",
    setting: "on the open Fylde coast facing the Irish Sea",
    signature: "nothing stands between the promenade and the Atlantic weather, and the wind here is the first thing anyone notices",
    second: "the flat coastal plain gives the rain nowhere to be lifted, so totals are lower than the hills a short way inland",
    why: {
      q: "Why is {name} so windy?",
      a: "There is no shelter. The Fylde is flat, low and faces open water across the whole western quadrant, so a westerly reaches the front at close to its sea-surface strength with nothing upwind to slow it. The same exposure is why the sea breeze sets in so reliably on a summer afternoon.",
    },
  },
  "bolton": {
    region: "Greater Manchester",
    nation: "England",
    setting: "on rising ground where the Manchester plain meets the West Pennine Moors",
    signature: "the ground climbs steeply north of the centre, and rainfall climbs with it",
    second: "snow lies on the moorland edge for days after it has gone from the town below",
    hottest: "July",
    coldest: "January and February",
    wettest: "October",
    driest: "March",
  },
  "bournemouth": {
    region: "Dorset",
    nation: "England",
    setting: "on the sheltered Channel coast behind the Isle of Purbeck",
    signature: "this stretch of coast collects more sunshine than almost anywhere else in the country",
    second: "the chines cut into the cliff draw the sea breeze inland on a hot afternoon",
    hottest: "July",
    coldest: "February",
    wettest: "November",
    driest: "May and July",
  },
  "bradford": {
    region: "West Yorkshire",
    nation: "England",
    setting: "in a steep-sided bowl high on the Pennine flank above the Aire valley",
    signature: "the centre sits well above sea level, which is why snow settles here when nearby Leeds has rain",
    second: "the bowl has no through valley, so cold air pools in it on clear winter nights",
    hottest: "July",
    coldest: "February and December",
    ukSuffix: true,
  },
  "brighton": {
    region: "East Sussex",
    nation: "England",
    setting: "where the chalk of the South Downs meets the Channel shore",
    signature: "the Downs rise straight off the beach and take the edge off a northerly before it reaches the seafront",
    second: "the sea keeps the frosts few and the summer afternoons cooler than inland Sussex",
    ukSuffix: true,
  },
  "bristol": {
    nation: "England",
    setting: "in the Avon valley where the river cuts the Clifton gorge on its way to the Severn",
    signature: "the Severn estuary funnels south-westerly air straight up to the city",
    second: "the gorge and the limestone ridges either side give the suburbs noticeably different wind and frost",
    hottest: "July",
    coldest: "February",
    ukSuffix: true,
  },
  "burton-upon-trent": {
    region: "Staffordshire",
    nation: "England",
    setting: "on the Trent floodplain between the Needwood ridge and the Derbyshire coalfield",
    signature: "the wide river flats are prone to fog, and the gravel beneath them drains fast once the rain stops",
    second: "the ridge to the west takes enough out of the westerlies to leave this valley drier than the hills behind it",
  },
  "cambridge": {
    region: "Cambridgeshire",
    nation: "England",
    setting: "on the Cam at the southern edge of the Fens",
    signature: "this is the driest corner of the country, far from any hill that could lift the Atlantic air",
    second: "the flat fen to the north leaves the city open to a raw easterly with nothing to break it",
    hottest: "July and August",
    coldest: "January and February",
    ukSuffix: true,
    why: {
      q: "Why is {name} so dry?",
      a: "It sits in the rain shadow of the whole of upland Britain. Atlantic air has crossed Wales, the Pennines or the West Country before it arrives, and has lost most of its moisture doing so. There is no high ground anywhere nearby to lift what is left, which is why this part of England records some of the lowest annual rainfall in the United Kingdom.",
    },
  },
  "cardiff": {
    nation: "Wales",
    setting: "on the coastal plain where the Taff reaches the Severn estuary, with the valleys opening behind",
    signature: "the south-westerly comes up the estuary unobstructed and meets the valley mouths head on",
    second: "the hills a few miles north collect far more rain than the city centre does",
    wettest: "October",
    driest: "February and May",
    ukSuffix: true,
  },
  "chelmsford": {
    region: "Essex",
    nation: "England",
    setting: "where the Can and the Chelmer meet on the Essex boulder-clay plateau",
    signature: "the eastern position makes this one of the drier and more continental parts of the country",
    second: "the clay holds water on the surface, so a heavy summer storm runs off rather than soaking away",
    hottest: "July and August",
    coldest: "January and February",
    ukSuffix: true,
  },
  "cheltenham": {
    region: "Gloucestershire",
    nation: "England",
    setting: "at the foot of the Cotswold scarp where it drops to the Severn vale",
    signature: "the scarp rising sharply to the east shelters the town from the morning wind and warms it in the afternoon sun",
    second: "air sinking off that escarpment can lift the temperature several degrees above the vale on a bright winter day",
    hottest: "July",
    coldest: "January",
    ukSuffix: true,
  },
  "chesterfield": {
    region: "Derbyshire",
    nation: "England",
    setting: "in the Rother valley on the eastern edge of the Peak District",
    signature: "the moors to the west take the first cut of the rain, leaving the valley drier than the Pennine crest",
    second: "the valley floor is a frost hollow, several degrees colder than the slopes above it on a still night",
    hottest: "July",
    coldest: "January and February",
    ukSuffix: true,
  },
  "colchester": {
    region: "Essex",
    nation: "England",
    setting: "on a gravel ridge above the Colne, a short way inland from the estuary",
    signature: "the sunshine totals here are among the highest in eastern England and the rainfall among the lowest",
    second: "the estuary mud flats breed a cold damp haze that drifts up the valley on a spring easterly",
    hottest: "July and August",
    coldest: "January and February",
    wettest: "October",
    driest: "March and April",
    ukSuffix: true,
  },
  "coventry": {
    region: "West Midlands",
    nation: "England",
    setting: "on the Warwickshire plateau in the middle of the English midlands",
    signature: "this is about as far from tidal water as anywhere in the country, and the seasons swing accordingly",
    second: "the plateau is high enough that a rain-snow boundary often settles across the city rather than past it",
    wettest: "December",
    driest: "February",
    ukSuffix: true,
  },
  "crawley": {
    region: "West Sussex",
    nation: "England",
    setting: "in the Weald between the North and South Downs",
    signature: "the two chalk ridges either side leave the Weald sheltered but prone to standing water on its clay",
    second: "the low wooded basin holds fog and frost long after both have lifted from the ridges",
    hottest: "July",
    coldest: "January and February",
    wettest: "October",
    driest: "February and July",
  },
  "derby": {
    region: "Derbyshire",
    nation: "England",
    setting: "on the Derwent where it leaves the Peak District for the Trent lowlands",
    signature: "the Pennine ground to the north-west takes much of the rain out of the westerlies before they arrive",
    second: "the river corridor carries cold air down off the uplands and pools it on the valley floor",
    ukSuffix: true,
  },
  "derry": {
    region: "County Londonderry",
    nation: "Northern Ireland",
    setting: "on the steep banks of the Foyle a few miles above its lough",
    signature: "the Atlantic is close and unobstructed to the north-west, so fronts arrive with their full load of rain",
    second: "the river valley steers the wind and keeps the lowest ground milder than the Sperrins behind",
  },
  "doncaster": {
    region: "South Yorkshire",
    nation: "England",
    setting: "where the Don leaves the coalfield for the flat Humberhead levels",
    signature: "the levels are low, flat and drained, and they fog over readily in autumn",
    second: "being east of the Pennines puts this among the drier parts of the north of England",
    hottest: "July",
    coldest: "January and February",
  },
  "dudley": {
    region: "West Midlands",
    nation: "England",
    setting: "on the limestone ridge that forms the high ground of the Black Country",
    signature: "the ridge is one of the highest points of the conurbation, and it catches snow the lower districts miss",
    second: "the elevation keeps summer afternoons a touch cooler than the Severn vale to the west",
    hottest: "July",
    coldest: "January and February",
    wettest: "December",
    driest: "February",
  },
  "dundee": {
    nation: "Scotland",
    setting: "on the north shore of the Firth of Tay below the Sidlaw hills",
    signature: "the Sidlaws shelter the city from the north and the firth moderates it from the south",
    second: "that double shelter makes this one of the drier and sunnier spots on the Scottish east coast",
    hottest: "July",
    wettest: "October",
    driest: "April",
  },
  "eastbourne": {
    region: "East Sussex",
    nation: "England",
    setting: "in the lee of Beachy Head at the eastern end of the South Downs",
    signature: "the headland blocks the prevailing south-westerly, and the sunshine totals here are the highest in the country",
    second: "the same shelter means a south-easterly off the Channel is felt here more than anywhere on this coast",
    why: {
      q: "Why is {name} so sunny?",
      a: "Beachy Head and the South Downs stand directly upwind. Cloud forming in the prevailing south-westerly flow is lifted over the chalk and often breaks up on the sheltered eastern side, which is where the town sits. That shelter is why this stretch of the Sussex coast records more hours of sunshine than anywhere else in the United Kingdom.",
    },
  },
  "edinburgh": {
    nation: "Scotland",
    setting: "between the Firth of Forth and the volcanic crags and the Pentland hills behind",
    signature: "the Pentlands to the south-west put the city in a rain shadow, and it is markedly drier than the west coast",
    second: "the crags and the open firth together make the wind here famously local, strong in one street and still in the next",
    hottest: "July",
    driest: "February and April",
    why: {
      q: "Why is {name} so windy?",
      a: "The city is built across a set of steep volcanic ridges with an open firth on one side and a hill range on the other, and that shape accelerates and redirects the airflow at street scale. A single reading from one site genuinely does not describe the whole city — which is why the wind can be fierce on a ridge and calm in a hollow a few hundred metres away.",
    },
  },
  "exeter": {
    region: "Devon",
    nation: "England",
    setting: "at the head of the Exe estuary with Dartmoor rising to the west",
    signature: "the high ground of Dartmoor takes a great deal out of the Atlantic air before it reaches the valley",
    second: "the estuary draws in a sea breeze that can hold the afternoon temperature down on an otherwise hot day",
    ukSuffix: true,
  },
  "gillingham": {
    region: "Kent",
    nation: "England",
    setting: "on the chalk slope above the Medway where it widens towards the Thames",
    signature: "this corner of Kent is among the warmest and driest in the country in high summer",
    second: "the estuary and the marsh beside it keep winter nights milder than the North Downs behind",
    hottest: "August",
    coldest: "February",
  },
  "glasgow": {
    nation: "Scotland",
    setting: "in the Clyde valley with the Kilpatrick and Cathkin hills on either side",
    signature: "the fronts coming off the Atlantic make landfall only a short way west and are lifted straight over the surrounding hills",
    second: "the valley holds the air still enough for the city to feel noticeably more humid than the coast",
    why: {
      q: "Why is {name} so rainy?",
      a: "It sits near the western end of the track most Atlantic depressions take, and the hills on either side of the Clyde valley lift that air as soon as it comes ashore. Both effects work in the same direction, which is why this city records roughly half again as much annual rainfall as Edinburgh, only about seventy kilometres east on the far side of the central belt.",
    },
  },
  "gloucester": {
    region: "Gloucestershire",
    nation: "England",
    setting: "on the Severn where the vale narrows between the Cotswolds and the Forest of Dean",
    signature: "the vale is sheltered on both sides and runs warm, among the mildest inland spots in the country",
    second: "the same shelter lets fog form over the river and sit in the vale for most of a winter day",
    hottest: "July",
    coldest: "January",
    ukSuffix: true,
  },
  "grimsby": {
    region: "Lincolnshire",
    nation: "England",
    setting: "on the south bank of the Humber where it opens to the North Sea",
    signature: "the cold North Sea holds the spring back here, and a sea fret can shut the afternoon down in May",
    second: "the flat Lincolnshire coast offers no lift to the air, which is why rainfall is among the lowest in the country",
    hottest: "July",
    coldest: "January and February",
    ukSuffix: true,
  },
  "harrogate": {
    region: "North Yorkshire",
    nation: "England",
    setting: "on high ground between the Nidd valley and the Vale of York",
    signature: "the town stands well above the vale, enough for snow and frost to last longer than they do in York",
    second: "the open aspect to the west means the wind arrives off the Dales with little to break it",
    hottest: "July",
    coldest: "February and December",
    wettest: "August and October",
    driest: "March",
  },
  "hartlepool": {
    region: "County Durham",
    nation: "England",
    setting: "on a limestone headland projecting into the North Sea",
    signature: "the headland is surrounded by cold water on three sides, which caps the summer heat sharply",
    second: "the Pennines far to the west leave this coast among the drier parts of northern England",
    hottest: "July",
    coldest: "February and December",
  },
  "high-wycombe": {
    region: "Buckinghamshire",
    nation: "England",
    setting: "in a narrow chalk valley cut into the Chiltern Hills",
    signature: "the valley is deep enough and still enough to become a frost hollow on a clear night",
    second: "the chalk takes the rain away underground, so the river runs clear and the surface rarely floods",
    hottest: "July",
    coldest: "January and February",
    wettest: "November",
    driest: "March",
  },
  "huddersfield": {
    region: "West Yorkshire",
    nation: "England",
    setting: "where the Colne and the Holme meet below the Pennine watershed",
    signature: "the moors rise steeply on three sides and the rainfall rises with them",
    second: "the valleys funnel the wind and pool the cold, so two districts a mile apart can differ by several degrees",
    hottest: "July",
    coldest: "January and February",
  },
  "inverness": {
    region: "the Highlands",
    nation: "Scotland",
    setting: "at the mouth of the Great Glen where the Ness enters the Moray Firth",
    signature: "the mountains to the west take the Atlantic rain, leaving the Moray coast one of the driest areas in Scotland",
    second: "the Great Glen channels the wind along its own axis regardless of the wider pattern",
    hottest: "July",
  },
  "ipswich": {
    region: "Suffolk",
    nation: "England",
    setting: "at the tidal head of the Orwell in south-east Suffolk",
    signature: "the eastern position makes the climate the most continental in Britain, dry and bright with a wide seasonal swing",
    second: "an easterly off the North Sea in spring brings low cloud that can sit over the estuary all day",
    hottest: "July and August",
    coldest: "January and February",
    wettest: "October",
    driest: "March and April",
    ukSuffix: true,
  },
  "kingston-upon-hull": {
    region: "the East Riding of Yorkshire",
    nation: "England",
    setting: "on the north bank of the Humber at the mouth of the River Hull",
    signature: "the built-up area sits barely above sea level behind the estuary, and the rainfall is among the lowest in northern England",
    second: "the cold estuary and the North Sea beyond hold the spring back and bring sea fret in on an easterly",
    ukSuffix: true,
  },
  "leeds": {
    region: "West Yorkshire",
    nation: "England",
    setting: "where the Aire leaves the Pennine foothills for the Vale of York",
    signature: "the moors to the west take the first and largest cut of the Atlantic rain",
    second: "the built-up area spreads from a valley floor onto ridges either side, so frost and snow arrive at different times across it",
    hottest: "July",
    coldest: "February and December",
    ukSuffix: true,
  },
  "leicester": {
    region: "Leicestershire",
    nation: "England",
    setting: "in the Soar valley between the Charnwood hills and the east Midlands clay",
    signature: "this is one of the driest inland corners of the country, well sheltered by the uplands to the west",
    second: "the valley floor collects cold air off Charnwood and fogs over on calm autumn nights",
  },
  "lincoln": {
    region: "Lincolnshire",
    nation: "England",
    setting: "in a gap cut through the limestone Cliff above the Witham levels",
    signature: "the ground climbs sharply from the lower city to the cathedral, and the weather differs between the two",
    second: "the eastern lowlands around are among the driest and sunniest in the country",
    hottest: "July",
    coldest: "January and February",
    driest: "February and March",
    ukSuffix: true,
  },
  "liverpool": {
    region: "Merseyside",
    nation: "England",
    setting: "on the Mersey estuary facing the Irish Sea across the Wirral",
    signature: "the estuary mouth is wide open to the west and the wind off it is relentless",
    second: "the flat coastal ground gives rain no lift, so totals are well below the Pennine towns inland",
    hottest: "July",
    coldest: "January and February",
    ukSuffix: true,
  },
  "luton": {
    region: "Bedfordshire",
    nation: "England",
    setting: "in a chalk gap on the northern scarp of the Chiltern Hills",
    signature: "the town sits high for southern England, enough to see sleet when the vale below has rain",
    second: "the chalk gap funnels a northerly straight down into the valley the town is built in",
    hottest: "July",
    coldest: "January and February",
  },
  "maidstone": {
    region: "Kent",
    nation: "England",
    setting: "in the Medway gap between the North Downs and the Weald",
    signature: "this part of Kent records some of the highest summer temperatures in the country",
    second: "the gap in the Downs lets a cold northerly through to the valley that the Weald behind never feels",
    hottest: "August",
    coldest: "February",
    ukSuffix: true,
  },
  "manchester": {
    region: "Greater Manchester",
    nation: "England",
    setting: "in a bowl at the foot of the Pennines, open to the Irish Sea to the west",
    signature: "the hills to the east lift the Atlantic air as soon as it crosses the plain, and the rain falls on the city doing it",
    second: "the bowl has poor natural ventilation, so still, grey days last longer here than on the coast",
    hottest: "July",
    coldest: "January and February",
    wettest: "October",
    driest: "March",
    ukSuffix: true,
    why: {
      q: "Why does it rain so much in {name}?",
      a: "The city sits exactly where moist Atlantic air meets its first real obstacle. Air crosses the Irish Sea and the Cheshire plain with nothing to lift it, then runs into the Pennine wall immediately east of the city and is forced upward over it — and the rain from that lifting falls on the near side, which is where the city is.",
    },
  },
  "mansfield": {
    region: "Nottinghamshire",
    nation: "England",
    setting: "on the sandstone of Sherwood between the Peak uplands and the Trent valley",
    signature: "the sandy ground drains almost immediately, so the surface dries faster here than on the clay around",
    second: "the Pennines to the west leave this an inland, comparatively dry place with sharp winter nights",
    hottest: "July",
    coldest: "January and February",
  },
  "middlesbrough": {
    region: "North Yorkshire",
    nation: "England",
    setting: "on the south bank of the Tees a few miles inland from the North Sea",
    signature: "the North York Moors to the south and the Pennines to the west leave this among the driest parts of the north",
    second: "the cold sea close by caps the summer heat and brings low cloud up the estuary on an easterly",
    hottest: "July",
    coldest: "February and December",
  },
  "milton-keynes": {
    region: "Buckinghamshire",
    nation: "England",
    setting: "on the low clay ground of the Ouzel and Ouse valleys in north Buckinghamshire",
    signature: "the position well inland and east of the uplands makes this one of the drier parts of England",
    second: "the grid of open boulevards and young parkland gives the wind a clearer run than an older town centre would",
  },
  "newcastle-under-lyme": {
    region: "Staffordshire",
    nation: "England",
    setting: "on rising ground west of the Trent headwaters at the southern end of the Pennines",
    signature: "the ground stands high enough for winter precipitation to fall as sleet while the Cheshire plain has rain",
    second: "the hills of the Welsh borders upwind take the first cut out of the Atlantic air",
    hottest: "July",
    coldest: "January and February",
  },
  "newcastle-upon-tyne": {
    region: "Tyne and Wear",
    nation: "England",
    setting: "on the steep north bank of the Tyne a few miles above its mouth",
    signature: "the Pennines put this coast firmly in a rain shadow, and the rainfall is among the lowest in the north",
    second: "the river gorge and the North Sea together make the wind and the morning cloud differ sharply across the city",
    why: {
      q: "Why is {name} drier than the west coast?",
      a: "The Pennines stand between. Atlantic air reaches north-west England first, is lifted over the hills and drops most of its rain there; by the time it descends into the Tyne valley it is both drier and warmer. The effect is large — this side of the country records well under half the annual rainfall of the wettest Cumbrian ground at the same latitude.",
    },
  },
  "newport": {
    nation: "Wales",
    setting: "on the Usk at the head of the Severn estuary, with the valleys opening to the north",
    signature: "the estuary funnels the prevailing south-westerly straight onto the town",
    second: "the levels beside the river lie at or below the high-tide line, and the ground holds water readily",
    wettest: "October",
    driest: "February and May",
    ukSuffix: true,
  },
  "northampton": {
    region: "Northamptonshire",
    nation: "England",
    setting: "on the Nene in the uplands at the centre of the English midlands",
    signature: "the town stands on some of the higher ground of lowland England, and winter nights are sharp for the south",
    second: "the distance from any coast widens the gap between the warmest and coldest months",
    ukSuffix: true,
  },
  "norwich": {
    region: "Norfolk",
    nation: "England",
    setting: "on the Wensum in the heart of East Anglia, a short way from the Broads",
    signature: "this is the most continental corner of Britain, with the driest air and the widest seasonal swing",
    second: "the North Sea is close enough to the east to hold the spring back and send haar inland",
    ukSuffix: true,
    why: {
      q: "Why is {name} so dry?",
      a: "It is as far from Atlantic weather as anywhere in the country and has no high ground upwind. Air arriving from the west has already crossed the whole of England and lost its moisture; what little lift East Anglia offers is measured in tens of metres. The result is annual rainfall roughly half that of the western hills.",
    },
  },
  "nottingham": {
    region: "Nottinghamshire",
    nation: "England",
    setting: "on the Trent where the river crosses the sandstone ridge of the east Midlands",
    signature: "the Pennines well to the north-west leave the Trent valley sheltered and comparatively dry",
    second: "the valley floor collects cold air on still nights while the sandstone ridge above it stays frost-free",
    hottest: "July",
    coldest: "January and February",
    ukSuffix: true,
  },
  "oldham": {
    region: "Greater Manchester",
    nation: "England",
    setting: "high on the Pennine flank above the Medlock and Tame valleys",
    signature: "the town centre is one of the highest in the conurbation, and it gets snow when the plain below gets rain",
    second: "the moorland edge immediately east wrings the Atlantic air out as it is forced upward",
    hottest: "July",
    coldest: "January and February",
    wettest: "October",
    driest: "March",
  },
  "oxford": {
    region: "Oxfordshire",
    nation: "England",
    setting: "where the Cherwell joins the Thames on the floor of a broad clay vale",
    signature: "the vale floor is a frost hollow, and the cold air that gathers there makes for sharp nights and persistent fog",
    second: "the Cotswolds and the Chilterns either side leave the vale noticeably drier than both",
    hottest: "July",
    coldest: "January",
    ukSuffix: true,
  },
  "peterborough": {
    region: "Cambridgeshire",
    nation: "England",
    setting: "on the Nene at the western edge of the Fens",
    signature: "the drained fen is flat, low and among the driest ground in the country",
    second: "nothing stands between the city and the Wash, so an easterly arrives raw and undiminished",
    ukSuffix: true,
  },
  "plymouth": {
    region: "Devon",
    nation: "England",
    setting: "on the Sound between the Plym and the Tamar, with Dartmoor behind",
    signature: "the sea on three sides keeps frost rare and the winters among the mildest in the country",
    second: "the moor immediately inland takes a large share of the rain, so the shoreline runs drier than the high ground above it",
    wettest: "December",
    driest: "July",
    ukSuffix: true,
  },
  "poole": {
    region: "Dorset",
    nation: "England",
    setting: "around a wide shallow harbour on the sheltered Dorset coast",
    signature: "the harbour water warms quickly in summer and keeps the frosts few in winter",
    second: "this stretch of coast is among the sunniest in the country, with the Purbeck ridge blocking the worst of the wind",
    hottest: "July",
    coldest: "February",
    wettest: "November",
    driest: "May and July",
  },
  "portsmouth": {
    region: "Hampshire",
    nation: "England",
    setting: "on an island in a harbour mouth, with the Solent and the Isle of Wight beyond",
    signature: "the island setting makes this the mildest winter ground on the mainland south coast",
    second: "the Solent channels the wind along its own line, and the sea breeze here is a daily summer feature",
    hottest: "July",
    coldest: "February",
    ukSuffix: true,
  },
  "preston": {
    region: "Lancashire",
    nation: "England",
    setting: "on the Ribble where it leaves the Pennine valleys for the Fylde plain",
    signature: "the Bowland and Pennine hills to the north and east lift the Atlantic air and the rain comes with it",
    second: "the Ribble estuary keeps the lowest ground milder and less frost-prone than the moors behind",
    hottest: "July",
    coldest: "January and February",
    ukSuffix: true,
  },
  "reading": {
    region: "Berkshire",
    nation: "England",
    setting: "where the Kennet joins the Thames below the Chiltern scarp",
    signature: "the Thames valley here is sheltered on both sides and among the driest and warmest parts of the country",
    second: "the river flats fog over on still autumn nights while the Chiltern slopes above stay clear",
    hottest: "July",
    coldest: "January and February",
    ukSuffix: true,
  },
  "rotherham": {
    region: "South Yorkshire",
    nation: "England",
    setting: "where the Rother joins the Don on the eastern edge of the Pennine foothills",
    signature: "the moors to the west take the rain first, which leaves this valley drier than the Peak District behind it",
    second: "the valley bottom pools cold air and fog while the ridges either side clear early",
  },
  "ryde": {
    region: "the Isle of Wight",
    nation: "England",
    setting: "on the island's north shore looking across the Solent to the mainland",
    signature: "the Solent on one side and the island's own chalk spine on the other make this a notably sheltered, sunny coast",
    second: "the surrounding sea keeps frost rare and holds the autumn warm long after the mainland has cooled",
    hottest: "July",
    coldest: "February",
  },
  "salford": {
    region: "Greater Manchester",
    nation: "England",
    setting: "on the Irwell on the floor of the Manchester basin",
    signature: "the Pennines a short way east lift the Atlantic air and the rain falls on this side of them",
    second: "the low basin ventilates poorly, so fog over the canals and the ship canal can last through a winter day",
    hottest: "July",
    coldest: "January and February",
    wettest: "October",
    driest: "March",
    ukSuffix: true,
  },
  "sheffield": {
    region: "South Yorkshire",
    nation: "England",
    setting: "where five rivers meet below the eastern moors of the Peak District",
    signature: "the ground climbs hundreds of metres from the valley floor to the western suburbs, and the weather climbs with it",
    second: "the five river valleys funnel cold air down onto the centre and fog it over on still autumn nights",
    hottest: "July",
    coldest: "January and February",
    ukSuffix: true,
    why: {
      q: "Why does it snow more in western {name}?",
      a: "Height, within the city itself. The built-up area rises from under 50 metres at the river confluences to over 500 on the Peak District edge inside the boundary, and temperature falls with altitude — so one shower can fall as rain in the valley and as settling snow in the hillside districts on the same afternoon.",
    },
  },
  "slough": {
    region: "Berkshire",
    nation: "England",
    setting: "on the Thames gravel terrace west of London, below the Chiltern scarp",
    signature: "the lower Thames valley is among the warmest and driest ground in the country",
    second: "the flat terrace gives cold air nowhere to drain, so a still winter night fogs over readily",
    hottest: "July",
    coldest: "January and February",
    wettest: "November",
    driest: "March",
  },
  "solihull": {
    region: "West Midlands",
    nation: "England",
    setting: "on the Arden plateau on the south-eastern side of the Birmingham conurbation",
    signature: "the plateau position far from any coast gives a wider seasonal range than the English average",
    second: "the woodland and open parkland hold frost later into the spring than the built-up districts nearby",
    wettest: "December",
    driest: "February",
  },
  "southampton": {
    region: "Hampshire",
    nation: "England",
    setting: "at the head of a sheltered tidal inlet between the mouths of the Test and the Itchen",
    signature: "the double tide and the sheltered water make this among the mildest and sunniest city sites in the country",
    second: "the New Forest to the west and the Downs to the north leave the rainfall modest for the south coast",
    hottest: "July",
    coldest: "February",
    wettest: "November",
    driest: "May and July",
    ukSuffix: true,
  },
  "southend-on-sea": {
    region: "Essex",
    nation: "England",
    setting: "on the north shore of the Thames estuary where it opens to the North Sea",
    signature: "the estuary setting makes this one of the driest and sunniest stretches of coast in the country",
    second: "the shallow water over the sands warms fast in summer and pushes the warmest month later than inland",
    hottest: "August",
    coldest: "February",
  },
  "st-albans": {
    region: "Hertfordshire",
    nation: "England",
    setting: "on the Ver in a chalk valley on the southern Chiltern dip slope",
    signature: "the chalk takes the water underground, so the river is a winterbourne and the surface rarely floods",
    second: "the valley collects cold air on clear nights and runs frostier than the ridge the city stands on",
    hottest: "July",
    coldest: "January and February",
    wettest: "November",
    driest: "March",
    ukSuffix: true,
  },
  "st-helens": {
    region: "Merseyside",
    nation: "England",
    setting: "on the low coal measures between the Mersey and the Douglas",
    signature: "the flat ground between the estuary and the hills leaves the rainfall lower than the Pennine towns east of it",
    second: "the open plain gives the Irish Sea wind a clear run with little to break it",
    hottest: "July",
    coldest: "January and February",
    wettest: "October",
    driest: "March",
  },
  "stockport": {
    region: "Greater Manchester",
    nation: "England",
    setting: "where the Tame and the Goyt meet to form the Mersey below the Pennine edge",
    signature: "the valleys cut deep here, and the floors run colder and foggier than the ground above them",
    second: "the Pennine hills immediately east make the rainfall climb sharply over a few miles",
    hottest: "July",
    coldest: "January and February",
    wettest: "October",
    driest: "March",
  },
  "stoke-on-trent": {
    region: "Staffordshire",
    nation: "England",
    setting: "in the upper Trent valley between the Pennine foot and the Cheshire plain",
    signature: "the ground stands high for the midlands, and snow settles here when the plain to the west has rain",
    second: "the valley sides pool cold air overnight, so the frost comes and goes unevenly across the six towns",
    hottest: "July",
    coldest: "January and February",
  },
  "sunderland": {
    region: "Tyne and Wear",
    nation: "England",
    setting: "at the mouth of the Wear on the Durham coast",
    signature: "the Pennines far upwind leave this among the driest coasts in the country",
    second: "the cold North Sea holds the spring back and brings sea fret over the mouth on an easterly",
    ukSuffix: true,
  },
  "sutton-coldfield": {
    region: "West Midlands",
    nation: "England",
    setting: "on the high sandstone ground north-east of Birmingham beside its own heathland park",
    signature: "the elevation and the open heath make this one of the frostier parts of the conurbation",
    second: "the plateau is far enough from tidal water for the seasonal swing to be wider than the English average",
    wettest: "December",
    driest: "February",
  },
  "swansea": {
    nation: "Wales",
    setting: "around the head of its bay at the mouth of the Tawe, with the Gower peninsula west",
    signature: "the Atlantic air arrives over open water and is lifted immediately by the hills behind the bay",
    second: "the sea keeps frost rare on the front while the uplands a few miles inland see it regularly",
    ukSuffix: true,
    why: {
      q: "Why is {name} one of the wettest cities in Britain?",
      a: "It faces open Atlantic water to the south-west, directly in the path of the depressions, and the ground rises steeply to moorland within a few kilometres inland. Air comes ashore saturated and is forced to climb at once, so the rain falls on the city and the hills immediately behind it rather than further inland.",
    },
  },
  "swindon": {
    region: "Wiltshire",
    nation: "England",
    setting: "on a clay vale between the Marlborough Downs and the Cotswold edge",
    signature: "the downs on both sides shelter the vale and leave it drier than either of them",
    second: "the old town on its hill and the newer town on the vale floor part company on frost and fog",
    hottest: "July",
    coldest: "January",
    wettest: "October",
    driest: "March",
  },
  "telford": {
    region: "Shropshire",
    nation: "England",
    setting: "on the Shropshire plain beside the Severn gorge and the Wrekin",
    signature: "the Welsh hills upwind take much of the Atlantic rain, leaving the plain comparatively dry",
    second: "the gorge cut by the Severn channels cold air down it and fogs over on still nights",
    hottest: "July",
    coldest: "January and February",
    wettest: "October and December",
    driest: "February and March",
  },
  "wakefield": {
    region: "West Yorkshire",
    nation: "England",
    setting: "on the Calder where it leaves the Pennine valleys for the Yorkshire coalfield",
    signature: "being east of the Pennine crest puts the city in a rain shadow and makes it drier than the moors upwind",
    second: "the river flats fog over in autumn while the coalfield ridges above stay clear",
    ukSuffix: true,
  },
  "walsall": {
    region: "West Midlands",
    nation: "England",
    setting: "on the high ground of the Black Country north of the Tame headwaters",
    signature: "the elevation on this plateau is enough to turn winter rain to sleet while the lowlands stay wet",
    second: "the distance from any coast gives the town a wider gap between summer and winter than most of England",
    hottest: "July",
    coldest: "January and February",
    wettest: "December",
    driest: "February",
  },
  "warrington": {
    region: "Cheshire",
    nation: "England",
    setting: "at the lowest bridging point of the Mersey on the Cheshire plain",
    signature: "the flat plain offers the air no lift, so the rainfall is well below the Pennine towns a short way east",
    second: "the estuary and the ship canal keep the lowest ground milder and foggier than the land either side",
    hottest: "July",
    coldest: "January and February",
    wettest: "October",
    driest: "March",
  },
  "watford": {
    region: "Hertfordshire",
    nation: "England",
    setting: "in the Colne valley on the southern slope of the Chiltern Hills",
    signature: "the valley is sheltered and lies in the drier half of the country, with the uplands all well upwind",
    second: "the chalk slope drains fast while the valley floor holds the cold air on a clear night",
    hottest: "July",
    coldest: "January and February",
    wettest: "November",
    driest: "March",
  },
  "west-bromwich": {
    region: "West Midlands",
    nation: "England",
    setting: "on the Black Country plateau between the Tame valley and the Rowley hills",
    signature: "the plateau sits high and far inland, which sharpens both the frost and the summer heat",
    second: "the ridge to the west takes the first of the rain, leaving this side of it drier",
    hottest: "July",
    coldest: "January and February",
    wettest: "December",
    driest: "February",
  },
  "weston-super-mare": {
    region: "Somerset",
    nation: "England",
    setting: "on the Bristol Channel coast below the western end of the Mendip Hills",
    signature: "the enormous tidal range here uncovers mud flats that change how the air behaves over the shore",
    second: "the Mendips behind give some shelter from the south, and the sunshine totals run high for the west",
    wettest: "October",
    driest: "February and May",
  },
  "wigan": {
    region: "Greater Manchester",
    nation: "England",
    setting: "in the Douglas valley on the coal measures west of the Pennines",
    signature: "the ground between the Irish Sea and the hills gives the rain less lift than the moorland east of it",
    second: "the flashes left by mining subsidence hold water and mist in the valley on still mornings",
    hottest: "July",
    coldest: "January and February",
    wettest: "October",
    driest: "March",
  },
  "woking": {
    region: "Surrey",
    nation: "England",
    setting: "on the sandy heathland of the Wey valley in north-west Surrey",
    signature: "the bare sand and heath radiate heat away fast, and this is among the frostiest ground in southern England",
    second: "the same free-draining sand dries out quickly, so a dry spell bites here sooner than on the Surrey clay",
    hottest: "July",
    coldest: "January and February",
    wettest: "November",
    driest: "March",
    why: {
      q: "Why is {name} so frosty for the south?",
      a: "The surface, not the latitude. The Bagshot sands and the open heath around the town hold almost no moisture and conduct heat poorly, so on a clear, still night the ground radiates its warmth away quickly and the air just above it cools much faster than it would over clay or built-up land. Nearby heathland sites regularly record the lowest minima in southern England.",
    },
  },
  "wolverhampton": {
    region: "West Midlands",
    nation: "England",
    setting: "on the high ground at the north-western corner of the Black Country plateau",
    signature: "the plateau edge stands well above the Severn vale, and snow settles here when the vale has rain",
    second: "the inland position widens the seasonal range and makes clear winter nights sharper than near any coast",
    hottest: "July",
    coldest: "January and February",
    wettest: "December",
    driest: "February",
  },
  "worcester": {
    region: "Worcestershire",
    nation: "England",
    setting: "on the Severn in the vale between the Malvern Hills and the Cotswold edge",
    signature: "the vale is sheltered on both flanks and among the warmest inland ground in the country in summer",
    second: "the river floods this vale readily in winter, and fog forms over it on calm nights",
    ukSuffix: true,
  },
  "worthing": {
    region: "West Sussex",
    nation: "England",
    setting: "on the narrow coastal plain below the South Downs scarp",
    signature: "the Downs rising directly behind shelter the town and leave it among the sunniest places in the country",
    second: "the sea close in front keeps frost infrequent and holds the summer afternoons from overheating",
  },
  "york": {
    region: "North Yorkshire",
    nation: "England",
    setting: "where the Foss joins the Ouse on the flat floor of a broad vale",
    signature: "the vale is enclosed by the Pennines, the Moors and the Wolds, and is drier than all three",
    second: "the flat vale floor is a frost hollow and fogs over readily once the autumn nights lengthen",
    hottest: "July",
    coldest: "February and December",
    why: {
      q: "Why is {name} so foggy in autumn?",
      a: "The vale floor is flat, low and crossed by two rivers, and it is ringed by higher ground on three sides. On a clear autumn night cold air drains off the Pennines, the Moors and the Wolds and settles on that floor, where the moisture from the rivers condenses into it — and the surrounding hills leave no wind to clear it away.",
    },
  },
};

/** The facts for a UK place, or undefined — the gate gb-city-copy checks last. */
export function gbCityFacts(slug?: string): GbCityFacts | undefined {
  if (!slug) return undefined;
  return GB_CITY_FACTS[slug.toLowerCase()];
}
