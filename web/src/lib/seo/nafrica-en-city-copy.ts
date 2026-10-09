// ENGLISH PARAGRAPH FOR THE CITIES OF EGYPT, LIBYA, MAURITANIA AND WESTERN SAHARA.
//
// Twin of maghreb-city-copy.ts, same gate and same contract, the other side of the border and
// the other language: the paragraph appears ONLY when the page renders in English AND the place
// is in one of those four countries. `naCityCopy` is the single door and checks four things in
// order — language, country, shadowed twin, row — and on any miss it returns undefined and the
// caller renders exactly as before. The risk of this file is bounded above: at worst a paragraph
// is missing, never a wrong one appears.
//
// ── WHY THIS IS NOT THE MAGHREB LAYER WITH FOUR MORE COUNTRIES ─────────────────────────────
// Because the language is different, and because the SEARCH is different in a way that changes
// what the paragraphs have to say. Measured 09.10.2026 (figures in nafrica-en-city-facts):
//
//   THE MAGHREB wants a horizon — 15, 25, 30 days. THIS market wants a MONTH. Nine of the ten
//   top autocomplete continuations for "hurghada weather" are month names; "cairo weather" and
//   "tripoli libya weather" both continue first with "by month". No other market measured in
//   this project behaves that way.
//
//   AND YET it is not the whole market: "port said weather", "damietta weather", "tanta
//   weather", "suez weather", "tobruk weather" continue with today, forecast, now, yesterday,
//   tomorrow and nothing else. Egypt holds both kinds a hundred kilometres apart. So the month
//   language lives in a SEPARATE template pool, drawn only where `draw: "season"` was measured —
//   eight rows of ninety-four. Writing it everywhere would have put a holiday question on a
//   Delta mill town.
//
// ── WHAT EACH VIEW SAYS ────────────────────────────────────────────────────────────────────
// The same discipline as the sister layers: every view speaks its own measured word instead of
// all of them sharing one paragraph of solar geometry derived from latitude alone — which is
// what these pages carried before, and which gave Hurghada and Osaka the same sentence with two
// numbers swapped. Here that means the radar page talks about whether it will rain at all, the
// air page about dust as much as traffic, the climate page about months, the heat page about
// the khamsin, and the Red Sea pages about water you can still swim in at Christmas.
//
// TYPOGRAPHY: English house form — spaced em dash ( — ), straight quotes, a space in "24 °C".
// No protected spaces: that is a French rule and does not apply here.
import { stableHash } from "./stable-hash";
import { localizedCity } from "@/lib/place-i18n";
import {
  CLIMATE_NA_MECH,
  CLIMATE_NA_MECH_2,
  CLIMATE_NA_NAME,
  isEnglishNorthAfricaPage,
  naCityFacts,
  type NaCityFacts,
  type NaCityRef,
} from "./nafrica-en-city-facts";

/** The views a paragraph is written for. The names follow CapitalCityView exactly — the same
 *  hook points, so nothing has to be translated at the call site and there is one place to read
 *  when a view is added. `weather` is the one addition: the capital layer has none, because
 *  every capital carries a hand-written portrait, while 144 of the 186 cities here carry none
 *  and their main page had no place-specific English sentence at all. */
export type NaCityView =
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
  | "outdoor"
  | "climaterisk";

/** A view's templates. `wind` is drawn only where the row names a wind; `season` only where the
 *  autocomplete probe measured month intent. */
interface Templates {
  base: readonly [string, string, string];
  wind?: readonly string[];
  season?: readonly string[];
}

/** Slots available in any template:
 *    {city}     the city name, already localized by the caller
 *    {adm}      "Red Sea", "Tripoli" — IN PARENTHESES or after a comma, never after a preposition
 *    {sub}      "in the Red Sea Governorate", "in Tripoli District" — preposition included;
 *               undefined for Western Sahara, and templates using it drop out there
 *    {climate}  "hot desert climate of the Nile valley"
 *    {mech}     the clause saying what that climate does to the weather
 *    {setting}  the prepositional phrase placing the city — REQUIRED in every template
 *    {wind}     "the khamsin", "the ghibli" — carries its own article
 */
