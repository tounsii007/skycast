import type { PageLang } from "@/lib/seo/i18n-seo";
import { AIRPORT_LOCALES } from "@/lib/seo/airport-locales-data";
import { maybeClampTitle } from "./title-clamp";

// SELF-CONTAINED i18n for the per-airport aviation page (/airport-weather/<iata>). Own module (not
// the shared i18n-seo-pages dictionary) so it can't collide with concurrent edits — the view
// imports `apStr` / `hasAirportLocale` only. English authored inline (AIRPORT_EN); native
// translations in the generated airport-locales-data.ts. Aviation acronyms (VFR/MVFR/IFR/LIFR,
// METAR, TAF) are international standards and stay verbatim; only their descriptions localize.

export const AIRPORT_EN: Record<string, string> = {
  // "{entity} — {enumeration}", the shape every other template on the site uses, so the clamp has
  // somewhere to cut. Without the dash this title had no separator at all and stayed 82
  // characters for a long airport name — see lib/seo/title-clamp.
  metaTitle: "{airport} Airport ({iata}) — Weather & Flight Category",
  metaDesc: "Live weather at {airport} Airport ({iata}), {country}: visibility, wind, cloud ceiling, pressure and the current flight category (VFR/MVFR/IFR/LIFR).",
  home: "Home",
  h1: "{airport} Airport ({iata}) Weather",
  fallbackBody: "Live conditions are temporarily unavailable. Please refresh in a moment.",
  catVFR: "good (visual flight rules)",
  catMVFR: "marginal (marginal VFR)",
  catIFR: "poor (instrument flight rules)",
  catLIFR: "very poor (low IFR)",
  summary: "Current conditions at {airport} Airport ({iata}), {country}: {temp} °C, {cond}, wind {wind} km/h {dir}{vis}. Flight conditions are {catDesc}.",
  visClause: ", visibility {visKm} km",
  flightCategory: "Flight category",
  conditionsAre: "Conditions {catDesc}",
  factVisibility: "Visibility",
  factCeiling: "Ceiling",
  factWind: "Wind",
  factGusts: "Gusts",
  factCloud: "Cloud cover",
  factTemp: "Temperature",
  factDew: "Dew point",
  factPressure: "Pressure",
  ceilingUnlimited: "Unlimited",
  estimateNote: "Flight category is estimated from model temperature, dew point, cloud cover and visibility — not an official METAR/TAF.",
  nearbyAirports: "Nearby airports",
  weatherNear: "Weather near {airport} Airport",
  linkCityWeather: "{city} weather",
  linkAllCities: "All {country} cities",
  faqTitle: "FAQ",
  faqCatQ: "What is the current flight category at {airport} Airport ({iata})?",
  faqCatA: "Conditions are currently {cat} — {catDesc}, estimated from model visibility, cloud ceiling, wind and cloud cover (not an official METAR/TAF).",
  faqWeatherQ: "What is the weather at {airport} Airport right now?",
  faqLocQ: "Where is {airport} Airport located?",
    faqLocA: "{airport} Airport ({iata}) is in {country}{nearClause}. The weather on this page is modelled for the airport's own coordinates rather than the nearest city, which matters at coastal and mountain fields where conditions at the runway differ from the town a few kilometres away.",
  faqLocNear: ", near {city}",
    faqWeatherA: "It is {temp} °C and {cond} at {airport} Airport right now, with wind at {wind} km/h from the {dir}. Those readings, together with visibility and cloud ceiling, put the field at {cat} — the four-letter category pilots use to decide which flight rules apply. The full conditions grid above shows every value behind it.",
    faqCatsQ: "What do VFR, MVFR, IFR and LIFR mean?",
    faqCatsA: "They are the four flight categories, set by visibility and cloud ceiling. VFR means better than 5 statute miles of visibility and a ceiling above 3,000 feet — visual flying. MVFR is 3–5 miles or a 1,000–3,000-foot ceiling. IFR is 1–3 miles or 500–1,000 feet, and LIFR is anything below that. The lower the category, the more the approach depends on instruments.",
  faqMetarQ: "What is the difference between a METAR and a TAF?",
  faqMetarA: "A METAR is the current observed weather report at an airport, updated about hourly; a TAF is the airport's official forecast for roughly the next 24–30 hours. Both are issued by aviation authorities — this page shows a model-based estimate for planning, so always read the official METAR and TAF before flight.",
  // — Iteration 1: takeoff/landing operability · delay risk · weather warnings —
  opsTitle: "Takeoff & landing conditions",
  opsGood: "Very good",
  opsLimited: "Limited",
  opsCritical: "Critical",
  opsClear: "No limiting factors right now.",
  opsLimitedBy: "Affected by",
  delayTitle: "Delay risk",
  delayCaption: "Risk of weather-related delays",
  delayVeryLow: "Very low",
  delayLow: "Low",
  delayMedium: "Medium",
  delayHigh: "High",
  warnTitle: "Weather warnings",
  warnNone: "No weather warnings active.",
  // Unified hazard labels — shared by the operability factors and the warning banners.
  hazGusts: "Gusts",
  hazWind: "Strong wind",
  hazVisibility: "Low visibility",
  hazThunderstorm: "Thunderstorm",
  hazFog: "Fog",
  hazSnow: "Snow",
  hazFreezing: "Freezing precipitation",
  hazHeat: "Heat",
  hazCold: "Cold",
  hazIce: "Ice",
  // — Iteration 2: wind compass —
  windTitle: "Wind & compass",
  dirFrom: "from",
  windCalm: "Calm",
  dirN: "N",
  dirE: "E",
  dirS: "S",
  dirW: "W",
  // — Iteration 3: coded METAR-style observation —
  metarTitle: "Coded observation",
  metarModel: "Model",
  metarNote: "Model-derived METAR-style estimate — not an official METAR or TAF.",
  // — Iteration 4: sun & light —
  sunTitle: "Sun & light",
  sunriseLabel: "Sunrise",
  sunsetLabel: "Sunset",
  sunGolden: "Golden hour",
  sunBlue: "Blue hour",
  sunUv: "UV",
  sunGlare: "Low-sun glare — reduced forward visibility for pilots near sunrise and sunset.",
  // — Iteration 5: airport info + runways + crosswind —
  apInfoTitle: "Airport information",
  infoElevation: "Elevation",
  infoCoordinates: "Coordinates",
  infoTimezone: "Time zone",
  infoRunwayCount: "Runways",
  runwaysTitle: "Runways & crosswind",
  rwyActive: "Active runway",
  rwyHeadwind: "Headwind",
  rwyCrosswind: "Crosswind",
  rwyTailwind: "Tailwind",
  rwySideLeft: "from the left",
  rwySideRight: "from the right",
  rwyCalmAny: "Calm — any runway can be used.",
};

export { AIRPORT_LOCALES };

export function hasAirportLocale(lang: string): boolean {
  return lang in AIRPORT_LOCALES;
}

export function apStr(lang: string, key: string, vars?: Record<string, string | number>): string {
  const dict = AIRPORT_LOCALES[lang as PageLang] ?? AIRPORT_EN;
  let s = dict[key] ?? AIRPORT_EN[key] ?? "";
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
  return maybeClampTitle(key, s);
}
