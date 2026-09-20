import type { PageLang } from "@/lib/seo/i18n-seo";
import type { AirportKind } from "@/lib/seo/airports";
import { AIRPORT_LOCALES } from "@/lib/seo/airport-locales-data";
import { maybeClampTitle } from "./title-clamp";
import { frInterpolate } from "./fr-liaison";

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
  factVisibilityNone: "not reported",
  gustsNone: "none above wind",
  visibilityNoneNote:
    "The model run behind this airport carries no visibility. The flight category here rests on the cloud ceiling alone.",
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
  // ── Kinds ────────────────────────────────────────────────────────────────────
  // QIZ was published as "Flughafen Bizerte-Sidi" — it is an AIR BASE. The category
  // word sits inside the sentence in every language and its position differs wildly
  // (de "Flughafen X", tr "X Havalimanı", fi "X-lentoaseman"), so it cannot be swapped
  // mechanically. One full variant per kind is the only honest way.
  // — Air Base —
  metaTitle_mil: "{airport} Air Base ({iata}) — Weather & Flight Category",
  metaDesc_mil: "Live weather at {airport} Air Base ({iata}), {country}: visibility, wind, cloud ceiling, pressure and the current flight category (VFR/MVFR/IFR/LIFR).",
  h1_mil: "{airport} Air Base ({iata}) Weather",
  summary_mil: "Current conditions at {airport} Air Base ({iata}), {country}: {temp} °C, {cond}, wind {wind} km/h {dir}{vis}. Flight conditions are {catDesc}.",
  weatherNear_mil: "Weather near {airport} Air Base",
  faqCatQ_mil: "What is the current flight category at {airport} Air Base ({iata})?",
  faqWeatherQ_mil: "What is the weather at {airport} Air Base right now?",
  faqLocQ_mil: "Where is {airport} Air Base located?",
  faqLocA_mil: "{airport} Air Base ({iata}) is in {country}{nearClause}. The weather on this page is modelled for the airport's own coordinates rather than the nearest city, which matters at coastal and mountain fields where conditions at the runway differ from the town a few kilometres away.",
  faqWeatherA_mil: "It is {temp} °C and {cond} at {airport} Air Base right now, with wind at {wind} km/h from the {dir}. Those readings, together with visibility and cloud ceiling, put the field at {cat} — the four-letter category pilots use to decide which flight rules apply. The full conditions grid above shows every value behind it.",
  // — Heliport —
  metaTitle_heli: "{airport} Heliport ({iata}) — Weather & Flight Category",
  metaDesc_heli: "Live weather at {airport} Heliport ({iata}), {country}: visibility, wind, cloud ceiling, pressure and the current flight category (VFR/MVFR/IFR/LIFR).",
  h1_heli: "{airport} Heliport ({iata}) Weather",
  summary_heli: "Current conditions at {airport} Heliport ({iata}), {country}: {temp} °C, {cond}, wind {wind} km/h {dir}{vis}. Flight conditions are {catDesc}.",
  weatherNear_heli: "Weather near {airport} Heliport",
  faqCatQ_heli: "What is the current flight category at {airport} Heliport ({iata})?",
  faqWeatherQ_heli: "What is the weather at {airport} Heliport right now?",
  faqLocQ_heli: "Where is {airport} Heliport located?",
  faqLocA_heli: "{airport} Heliport ({iata}) is in {country}{nearClause}. The weather on this page is modelled for the airport's own coordinates rather than the nearest city, which matters at coastal and mountain fields where conditions at the runway differ from the town a few kilometres away.",
  faqWeatherA_heli: "It is {temp} °C and {cond} at {airport} Heliport right now, with wind at {wind} km/h from the {dir}. Those readings, together with visibility and cloud ceiling, put the field at {cat} — the four-letter category pilots use to decide which flight rules apply. The full conditions grid above shows every value behind it.",
  // — Seaplane Base —
  metaTitle_sea: "{airport} Seaplane Base ({iata}) — Weather & Flight Category",
  metaDesc_sea: "Live weather at {airport} Seaplane Base ({iata}), {country}: visibility, wind, cloud ceiling, pressure and the current flight category (VFR/MVFR/IFR/LIFR).",
  h1_sea: "{airport} Seaplane Base ({iata}) Weather",
  summary_sea: "Current conditions at {airport} Seaplane Base ({iata}), {country}: {temp} °C, {cond}, wind {wind} km/h {dir}{vis}. Flight conditions are {catDesc}.",
  weatherNear_sea: "Weather near {airport} Seaplane Base",
  faqCatQ_sea: "What is the current flight category at {airport} Seaplane Base ({iata})?",
  faqWeatherQ_sea: "What is the weather at {airport} Seaplane Base right now?",
  faqLocQ_sea: "Where is {airport} Seaplane Base located?",
  faqLocA_sea: "{airport} Seaplane Base ({iata}) is in {country}{nearClause}. The weather on this page is modelled for the airport's own coordinates rather than the nearest city, which matters at coastal and mountain fields where conditions at the runway differ from the town a few kilometres away.",
  faqWeatherA_sea: "It is {temp} °C and {cond} at {airport} Seaplane Base right now, with wind at {wind} km/h from the {dir}. Those readings, together with visibility and cloud ceiling, put the field at {cat} — the four-letter category pilots use to decide which flight rules apply. The full conditions grid above shows every value behind it.",
  // — What the place IS, shown as a badge under the heading —
  // Heading over the hand-written profile paragraph. Deliberately not "About this airport":
  // the paragraph is about the weather this field actually gets, and the heading should promise
  // that rather than an encyclopedia entry.
  profileTitle: "The airport and its weather",
  // The facts grid above the runways. It headed "Airport information" on an air base too —
  // the last place on the page that still asserted the wrong category.
  apInfoTitle_mil: "Air base information",
  apInfoTitle_heli: "Heliport information",
  apInfoTitle_sea: "Seaplane base information",
  kindMil: "Air base",
  kindMixed: "Joint civil–military",
  kindHeli: "Heliport",
  kindSea: "Seaplane base",
  kindClosed: "Closed",
  kindMilNote: "Military airfield — no scheduled passenger service.",
  kindMixedNote: "Shared with a military air base; scheduled flights use the civil terminal.",
  kindClosedNote: "No longer in operation — the weather below is for the site itself.",
  officialNameLabel: "Official name",

};

