// met.no encodes weather as a "symbol_code" (e.g. "partlycloudy_day",
// "heavyrainshowers_night", "lightsleet"). We collapse the day/night/polartwilight
// suffix and look the BASE symbol up in this table to get the closest WMO weather
// code (the vocabulary the rest of the app — icons, summaries, getForecast — speaks).
//
// WMO reference: 0 clear · 1 mainly clear · 2 partly cloudy · 3 overcast ·
// 45 fog · 51/53/55 drizzle · 61/63/65 rain · 66/67 freezing rain ·
// 71/73/75 snow · 80/81/82 rain showers · 85/86 snow showers · 95 thunder ·
// 96/99 thunder w/ hail. Sleet maps onto the freezing-rain band (66/67).
export const SYMBOL_TO_WMO: Readonly<Record<string, number>> = {
  // clear / cloud cover
  clearsky: 0,
  fair: 1,
  partlycloudy: 2,
  cloudy: 3,
  fog: 45,

  // drizzle / light–heavy rain
  lightrain: 51,
  rain: 63,
  heavyrain: 65,

  // rain showers
  lightrainshowers: 80,
  rainshowers: 81,
  heavyrainshowers: 82,

  // sleet (mixed) → freezing-rain band
  lightsleet: 66,
  sleet: 67,
  heavysleet: 67,
  lightsleetshowers: 66,
  sleetshowers: 67,
  heavysleetshowers: 67,

  // snow
  lightsnow: 71,
  snow: 73,
  heavysnow: 75,
  lightsnowshowers: 85,
  snowshowers: 86,
  heavysnowshowers: 86,

  // thunderstorms (met.no prefixes the precip type with the thunder variant)
  lightrainandthunder: 95,
  rainandthunder: 95,
  heavyrainandthunder: 95,
  lightrainshowersandthunder: 95,
  rainshowersandthunder: 95,
  heavyrainshowersandthunder: 95,
  lightsleetandthunder: 95,
  sleetandthunder: 95,
  heavysleetandthunder: 95,
  lightsleetshowersandthunder: 95,
  sleetshowersandthunder: 95,
  heavysleetshowersandthunder: 95,
  lightsnowandthunder: 95,
  snowandthunder: 95,
  heavysnowandthunder: 95,
  lightsnowshowersandthunder: 95,
  snowshowersandthunder: 95,
  heavysnowshowersandthunder: 95,
};

/** Strip met.no's `_day` / `_night` / `_polartwilight` suffix from a symbol_code. */
export function baseSymbol(symbolCode: string): string {
  return symbolCode.replace(/_(day|night|polartwilight)$/i, "");
}
