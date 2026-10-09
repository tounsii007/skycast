// Query-Intent-Ownership registry — the single source of truth for WHICH page type
// owns WHICH search intent, so the city-family pages (weather / hourly / climate /
// history / best-time / travel / outdoor / longrange / air-quality / pollen / aviation /
// compare) never fight over the same keywords, titles, H1s or internal-anchor text.
//
// This module is PURE DATA + pure string helpers. It MUST stay free of any server-only
// import (e.g. ./locations, ./jsonld) so it can be consumed from client components,
// internal-links.ts, the SERP-template layer and unit tests without dragging in the
// ~50 MB world-places dataset. (Same rule as view-seo.ts.)
//
// The actual localized title/description/H1 strings continue to live in their existing
// modules (i18n-seo seoDict, forecast-variant variantStrings, i18n-seo-pages ps(),
// hub-i18n, best-time-i18n, view-seo). This registry does NOT replace them — it declares
// the ownership CONTRACT they must respect, and the companion CI test
// (intent-ownership.test.ts) enforces it against the real strings.

export type SeoPageType =
  | "city-weather"
  | "hourly"
  | "climate"
  | "history"
  | "best-time-to-visit"
  | "travel"
  | "outdoor"
  | "longrange"
  | "air-quality"
  | "pollen"
  | "aviation"
  | "compare";

// self       → each localized URL is its own canonical (fully-localized city pages).
// consolidate→ untranslated locale variants canonicalize onto the English URL (hubs).
// noindex    → page is reachable for users but kept out of the index (thin / gated).
export type CanonicalPolicy = "self" | "consolidate" | "noindex";

export interface IntentDefinition {
  pageType: SeoPageType;
  /** The ONE primary search intent this page type owns. Must be unique across types. */
  primaryIntent: string;
  /** Long-tail intents this page also legitimately serves (may overlap loosely). */
  secondaryIntents: string[];
  /** Canonical English anchor templates other pages may use to link here. `{city}` /
   *  `{country}` are substituted. Localization happens downstream; this fixes the shape. */
  allowedAnchorTerms: string[];
  /** Anchor phrasings this page type must NEVER use to describe itself or be linked with
   *  — they belong to a sibling type and using them causes cannibalization. */
  forbiddenAnchorTerms: string[];
  /** Rendered content modules an indexable page of this type MUST contain (the
   *  data-driven "information gain" contract; fulfilled by the page components). */
  requiredModules: string[];
  canonicalPolicy: CanonicalPolicy;
  /** Representative English `<title>` with `{city}` placeholder — kept in step with the
   *  real title source and asserted by the CI test (differentiation + drift guard). */
  titleExampleEn: string;
  /** Representative English `<h1>` with `{city}` / `{country}` placeholders. */
  h1ExampleEn: string;
}

