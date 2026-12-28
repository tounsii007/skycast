// Auto-generates a rich, city-specific weather FAQ from the live forecast — the answers are real
// (current conditions, tomorrow's rain, what to wear) so each /faq/<city> page is unique content,
// not boilerplate. Fully localized: copy comes from faq-city-locales (fqStr); numbers via
// fmtNum(BCP47), condition words + compass via the lang-aware helpers.
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import { compass, fmtNum, fmtZoned, clockMinutes } from "@/lib/units";
import { BCP47, type PageLang } from "@/lib/seo/i18n-seo";
import { fqStr } from "@/lib/seo/faq-city-locales";
import type { Forecast } from "@/lib/types";

export interface QA {
  q: string;
  a: string;
}

const wearKey = (temp: number): string =>
  temp >= 28 ? "wear28" : temp >= 20 ? "wear20" : temp >= 12 ? "wear12" : temp >= 4 ? "wear4" : "wear0";

/** Build the localized city FAQ. `cityName`/`country` should already be localized by the caller. */
export function generateCityFaqs(cityName: string, country: string, fc: Forecast, lang: PageLang = "en"): QA[] {
  const bcp = BCP47[lang];
  const n = (v: number) => fmtNum(Math.round(v), bcp, { maximumFractionDigits: 0 });
  const s = (k: string, vars?: Record<string, string | number>) => fqStr(lang, k, { city: cityName, country, ...vars });
  const c = fc.current;
  const today = fc.daily[0];
  const tomorrow = fc.daily[1];
  const cond = conditionLabel(weatherInfo(c.weatherCode).kind, lang).toLowerCase();
  const kind = weatherInfo(c.weatherCode).kind;
  const isWet = kind === "rain" || kind === "drizzle" || kind === "thunder";
  const isSnow = kind === "snow";

  const out: QA[] = [];

  out.push({
    q: s("qToday"),
    a: s("aToday", {
      temp: n(c.temperature), cond, feels: n(c.apparentTemperature), hum: n(c.humidity), wind: n(c.windSpeed), dir: compass(c.windDirection, lang),
      range: today ? s("aTodayRange", { min: n(today.tempMin), max: n(today.tempMax) }) : "",
    }),
  });

  const rainAmt = (d?: typeof today) => (d && d.precipitationSum >= 1 ? s("aRainAmount", { mm: n(d.precipitationSum) }) : "");

  if (isWet) {
    if (today?.precipitationProbability != null) out.push({ q: s("qWhyRain"), a: s("aWhyRain", { cond, cloud: n(c.cloudCover), p: n(today.precipitationProbability), hum: n(c.humidity) }) + rainAmt(today) });
  } else if (today?.precipitationProbability != null) {
    out.push({
      q: s("qWillRainToday"),
      a: today.precipitationProbability >= 30 ? s("aWillRainYes", { p: n(today.precipitationProbability) }) : s("aWillRainNo", { p: n(today.precipitationProbability) }),
    });
  }

  out.push({
    q: s("qWillRainTomorrow"),
    a: tomorrow?.precipitationProbability != null
      ? s("aWillRainTomorrow", { cond: conditionLabel(weatherInfo(tomorrow.weatherCode).kind, lang).toLowerCase(), p: n(tomorrow.precipitationProbability), min: n(tomorrow.tempMin), max: n(tomorrow.tempMax) }) + rainAmt(tomorrow)
      : s("aWillRainTomorrowNA"),
  });

  const precip = today?.precipitationProbability ?? 0;
  out.push({ q: s("qWear"), a: s(wearKey(c.temperature)) + (precip >= 40 ? s("wearWet", { p: n(precip) }) : ".") });

  if (isSnow) out.push({ q: s("qSnow"), a: s("aSnow", { temp: n(c.temperature) }) });

  out.push({
    q: s("qWindy"),
    a: c.windSpeed >= 30 ? s("aWindyYes", { wind: n(c.windSpeed), dir: compass(c.windDirection, lang), gust: n(c.windGusts) }) : s("aWindyNo", { wind: n(c.windSpeed), dir: compass(c.windDirection, lang) }),
  });

  const uvMax = today?.uvIndexMax;
  const peak = typeof uvMax === "number" && uvMax >= c.uvIndex + 1 ? s("aUvPeak", { uvmax: n(uvMax) }) : "";
  out.push({ q: s("qUv"), a: s("aUvBase", { uv: n(c.uvIndex) }) + peak + (Math.max(c.uvIndex, uvMax ?? 0) >= 6 ? s("aUvHigh") : s("aUvLow")) });

  // Sunrise / sunset + daylight length — a high-intent question with a concrete, city-specific
  // answer. Times render in the LOCATION's zone (fmtZoned + fc.timezone); daylight minutes come
  // from the naive-local clock difference (clockMinutes), guarded for the polar day-rollover case.
  const srMin = today ? clockMinutes(today.sunrise) : null;
  const ssMin = today ? clockMinutes(today.sunset) : null;
  if (today && srMin != null && ssMin != null) {
    const mins = (ssMin - srMin + 1440) % 1440;
    out.push({
      q: s("qSun"),
      a: s("aSun", {
        sunrise: fmtZoned(today.sunrise, bcp, { hour: "2-digit", minute: "2-digit" }, fc.timezone),
        sunset: fmtZoned(today.sunset, bcp, { hour: "2-digit", minute: "2-digit" }, fc.timezone),
        dh: n(Math.floor(mins / 60)), dm: n(mins % 60),
      }),
    });
  }

  out.push({ q: s("qAccuracy"), a: s("aAccuracy") });

  return out;
}
