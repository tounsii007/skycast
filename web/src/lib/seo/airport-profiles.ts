/** SERVER-ONLY hand-written profile paragraphs for the world's busiest airports, keyed by IATA.
 *
 *  Why these exist at all, and why they read the way they do: this is a WEATHER page. Above the
 *  paragraph sit the flight category, visibility, ceiling, wind rose and a METAR-style line, and
 *  the person reading arrived asking whether the weather threatens their flight. A paragraph
 *  that recites passenger counts and terminal numbers answers a question nobody asked here — it
 *  is in every encyclopedia already. So the weather character of the field is the SUBJECT:
 *  Karl-the-fog at San Francisco, density altitude at Denver, Lantau's wind shear at Hong Kong,
 *  the May–October monsoon at Suvarnabhumi.
 *
 *  Every factual claim in these paragraphs was written, then attacked by a separate fact-check
 *  pass. That order is not ceremony: an earlier prose campaign in this repo shipped 63 sentences
 *  of which 12 were clean, and the failure mode was never the obvious lie — it was the plausible
 *  number and the borrowed trait, a weather habit that belongs to the NEIGHBOURING field.
 *
 *  NO English fallback for a localized page. Every other override table in this repo falls back
 *  to English, and that is right for a one-line tagline; it is wrong for a 90-word paragraph.
 *  An English paragraph in the middle of a German page is the SSR-English-leak this project has
 *  spent releases removing, and it is worse here than a missing section, because the section is
 *  optional by design. So: English pages get every profile that exists, a localized page gets a
 *  profile only in its own language, and the campaign fills the languages in tranches.
 *  Imported only by the server component AirportWeatherView, so it never enters the client
 *  bundle — same contract as beach-desc-overrides.
 */

type ProfileMap = Record<string, string>;