// Order is significant only for stable iteration in tests.
export const INTENT_OWNERSHIP: Record<SeoPageType, IntentDefinition> = {
  "city-weather": {
    pageType: "city-weather",
    primaryIntent: "current weather and short-term forecast",
    secondaryIntents: ["weather today", "temperature now", "will it rain today", "weather tomorrow", "14-day forecast"],
    allowedAnchorTerms: ["{city} weather", "weather in {city}", "{city} weather forecast", "weather today in {city}"],
    forbiddenAnchorTerms: ["{city} climate", "best time to visit {city}", "historical weather {city}", "{city} weather by month"],
    requiredModules: ["currentWeather", "dailyForecast", "hourlyForecast", "weatherInsights"],
    canonicalPolicy: "self",
    titleExampleEn: "{city} Weather — Today, Hourly & 14-Day Forecast",
    h1ExampleEn: "Weather in {city}, {country}",
  },
  hourly: {
    pageType: "hourly",
    primaryIntent: "hour-by-hour weather for the next hours",
    secondaryIntents: ["hourly forecast", "rain by the hour", "temperature per hour"],
    allowedAnchorTerms: ["{city} hourly weather", "hourly forecast for {city}", "{city} weather by the hour"],
    forbiddenAnchorTerms: ["{city} climate", "best time to visit {city}", "{city} long-range forecast", "historical weather {city}"],
    requiredModules: ["hourlyForecast", "hourlyTable"],
    canonicalPolicy: "self",
    titleExampleEn: "{city} Hourly Weather — Temperature & Rain per Hour",
    h1ExampleEn: "Hourly weather forecast for {city}",
  },
  climate: {
    pageType: "climate",
    primaryIntent: "long-term climate averages and seasonal normals",
    secondaryIntents: ["average temperature by month", "monthly rainfall", "climate normals", "yearly weather pattern"],
    allowedAnchorTerms: ["{city} climate", "climate in {city}", "{city} weather averages", "{city} climate by month"],
    forbiddenAnchorTerms: ["{city} weather today", "weather tomorrow in {city}", "hourly forecast for {city}", "{city} long-range forecast"],
    requiredModules: ["climateNormals", "monthlyBreakdown", "climateAnomaly"],
    canonicalPolicy: "consolidate",
    titleExampleEn: "{city} Climate — Monthly Temperatures & Rainfall Averages",
    h1ExampleEn: "Climate and weather averages in {city}",
  },
  history: {
    pageType: "history",
    primaryIntent: "past measured and reanalysis weather data",
    secondaryIntents: ["past temperatures", "historical weather records", "weather last week", "yesterday weather"],
    allowedAnchorTerms: ["historical weather {city}", "past weather in {city}", "{city} weather history"],
    forbiddenAnchorTerms: ["{city} weather forecast", "best time to visit {city}", "{city} climate averages", "weather tomorrow in {city}"],
    requiredModules: ["historyTable", "reanalysisSource"],
    canonicalPolicy: "self",
    titleExampleEn: "Historical Weather {city} — Past Temperatures & Records",
    h1ExampleEn: "Historical weather data for {city}",
  },
  "best-time-to-visit": {
    pageType: "best-time-to-visit",
    primaryIntent: "trip planning by monthly weather conditions",
    secondaryIntents: ["best month to visit", "when to travel", "weather for holidays", "best season to go"],
    allowedAnchorTerms: ["best time to visit {city}", "when to visit {city}", "best month for {city}"],
    forbiddenAnchorTerms: ["{city} weather today", "hourly forecast for {city}", "historical weather {city}", "{city} weather forecast"],
    requiredModules: ["monthlyComfortScore", "seasonBreakdown"],
    canonicalPolicy: "consolidate",
    titleExampleEn: "Best Time to Visit {city} — Weather by Month",
    h1ExampleEn: "When is the best time to visit {city}?",
  },
  travel: {
    pageType: "travel",
    primaryIntent: "travel weather overview and nearby destinations",
    secondaryIntents: ["travel weather", "nearby places weather", "holiday weather nearby"],
    allowedAnchorTerms: ["{city} travel weather", "travel weather near {city}", "weather for a trip to {city}"],
    forbiddenAnchorTerms: ["{city} weather today", "hourly forecast for {city}", "{city} climate averages", "historical weather {city}"],
    requiredModules: ["nearbyDestinations", "travelComfort"],
    canonicalPolicy: "self",
    titleExampleEn: "{city} Travel Weather — Nearby Destinations & Conditions",
    h1ExampleEn: "Travel weather around {city}",
  },
  outdoor: {
    pageType: "outdoor",
    primaryIntent: "outdoor activity suitability from the weather",
    secondaryIntents: ["is it good weather for hiking", "outdoor conditions", "activity weather window"],
    allowedAnchorTerms: ["{city} outdoor weather", "outdoor conditions in {city}", "activity weather for {city}"],
    forbiddenAnchorTerms: ["{city} weather today", "{city} climate averages", "best time to visit {city}", "historical weather {city}"],
    requiredModules: ["activityWindow", "dailyForecast"],
    canonicalPolicy: "self",
    titleExampleEn: "{city} Outdoor Weather — Best Windows for Activities",
    h1ExampleEn: "Outdoor and activity weather for {city}",
  },
  longrange: {
    pageType: "longrange",
    primaryIntent: "uncertain multi-week weather trend with confidence",
    secondaryIntents: ["30-day trend", "weeks ahead outlook", "long-range forecast"],
    allowedAnchorTerms: ["{city} long-range forecast", "{city} weather trend", "weeks-ahead outlook for {city}"],
    forbiddenAnchorTerms: ["{city} weather today", "hourly forecast for {city}", "{city} climate averages", "historical weather {city}"],
    requiredModules: ["ensembleTrend", "forecastConfidence"],
    canonicalPolicy: "self",
    titleExampleEn: "{city} Long-Range Forecast — Weekly Weather Trend",
    h1ExampleEn: "Long-range weather trend for {city}",
  },
  "air-quality": {
    pageType: "air-quality",
    primaryIntent: "current and forecast air quality",
    secondaryIntents: ["air pollution level", "AQI now", "PM2.5 today", "is the air safe"],
    allowedAnchorTerms: ["{city} air quality", "air pollution in {city}", "{city} AQI"],
    forbiddenAnchorTerms: ["{city} weather today", "{city} climate averages", "best time to visit {city}", "{city} pollen forecast"],
    requiredModules: ["airQualityIndex", "pollutantBreakdown", "aqiTrend"],
    canonicalPolicy: "self",
    titleExampleEn: "{city} Air Quality — Live AQI & Pollution",
    h1ExampleEn: "Air quality in {city}",
  },
  pollen: {
    pageType: "pollen",
    primaryIntent: "current and forecast pollen levels",
    secondaryIntents: ["pollen count today", "allergy forecast", "grass pollen level", "tree pollen"],
    allowedAnchorTerms: ["{city} pollen forecast", "pollen count in {city}", "{city} allergy forecast"],
    forbiddenAnchorTerms: ["{city} weather today", "{city} air quality", "{city} climate averages", "best time to visit {city}"],
    requiredModules: ["pollenIndex", "pollenOutlook"],
    canonicalPolicy: "self",
    titleExampleEn: "{city} Pollen Forecast — Grass, Tree & Weed Allergy Levels",
    h1ExampleEn: "Pollen forecast for {city}",
  },
  aviation: {
    pageType: "aviation",
    primaryIntent: "aviation weather for a specific airport",
    secondaryIntents: ["airport weather", "visibility and wind for pilots", "flight weather conditions"],
    allowedAnchorTerms: ["{city} airport weather", "aviation weather at {city}", "flight conditions {city}"],
    forbiddenAnchorTerms: ["{city} weather today", "best time to visit {city}", "{city} climate averages", "{city} pollen forecast"],
    requiredModules: ["aviationConditions", "dataProvenance"],
    // Airport pages carry genuine unique content (flight category, ceiling/visibility/wind facts,
    // nearby airports, FAQ) and airport-weather/[iata] indexes them (self-canonical) when forecast
    // data exists. The registry now matches that reality; the route's cityDataRobots still noindexes
    // a data-less airport, so thin pages stay out of the index.
    canonicalPolicy: "self",
    titleExampleEn: "{city} Airport Weather — Visibility & Wind for Pilots",
    h1ExampleEn: "Aviation weather for {city}",
  },
  compare: {
    pageType: "compare",
    primaryIntent: "side-by-side weather comparison of two places",
    secondaryIntents: ["compare weather", "which city is warmer", "weather difference"],
    allowedAnchorTerms: ["compare {city} weather", "{city} vs another city weather", "weather comparison for {city}"],
    forbiddenAnchorTerms: ["{city} weather today", "best time to visit {city}", "historical weather {city}", "{city} climate averages"],
    requiredModules: ["comparisonTable"],
    canonicalPolicy: "consolidate",
    titleExampleEn: "Compare Weather — {city} vs Another City",
    h1ExampleEn: "Weather comparison: {city}",
  },
};

