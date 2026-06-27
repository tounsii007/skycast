// Auto-generates a rich, city-specific weather FAQ from the live forecast — the
// answers are real (current conditions, tomorrow's rain, what to wear) so each
// /faq/<city> page is unique content, not boilerplate. English; localize later.
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import { compass } from "@/lib/units";
import type { Forecast } from "@/lib/types";

const round = (n: number) => Math.round(n);

export interface QA {
  q: string;
  a: string;
}

function wearAdvice(temp: number, precipProb: number): string {
  const base =
    temp >= 28 ? "Light, breathable clothing and sun protection"
      : temp >= 20 ? "Light layers — a t-shirt is comfortable"
        : temp >= 12 ? "A light jacket or jumper"
          : temp >= 4 ? "A warm coat and layers"
            : "A heavy winter coat, hat and gloves";
  return precipProb >= 40 ? `${base}, plus an umbrella or waterproof — there's a ${round(precipProb)}% chance of rain.` : `${base}.`;
}

export function generateCityFaqs(cityName: string, country: string, fc: Forecast): QA[] {
  const c = fc.current;
  const today = fc.daily[0];
  const tomorrow = fc.daily[1];
  const cond = conditionLabel(weatherInfo(c.weatherCode).kind, "en");
  const kind = weatherInfo(c.weatherCode).kind;
  const isWet = kind === "rain" || kind === "drizzle" || kind === "thunder";
  const isSnow = kind === "snow";

  const out: QA[] = [];

  out.push({
    q: `What is the weather like in ${cityName} today?`,
    a: `Right now it is ${round(c.temperature)}°C and ${cond.toLowerCase()} in ${cityName}, ${country}, feeling like ${round(c.apparentTemperature)}°C. Humidity is ${round(c.humidity)}% and the wind is ${round(c.windSpeed)} km/h from the ${compass(c.windDirection)}.` +
      (today ? ` Today's range is ${round(today.tempMin)}–${round(today.tempMax)}°C.` : ""),
  });

  if (isWet) {
    out.push({
      q: `Why is it raining in ${cityName} today?`,
      a: `${cityName} is seeing ${cond.toLowerCase()} as moist air and ${round(c.cloudCover)}% cloud cover move over the area. There is a ${round(today?.precipitationProbability ?? 0)}% chance of precipitation today; humidity is high at ${round(c.humidity)}%.`,
    });
  } else {
    out.push({
      q: `Will it rain in ${cityName} today?`,
      a: today && today.precipitationProbability >= 30
        ? `There is a ${round(today.precipitationProbability)}% chance of rain in ${cityName} today, so it is worth carrying an umbrella.`
        : `Little to no rain is expected in ${cityName} today — only a ${round(today?.precipitationProbability ?? 0)}% chance of precipitation.`,
    });
  }

  out.push({
    q: `Will it rain in ${cityName} tomorrow?`,
    a: tomorrow
      ? `Tomorrow in ${cityName} expect ${conditionLabel(weatherInfo(tomorrow.weatherCode).kind, "en").toLowerCase()} with a ${round(tomorrow.precipitationProbability)}% chance of rain and temperatures of ${round(tomorrow.tempMin)}–${round(tomorrow.tempMax)}°C.`
      : `A detailed forecast for tomorrow in ${cityName} is available on the city weather page.`,
  });

  out.push({
    q: `What should I wear in ${cityName} today?`,
    a: wearAdvice(c.temperature, today?.precipitationProbability ?? 0),
  });

  if (isSnow) {
    out.push({ q: `Is it snowing in ${cityName}?`, a: `Yes — it is currently snowing in ${cityName}, at ${round(c.temperature)}°C. Roads and paths may be slippery.` });
  }

  out.push({
    q: `Is it windy in ${cityName} right now?`,
    a: c.windSpeed >= 30
      ? `Yes, it is quite windy in ${cityName} — ${round(c.windSpeed)} km/h from the ${compass(c.windDirection)}, with gusts up to ${round(c.windGusts)} km/h.`
      : `Winds are light to moderate in ${cityName} — ${round(c.windSpeed)} km/h from the ${compass(c.windDirection)}.`,
  });

  out.push({
    q: `What is the UV index in ${cityName} today?`,
    a: `The UV index in ${cityName} is ${round(c.uvIndex)} right now.` + (c.uvIndex >= 6 ? " Sun protection is recommended when outdoors." : " Sun protection is not essential at this level."),
  });

  out.push({
    q: `How accurate is the weather forecast for ${cityName}?`,
    a: `Weathervio blends leading global models (Open-Meteo / ECMWF & GFS). Forecasts for ${cityName} are highly reliable for the next 1–3 days, dependable to about 7 days, and indicative beyond that — accuracy naturally decreases the further ahead you look.`,
  });

  return out;
}