const TEMPLATES: Record<NaCityView, Templates> = {
  // ── THE MAIN PAGE ─────────────────────────────────────────────────────────────────────────
  // Appears ONLY where the city has no hand-written portrait: the caller tries the portrait
  // first and falls through to here, so the two can never sit one under the other saying the
  // same thing. 144 of the 186 cities over 50,000 are in that position.
  weather: {
    base: [
      "{city} sits {setting}, {sub}, and its weather answers to a {climate}, where {mech}. That regime, rather than the reading on any one afternoon, is what the forecast is working against.",
      "The weather at {city}, {setting}, follows the {climate} of this part of the country — {mech}. Knowing it tells you more than a single observation does.",
      "What shapes the weather at {city} ({adm}), {setting}, is a {climate}, because {mech}. The day's figures change hourly; that frame does not.",
    ],
    wind: [
      "A day at {city}, {setting}, can turn on one wind — {wind} — which arrives hot out of the south, fills the air with dust and lifts the felt temperature well above the measured one. The rest of the year the {climate} is in charge.",
    ],
    season: [
      "The question people actually ask about {city}, {setting}, is which month to come in, and the answer follows from a {climate}, where {mech}. The month decides far more here than the day does.",
      "{city} sits {setting}, {sub}, under a {climate} — {mech} — and that is why the year here divides into seasons that feel entirely unalike rather than into changeable weeks.",
    ],
  },
  nowcast: {
    base: [
      "On the rain radar the useful question at {city}, {setting}, is less how much is coming than whether anything is coming at all, because under a {climate} {mech}.",
      "Rain in the next hour at {city} ({adm}), {setting}, is the exception rather than the pattern, and when a cell does form it is usually small, fast and local.",
      "Whether it rains within the hour at {city}, {setting}, depends on where a cell is tracking as much as on how it looks on the map.",
    ],
  },
  pollen: {
    base: [
      "The pollen calendar at {city}, {setting}, is not a European one: date palm and olive carry the spring here, with grasses behind them, and the {climate} moves the whole sequence earlier than northern charts expect.",
      "At {city} ({adm}), {setting}, pollen travels on the wind and settles with the rain — and since rain is scarce under a {climate}, it is the wind that decides a bad day.",
      "Date palm, olive, grasses and the weeds of late summer do not trouble {city}, {setting}, on the same dates, and the {climate} separates them.",
    ],
    wind: [
      "The worst air for anyone sensitive at {city}, {setting}, comes with {wind}, which carries desert dust as well as pollen and can make a clear spring day unbreathable within hours.",
    ],
  },
  air: {
    base: [
      "Air quality at {city}, {setting}, is read on the AQI, which takes the worst of its pollutants on the day — particulates, ozone, nitrogen dioxide — and not their average.",
      "At {city} ({adm}), {setting}, the particulate load is not only traffic and industry: desert dust is a standing contributor, and on still days it does not clear.",
      "The AQI at {city} rates the single most degraded pollutant of the day, and the city breathes it {setting}, under a {climate} where {mech}.",
    ],
    wind: [
      "The AQI at {city}, {setting}, can be decided by one wind — {wind} — which disperses what the traffic has made but brings dust of its own, so the same wind cleans the air one day and loads it the next.",
    ],
  },
  uv: {
    base: [
      "The UV index at {city}, {setting}, reaches values that northern Europe sees only at midsummer, and it does so across far more of the year, because under a {climate} {mech}.",
      "At {city} ({adm}), {setting}, UV does not track the temperature. A clear morning in February can carry a stronger index than a hazy afternoon in August.",
      "What sets the UV index at {city}, {setting}, is how high the sun climbs and what stands in its way — and under this {climate} very little does, except dust.",
    ],
  },
  climate: {
    base: [
      "The climate of {city} ({adm}) is a {climate}, {setting} — {mech}. Monthly normals, not the current reading, are what tell you whether a day is unusual.",
      "At {city}, {setting}, the monthly averages say what a single observation never will, because under a {climate} {mech}.",
      "Rainfall at {city}, {setting}, is concentrated into a small part of the year, if it comes at all — that is the signature of a {climate}, where {mech}.",
    ],
    season: [
      "Month by month is the right way to read {city}, {setting}: under a {climate}, {mech}, so the difference between one month and the next is the thing worth knowing before booking anything.",
      "The monthly figures for {city} ({adm}), {setting}, separate the year into parts that feel nothing like each other, which is what a {climate} does — {mech}.",
    ],
  },
  history: {
    base: [
      "Past readings for {city}, {setting}, only mean something next to the normals of its {climate}, where {mech}.",
      "At {city} ({adm}), {setting}, a dry month is only an anomaly if that month is supposed to be wet — and under this climate few of them are.",
      "The record at {city}, {setting}, is best read as departure from normal rather than in absolute values, since {mech}.",
    ],
  },
  longrange: {
    base: [
      "A forecast weeks ahead for {city}, {setting}, gives a direction and not a day: under a {climate}, {mech}, and that regime is what a seasonal outlook describes.",
      "At {city} ({adm}), {setting}, the long range does not promise a date for rain. It says whether the period will run hotter or drier than normal, which is a different question.",
      "The further out the forecast for {city}, {setting}, the less the individual day matters and the more the season does — and here the season is set by a {climate}.",
    ],
  },
  besttime: {
    base: [
      "When to come to {city}, {setting}, follows from its {climate}, where {mech} — that is what separates a comfortable season from one to avoid, far more than any average temperature.",
      "At {city} ({adm}), {setting}, the comfort of a visit depends less on the thermometer than on which season of a {climate} you land in, since {mech}.",
      "Choosing a month for {city}, {setting}, is really choosing between the seasons of a {climate}: {mech}.",
    ],
    season: [
      "This is the question the search actually asks about {city}, and the answer is a season rather than a date: {setting}, under a {climate}, {mech}, so the winter half of the year and the summer half are not the same destination.",
      "{city} is worth timing. {setting}, {sub}, a {climate} splits the year sharply — {mech} — and the difference between booking one month and its neighbour is larger here than the averages suggest.",
    ],
  },
  heat: {
    base: [
      "Heat is borne differently depending on the humidity, and at {city}, {setting}, the {climate} decides that: {mech}.",
      "At {city} ({adm}), {setting}, a heatwave is not measured by the afternoon maximum alone. It is the night that wears people down, when the temperature will not fall far enough for the body to recover.",
      "What makes a day punishing at {city}, {setting}, is heat and humidity together, and under this {climate} {mech}.",
    ],
    wind: [
      "The hardest spells at {city}, {setting}, arrive with {wind}, which pushes desert air over the city, adds ten degrees in a day and fills the sky with dust before dropping as quickly as it came.",
    ],
    season: [
      "Heat is the reason the season matters at {city}, {setting}: under a {climate}, {mech}, and the months at either end of the year are a different proposition from the middle of it.",
    ],
  },
  fire: {
    base: [
      "Fire risk around {city}, {setting}, turns on wind and on what there is to burn rather than on a single hot day — and under a {climate} there is usually little of the latter.",
      "At {city} ({adm}), {setting}, the exposure is to crop and scrub fires on irrigated ground, not to forest fire, and the wind is what turns one into the other.",
      "Three things make the risk around {city}, {setting}: dry vegetation, dry air and wind. This {climate} supplies the middle one all year, since {mech}.",
    ],
    wind: [
      "What turns a fire dangerous around {city}, {setting}, is {wind} — hot, dry and sustained, carrying embers well beyond the front.",
    ],
  },
  mountain: {
    base: [
      "Higher ground near {city}, {setting}, does not share the city's day: temperature falls with height and the relief lifts air that would otherwise stay put.",
      "At {city} ({adm}), {setting}, the nearby relief makes its own weather, and a slope facing the wind does not get what the far side gets.",
      "The high ground around {city}, {setting}, changes the rules of the {climate} below, where {mech}.",
    ],
  },
  solar: {
    base: [
      "Sunshine at {city}, {setting}, is about as reliable as it gets anywhere, and the {climate} is why: {mech}.",
      "At {city} ({adm}), {setting}, what limits solar output is not cloud but dust — on the panels as much as in the air — together with the heat itself, which lowers cell efficiency.",
      "The solar resource at {city}, {setting}, rests on sun angle and on the number of clear days, and this {climate} supplies both in quantity.",
    ],
  },
  wind: {
    base: [
      "Wind at {city}, {setting}, is not an average but a distribution of gusts, and that is what decides both what can be made of it and what must be guarded against.",
      "At {city} ({adm}), {setting}, the wind follows the contrast between land and water by day and changes character entirely once the {climate} imposes its dry season.",
      "What shapes the wind around {city}, {setting}, is the terrain, which channels and accelerates air far more reliably than pressure alone.",
    ],
    wind: [
      "The wind that matters at {city}, {setting}, has a name — {wind} — and it is nothing like a sea breeze: it comes off the desert, hot and loaded, and it lasts for days.",
    ],
  },
  farming: {
    base: [
      "For the land around {city}, {setting}, the question is never the rain of one day but the water in the system, and under a {climate} {mech}.",
      "At {city} ({adm}), {setting}, irrigation supplies what the climate does not, and it is the crop's demand for water — a function of heat and wind — that sets the rhythm.",
      "The farming calendar around {city}, {setting}, is the calendar of a {climate}: {mech}.",
    ],
    wind: [
      "The event farmers around {city}, {setting}, watch for is {wind}, which can scorch wheat in ear or a flowering crop within two days, at a point in the cycle nothing makes up for.",
    ],
  },
  soaring: {
    base: [
      "Soaring conditions over {city}, {setting}, rest on the strength of the thermals, and dry ground under a {climate} triggers them early and hard.",
      "At {city} ({adm}), {setting}, the flyable day runs from when the thermals start to when the afternoon wind pulls them apart.",
      "What lifts a glider over {city}, {setting}, is the contrast between surfaces, which this {climate} sharpens, since {mech}.",
    ],
  },
  confidence: {
    base: [
      "How far a forecast can be trusted at {city}, {setting}, is not constant through the year: under a {climate} {mech}, and a settled regime can be forecast much further out than a showery one.",
      "At {city} ({adm}), {setting}, the spread between the models says more than the average they print — it is the spread that measures what is actually known about the day.",
      "Forecasts hold up well at {city}, {setting}, precisely because this {climate} imposes long stretches with no change of regime.",
    ],
  },
  flood: {
    base: [
      "Flooding at {city}, {setting}, does not come from long rain but from a short burst on ground too dry and hard to absorb it, so the water runs rather than soaks — the flash flood of the wadis, and the signature of a {climate}.",
      "At {city} ({adm}), {setting}, a watercourse dry for most of the year can carry a river's discharge within an hour, because {mech}.",
      "What floods around {city}, {setting}, is intensity and not total: under this {climate} a few hours can deliver a large share of the annual rainfall.",
    ],
  },
  // RIVER IS NOT FLOOD. components/seo/RiverFlood.tsx renders two indexed routes — /flood-risk
  // and /river-weather — and carries a `variant` prop for it; eleven of the twelve language
  // layers ignore it and call "flood" outright, so both pages print the same paragraph character
  // for character. Measured on Verona, 08.10.2026. This layer passes the prop.
  river: {
    base: [
      "A watercourse near {city}, {setting}, is governed less by rainfall than by what is released upstream, which is the ordinary condition of rivers in a {climate}.",
      "At {city} ({adm}), {setting}, flow does not read like a temperate river's: long steady stretches set by management, broken by short violent rises after a storm.",
      "The water regime around {city}, {setting}, follows the {climate} of the region, where {mech} — long dry spells cut by rapid rises.",
    ],
  },
  outdoor: {
    base: [
      "For anything outdoors around {city}, {setting}, it is the run of the hours and the window without punishing heat that matter, not the day's average.",
      "At {city} ({adm}), {setting}, a good window depends on the {climate}, where {mech}.",
      "Walking, running or riding around {city}, {setting}, is planned around the cool of the early morning or the late afternoon, depending on the season.",
    ],
  },
  climaterisk: {
    base: [
      "The climate risk at {city}, {setting}, is read over decades and not seasons: under a {climate} {mech}, and it is the direction of travel in those normals that the projections describe.",
      "At {city} ({adm}), {setting}, what changes with a warming climate is less the character of the weather than its extremes — how hot the hottest days get, and how much falls when it does fall.",
      "Projections for {city}, {setting}, are about the shift in a {climate} already at the dry end of the scale, where {mech}.",
    ],
  },
};

