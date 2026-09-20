// Per-metric FAQ for the /weather-news/<slug> ranking pages.
//
// The three questions used to come from ONE generic set (news.faqQ1..A3) with the topic label
// interpolated into the QUESTION only. The three ANSWERS were byte-identical on all ~390 news
// URLs — 756 characters of boilerplate under a 241-character unique blurb, i.e. three quarters of
// the page's prose repeated site-wide, and a FAQPage node saying the same thing every time.
//
// What actually differs between two news pages is the METRIC: a desert-dust ranking and a
// wind-chill ranking measure different quantities, in different units, from different upstreams,
// on different cadences. That is real, checkable content, and there are 19 metrics rather than 390
// topics — so the answers are written per metric and every page inherits the set for the metric it
// ranks. The topic label still interpolates into the questions, so the heading stays country-specific.
//
// Everything stated here is derived from the fetch in WeatherNewsView.metricRows() and the helpers
// it calls. When a metric's source or field changes, this copy has to change with it — the
// news-faq.test.ts fixtures pin the claims that are cheapest to get wrong (unit, cadence, source).
import type { NewsMetric } from "@/lib/seo/news-metrics";
import { NEWS_FAQ_GENERATED } from "@/lib/seo/news-faq-locales";
import { frInterpolate } from "./fr-liaison";

export interface NewsFaqEntry {
  q1: string; a1: string;
  q2: string; a2: string;
  q3: string; a3: string;
}

