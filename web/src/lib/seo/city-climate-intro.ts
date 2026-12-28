// EVERGREEN per-city climate intro — a short, factual, NON-live-data paragraph so every
// indexable city page carries distinguishing descriptive prose (not just interpolated
// current numbers). It is seeded from latitude (Köppen-style band) + hemisphere + a
// name-hash so the wording varies city to city — the mitigation for Google's Helpful-
// Content "templated at scale" signal on a gazetteer-sized site. Pure + unit-tested.

export type ClimateZone = "tropical" | "subtropical" | "temperate" | "cold" | "polar";

/** Latitude band → coarse climate zone (absolute latitude). */
export function climateZone(lat: number): ClimateZone {
  const a = Math.abs(lat);
  if (a < 23.5) return "tropical";
  if (a < 35) return "subtropical";
  if (a < 55) return "temperate";
  if (a < 66.5) return "cold";
  return "polar";
}

const ZONE: Record<ClimateZone, { climate: string; summer: string; winter: string }> = {
  tropical: { climate: "a tropical climate", summer: "hot, humid and often rainy", winter: "warm and a little drier" },
  subtropical: { climate: "a warm subtropical climate", summer: "hot and frequently dry", winter: "mild" },
  temperate: { climate: "a temperate climate", summer: "warm", winter: "cool to cold" },
  cold: { climate: "a cold, continental climate", summer: "short and mild", winter: "long and cold" },
  polar: { climate: "a polar climate", summer: "brief and cool", winter: "long, dark and freezing" },
};

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/** An evergreen 3-sentence climate intro (English — rendered on the x-default surface).
 *  Three INDEPENDENT sentence pools (climate · seasons · closing), each seeded from a
 *  different hash of the place, so two same-zone/same-hemisphere cities rarely share the
 *  same wording (4 × 3 × 3 = 36 combinations per zone/hemisphere vs. the old 4) — a
 *  stronger hedge against the "templated at scale" Helpful-Content signal. Pure + stable. */
export function cityClimateIntro(name: string, country: string, lat: number, lon: number, forecastDays = 16): string {
  const z = ZONE[climateZone(lat)];
  const bare = z.climate.replace(/^an? /, "");
  const south = lat < 0;
  const sM = south ? "December to February" : "June to August";
  const wM = south ? "June to August" : "December to February";
  const latKey = String(Math.round(lat * 10));
  const lonKey = String(Math.round(lon * 10));
  // DER PUNKT IST HIER RICHTIG, und das ist kein Versehen: diese Funktion rendert
  // ausschliesslich auf der englischen Flaeche (CityWeather.tsx gated sie mit `lang === "en"`),
  // und Englisch schreibt den Punkt. Ihr lokalisierter Zwilling ist `formatCoord` in
  // city-page-locales.ts — der schreibt "50,1°N, 8,7°O", also Komma UND eigene
  // Himmelsrichtungsbuchstaben, und wird ueber climateIntroLocalized() fuer alle anderen
  // 33 Sprachen gerufen. Am 03.10.2026 beim Dezimaltrennzeichen-Durchgang geprueft: nicht
  // anfassen, sonst steht auf der x-default-Flaeche ein Komma mitten im englischen Satz.
  const coordinate = `${Math.abs(lat).toFixed(1)}°${lat >= 0 ? "N" : "S"}, ${Math.abs(lon).toFixed(1)}°${lon >= 0 ? "E" : "W"}`;
  const latitudePosition = lat === 0 ? "on the equator" : `${lat > 0 ? "north" : "south"} of the equator`;
  const longitudePosition = lon === 0 ? "on the Greenwich meridian" : `${lon > 0 ? "east" : "west"} of Greenwich`;

  const climate = [
    `${name} has ${z.climate}.`,
    `The weather in ${name}, ${country}, is shaped by ${z.climate}.`,
    `${name} lies in ${bare} zone.`,
    `${name}, ${country}, sits within ${bare} band.`,
  ][hash(name + country) % 4];

  const seasons = [
    `Summers (${sM}) are ${z.summer}, while winters (${wM}) are ${z.winter}.`,
    `Expect ${z.summer} summers around ${sM} and ${z.winter} winters around ${wM}.`,
    `Its ${sM} summers tend to be ${z.summer}; the ${wM} winters, ${z.winter}.`,
  ][hash(country + "|" + name) % 3];

  const geography = [
    `The forecast point lies near ${coordinate}, ${latitudePosition} and ${longitudePosition}.`,
    `${name}'s weather data is centred near ${coordinate}; that latitude helps explain the timing and strength of its seasons.`,
    `At approximately ${coordinate}, ${name} follows the seasonal cycle of the ${south ? "Southern" : "Northern"} Hemisphere.`,
  ][hash(`${name}|${latKey}|${lonKey}`) % 3];

  // DIRECTION-FREE by requirement: this paragraph renders LAST on the city page (below the live
  // weather and the FAQ — CityWeather.tsx places it there on purpose so a visitor never scrolls
  // past text to reach the weather), so "the forecast below" pointed the reader at something that
  // is actually ABOVE it. Measured 27.09.2026 on /de/weather/germany/berlin. Turning "below" into
  // "above" would only swap one layout-bound word for another: the paragraph carries
  // `data-speakable`, and in a spoken answer — or in a search snippet quoted out of context —
  // neither direction means anything. So the reference is to the PAGE, or dropped where the
  // sentence carries itself.
  const closing = [
    `The live forecast on this page shows how today's conditions in ${name} compare with that seasonal baseline, hour by hour and across the next 16 days.`,
    `Hour by hour and across the next 16 days, the live forecast sets today's actual weather in ${name} against this typical pattern.`,
    `See how the current conditions in ${name} line up with this baseline in the live hourly and 16-day forecast on this page.`,
  ][hash(name + "|" + latKey) % 3];

  const actualClosing = closing.replace(/\b16\b/g, String(forecastDays)).replace(/\b1 days\b/g, "1 day");
  return `${climate} ${geography} ${seasons} ${actualClosing}`;
}