/** The administrative line with its preposition and the right word per country — "in the Red Sea
 *  Governorate", "in Tripoli District", "in the Nouakchott region".
 *
 *  The word is not interchangeable: Egypt has governorates, Libya districts, Mauritania regions,
 *  and using the wrong one reads instantly as a translation. Returns undefined where the row
 *  carries no `adm` — Western Sahara — and the templates that need it drop out of the draw
 *  rather than inventing an administration for a disputed territory. */
function sub(f: NaCityFacts, cc: string): string | undefined {
  if (!f.adm) return undefined;
  const c = cc.toUpperCase();
  if (c === "EG") return `in the ${f.adm} Governorate`;
  if (c === "LY") return `in ${f.adm} District`;
  if (c === "MR") return `in the ${f.adm} region`;
  return undefined;
}

/**
 * The English paragraph for a city of Egypt, Libya, Mauritania or Western Sahara, or undefined.
 *
 * Four checks in this order — language, country, shadowed twin, row — and on any miss the caller
 * renders as before.
 */
export function naCityCopy(view: NaCityView, lang: string, place: NaCityRef): string | undefined {
  if (!isEnglishNorthAfricaPage(lang, place.countryCode)) return undefined;
  const f = naCityFacts(place);
  if (!f) return undefined;
  return (
    naTemplate(
      view,
      localizedCity(place.name, "en", place.countryCode),
      f,
      place.countryCode!,
      `${place.slug ?? place.name}|${view}`,
    ) ?? undefined
  );
}

