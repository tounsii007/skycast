import type { PageLang } from "@/lib/seo/i18n-seo";
import { FAQ_CITY_LOCALES } from "@/lib/seo/faq-city-locales-data";
import { maybeClampTitle, entityOf } from "./title-clamp";
import { frInterpolate } from "./fr-liaison";

// SELF-CONTAINED i18n for the per-city weather FAQ (/faq/<city>) — both the page chrome and the
// GENERATED question/answer templates (faq-gen.ts). Own module (not shared i18n-seo-pages) so it
// can't collide with concurrent edits — the view + generator import `fqStr` / `hasFaqCityLocale`.
// English authored inline (FAQ_CITY_EN); native translations in the generated data file. Numbers,
// condition words, compass directions are localized in the caller and passed as {placeholders}.

export const FAQ_CITY_EN: Record<string, string> = {
  // chrome
  metaTitle: "{city} Weather FAQ — Your Questions Answered",
  metaDesc: "Common weather questions for {city}, {country}, answered from the live forecast: today's weather, will it rain, what to wear, the UV index and forecast accuracy.",
  home: "Home",
  crumb: "FAQ",
  h1: "{city} Weather — Frequently Asked Questions",
  intro: "Live answers to the most common weather questions for {city}, {country} — updated from the current forecast.",
  fallbackH1: "{city} Weather FAQ",
  fallbackBody: "Live data is temporarily unavailable. Please refresh in a moment.",
  moreTitle: "More for {city}",
  linkForecast: "Weather forecast",
  linkOutdoor: "Outdoor score",
  // generated Q&A
  qToday: "What is the weather like in {city} today?",
  aToday: "Right now it is {temp} °C and {cond} in {city}, {country}, feeling like {feels} °C. Humidity is {hum} % and the wind is {wind} km/h from the {dir}.{range}",
  aTodayRange: " Today's range is {min}–{max} °C.",
  qWhyRain: "Why is it raining in {city} today?",
  aWhyRain: "{city} is seeing {cond} as moist air and {cloud} % cloud cover move over the area. The chance of precipitation today is {p} %; humidity is high at {hum} %.",
  qWillRainToday: "Will it rain in {city} today?",
  aWillRainYes: "The chance of rain in {city} today is {p} %, so it is worth carrying an umbrella.",
  aWillRainNo: "Little to no rain is expected in {city} today — the chance of precipitation is only {p} %.",
  aRainAmount: " Around {mm} mm of rain is forecast for the day.",
  qWillRainTomorrow: "Will it rain in {city} tomorrow?",
  aWillRainTomorrow: "Tomorrow in {city} expect {cond} with rain {p} % likely and temperatures of {min}–{max} °C.",
  aWillRainTomorrowNA: "A detailed forecast for tomorrow in {city} is available on the city weather page.",
  qWear: "What should I wear in {city} today?",
  wear28: "Light, breathable clothing and sun protection",
  wear20: "Light layers — a t-shirt is comfortable",
  wear12: "A light jacket or jumper",
  wear4: "A warm coat and layers",
  wear0: "A heavy winter coat, hat and gloves",
  wearWet: ", plus an umbrella or waterproof — the chance of rain is {p} %.",
  qSnow: "Is it snowing in {city}?",
  aSnow: "Yes — it is currently snowing in {city}, at {temp} °C. Roads and paths may be slippery.",
  qWindy: "Is it windy in {city} right now?",
  aWindyYes: "Yes, it is quite windy in {city} — {wind} km/h from the {dir}, with gusts up to {gust} km/h.",
  aWindyNo: "Winds are light to moderate in {city} — {wind} km/h from the {dir}.",
  qUv: "What is the UV index in {city} today?",
  aUvBase: "The UV index in {city} is {uv} right now.",
  aUvPeak: " It peaks at around {uvmax} in the middle of the day.",
  aUvHigh: " Sun protection is recommended when outdoors.",
  aUvLow: " Sun protection is not essential at this level.",
  qSun: "What time are sunrise and sunset in {city}?",
  aSun: "In {city} today the sun rises at {sunrise} and sets at {sunset}, giving {dh} hours and {dm} minutes of daylight.",
  qAccuracy: "How accurate is the weather forecast for {city}?",
  aAccuracy: "Weathervio blends leading global models (Open-Meteo / ECMWF & GFS). Forecasts for {city} are highly reliable for the next 1–3 days, dependable to about 7 days, and indicative beyond that — accuracy naturally decreases the further ahead you look.",
};

export { FAQ_CITY_LOCALES };

export function hasFaqCityLocale(lang: string): boolean {
  return lang in FAQ_CITY_LOCALES;
}

export function fqStr(lang: string, key: string, vars?: Record<string, string | number>): string {
  const dict = FAQ_CITY_LOCALES[lang as PageLang] ?? FAQ_CITY_EN;
  let s = dict[key] ?? FAQ_CITY_EN[key] ?? "";
  if (vars && lang === "fr") s = frInterpolate(s, vars);
  else if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
  return maybeClampTitle(key, s, entityOf(vars));
}