export { AIRPORT_LOCALES };

export function hasAirportLocale(lang: string): boolean {
  return lang in AIRPORT_LOCALES;
}

export function apStr(lang: string, key: string, vars?: Record<string, string | number>): string {
  const dict = AIRPORT_LOCALES[lang as PageLang] ?? AIRPORT_EN;
  let s = dict[key] ?? AIRPORT_EN[key] ?? "";
  if (vars && lang === "fr") s = frInterpolate(s, vars);
  else if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
  // Der IATA-Code ist das Einzige, was diesen Titel von 8.605 anderen unterscheidet — und
  // gekuerzt wird HIER, bevor die Ansicht die Zeichenkette sieht. Elf Sprachen setzen die
  // Sache hinter das erste Trennzeichen; ein Schnitt dort liess Titel wie „Laikapstakli un
  // lidojumu kategorija" uebrig — auf allen 8.606 lettischen Flughafenseiten denselben.
  const iata = vars && typeof vars.iata === "string" ? vars.iata : undefined;
  return maybeClampTitle(key, s, iata);
}

/** The ten keys that assert what THIS place is. The other 83 talk about weather, flight rules
 *  or the neighbours, and read the same on an air base as on an airport. */
const KIND_KEYS = new Set([
  "metaTitle", "metaDesc", "h1", "summary", "weatherNear",
  "faqCatQ", "faqWeatherQ", "faqLocQ", "faqLocA", "faqWeatherA", "apInfoTitle",
]);

/** Kinds that need their own noun. `mixed` and `closed` deliberately do NOT: Naha and Goa are
 *  airports you can fly to that happen to share the field, and a closed airport is still an
 *  airport — both carry a badge instead, which is the honest difference. */
const NOUN_KINDS = new Set<AirportKind>(["mil", "heli", "sea"]);

/** apStr, but picks the variant that matches what the place actually is. Call sites pass the
 *  plain key and stay unchanged; a key outside KIND_KEYS falls through untouched, so no lookup
 *  can land on a missing `_mil` twin and render empty. */
export function apKindStr(
  lang: string,
  kind: AirportKind | undefined,
  key: string,
  vars?: Record<string, string | number>,
): string {
  const useVariant = kind !== undefined && NOUN_KINDS.has(kind) && KIND_KEYS.has(key);
  return apStr(lang, useVariant ? `${key}_${kind}` : key, vars);
}

/** Badge label + optional explanatory line for the kind, or null for a plain civil airport. */
export function airportKindLabel(lang: string, kind: AirportKind | undefined): { label: string; note: string } | null {
  if (!kind) return null;
  const cap = kind.charAt(0).toUpperCase() + kind.slice(1);
  return { label: apStr(lang, `kind${cap}`), note: apStr(lang, `kind${cap}Note`) };
}

export { KIND_KEYS, NOUN_KINDS };