/** The bare render without the door — for the guard, which has to walk the whole table. */
export function naTemplate(
  view: NaCityView,
  city: string,
  f: NaCityFacts,
  cc: string,
  seed: string,
): string | null {
  const pool = TEMPLATES[view];
  if (!pool) return null;

  const s = sub(f, cc);
  // BOTH slots have to be guarded, not just {sub}. The first version checked only {sub}, and the
  // guard caught what that left: the two Western Saharan rows carry no `adm` at all, so a
  // template built as "At {city} ({adm}), …" rendered "At Dakhla (), …" — an empty bracket on a
  // live page. A row without an administrative line must drop every template that needs one.
  const usable = (t: string) =>
    (s !== undefined || !t.includes("{sub}")) && (f.adm !== undefined || !t.includes("{adm}"));

  // Where the probe measured month intent AND the view has seasonal templates, those replace the
  // base pool rather than joining it: the month framing is the measured demand for those eight
  // places, and leaving it to a hash would have given it to some views and not others.
  const seasonal = f.draw === "season" && pool.season?.length ? pool.season : null;
  const head = seasonal ?? pool.base;
  const all = [...head, ...(f.wind ? (pool.wind ?? []) : [])].filter(usable);
  if (all.length === 0) return null;

  // Hashed on the slug AND the view: two neighbouring cities rarely open the same way on one
  // view, and one city necessarily opens differently from view to view — otherwise a reader
  // moving from the radar page to the pollen page reads the same sentence twice.
  const t = all[stableHash(seed) % all.length];
  // The second mechanism alternates on the RANK of the view rather than a hash, for the reason
  // recorded in nafrica-en-city-facts: on a hash one city still drew the same clause four times
  // in five across its views.
  const mech = ((NA_CITY_VIEWS.indexOf(view) + stableHash(f.setting)) % 2 === 0
    ? CLIMATE_NA_MECH
    : CLIMATE_NA_MECH_2)[f.climate];

  return t
    .replace(/\{city\}/g, city)
    .replace(/\{adm\}/g, f.adm ?? "")
    .replace(/\{sub\}/g, s ?? "")
    .replace(/\{climate\}/g, CLIMATE_NA_NAME[f.climate])
    .replace(/\{mech\}/g, mech)
    .replace(/\{setting\}/g, f.setting)
    .replace(/\{wind\}/g, f.wind ?? "");
}