/** English is canonical and inline; other languages come from NEWS_FAQ_LOCALES and fall back here. */
export const NEWS_FAQ_EN: Record<NewsMetric, NewsFaqEntry> = {
  heat: {
    q1: "What does the {topic} ranking measure?",
    a1: "Air temperature as it stands right now, at each city's own coordinates, in °C — not the day's forecast high and not a station reading borrowed from a neighbouring town. Cities are sorted warmest first, so the leader is the place that is hottest at this moment rather than the place expected to peak highest later.",
    q2: "How often does {topic} change?",
    a2: "It refreshes on the live forecast cadence, roughly hourly, and the order genuinely moves: an inland city that climbs fast through the afternoon can pass a coastal one that led all morning. Reading it twice in a day gives two different lists.",
    q3: "Where does the temperature behind {topic} come from?",
    a3: "From the global numerical weather models delivered through Open-Meteo, with MET Norway's model standing in when Open-Meteo is throttled. Both are computed at each city's exact latitude and longitude, so a large metropolitan area and the small town next to it get their own numbers.",
  },
  cold: {
    q1: "What does the {topic} ranking measure?",
    a1: "The current air temperature in °C, sorted coldest first — the inverse of the heat ranking, off the same field. It is the temperature outside as you read it, not the night's minimum: the coldest hour of a winter day usually falls around dawn, so a midday ranking and a pre-dawn one look quite different.",
    q2: "How often does {topic} change?",
    a2: "Hourly, with the live forecast. Cold rankings move on a daily rhythm more than a weekly one, because the deepest cold pools out overnight in sheltered valleys and burns off within an hour or two of sunrise.",
    q3: "Where does the temperature behind {topic} come from?",
    a3: "The same global models that drive every forecast on Weathervio, via Open-Meteo, with MET Norway as the fallback. High valleys and basins are the usual winners, and because each city is computed at its own coordinates rather than at a regional average, those cold hollows are not smoothed away.",
  },
  wind: {
    q1: "What does the {topic} ranking measure?",
    a1: "Sustained wind speed in km/h at each city right now — the steady wind, not the peak gust, which is typically a third to a half higher again. Cities are ranked strongest first, so an exposed coast usually sits above an inland city under the same storm.",
    q2: "How often does {topic} change?",
    a2: "Hourly. Wind is the fastest-moving of these rankings: a front crossing a country reorders the whole list within a few hours as it passes, and the leader at breakfast is often nowhere near the top by evening.",
    q3: "Where does the wind speed behind {topic} come from?",
    a3: "From the global models through Open-Meteo, with MET Norway's high-resolution model where it covers the area — which matters for wind more than for most fields, because terrain steers it and a coarse grid flattens the exact valleys and headlands that accelerate it.",
  },
  uv: {
    q1: "What does the {topic} ranking measure?",
    a1: "The UV index at its daily maximum — the peak the sun will reach around solar noon, not the value at the moment you open the page. That is deliberate: the number worth planning around is the one you will be exposed to at midday, and by the time it is measurable the exposure has already happened.",
    q2: "How often does {topic} change?",
    a2: "The peak is a daily figure, refreshed on the hourly forecast cycle as cloud cover in the model changes. Day to day it moves with the season and the sun angle, so the ranking is far steadier than the wind or rain lists.",
    q3: "Where does the UV index behind {topic} come from?",
    a3: "From the forecast models via Open-Meteo, which derive it from the sun's elevation, the ozone column and modelled cloud. Altitude raises it appreciably — roughly a tenth more per thousand metres — which is why mountain towns rank above coastal ones at the same latitude.",
  },
  aqi: {
    q1: "What does the {topic} ranking measure?",
    a1: "Air quality on the US AQI scale, a 0–500 index that takes whichever pollutant is currently worst — usually fine particulates or ozone — and reports that one. So a city can lead this ranking on a summer ozone afternoon and lead it again in winter on woodsmoke, for entirely different reasons.",
    q2: "How often does {topic} change?",
    a2: "Hourly. Air quality has a strong daily shape: traffic peaks morning and evening, ozone builds through a sunny afternoon, and a winter inversion can hold everything in place for days at a time without the ranking moving much at all.",
    q3: "Where does the air-quality data behind {topic} come from?",
    a3: "From Copernicus CAMS, the European atmospheric monitoring service, delivered through Open-Meteo's air-quality API. These are modelled concentrations on a grid rather than readings from a specific street-side monitor, so they describe the air over a city rather than the air at one junction in it.",
  },
  pollen: {
    q1: "What does the {topic} ranking measure?",
    a1: "Airborne pollen concentration from the CAMS pollen model, ranked highest first. It covers the main allergenic taxa of the season — birch and other trees in spring, grasses in early summer, ragweed and mugwort late — so the leading city changes not only in amount but in which pollen is doing it.",
    q2: "How often does {topic} change?",
    a2: "Hourly on the forecast cycle, though pollen moves on a seasonal rhythm underneath. Within a day, dry warm afternoons with a light breeze carry the most; rain scrubs the air within an hour and can drop a city several places.",
    q3: "Where does the pollen data behind {topic} come from?",
    a3: "From the CAMS European pollen model through Open-Meteo, which is the only source in this stack that carries pollen — MET Norway does not model it. CAMS's pollen domain is Europe, so the ranking is meaningful for European cities and thin or empty elsewhere.",
  },
  dust: {
    q1: "What does the {topic} ranking measure?",
    a1: "Desert-dust concentration in µg/m³ — the modelled mineral dust itself, not total PM10. That distinction is the point of the page: PM10 lumps dust together with traffic and combustion particles, so a city can have poor PM10 and almost no dust, or be under a genuine dust plume that a general pollution index barely registers as unusual.",
    q2: "How often does {topic} change?",
    a2: "Hourly. A dust outbreak is a travelling event rather than a local condition: a plume lifted off a desert can cross a sea overnight, put several cities into the top of the ranking for a day or two, and be gone by the end of the week.",
    q3: "Where does the dust data behind {topic} come from?",
    a3: "From the Copernicus CAMS dust field via Open-Meteo's air-quality API — the same model that tracks Saharan dust across the Mediterranean. Because it is a model rather than a monitor network, it also covers the source regions themselves, where ground instruments are sparse.",
  },
  rain: {
    q1: "What does the {topic} ranking measure?",
    a1: "The heaviest single quarter-hour of rain expected in roughly the next three hours, in millimetres — the peak burst, not the total for the period. It is read off the model's 15-minute precipitation series, so a city that will get one violent ten-minute downpour ranks above one due steady light rain all afternoon.",
    q2: "How often does {topic} change?",
    a2: "Hourly, and it is the most volatile ranking on the site. A convective shower lives less than an hour; the city at the top now may have nothing falling on it by the time the next update lands, while a town that was dry has moved into first place.",
    q3: "Where does the rain forecast behind {topic} come from?",
    a3: "From the forecast models' 15-minute precipitation fields through Open-Meteo. That resolution is not available for every model or every region, so the ranking is sharpest where a high-resolution local model covers the area and coarser where only a global model does.",
  },
  snow: {
    q1: "What does the {topic} ranking measure?",
    a1: "Fresh snow in centimetres accumulated across a seven-day window — how much new snow has fallen, not how deep the pack on the ground is. A resort with a two-metre base and a quiet week ranks below a town that just took 20 cm overnight, which is the right answer for the question this page asks.",
    q2: "How often does {topic} change?",
    a2: "Hourly on the forecast cycle, but the seven-day window makes it move slowly: one storm can hold a city at the top for several days, and the ranking only really turns over when the next system arrives.",
    q3: "Where does the snowfall behind {topic} come from?",
    a3: "From the forecast models via Open-Meteo, with MET Norway where it covers the area — which matters in mountains, because snowfall depends steeply on elevation and a coarse grid puts a whole valley at one height it does not have.",
  },
  warmNight: {
    q1: "What does the {topic} ranking measure?",
    a1: "The night's minimum temperature in °C, ranked warmest first — the low the city fails to fall below rather than the high it reaches. A tropical night, conventionally one that stays above 20 °C, is the figure that decides whether people sleep, and it is the one heat statistic a daytime maximum never shows.",
    q2: "How often does {topic} change?",
    a2: "It refreshes hourly with the forecast, but the underlying figure is a nightly one. Its ranking moves more slowly than the daytime heat list: dense city centres and coasts hold their warmth night after night, while inland towns cool off reliably.",
    q3: "Where does the minimum temperature behind {topic} come from?",
    a3: "From the global models through Open-Meteo, MET Norway as fallback, at each city's own coordinates. Note that this is a modelled figure for the location rather than a reading from an urban rooftop, so the sharpest city-centre heat-island effects will be understated.",
  },
  feels: {
    q1: "What does the {topic} ranking measure?",
    a1: "Apparent temperature in °C — what the air feels like once humidity, wind and radiation are taken into account, not what a thermometer in the shade reads. In humid heat the apparent value runs well above the actual temperature, because sweat evaporates poorly when the air is already near saturation.",
    q2: "How often does {topic} change?",
    a2: "Hourly. It can diverge from the plain temperature ranking within a single afternoon: a sea breeze picking up drops the apparent value while the measured temperature holds, so a coastal city slides down this list without cooling by a single degree.",
    q3: "Where does the apparent temperature behind {topic} come from?",
    a3: "It is computed by the forecast models from temperature, relative humidity, wind speed and radiation, delivered through Open-Meteo. Because it folds four fields into one number, it can be high for quite different reasons in two cities sitting next to each other in the ranking.",
  },
  mugginess: {
    q1: "What does the {topic} ranking measure?",
    a1: "The dew point in °C, not relative humidity — and the difference decides the page. Relative humidity is a ratio that rises overnight simply because the air cools, so 90 % at dawn can be perfectly comfortable. The dew point measures how much water the air actually holds: above roughly 20 °C it feels oppressive whatever the thermometer says.",
    q2: "How often does {topic} change?",
    a2: "Hourly. The dew point is far steadier through a day than relative humidity is, so this ranking drifts rather than jumps — it changes when the air mass changes, typically as a front or a sea breeze arrives, not simply because the sun set.",
    q3: "Where does the dew point behind {topic} come from?",
    a3: "It is derived here from the model's temperature and relative humidity for each city, using the standard Magnus formula, on data from Open-Meteo with MET Norway as fallback. So it is computed at each city's own coordinates rather than read off a regional chart.",
  },
  sea: {
    q1: "What does the {topic} ranking measure?",
    a1: "Sea-surface temperature in °C at the water off each coastal city — bathing-water temperature, ranked warmest first. Inland cities carry no marine value at all and drop out of the list entirely, so this ranking is a coastline, not a country.",
    q2: "How often does {topic} change?",
    a2: "It refreshes hourly but moves slowly, because water has a far greater heat capacity than air. Sea temperature lags the season by roughly a month — which is why late summer beats midsummer for swimming, and why a single hot week barely registers here.",
    q3: "Where does the sea temperature behind {topic} come from?",
    a3: "From the marine forecast grid via Open-Meteo, sampled at each coastal city's own point. It is the temperature of the open surface water near the city rather than of a specific enclosed bay, which can be several degrees warmer on a calm sunny day.",
  },
  sun: {
    q1: "What does the {topic} ranking measure?",
    a1: "Hours of bright sunshine expected today, ranked longest first. It counts time with direct sun rather than the absence of cloud, so a day of thin high cloud can still score well while a shorter day under low overcast scores near zero.",
    q2: "How often does {topic} change?",
    a2: "It refreshes hourly, but the figure is a whole-day total, so it firms up as the day goes on rather than swinging about. Across the year the ranking is dominated by day length as much as by cloud — in high summer a northern city can out-total a Mediterranean one.",
    q3: "Where does the sunshine duration behind {topic} come from?",
    a3: "From the forecast models' daily sunshine-duration field through Open-Meteo, computed at each city's coordinates. It is a modelled quantity derived from radiation and cloud, not a reading from a sunshine recorder.",
  },
  fire: {
    q1: "What does the {topic} ranking measure?",
    a1: "A composite 0–100 fire-danger score built from four ingredients: the day's maximum temperature, the minimum relative humidity, the maximum wind speed and the number of days since meaningful rain. No single one of them opens a fire season, which is exactly why they are combined rather than ranked separately.",
    q2: "How often does {topic} change?",
    a2: "Hourly on the forecast cycle, but with a memory: because days-since-rain feeds the score, a landscape that has been drying for weeks stays high even on a calm day, and one wet day pulls the score down sharply.",
    q3: "Where do the inputs behind {topic} come from?",
    a3: "All four come from the forecast models through Open-Meteo, combined into the score here rather than upstream. The bands are fixed — 20 moderate, 40 high, 60 very high, 80 extreme — so a score can be compared between two countries, which a national fire index cannot.",
  },
  drought: {
    q1: "What does the {topic} ranking measure?",
    a1: "The number of days since the last meaningful rain — at least one millimetre — counted back from now and ranked longest first. A trace of drizzle that wets the pavement does not reset the count, because it does not reach the root zone either.",
    q2: "How often does {topic} change?",
    a2: "Hourly, though a dry-spell ranking is by nature slow: a city climbs it one day at a time and leaves it in a single afternoon. The order therefore tends to hold for weeks and then rearrange abruptly when a front finally crosses.",
    q3: "Where does the rainfall history behind {topic} come from?",
    a3: "From the recent precipitation record in the forecast models via Open-Meteo, at each city's own coordinates. The count runs over a bounded recent window rather than the whole year, so it describes the current dry spell, not a seasonal rainfall deficit.",
  },
  windChill: {
    q1: "What does the {topic} ranking measure?",
    a1: "Apparent temperature in °C, ranked coldest first — how cold the air feels on exposed skin once the wind is accounted for. Moving air strips away the thin warm layer the body maintains, so −5 °C in a stiff wind can take heat from skin about as fast as −15 °C in still air.",
    q2: "How often does {topic} change?",
    a2: "Hourly, and it moves with the wind rather than with the temperature. A cold night going calm can climb this ranking's values by ten degrees without the thermometer shifting at all, which is precisely why the plain cold ranking is a separate page.",
    q3: "Where does the wind-chill value behind {topic} come from?",
    a3: "It is the apparent temperature computed by the forecast models from temperature, wind and humidity, delivered via Open-Meteo with MET Norway as fallback. Wind speed is the sensitive input, and it is strongly terrain-dependent, so a high-resolution model matters here.",
  },
  frost: {
    q1: "What does the {topic} ranking measure?",
    a1: "The night's minimum temperature in °C, ranked coldest first — the same field the tropical-night ranking sorts the other way. What matters for frost is not the daily average but whether the low crosses zero, because that threshold is what damages blossom and splits pipes.",
    q2: "How often does {topic} change?",
    a2: "It refreshes hourly, but the figure describes the coming night, so the useful time to read it is the evening before. Clear calm nights produce the sharpest frosts; a layer of cloud or a breeze can keep a city several degrees above its neighbours.",
    q3: "Where does the minimum temperature behind {topic} come from?",
    a3: "From the global models via Open-Meteo, with MET Norway as fallback, at each city's coordinates. Ground frost can occur while the air temperature stays a degree or two above zero, so this ranking is a guide to air minima rather than a forecast of frost on the grass.",
  },
  fog: {
    q1: "What does the {topic} ranking measure?",
    a1: "Horizontal visibility in metres, ranked lowest first — the only ranking on the site where a small number wins. Below 1,000 m counts as fog by convention, below 200 m is dense fog and the threshold at which road and airport disruption starts in earnest.",
    q2: "How often does {topic} change?",
    a2: "Hourly, and fog is unusually abrupt about it: a river valley can go from clear to 100 m within an hour after sunset, and burn off just as quickly mid-morning. A ranking read at 08:00 and one read at 11:00 can share almost no cities.",
    q3: "Where does the visibility behind {topic} come from?",
    a3: "From the forecast models' visibility field through Open-Meteo, at each city's own coordinates. Fog is strongly local — a valley floor can be at 50 m while the slope above it is clear — so a modelled grid value is a guide to conditions in the area rather than a reading at the airport.",
  },
};