const PROFILES: Record<string, ProfileMap> = {
  ADD: {
    en: "The hub of Ethiopian Airlines, Africa's largest carrier, works two parallel runways on the 07/25 axis at roughly 2,334 m above sea level. That elevation, rather than the weather, usually sets the takeoff run: on a warm afternoon it is density altitude that limits a loaded long-haul departure. The main rains, the kiremt, fall from June to September, when highland heating builds thunderstorms over the surrounding escarpment through the afternoon and evening. A lighter belg rainfall period runs from February into May. In the wet months the morning slots are the dependable ones.",
  },
  AKL: {
    en: "New Zealand's main international gateway sits a few metres above sea level on the shore of the Manukau Harbour and runs essentially one sealed runway, 05R/23L, so a single weather event constrains the whole field rather than half of it. Radiation fog is the local signature: the season runs from roughly April to September, the fog forms overnight under clear skies and light winds, and it usually burns off within a few hours of sunrise. In a typical year the airport records fog on twelve to sixteen days, with diversions on a handful of them. Otherwise the pattern is maritime — Tasman Sea fronts through winter bringing rain and gusty south-westerlies.",
  },
  AMS: {
    en: "One of Europe's largest hubs occupies the drained Haarlemmermeer polder at roughly three metres below sea level, its six runways spread so far apart that a configuration change costs several minutes of taxiing. Wind, not cold, is the operational constraint: from October to February Atlantic depressions crossing the North Sea bring gusty south-westerlies, and in strong westerly winds the field falls back on the east–west Buitenveldertbaan (09/27), which leaves fewer parallel arrival streams. Radiation fog and low stratus over the damp polder on calm autumn and winter nights force low-visibility procedures that thin the arrival rate further. Snow closures are uncommon and usually brief.",
  },
  ARN: {
    en: "Sweden's principal hub lies on flat, wooded ground some 37 km north of the city at about 42 m, with three runways — a parallel 01/19 pair and a crossing 08/26 — which leaves options when one is being cleared. Its winter difficulty is not steady snowfall so much as sudden bands of it. When cold air from the north or east crosses the still-open Baltic between November and January, sea-effect showers can drop heavy snow over the Stockholm area in an hour or two. Radiation fog on clear autumn nights is the other regular cause of low visibility, usually clearing by late morning.",
  },
  ATH: {
    en: "Out on the Mesogeia plain near Spata, some 20 km east of the city, Greece's main international gateway works two widely spaced parallel runways on a 03/21 heading at 94 m above sea level. Low visibility is rarely the problem — the field spends most of the year in clear air — but wind is. From about mid-May to September the Etesians blow hard from the north, freshening through the afternoon and setting up turbulence and low-level wind shear as the flow tumbles over Penteli and the ridges rimming the plain; July and August are the peak. Heatwave afternoons in the same weeks also lengthen take-off runs.",
  },
  ATL: {
    en: "Five parallel runways, all aligned roughly east-west, sit at about 310 m on the Georgia Piedmont and carry one of the heaviest connecting loads in world aviation. With no crosswind runway, weather that crosses the field constrains every runway at once rather than shifting traffic to a different heading. Summer convection is the main threat: storms build through the afternoon from June to August and peak in the late afternoon and early evening, when ground stops are most likely. Winters are mild, but rare freezing rain in January or February produces cancellations far out of proportion to the ice that actually falls.",
  },
  AUH: {
    en: "Set on the Gulf coastal plain a short way inland and about 27 m above sea level, this is the emirate's long-haul gateway and the base of the UAE's national carrier, working two parallel runways aligned 13/31. Heat is the constant: from June to September afternoon highs reach the low to mid-40s °C, and density altitude limits takeoff weights. The sharper operational threat is winter fog, which forms on calm, clear nights between November and March and can pin the field at LIFR from the small hours until mid-morning. Blowing dust on a shamal is the third recurring visibility limiter.",
  },
  BCN: {
    en: "Three runways sit on the Llobregat delta barely four metres above the Mediterranean: two parallels on the 06/24 alignment and a third, 02/20, running across them. Two patterns shape the day. A weak overnight land breeze gives way to an onshore sea breeze late in the morning, which can force a change of runway configuration in the middle of the operating day. Autumn is the wet season: from September into November, cut-off lows over the western Mediterranean deliver torrential rain with embedded thunderstorms. On calm mornings from late autumn through winter the flat delta can fill with fog or low stratus, usually lifting during the morning.",
  },
  BKK: {
    en: "Thailand's principal international gateway took over the long-haul schedule from Don Mueang in 2006 and sits on flat delta ground barely 2 m above sea level, working three parallel runways aligned just east of north. The south-west monsoon from May to October is the defining weather: deep convection builds through the day and peaks from mid-afternoon into the evening, bringing heavy rain, sharp visibility drops and thunderstorm outflow that produces low-level wind shear on final approach. Holding and go-arounds are far more common in those hours than in the morning. The dry season from November to February is settled by comparison.",
  },
  BLR: {
    en: "The Deccan plateau site at Devanahalli, north of the city, lies a little over 900 m above sea level, with two parallel runways on an east-west alignment. In December and January clear, calm nights let the ground cool sharply, and radiation fog forms before dawn: visibility has dropped to a few hundred metres or less, delaying departures and forcing diversions. Low-visibility work therefore clusters in the hours around sunrise, not during the day. The strongest convection comes in the pre-monsoon evenings of April and May and again in September and October, the wettest months; the south-west monsoon itself is grey and breezy rather than violent.",
  },
  BNE: {
    en: "Built on reclaimed land near the mouth of the Brisbane River, barely 4 m above sea level, Queensland's busiest field works two parallel runways aligned 01/19. The operational signature is the subtropical storm season from November to March, when afternoon and evening thunderstorms build over the ranges inland and track east across the city, bringing hail, downbursts and short ground stops. A northeasterly sea breeze off Moreton Bay usually sets in during the early afternoon and reverses the lighter morning wind. Ex-tropical lows crossing the Queensland coast in February and March are the other source of prolonged heavy rain.",
  },
  BOG: {
    en: "Set on the Sabana de Bogotá at 2,548 m (8,360 ft), this is one of the highest airports anywhere with regular wide-body traffic, and its two parallel runways are aligned 14/32. Thin air is the constant: take-off runs are long and long-haul departures often carry a payload penalty, though the equatorial position keeps temperature almost constant year-round. The variable is cloud. Rainfall peaks twice, roughly April to May and October to November, when morning stratus and drizzle over the savanna hold the field at instrument minima until the deck lifts around midday.",
  },
  BOM: {
    en: "The main airport for India's financial capital has two intersecting runways, 09/27 and 14/32, which cannot be used at the same time, so almost all traffic flows over a single strip and anything slowing the arrival rate builds a queue fast. The south-west monsoon from June to September decides the year: the city receives some of the heaviest monsoon rainfall of any large Indian city, and intense showers cut visibility, leave standing water on the runway and drive diversions. July and August are the wettest months. Winter mornings can begin hazy, though the dense radiation fog of the northern plains is uncommon on this coast.",
  },
  BRU: {
    en: "Two long parallel runways on a 07/25 heading, plus a crossing 01/19, serve Belgium's largest airport at Zaventem, about 12 km north-east of the capital. The parallels face the prevailing south-westerlies, so wind is seldom the constraint; visibility is. Between October and February, calm nights over the low, damp country of Flemish Brabant leave radiation fog and low stratus that can keep ceilings near approach minima into the late morning, while Atlantic depressions in the same months bring gales and heavy rain. Snow is uncommon here, and disruptive when it arrives.",
  },
  BUD: {
    en: "Hungary's principal international gateway sits on the Pest plain some 16 km southeast of the city at roughly 150 m above sea level, working two parallel runways aligned 13/31. That alignment suits the Carpathian Basin's prevailing northwesterly flow, so days of pure crosswind are comparatively rare. The basin's real hazard is winter fog: under calm high pressure from November to January, radiation fog and low stratus can hold the field near minima through the morning. Summer brings heat and short, sharp afternoon thunderstorms, most often in June and July.",
  },
  CAI: {
    en: "Egypt's main international gateway sits north-east of the city centre at about 115 m above sea level, with three runways aligned roughly north-east to south-west. Rain barely matters here, since the annual total is only a few centimetres, so the visibility hazards come from dust and fog instead. In spring, roughly March to May, the khamsin draws hot southerly air off the desert and can fill the Nile Valley with blowing sand, cutting visibility to a few hundred metres for hours. On still winter mornings from November to February, radiation fog drifting off the Nile Delta does much the same, usually clearing within a few hours of sunrise.",
  },
  CAN: {
    en: "One of mainland China's busiest airports lies in the Pearl River Delta about 15 m above sea level, working five runways on a broadly north–south alignment. The climate is subtropical monsoon, and two spells dominate the year. From February to April, warm maritime air off the South China Sea over cooler ground produces stubborn low cloud, drizzle and poor visibility. From April the pattern turns convective: the first rainy season through June, then afternoon and evening thunderstorms, with tropical cyclones most likely between July and September. Because the delta's airspace is shared with several other busy fields, one storm line delays more than this field alone.",
  },
  CCU: {
    en: "Eastern India's busiest field sits on the Gangetic delta plain barely above sea level, working two parallel runways on a 01/19 alignment as the gateway to the country's north-east and to Bangladesh and Bhutan. Visibility is the dominant operational problem. From late December into January, radiation fog forms over the delta overnight and can hold arrivals below minima until mid-morning, with low-visibility procedures in force through the early bank. The pre-monsoon months from March to May bring Nor'westers - violent late-afternoon squall lines with hail and strong gusts - and the south-west monsoon then soaks the field from June to September.",
  },
  CDG: {
    en: "Four parallel runways at France's main hub sit in two widely separated doublets, each using one strip for landings and the other for departures; it is the gap between the doublets, not the pairing inside them, that allows independent parallel approaches. Fog is the recurring problem. On the flat plain north-east of Paris, radiation fog forms on clear, calm nights from November through February, is densest around sunrise and can hold past mid-morning; low-visibility procedures then cut the arrival rate, and the delay spreads through the connecting bank. Summer brings a different constraint: afternoon thunderstorms over the Paris basin that trigger flow restrictions rather than closures.",
  },
  CGK: {
    en: "Indonesia's principal international gateway sits on the low coastal plain west of Jakarta, a few metres above sea level, with three runways, all roughly east-west, though only two of them are truly parallel. The north-west monsoon runs from about November to March: convection peaks through the afternoon and evening, and heavy thunderstorms with torrential rain force holding, late departures and poor visibility. In January and February, the wettest months, a second rainfall maximum falls overnight and around dawn, and flooding on the approach roads can strand passengers before it troubles the runways. June to September is far more settled, though heat and humidity stay high all year.",
  },
  CKG: {
    en: "Few large Chinese airports work around fog as often as this one. The field lies on the northern edge of Chongqing, in the hill-and-valley country at the eastern end of the Sichuan basin, where humid air stagnates and winds stay light. Low stratus and radiation fog are the standing cool-season problem, from autumn through to early spring, densest either side of dawn and slow to clear because the basin gets little winter sunshine. The field is equipped for low-visibility approaches and has runways to spare for working off the backlog, but those procedures still cut the arrival rate on foggy mornings.",
  },
  CLT: {
    en: "A tightly banked connecting hub in the Carolina Piedmont, {name} works three parallel north–south runways 228 m above sea level. Because arrivals and departures are clustered into narrow connecting waves, disruption costs more here than the weather alone suggests: one line of summer thunderstorms crossing the field between June and August can push an entire bank out of position, and the delay carries into the evening. The other disruptive pattern is winter freezing rain — less common than thunderstorms but far more damaging than snow, and most likely in January and February, when a shallow cold layer sits beneath milder air aloft.",
  },
  CMN: {
    en: "Royal Air Maroc's hub sits at Nouaceur, roughly 30 km inland from the coast and about 200 m above sea level, with two parallel runways on the 17/35 axis. The inland siting matters: moist Atlantic air over ground that cools quickly on clear, calm nights makes {name} prone to fog late in the night. Radiation fog and low stratus are most frequent between October and March, and most events break up during the morning once the sun is up. Rain falls in the same half of the year; the dry summer belongs to the chergui, a hot easterly off the interior that brings haze rather than cloud.",
  },
  CPH: {
    en: "The main interchange for traffic across Scandinavia stands on Amager, barely 5 m above the sea with the Øresund immediately to the east, and works three runways: a parallel 04/22 pair plus a crossing 12/30. That position sets the problem. In spring and early summer, mild air drifting over water that is still cold produces advection fog and low stratus, which can hold ceilings down well into the morning. From October the pattern turns Atlantic — westerly and southwesterly gales, and wet snow that keeps the de-icing pads busy rather than closing the field.",
  },
  CPT: {
    en: "The Western Cape's main airport lies on the Cape Flats between the Table Mountain massif and the Hottentots Holland range, with its main runway numbered 01/19. The defining feature is the south-easterly wind known locally as the Cape Doctor, which blows through the summer months from about October to March and can gust well past 30 knots. It normally puts arrivals on runway 19, approaching from the north, but it comes in strong and gusty, and air spilling over the surrounding high ground adds turbulence and low-level windshear on final. Winter, from May to August, swaps this for north-westerly frontal rain and low cloud.",
  },
  CSX: {
    en: "The main airport for Hunan province in south-central China, {name} works two parallel runways aligned roughly north-south on low ground east of the city. Winter is the difficult season: shallow cold air pooled in the middle Yangtze basin sits under moist southerly flow, giving weeks of low stratus, drizzle and fog from December to February, thickest around dawn. The same set-up occasionally delivers freezing rain, and de-icing is a routine part of the winter operation here. Rain peaks from April to June, with the Meiyu front stalling over the province from mid-June; July and August are hot and comparatively sunny, with scattered afternoon storms.",
  },
  CTS: {
    en: "Hokkaido's main gateway lies about 45 km south-east of Sapporo, next to the JASDF's Chitose air base, and works two parallel 3,000 m runways on a 01/19 alignment. Snow defines the winter: between December and February, bands off the Sea of Japan reach across the Ishikari lowland while lows deepening off the Pacific coast add blowing snow, and either can drop tens of centimetres in a day. Runways then close in rotation for clearing, aircraft queue for de-icing, and delays build through the day, with the heaviest snowfalls cancelling flights by the hundred. In winter the earlier departure is the safer one; summer is the settled season here.",
  },
  CTU: {
    en: "Chengdu's older, closer-in airport now carries mainly domestic traffic, and it sits at about 495 m on the floor of the Sichuan Basin with two parallel runways aligned close to north-south. The basin is the defining fact for the weather: mountains ring it, mean wind speeds are among the lowest in China, and trapped moisture has nowhere to go. From November through February, radiation fog and a low stratus deck form on calm nights and often hang on past mid-morning, with haze keeping visibility mediocre even after the cloud lifts. Summer rain falls disproportionately after dark, and July and August carry the year's thunderstorms.",
  },
  CUN: {
    en: "The busiest gateway to Mexico's Caribbean coast works two parallel runways aligned 12/30, on flat limestone only a few metres above sea level. Two weather regimes matter. The Atlantic hurricane season runs from June to November, with the greatest chance of a direct strike or a precautionary closure between August and October. From November to March, cold-front surges called nortes drive strong winds down from the north, bringing low cloud and rain; a due-north wind meets the 12/30 pair some 60 degrees off the centreline, so most of it arrives as crosswind.",
  },
  DEL: {
    en: "India's busiest airport works four runways, all aligned roughly east–west, with Category III instrument landing systems on the main runways — installed in direct response to the fog season. Sitting on the Indo-Gangetic plain, it loses visibility to dense radiation fog from late December into January, thickened by smog trapped beneath a winter inversion. The worst hours run from a few hours before dawn until mid-morning, and crews or aircraft without Category III clearance divert rather than land. Pre-monsoon dust storms bring sudden gusts in May and June, and the monsoon runs from late June into September.",
  },
  DEN: {
    en: "At 1,655 m above sea level on open prairie northeast of the city, thin air is the defining constraint: takeoff runs lengthen sharply on hot afternoons, and one of the six runways was built to 4,877 m — the longest commercial runway in North America — to absorb that penalty. The four north-south strips lie far enough apart for simultaneous independent instrument approaches, which protects the arrival rate when ceilings drop. Dry microbursts and sudden wind shear are a summer hazard, most often in the late afternoon. The heaviest snow falls in March and April rather than midwinter, and a ground blizzard on this exposed site can close the field outright.",
  },
  DFW: {
    en: "Seven runways — five parallel strips aligned north-south, plus two diagonals — spread across roughly 69 km² between Dallas and Fort Worth, an area larger than the island of Manhattan. The north-south alignment follows the prevailing southerly flow off the Gulf. Spring is the difficult season: from March through May, supercells crossing North Texas bring large hail and damaging gusts, usually in the late afternoon and evening, and hail alone can ground aircraft for inspection. Winter is mostly benign, but occasional freezing rain in January or February halts operations for a day or more.",
  },
  DOH: {
    en: "Qatar Airways' only hub occupies reclaimed coastal land about 4 m above sea level, with two parallel runways on the 16/34 axis, one of them 4,850 m long and among the longest anywhere. Sea level offers little relief in summer: from June to September afternoon temperatures reach and exceed 40 C, raising density altitude and cutting permissible takeoff weights on long sectors. Visibility supplies the rest. Shamal winds from the north-west raise dust over the Gulf, most persistently in early summer, and from November to March moist air over cooling land forms dense dawn fog that can hold the field at LIFR past sunrise.",
  },
  DUB: {
    en: "Ireland's main gateway, and home base for the country's two largest airlines, sits on flat ground near the Irish Sea coast north of the city, about 75 m above sea level; a second parallel runway opened north of the original in 2022. The eastern side of the island is the drier side, so the recurring problem here is not rain but cloud: easterly flow off the cold Irish Sea in spring and early summer drags low stratus and sea fog across the field, sometimes for days at a time. The other thing to watch is the winter gale, when south-westerly storms put a heavy crosswind on runways aligned roughly east–west.",
  },
  DXB: {
    en: "Two parallel runways aligned 12/30, barely 19 m above sea level and a few kilometres from the Gulf coast, carry a schedule built around long-haul connections between Europe, Asia and Africa. The pair is spaced too closely for independent parallel approaches, so the field works a single arrival stream and low-visibility procedures cut the landing rate immediately. Fog is the defining hazard: from December to February, moist air cools overnight and visibility can fall to a few hundred metres between roughly 03:00 and 09:00 local. In summer, afternoon heat above 40 °C from June to September lengthens takeoff runs, and shamal winds carry blowing dust.",
  },
  EWR: {
    en: "Two parallel runways on the 04/22 alignment lie only about 950 feet apart — too close for independent instrument approaches — so once the ceiling drops, arrivals must be sequenced into a single stream. That geometry, inside one of the most congested blocks of airspace anywhere, drives much of the field's delay record; the third runway, 11/29, is too short to help larger aircraft. Summer is the harder season: thunderstorms crossing the New York corridor from June to August trigger ground delay programs, usually late in the afternoon. Winter nor'easters bring heavy snow with northeasterly winds that run close to the 04/22 axis, so the limit is visibility and de-icing, not crosswind.",
  },
  EZE: {
    en: "Argentina's long-haul gateway sits on the flat pampa about 20 km south-west of central Buenos Aires, roughly 20 m above sea level, with two runways on different headings (11/29 and 17/35) which give crosswind options. Flatness and moisture shape the operation. On calm, clear nights from May to August radiation fog forms readily over the surrounding farmland and is a frequent cause of holding and diversion, usually clearing a few hours after sunrise. From November to March the risk shifts to organised evening thunderstorms ahead of a pampero front, arriving with a sharp wind shift from the south-west.",
  },
  FCO: {
    en: "Italy's main intercontinental gateway lies on the Tyrrhenian coast at the mouth of the Tiber, barely five metres above sea level, its long runways running north-north-west/south-south-east with a shorter crosswind strip laid across them. Flat, damp and coastal gives it two distinct problems: radiation fog over the delta on calm late-autumn and winter mornings, which can hold visibility down past the first arrival bank, and winter libeccio storms from the south-west, whose wind sits close to square across the parallels — the case the crosswind runway is there for. Summer is the settled season — hot, dry and stable, with the afternoon sea breeze the main wind of the day.",
  },
  FRA: {
    en: "Germany's largest hub sits in the Rhine-Main lowlands at about 111 metres above sea level and operates four runways: three parallels on the 07/25 alignment — the centre and south pair closely spaced, the north-west landing runway added in 2011 — and Runway 18, north–south and used only for departures. The characteristic problem is winter fog. Between November and January, inversions trap moisture in the basin and produce low stratus that can persist all day, forcing low-visibility procedures and cutting the arrival rate sharply. Because no scheduled flights may take off or land between 23:00 and 05:00, delays that build through such a day end in diversions rather than late arrivals.",
  },
  FUK: {
    en: "Northern Kyushu's principal airport lies about 3 km east of Hakata Station at roughly 10 m above sea level, its two parallel runways both aligned 16/34, north-northwest to south-southeast. Three seasonal patterns dominate: the baiu rain front from mid-June to mid-July, which brings the region's heaviest downpours; the typhoon season in August and September, when Kyushu is often the first of the main islands reached by storms recurving out of the Philippine Sea; and the winter monsoon, when northwesterly flow off the Sea of Japan brings snow showers and a gusty crosswind. Asian dust thins visibility in March and April.",
  },
  GIG: {
    en: "Rio de Janeiro's long-haul airport occupies Governador Island in Guanabara Bay, barely above sea level, and its longer runway is aligned roughly east–west (10/28). Fog is rare here; the disruptive weather is convective. From December to March tropical heat and the sea breeze banking against the coastal ranges set off thunderstorms that build through the afternoon and interrupt ramp work more often than they close the field. Winter is the drier half of the year, but between May and August cold fronts from the south bring the longest spells of low cloud and drizzle, along with a wind shift into the southerly quarter.",
  },
  GRU: {
    en: "Brazil's busiest airport and its main long-haul gateway stands on the São Paulo plateau at about 750 metres, working two closely spaced parallel runways on a 10/28 alignment. Their lateral separation is 375 metres, far too little for independent parallel approaches, so arrival capacity falls away quickly whenever the weather closes in — which it does for two quite different reasons. The cool, dry season from about April to September brings dawn fog and low stratus that hold arrivals or send them to Campinas and Rio. From October to March the wet season takes over, with heavy convection building in the late afternoon and stalling the evening departure bank.",
  },
  HEL: {
    en: "Three runways — two parallel on a 04/22 heading, one crossing on 15/33 — give Finland's main airport a crosswind option in almost any wind, on a site 55 m above sea level about 17 km north of Helsinki. Winter runs the operation from November to March: packed snow, freezing drizzle and near-continuous de-icing, worst in the queue before the early-morning departures. In early winter, while the Gulf of Finland is still open water, snow showers streaming off it can cut visibility within minutes; November and December are the months for that.",
  },
  HGH: {
    en: "Traffic here serves the southern half of the Yangtze delta, on low ground beside the Qiantang estuary a short way from Hangzhou Bay. Two weather regimes dominate the calendar. From mid-June to mid-July the meiyu front stalls over the lower Yangtze, and days of low stratus, drizzle and embedded heavy rain keep ceilings marginal for long stretches. The second is the typhoon season: systems tracking up the Zhejiang coast between July and September are what bring wholesale cancellations, usually visible a day or two in advance as the storm approaches.",
  },
  HKG: {
    en: "Built on reclaimed land off the north coast of Lantau Island, the field works three parallel runways on a 07/25 alignment, all of them barely above sea level. The Lantau hills, rising above 900 m south of the approach, are the defining hazard: easterly and south-easterly flow spills over the ridges and sets off low-level windshear and turbulence on final, which is why the Observatory runs a laser-based windshear alerting system here. Spring is the visibility season, with sea fog most likely from February to April and worst around dawn. Tropical cyclones run from roughly May to November and peak between July and September.",
  },
  HND: {
    en: "Four runways on reclaimed land in Tokyo Bay — two of them parallel and aligned north-south — sit only a few metres above sea level and carry a large share of Japan's domestic traffic alongside international long-haul routes. The approach and departure paths cross, so the runways cannot be worked independently: the field runs either a north-wind or a south-wind configuration, and a wind shift rearranges the arrival flow across the whole airport. Typhoons are the main disruptor, most likely from August to October and peaking in September. In January and February a south-coast low can drop wet snow, and even a few centimetres forces runway closures for clearing.",
  },
  HYD: {
    en: "The Shamshabad site south of the city lies on the Deccan plateau, about 620 m above sea level, and that height tells in the pre-monsoon weeks. May afternoons reach close to 40 °C, so density altitude climbs and take-off performance must be calculated for it; the same weeks bring short, violent evening thunderstorms whose gust fronts can raise dust and swing the wind abruptly across the east-west runways. From June to September the south-west monsoon takes over with cloud, moderate rain and afternoon convection. Winter mornings are cool and can start hazy, but the field escapes the dense fog that shuts airports on the north Indian plain.",
  },
  ICN: {
    en: "Built on reclaimed land between two islands in the Yellow Sea west of Seoul, this is South Korea's long-haul hub, with four runways all aligned north-northwest to south-southeast and a field elevation of only about 7 m. The exposed coastal site is the weak point: sea fog forms over the cold Yellow Sea and drifts across from April to July, usually at night and in the hours after dawn, and can hold visibility down for hours. Spring also carries dust from the Gobi across the peninsula, and the Changma rains of late June and July bring heavy convective downpours.",
  },
  IST: {
    en: "Turkey's main hub sits on the European side of the city, a few kilometres inland from the Black Sea and about 100 metres above sea level, its runways all aligned close to north–south. That coastal exposure drives the winter risk: when cold northerly air crosses the open sea, sea-effect snow bands can settle over the site and pile up quickly, typically between December and February. Snow is the one condition that has shut the field outright, and heavy bands arrive with little lead time. Autumn and early winter bring morning fog around dawn; summers are hot, dry and operationally quiet.",
  },
  JED: {
    en: "The Red Sea gateway for pilgrim traffic to Mecca sits barely 15 m above sea level, its parallel 16/34 runways lying roughly along the coast. Summer is a slow grind: from June to September, temperatures near 40 °C over a warm sea hold dew points in the high twenties, so density altitude stays elevated and the humidity barely eases overnight. The genuinely disruptive weather is rare and brief — the rainy season from November to January, when a single storm can drop enough water to flood the surrounding roads and stall surface movement. Dust haze off the interior is the routine visibility limiter.",
  },
  JFK: {
    en: "New York's principal transatlantic gateway sits on low, flat ground beside Jamaica Bay, about 4 m above sea level, with four runways in two parallel pairs — 04/22 and 13/31 — so the field can be reconfigured for almost any wind. From April to June, onshore flow carries warm, humid air over the still-cold shelf water and produces advection fog and low stratus that can hold into the morning. Between December and March, coastal lows track up the seaboard with snow, freezing rain and easterly gales. Summer thunderstorms peak in the late afternoon and evening, exactly when the transatlantic departure bank builds.",
  },
  JNB: {
    en: "Southern Africa's main international gateway sits on the Highveld at 1,694 m above sea level, and that altitude shapes everything else. Thin air lengthens the take-off run, which is why runway 03L/21R measures more than 4,400 m, among the longest on the continent; hot summer afternoons raise density altitude further and can force weight restrictions on long-haul departures. From October to March, Highveld convection brings frequent afternoon thunderstorms, often with hail, usually firing between mid-afternoon and early evening. Winter, May to August, is the reverse: dry, largely cloudless and cold, with morning smoke haze under the inversion the main limit on visibility.",
  },
  KIX: {
    en: "Osaka's international field stands on an artificial island in Osaka Bay, linked to the mainland by a single road-and-rail bridge, with two runways aligned 06/24 only a few metres above the water. The low, exposed siting is the story: in September 2018 Typhoon Jebi drove a storm surge across the apron and a drifting tanker struck the bridge, closing the airport for days. Typhoons are the late-summer risk, peaking in August and September; the everyday one is the baiu rainy season, which locally averages early June to around 20 July, with low cloud and heavy rain. Open water on every side also leaves the runways exposed to unobstructed crosswinds.",
  },
  KMG: {
    en: "Yunnan's main hub and a Chinese gateway towards South-East and South Asia stands at roughly 2,100 m on the plateau north-east of the city, high enough that elevation and afternoon heat push density altitude up and lengthen take-off runs. The climate is unusually even, hence the spring city nickname, but the year still splits hard. From May to October the south-west monsoon delivers most of the rain, typically as late-afternoon and evening showers and thunderstorms. The dry half-year is bright and largely clear, though cool-season mornings can bring low cloud and fog to this plateau site, which has caused more disruption than the mild reputation suggests.",
  },
  KUL: {
    en: "Malaysia's main international airport occupies a low-lying plain at Sepang in Selangor, about 45 km south of Kuala Lumpur and close to sea level, with three runways — a parallel 14/32 pair and a third aligned 15/33. At 2.7°N there is no dry season, only shifting rain regimes. The heaviest convection comes in the inter-monsoon months, roughly April–May and October–November, when the sea breeze sets off thunderstorms over the Selangor lowlands in the late afternoon and evening. Those same months bring the most Sumatra squalls — line storms off the Malacca Strait that reach the field before dawn with sudden gusts and low-level wind shear.",
  },
  KWI: {
    en: "Kuwait's only commercial airport, sharing its field with a co-located air base, sits about 63 m above sea level at the head of the Gulf, its runways aligned north-northwest to south-southeast. Summer here is among the region's most extreme: July afternoons commonly pass 45 °C, and the persistent northwesterly shamal of June and July lifts dust off the Mesopotamian floodplain, holding visibility down for days rather than hours. Winter brings the opposite failure mode — radiation fog on calm December and January nights, usually densest shortly before sunrise and slow to lift once the sun is up.",
  },
  LAS: {
    en: "An origin-and-destination field rather than a connecting hub, it works two pairs of runways — one north–south, one roughly east–west — at 665 m above sea level in the Mojave. That elevation is much of the operational story: on a 43 °C July afternoon the density altitude reaches about 6,000 ft, lengthening take-off runs and forcing weight penalties on the heavier departures. Cloud is rarely the constraint, and the field is clear far more often than not. The exception is the summer monsoon from July into September, when afternoon thunderstorms bring gusty outflow, blowing dust and brief, sharp drops in visibility.",
  },
  LAX: {
    en: "Four parallel runways in two pairs flank the terminal area, with the shoreline just off the western thresholds, and that proximity governs the operating day. From late spring into summer the marine layer pushes ashore overnight and holds ceilings low well into the morning, cutting the arrival rate until it burns off, which is why early banks slip while midday ones run to schedule. Santa Ana winds work the other way round: offshore and gusty from the north-east, mainly October to March, they flip the field from its usual west flow into east flow, so approaches come in over the ocean instead of over the city.",
  },
  LGW: {
    en: "The UK's second-busiest airport by passengers runs almost everything through one strip, 08R/26L; the northern runway sits too close for simultaneous use and has so far served only when the main one is out of action. That leaves no spare capacity when the weather bites, so delay compounds here faster than at two-runway fields. The usual culprits are winter ones: radiation fog forming in the Mole valley on clear, calm December and January nights, and the gusty south-westerlies of Atlantic depressions, which strike the runway at an angle and drive the crosswind component up. Snow is rare, and disproportionately costly for the same single-runway reason.",
  },
  LHR: {
    en: "Two parallel runways aligned roughly east–west, worked in segregated mode with one taking arrivals and the other departures, leave no spare capacity to absorb a bad morning, so weather turns into delay here fast. Westerly operations dominate, about seven days in ten, so most approaches run in over the city. The critical period is late autumn and winter, when radiation fog forms in the Thames Valley on calm, clear nights and lingers past dawn; low-visibility procedures then cut the arrival rate, and the first arrival bank of the day is hit hardest, most often from November to January. Atlantic depressions add gusty south-westerly crosswinds through the same months.",
  },
  LIM: {
    en: "Peru's main airport and a principal connecting hub on South America's Pacific coast lies at Callao, close to sea level, with two parallel runways aligned 16/34 along the shoreline. The cold Humboldt Current and the marine inversion it sustains give the field its defining problem: from about May to November the garúa season covers the coast with a deep, low stratus deck that drizzles without ever raining properly. Ceilings are worst between late night and mid-morning, and holding or diversion follows when the deck fails to lift. From December to April the inversion weakens and the airport is largely clear.",
  },
  LIS: {
    en: "Few large European hubs sit this close to their city: Portugal's principal gateway is barely 7 km from the centre, and runs all of its airline traffic on one long runway aligned roughly north-north-east to south-south-west, the shorter second strip being closed to traffic. That single-runway layout is why weather bites — one blocked runway propagates delay through the rest of the day. Through summer the nortada, the persistent northerly along the Portuguese coast, freshens each afternoon and makes for gusty, turbulent finals. The genuinely disruptive season is winter, when Atlantic fronts from October to March bring rain and crosswinds.",
  },
  LOS: {
    en: "Nigeria's principal international gateway sits in Ikeja, a little inland from the Atlantic at about 41 m above sea level, with two parallel runways on the 18/36 axis. Two seasons shape the operation. From December to February the Harmattan pushes Saharan dust down to the coast, and in the worst episodes visibility sits below approach minima for hours at a stretch, most often around dawn; such spells have sent arrivals to Accra and Abuja. The rest of the year brings convective rain, peaking around June and again in September, with squall lines that stop ground handling while they pass. August is the drier break between the peaks.",
  },
  MAA: {
    en: "The main airport of India's south-east coast has its principal runway on an east-west alignment, plus a shorter crossing runway that spans the Adyar river on a bridge and sees limited use. The wet season runs against the Indian norm: most rain falls with the north-east monsoon between October and December, November being the wettest month, and this is also when depressions and cyclones forming over the Bay of Bengal bring sustained rain, low cloud and gusty onshore winds. Flooding has closed the field before, most severely in December 2015. April to June is hot and humid, with a strong afternoon sea breeze but comparatively little rain.",
  },
  MAD: {
    en: "Spain's largest airport stands on the central Meseta at about 610 m above sea level and works four runways in two pairs, one aligned north–south, the other north-west/south-east, which allows arrivals and departures to be segregated. Elevation and a continental interior climate are what crews feel here: July and August afternoons above 35 °C lift density altitude well beyond the field elevation and lengthen the take-off run for heavy departures. Storms build over the Sierra de Guadarrama to the north-west and drift across in the late afternoon. In winter, calm high-pressure nights bring radiation fog, and although snow is rare it has shut the field completely.",
  },
  MAN: {
    en: "The largest UK airport outside London, and the long-haul gateway for the north of England, works two parallel runways, 05L/23R and 05R/23L, set only about 390 m apart — too close for independent parallel approaches, so they run in segregated mode, one taking arrivals and the other departures. Weather here is Atlantic and relentless rather than dramatic: low cloud, drizzle and a prevailing south-westerly that lines up well with 23, the direction in use most days. The disruptive season is October to February, when named windstorms bring gusts and low-level wind shear on final; the ceilings low enough to matter usually arrive with those fronts rather than with fog.",
  },
  MCO: {
    en: "Four parallel runways in two widely separated pairs, aligned roughly north–south, sit almost at sea level in central Florida, serving one of the busiest leisure gateways in the United States. The dominant weather is convective. From June through September the Atlantic and Gulf sea breezes meet over the peninsula on most afternoons, and the thunderstorms that form bring lightning that halts ramp handling, along with wind shear and heavy rain on approach; the usual window is mid-afternoon into the evening. Atlantic hurricane season runs from 1 June to 30 November, with the greatest risk between August and October. Winter mornings bring shallow fog instead.",
  },
  MEL: {
    en: "Almost all of Victoria's airline traffic works from this field on the plains northwest of the city, about 130 m above sea level, where the long north–south runway 16/34 is crossed by the shorter 09/27. Southern Ocean cold fronts set the pattern: ahead of one, a hot northerly swings abruptly to the southwest as it passes, with squally showers and low cloud on the trough line, most often in spring and early summer. Calm mornings from May to August bring radiation fog that can hold arrivals until mid-morning. There is no curfew, so overnight freight and delayed evening arrivals still land here.",
  },
  MEX: {
    en: "Wedged into the Valley of Mexico at about 2,230 m above sea level and ringed by mountains, the field owes most of its operational character to altitude. Its two parallel runways, 05L/23R and 05R/23L, sit too close together for independent simultaneous operations, so capacity stays tight even in fair weather. On hot April and May afternoons, before the rains arrive, density altitude rises far above the field elevation and long-haul departures give up payload. From June to October the wet season brings violent late-afternoon and evening thunderstorms, with hail a real if occasional hazard.",
  },
  MIA: {
    en: "Four runways — three roughly east–west and one crosswind — serve the main United States gateway to Latin America and the Caribbean, on a field only a couple of metres above sea level. The wet season from May to October dominates the operational picture: sea-breeze convergence over the flat peninsula fires thunderstorms on most afternoons, and it is lightning near the field, rather than low cloud, that halts ramp work and leaves aircraft standing at the gate. Those cells usually build from mid-afternoon into early evening. The Atlantic hurricane season runs from June to November, with the greatest risk from mid-August through October.",
  },
  MUC: {
    en: "Bavaria's Lufthansa hub stands on the marshy Erdinger Moos north-east of the city, its two parallel runways set some 2,300 m apart — far enough for independent arrivals and departures. That damp plain fogs readily on calm nights, and from November to January low stratus and freezing conditions put the field into low-visibility procedures and fill the de-icing pads. The Alps to the south supply the rest: föhn in spring and autumn brings gusty southerly winds almost square across the 08/26 pair, with turbulence on final, while summer afternoons produce thunderstorms that drift north off the mountains and stop ramp work for an hour at a time.",
  },
  NBO: {
    en: "East Africa's principal hub and the base of Kenya Airways works from a single runway, 06/24, at about 1,624 m above sea level, high enough that takeoff performance is a planning item. With only one runway there is no parallel to fall back on, so any closure ripples through the rest of the day. Two wet seasons drive the delays: the long rains from March to May and the short rains from October to December, both dominated by afternoon and evening thunderstorms. From June to August the pattern flips to cool, grey mornings with low stratus and drizzle.",
  },
  NKG: {
    en: "Jiangsu's main hub lies well south of Nanjing on the low ground south of the Yangtze, and works two runways. The cold season tests it hardest: cold surges from the north meet moisture off the river, and snow, sleet and occasional freezing rain are most likely in January — usually de-icing queues and long taxi times, though a heavy fall can close the field for a day or more. Radiation fog on still mornings is the other recurring visibility problem from late autumn onwards. Summer is wet, with the plum rains from mid-June to mid-July and afternoon thunderstorms after them.",
  },
  NRT: {
    en: "Tokyo's long-haul and freight counterweight to Haneda lies about 60 km east of the city on the Shimosa plateau, roughly 40 m above sea level, with two runways on a 16/34 alignment. Winter brings the wind: north-westerly gales off the Asian mainland make approaches gusty and sheared, and low-level windshear is a recognised hazard here. Typhoons from August to October are the main closure risk, while heavy snow - uncommon but not unknown in January and February - has halted operations outright. A 23:00 curfew closes the field overnight; landings are allowed until midnight only when the delay is not the airline's fault, so a longer hold ends as a diversion.",
  },
  ORD: {
    en: "Rebuilt in stages from intersecting runways to six parallel east-west strips plus two diagonals, {name} is one of the main connecting points for US domestic traffic, at roughly 200 m elevation and about 20 km inland from Lake Michigan. That distance matters from April to June, when the lake is still much colder than the land: on warm days the lake breeze reaches the field in the early afternoon, swings the surface wind easterly and forces a configuration change that cuts the arrival rate. Winter is the harder season, when snow, low ceilings and de-icing queues stack departures and push delays across the wider network.",
  },
  OSL: {
    en: "Norway's main gateway lies inland on the Romerike plain, some 35 km northeast of the capital at roughly 208 m, with two parallel runways set far enough apart for independent operation. Being away from the fjord makes it distinctly colder than the city in winter. From November to March the operational question is snow and ice rather than wind: de-icing before the morning departure bank, and continuous clearing, with the parallel layout letting one runway be swept while the other stays open. Under calm winter high pressure, cold air pooling on the plain also brings freezing fog and low ceilings.",
  },
  OTP: {
    en: "Romania's principal international airport lies on the flat Wallachian plain north of Bucharest at about 95 m above sea level, with two parallel runways aligned 08/26. Winter is the season that tests it: the Crivăț, a cold, dry northeasterly off the plains to the east, can bring blizzards and drifting snow in January and February, laying a quartering crosswind on the 08/26 pair while blowing snow cuts visibility and forces repeated clearing. Calm winter nights bring radiation fog instead. From June to August the pattern flips to heat and vigorous late-afternoon thunderstorms.",
  },
  PEK: {
    en: "Northern China's long-established international gateway, sharing the capital's traffic with Daxing since 2019, works three runways aligned broadly north–south on a field about 35 m above sea level. What shapes operations here is visibility rather than wind: from November to January, calm high-pressure spells trap haze and fog over the North China Plain and can hold the airport in IFR or worse for a whole morning. March and April bring dust on north-westerly winds off the Mongolian plateau, which can cut visibility within an hour. July and August are the wettest months, with convective showers.",
  },
  PER: {
    en: "Western Australia's main gateway marshals the fly-in fly-out charters that serve the state's mining regions, working a long 03/21 main runway and a shorter 06/24 cross runway on a coastal plain 20 metres above sea level. Summer is a wind story rather than a cloud story: mornings run light and easterly, then the Fremantle Doctor, a firm south-westerly sea breeze, sets in during the afternoon and swings arrivals onto runway 21. The cool season from April to October brings the opposite problem — around nine fog events a year, almost all of them overnight or shortly after dawn, often on the clear, calm night that follows a cold front.",
  },
  PHX: {
    en: "Three parallel runways on an east–west alignment sit at 1,135 feet (346 m) above sea level, and that elevation combines with heat to set the operating limits. With June and July highs routinely above 40 °C, density altitude runs thousands of feet above the field elevation, lengthening takeoff runs and cutting payload; in extreme heat it can exceed the certified temperature limits of some regional jets. The North American monsoon, dated 15 June to 30 September, adds the second hazard: haboobs — dust walls driven by thunderstorm outflow — that can cut visibility to near zero within minutes, along with microbursts. Both usually arrive in the late afternoon or evening.",
  },
  PRG: {
    en: "The Czech Republic's main gateway sits on a plateau west of Prague at about 380 m above sea level, with a primary runway 06/24 and a shorter 12/30 crossing it. Winter is the constraint here: when high pressure caps the Bohemian basin, an inversion can hold low stratus and fog over the airfield for days at a time, most often from November to February, and mornings are the worst of it. Freezing drizzle out of that stratus is the icing risk in the same months. Summer trouble is briefer — afternoon thunderstorms between June and August.",
  },
  PTY: {
    en: "Panama's main airport is the principal connecting hub between North and South America, with two parallel runways aligned 03/21 at about 40 m above sea level. Nine degrees north of the equator, it has almost no seasonal temperature swing; the year divides into a wet and a dry half instead. From May to mid-December, convective showers and thunderstorms build through the afternoon and peak in the early evening, cutting ceilings and visibility sharply but usually only for an hour or two at a time. The dry season, roughly mid-December to April, brings gusty northerly trade winds and generally good ceilings.",
  },
  PVG: {
    en: "Built on reclaimed land at the mouth of the Yangtze, barely above sea level, this is Shanghai's long-haul and freight field, with four runways on a broadly north–south alignment. Coastal exposure sets the pattern. In spring, warm air moving over a still-cold sea brings advection fog that usually bites in the morning hours; from mid-June to mid-July the meiyu front stalls over the delta with days of low cloud and rain; and from July to September tropical cyclones tracking up the East China Sea force wholesale cancellations rather than mere delays. Summer afternoon thunderstorms fill the gaps between those spells.",
  },
  RUH: {
    en: "Riyadh's airport lies on the Najd plateau about 625 m above sea level, a height that matters more than it sounds: with June-to-August afternoons near 45 °C, density altitude climbs to roughly 1,900 m and stretches the takeoff run on the two parallel 15/33 runways. Far from any coast, the field sees comparatively little fog. Its recurring visibility problem is airborne dust: frontal outbreaks from March to May, then the northwesterly shamal that blows through the summer, either of which can cut visibility below 1,000 m within minutes. Spring dust most often arrives in the afternoon, behind a wind shift into the northwest.",
  },
  SCL: {
    en: "Chile's principal airport lies in the Santiago basin at about 474 m, penned between the Andes to the east and the coastal range to the west, with two parallel runways aligned 17/35. The basin is the weather story. Under the winter inversion, from May to August, radiation fog and trapped haze settle overnight and can hold visibility below approach minima until the sun burns through, usually in the late morning; the same months carry the Mediterranean climate's frontal rain. Summers are dry and almost cloudless. The terrain east of the field also keeps missed-approach and departure gradients demanding whatever the weather.",
  },
  SEA: {
    en: "The Pacific Northwest's main international gateway works three parallel runways aligned north–south at 132 m above sea level, and their spacing explains much of what happens here in poor weather: the two original strips lie only about 240 m apart, too close for simultaneous instrument approaches, which is why a third was added in 2008. From October to March, marine air off Puget Sound holds low stratus and drizzle over the field, and on those mornings the arrival rate falls well below the fair-weather figure. Ceilings are usually lowest around dawn in November and December; summer is the driest and clearest season.",
  },
  SFO: {
    en: "Two pairs of runways cross here at almost right angles — 10/28 and 01/19 — and each pair is spaced only about 230 m apart, too close for independent approaches in cloud. That geometry is why the summer marine layer matters so much: from May into September, cool Pacific air pushes stratus over the bay overnight, ceilings stay low into the morning, and the arrival rate roughly halves until the deck burns off, usually mid to late morning. Arrivals between 7 and 11 a.m. are the most exposed. Afternoons swing the other way, with a westerly sea breeze through the Golden Gate gap putting a direct crosswind on the 01s.",
  },
  SHA: {
    en: "Shanghai's older, closer-in airport carries mainly domestic and short-haul regional traffic, and its two parallel runways run north-south on flat delta ground only a few metres above sea level. That siting matters, because the Yangtze delta is fog country: advection fog forms readily on late-winter and early-spring mornings, roughly February to April, when mild, damp air drifts over colder ground. Mid-June to mid-July brings the meiyu, weeks of low cloud and persistent rain with heavier downpours embedded in it. From July to September typhoons and their remnants add crosswinds, heavy rain and outright closures.",
  },
  SIN: {
    en: "Sitting a little over one degree north of the equator on the island's eastern tip, this is one of South-East Asia's principal transfer hubs, working two parallel runways on the 02/20 alignment. That latitude spares it tropical cyclones, which need more Coriolis force to develop; the disruption here is convective instead. Sumatra squalls — line storms that form overnight over Sumatra and the Malacca Strait — sweep across mostly between 03:00 and 08:00 local time from about April to November, with abrupt wind shifts and heavy rain. Thunderstorms peak in the inter-monsoon months of April–May and October–November, and lightning regularly halts ramp work, delaying aircraft that could otherwise fly.",
  },
  SYD: {
    en: "Australia's busiest airport sits on the shore of Botany Bay at roughly 6 m elevation, with two parallel north–south runways, 16R/34L and 16L/34R, crossed by the east–west 07/25. Winter westerlies push traffic onto that single east–west strip and cut the arrival rate, while in summer a southerly buster can swing the surface wind through 180 degrees within minutes. Radiation fog is a further risk on calm mornings from May to August, usually lifting by mid-morning. A curfew from 23:00 to 06:00 blocks late recovery flights, so afternoon disruption often rolls into the next day.",
  },
  SZX: {
    en: "Built on the eastern shore of the Pearl River estuary, barely above sea level, this is one of the busiest airports in southern China and shares crowded delta airspace with Hong Kong, Guangzhou and Macau. Its weather runs on the South China monsoon. From late February into April, warm, humid air off the sea moves over cooler ground and coastal fog can keep visibility low for days at a time. April to June is the pre-summer rain season, with squall lines and thunderstorms, and from May to November the coast is exposed to typhoons, most often in the July-to-September peak, when a single storm can close the field outright.",
  },
  TAO: {
    en: "Shandong's principal airport moved to a new site at Jiaozhou, north-west of Jiaozhou Bay, in 2021, where it works two widely spaced runways aligned close to north-south. Sea fog is the defining hazard: from April to July, mild moist air drifting over the still-cool Yellow Sea condenses and is carried inland over the bay, and the Qingdao coast is among the foggiest in China. It usually thickens overnight, holds visibility down through the early morning and lifts once the land warms. Winter is the drier, clearer half of the year, though cold outbreaks from the continental interior bring gusty northerly wind and occasional snow from December to February.",
  },
  TLV: {
    en: "Israel's principal international gateway sits on the coastal plain about 20 km south-east of Tel Aviv, roughly 40 m above sea level, with three runways. Rain falls almost entirely between November and March, when low-pressure systems arriving from the eastern Mediterranean bring squally showers and occasional thunderstorms; the summer half-year is effectively dry. Summer days follow the sea breeze, light or easterly around dawn, a steady westerly by early afternoon. The sharper hazard comes in spring and early autumn, when a sharav draws hot desert air off the Negev and Sinai and dust haze can hold visibility down for a day or more.",
  },
  TPE: {
    en: "On Taiwan's north-western coast, about 40 km from Taipei, two parallel runways aligned 05/23 carry the island's long-haul traffic. That heading sits close to the winter north-easterly monsoon flow, so crosswind is seldom the limiting factor; the monsoon itself is, driving persistent low stratus and drizzle across northern Taiwan from October to March, when marginal ceilings are routine. The fog season runs from January to March and peaks in February and March, when advection fog can sit over the field from late evening into mid-morning without burning off at sunrise. Typhoons between July and October bring the heavier disruption, sometimes suspending flights for the better part of a day.",
  },
  VIE: {
    en: "Austria's hub sits in the Vienna Basin southeast of the city at about 183 m, working two crossing runways, 11/29 and 16/34. The basin's shape matters more than the elevation: it opens between the eastern Alps and the Carpathians, so the prevailing northwesterly is channelled and can gust hard, while the same low ground traps cold air under winter high pressure. From November to February, radiation fog and low stratus form overnight and often persist to mid-morning. In summer, the disruptive weather arrives instead as afternoon and evening thunderstorms drifting off the Alps.",
  },
  WAW: {
    en: "Poland's busiest airport lies only about 10 km south-west of the city centre, on the flat Mazovian lowland at 110 m above sea level, with two intersecting runways: the longer on a 15/33 heading, the shorter on 11/29. The continental setting shows at both ends of the year. From December to February, snow, freezing rain and freezing fog under stagnant high pressure drive low-visibility procedures and de-icing queues, usually worst around dawn. Between June and August the pattern flips to afternoon thunderstorms that interrupt ramp work and stack arrivals for an hour or two at a time.",
  },
  WUH: {
    en: "Hubei's main hub sits north of the Yangtze on low ground at the eastern edge of the Jianghan plain, at a crossroads of China's main north-south and east-west air routes - which is why summer disruption here spreads delays well beyond the province. The wettest and most awkward stretch runs from mid-June to mid-July, when the plum-rain front parks over the middle Yangtze; along this part of the river its heaviest rain tends to come overnight and around dawn rather than in the afternoon. July and August then turn oppressively hot and humid. Calm, damp mornings from December to February bring fog and low cloud that hold arrivals until the sun clears them.",
  },
  XIY: {
    en: "The main gateway to north-west China sits in the Guanzhong basin, a flat corridor along the Wei river hemmed in by the Qinling range to the south and the loess uplands to the north. That enclosure shapes the flying weather: from late autumn to early spring cold air stagnates in the basin, and radiation fog — freezing fog in cold spells — mixed with winter haze regularly drops visibility to IFR or worse between midnight and mid-morning. The fog often lifts by late morning, but in a multi-day stagnation the murk can hold visibility down all day. Summers are hot, with scattered afternoon thunderstorms in July and August.",
  },
  XMN: {
    en: "The main airport for southern Fujian works a single runway aligned north-east to south-west, on the northern edge of Xiamen Island, with no parallel to fall back on. Typhoons are the main event: about three quarters of Fujian's tropical-cyclone landfalls come between July and September, and a storm crossing Taiwan or reaching the coast can halt movements for most of a day. Spring brings a quieter but more frequent problem: advection fog over the cool strait from February to April, mostly overnight and early morning. From October into April the north-east monsoon funnels down the strait and blows hard, close to the runway axis.",
  },
  YUL: {
    en: "Quebec's principal international gateway and the busiest airport in the province now works two parallel runways on a 06/24 heading, 36 metres above sea level at Dorval, in the west of the island of Montreal. The defining condition is a hard continental winter: snow falls from November through April, and through January and February it is clearance and de-icing, not ceilings, that set the departure delay. Freezing rain is the sharper hazard, driven by a warm layer aloft over sub-freezing surface air, and it can arrive at any point in that cold season. Summers are humid, with late-afternoon thunderstorms that rarely close the field for long.",
  },
  YVR: {
    en: "Canada's Pacific gateway occupies Sea Island in the Fraser delta, barely four metres above the water, with two parallel east–west runways and a shorter 12/30 crosswind strip. The delta is fog country: under an autumn or early-winter ridge of high pressure, radiation fog forms overnight on the flats and can hold visibility down well past dawn, which is why low-visibility procedures matter more here than the region's mild reputation suggests. The other winter set-piece is cold outflow air draining down the Fraser Canyon from the interior; when moist Pacific air rides over that shallow cold layer, the result is freezing rain, and occasionally snow heavy enough to stop the field.",
  },
  YYZ: {
    en: "Canada's busiest airport and its principal long-haul connecting point lays out five runways — three on a north-east/south-west heading, two on a north-west/south-east one — about 173 metres above sea level north-west of downtown Toronto. Winter, from December through March, sets the operating rhythm, and the constraint is usually the ground rather than the sky: departures pass through a central de-icing facility that is the largest of its kind anywhere, and the queue there, not the ceiling, is what turns into delay. Freezing rain is the sharper hazard, most frequent in the coldest stretch from December to February, when a warm layer aloft overruns sub-freezing air at the surface.",
  },
  ZRH: {
    en: "Switzerland's main hub lies on the plateau north of the city at roughly 432 m, with two long runways, 16/34 and 14/32, and a shorter 10/28 crossing the field. Two regional patterns shape the difficult days. From late autumn into February, stratus trapped beneath an inversion can cap the Swiss plateau for days on end, holding ceilings low while the Alps above stand in sunshine. Föhn — the warm, gusty southerly spilling off the Alps, most frequent in autumn and spring — keeps traffic on the south-facing runways 14 and 16 and brings turbulence and wind shear on final.",
  },
};

/** The profile paragraph for an airport in `lang`, or undefined when it has none.
 *  A single {name} placeholder is filled with the display name the page is already using. */
export function airportProfile(iata: string, lang: string, name: string): string | undefined {
  const map = PROFILES[iata.toUpperCase()];
  if (!map) return undefined;
  const tmpl = lang === "en" ? map.en : map[lang];
  return tmpl ? tmpl.replace(/\{name\}/g, name) : undefined;
}

/** IATA codes that carry a profile — used by the coverage test. */
export const AIRPORT_PROFILE_CODES = Object.keys(PROFILES);