/** The views that have templates — for the guard and for a caller that wants to know whether
 *  hooking up is worth it. */
export const NA_CITY_VIEWS = Object.keys(TEMPLATES) as NaCityView[];

/** The raw templates, so the guard reads the SOURCE and not only what the hash happened to
 *  touch. */
export const NA_CITY_TEMPLATES: Readonly<Record<NaCityView, Templates>> = TEMPLATES;

/**
 * The questions Google's own People-also-ask block raises for these places, answered — and an
 * empty list everywhere else.
 *
 * MEASURED 09.10.2026, not assumed:
 *
 *   THE SEA, and only where there is one. "Can you swim in Sharm in December?" and "Is it hot
 *   enough to sunbathe in Egypt in December?" are People-also-ask entries; "Red Sea water
 *   temperature" carries its own result page and its own People-also-ask ("Is the Red Sea warm
 *   to swim in?"). The answer cites no figure: it explains the thing a daily number does not
 *   say and that does not change between crawls — that the Red Sea stays swimmable through the
 *   winter, that the Mediterranean does not, and that the Atlantic off this coast is colder in
 *   August than either is in November.
 *
 *   THE NAMED WIND, where the row has one. "Khamsin" returns its own encyclopaedia entries and
 *   current news ("Egypt braces for early Khamsin winds"); the ghibli and the harmattan likewise.
 *   Nothing in our copy named any of them.
 *
 * WHAT IS DELIBERATELY REFUSED: "What is the best month to visit …?" and "What is the hottest
 * month in …?" are both in the measured People-also-ask, and both are left to the pages that
 * own them. /best-time-to-visit and /climate are separate indexed pages with their own titles,
 * and answering their question in the FAQ of the main page would put two pages of this site in
 * competition for one query — the same reasoning that took "pollen" out of the air-quality
 * title. The month language is in those pages' paragraphs instead, which is where it belongs.
 */