/** Metrics whose FAQ exists. Exported so tests and the resolver agree on the key set. */
export const NEWS_FAQ_METRICS = Object.keys(NEWS_FAQ_EN) as NewsMetric[];

/** Locale overlay: generated from src/lib/seo/faq-locales/<lang>.json. English lives inline above.
 *  A language may be partial — a metric it does not carry falls back to the localized generic FAQ. */
export const NEWS_FAQ_LOCALES: Partial<Record<string, Partial<Record<NewsMetric, NewsFaqEntry>>>> = NEWS_FAQ_GENERATED;

const interp = (s: string, vars: Record<string, string>, lang?: string) =>
  lang === "fr" ? frInterpolate(s, vars) : s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m);

export interface FaqPair { q: string; a: string }

/**
 * The three FAQ entries for a news page.
 *
 * `metric` null is the /weather-news hub, which ranks nothing and keeps the generic set. A language
 * with no translation for the metric also falls back to `generic` rather than to English: a German
 * page showing two localized questions and one English one would read worse than three localized
 * generic ones, and the fallback disappears language by language as the translations land.
 */
export function newsFaq(
  metric: NewsMetric | null,
  lang: string,
  vars: { topic: string },
  generic: (i: 1 | 2 | 3) => FaqPair,
): FaqPair[] {
  const entry = metric ? (lang === "en" ? NEWS_FAQ_EN[metric] : NEWS_FAQ_LOCALES[lang]?.[metric]) : undefined;
  if (!entry) return [generic(1), generic(2), generic(3)];
  return [
    { q: interp(entry.q1, vars, lang), a: interp(entry.a1, vars, lang) },
    { q: interp(entry.q2, vars, lang), a: interp(entry.a2, vars, lang) },
    { q: interp(entry.q3, vars, lang), a: interp(entry.a3, vars, lang) },
  ];
}