export const PAGE_TYPES = Object.keys(INTENT_OWNERSHIP) as SeoPageType[];

/** The ownership contract for a page type. Throws on an unknown type (fail loud). */
export function intentFor(pageType: SeoPageType): IntentDefinition {
  const def = INTENT_OWNERSHIP[pageType];
  if (!def) throw new Error(`intentFor: no intent-ownership entry for "${pageType}"`);
  return def;
}

// Route-family → page type. Used by the CI test to assert every indexable route family
// has an owner, and by downstream link builders to resolve the correct anchor vocabulary.
// Keyed by the first meaningful path segment (or a compound for hub roots).
const ROUTE_FAMILY: Record<string, SeoPageType> = {
  weather: "city-weather",
  "hourly-weather": "hourly",
  climate: "climate",
  "weather-history": "history",
  "best-time-to-visit": "best-time-to-visit",
  "travel-weather": "travel",
  "outdoor-weather": "outdoor",
  "long-range-forecast": "longrange",
  "air-quality": "air-quality",
  pollen: "pollen",
  "aviation-weather": "aviation",
  "airport-weather": "aviation",
  "weather-compare": "compare",
};

/** Resolve a pathname (with or without a /<lang>/ prefix) to its owning page type, or
 *  null when the path is not a city-family intent page (home, legal, hubs, etc.). */
export function routeFamilyPageType(pathname: string): SeoPageType | null {
  const seg = pathname.replace(/^\/[a-z]{2}(-[a-z]{2})?(?=\/)/i, "").split("/").filter(Boolean)[0];
  if (!seg) return null;
  return ROUTE_FAMILY[seg] ?? null;
}

const fill = (tpl: string, city: string, country = "") =>
  tpl.replace(/\{city\}/g, city).replace(/\{country\}/g, country);

/** A compliant, deterministic anchor for linking TO `pageType` about `city`. Always
 *  drawn from allowedAnchorTerms (never a forbidden phrasing), so link builders can't
 *  accidentally cannibalize. `index` rotates through the allowed variants. */
export function anchorTextFor(pageType: SeoPageType, city: string, index = 0): string {
  const terms = intentFor(pageType).allowedAnchorTerms;
  return fill(terms[((index % terms.length) + terms.length) % terms.length], city);
}

/** Whether `anchor` (already city-substituted or with `{city}`) is a phrasing this page
 *  type is forbidden to own — used by link-hygiene checks. */
export function isForbiddenAnchor(pageType: SeoPageType, anchor: string): boolean {
  const a = anchor.toLowerCase();
  return intentFor(pageType).forbiddenAnchorTerms.some((f) => {
    const needle = f.replace(/\{city\}/g, "").replace(/\{country\}/g, "").replace(/\s+/g, " ").trim().toLowerCase();
    return needle.length > 0 && a.includes(needle);
  });
}

/** Fill a title/h1 example for a concrete city (used by SERP-template layer + tests). */
export function exampleTitle(pageType: SeoPageType, city: string): string {
  return fill(intentFor(pageType).titleExampleEn, city);
}
export function exampleH1(pageType: SeoPageType, city: string, country: string): string {
  return fill(intentFor(pageType).h1ExampleEn, city, country);
}