export function naCityFaq(
  lang: string,
  place: NaCityRef,
  cityLoc?: string,
): Array<{ q: string; a: string }> {
  if (!isEnglishNorthAfricaPage(lang, place.countryCode)) return [];
  const f = naCityFacts(place);
  if (!f) return [];
  const name = cityLoc ?? localizedCity(place.name, "en", place.countryCode);
  const faq: Array<{ q: string; a: string }> = [];

  if (f.wind) {
    const which = f.wind.replace(/^the /, "");
    faq.push({
      q: `What is ${f.wind} at ${name}?`,
      a: `It is the named wind that changes a day here more surely than two degrees either way. ${name} lies ${f.setting}, and when ${f.wind} sets in it arrives out of the desert — hot, dry and carrying dust — so that visibility drops, the sky turns pale and the felt temperature runs well above the measured one. The ${which} is a spring phenomenon above all, and it rarely lasts more than a few days at a time; between those spells the weather here is set by the ordinary run of the seasons.`,
    });
  }
  if (f.sea) {
    const a =
      f.sea === "red"
        ? `Warm enough to swim in every month of the year, and that single fact is why the winter season exists here at all. The Red Sea is nearly enclosed, it loses little heat northward and it sits under a sky that is clear almost all year, so it cools far less between autumn and spring than the Mediterranean does at the same latitude. Water lags air by a month or two in both directions, which is why the sea off ${name}, ${f.setting}, is at its coolest in late winter — long after the coldest nights — and at its warmest in late summer, long after midsummer. A steady northerly can knock a degree or two off it within a day by pushing the surface water away from the shore.`
        : f.sea === "med"
          ? `It follows the air by a month or two, so it is coldest at the end of winter — well after the coldest nights — and warmest at the end of summer, long after the solstice. That lag is why the sea at ${name}, ${f.setting}, stays comfortable into October when the days have already shortened, and why a sunny week in June can still leave the water cool. Unlike the Red Sea further south, this coast does have a genuine off-season: by midwinter the water is too cold for swimming without a wetsuit.`
          : `Colder than the latitude suggests, and colder than most people expect in August. A cold current runs north to south along this coast and the wind drives surface water offshore, which brings deeper water up in its place. The result at ${name}, ${f.setting}, is a sea that stays cool through the summer and varies far less across the year than the Mediterranean does — together with the fog that forms when warm air moves over it, which is a more common feature of a morning here than cloud is.`;
    faq.push({ q: `How warm is the sea at ${name}?`, a });
  }
  return faq;
}
