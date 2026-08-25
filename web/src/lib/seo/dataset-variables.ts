// The measurement vocabulary behind every Dataset node's `variableMeasured`.
//
// Until now these 109 terms lived as inline English literals across 24 datasetLd call sites,
// 122 occurrences in all — "Temperature (°C)" written out separately in six views. That made
// them the last English content in the structured-data surface (breadcrumbs, WebPage names and
// descriptions, Dataset name/description and spatialCoverage are all localized) and it made
// translating them a 24-file edit.
//
// Keyed on the ENGLISH term itself, the same convention localizedCity/localizedRegion use: the
// call sites stay readable, an untranslated term returns unchanged (never a key leaking into
// the markup), and adding a language is a pure data change in this one file.
//
// A note on whether they SHOULD be translated: a variableMeasured list is a controlled
// vocabulary, and scientific dataset catalogs (CF conventions, NASA GCMD) keep those in one
// language on purpose — 34 divergent translations of "Global horizontal irradiance GHI (W/m²)"
// can describe the same measurement worse than one stable English term does. Google renders the
// dataset NAME and DESCRIPTION, not this list. That argument was put to the owner, who chose to
// translate; the per-family modules below carry the result. An untranslated language or term
// still falls through to English, so partial coverage is always safe — and dataset-variables.test
// makes sure it is never SILENT: a language that appears at all must carry all 109 terms.

import { DS_VAR_GERMANIC } from "./dataset-var-loc-germanic";
import { DS_VAR_ROMANCE } from "./dataset-var-loc-romance";
import { DS_VAR_SLAVIC } from "./dataset-var-loc-slavic";
import { DS_VAR_CJK } from "./dataset-var-loc-cjk";
import { DS_VAR_RTL } from "./dataset-var-loc-rtl";
import { DS_VAR_OTHER } from "./dataset-var-loc-other";

/** One language's terms, keyed on the English term. */
export type DsVarTable = Record<string, string>;

/** Localized measurement terms per language. Grouped into per-family modules the way the
 *  air-history and beach locales are, so one language family is one reviewable file. */
export const DS_VAR_LOCALES: Record<string, DsVarTable> = {
  ...DS_VAR_GERMANIC,
  ...DS_VAR_ROMANCE,
  ...DS_VAR_SLAVIC,
  ...DS_VAR_CJK,
  ...DS_VAR_RTL,
  ...DS_VAR_OTHER,
};

/** The full vocabulary in English, so a coverage test can assert against a known list rather
 *  than re-deriving it from the call sites it is meant to check. */
export const DS_VARS_EN: readonly string[] = [
  "Air temperature (°C)",
  "Alder pollen (grains/m³)",
  "Annual mean temperature change (°C)",
  "Annual precipitation change (%)",
  "Annual snowfall",
  "Apparent temperature (°C)",
  "Average air temperature (°C)",
  "Birch pollen (grains/m³)",
  "Boundary-layer height (m)",
  "CAPE (J/kg)",
  "Capacity factor (%)",
  "Clear-sky UV",
  "Cloud base (m)",
  "Cloud cover",
  "Confidence level",
  "Consecutive dry days",
  "Cooling degree-days",
  "Cooling degree-days change (%)",
  "Daily maximum UV",
  "Daily maximum temperature (°C)",
  "Daily minimum temperature (°C)",
  "Daily precipitation (mm)",
  "Days since rain",
  "Diffuse horizontal irradiance (W/m²)",
  "Direct normal irradiance DNI (W/m²)",
  "Ensemble min/median/max",
  "European Air Quality Index (EAQI)",
  "Extreme-heat days (≥35 °C)",
  "Fire-danger score (0–100)",
  "Fire-weather days",
  "Flood return levels (2/5/20-year)",
  "Freezing-level height (m)",
  "Frost days",
  "Global horizontal irradiance GHI (W/m²)",
  "Global tilted irradiance GTI (W/m²)",
  "Grass pollen (grains/m³)",
  "Growing-season length",
  "Hazard index",
  "Heat-stress days (≥30 °C, ≥60% RH)",
  "Heat-stress level (0–4)",
  "Heating degree-days",
  "Heavy-rain days (≥20mm)",
  "Hiking score",
  "Historical percentile",
  "Hot days (≥30 °C)",
  "Hour-of-day PM2.5 profile",
  "Hourly rain probability (%)",
  "Hub-height wind speed (km/h)",
  "Lifted index",
  "Maximum temperature (°C)",
  "Maximum wind (km/h)",
  "Maximum wind speed (km/h)",
  "Median daily high (°C)",
  "Minimum humidity (%)",
  "Minimum temperature (°C)",
  "Monthly PM2.5 climatology",
  "Monthly mean temperature (°C)",
  "Monthly precipitation (mm)",
  "Mugwort pollen (grains/m³)",
  "Nitrogen dioxide NO₂ (µg/m³)",
  "Olive pollen (grains/m³)",
  "Outdoor activity suitability score",
  "Ozone O₃ (µg/m³)",
  "PM10 (µg/m³)",
  "PM10 annual mean (µg/m³)",
  "PM2.5 (µg/m³)",
  "PM2.5 annual mean (µg/m³)",
  "PV specific yield (kWh/kWp)",
  "Peak UV (today)",
  "Pollen risk level",
  "Precipitation",
  "Precipitation (mm)",
  "Precipitation (mm/15 min)",
  "Precipitation probability (%)",
  "Ragweed pollen (grains/m³)",
  "Rain intensity",
  "Rain probability (%)",
  "Rain start / stop time",
  "Reference ET0 (mm)",
  "Relative humidity (%)",
  "River discharge (m³/s)",
  "Sea-surface temperature (°C)",
  "Seasonal normal (m³/s)",
  "Seasonal precipitation change (%)",
  "Seasonal temperature change (°C)",
  "Snow line (m)",
  "Snowfall (cm)",
  "Soil moisture by depth (m³/m³)",
  "Soil temperature by depth (°C)",
  "Sulphur dioxide SO₂ (µg/m³)",
  "Summit temperature (°C)",
  "Summit wind (km/h)",
  "Sunshine duration (h)",
  "Swell height (m)",
  "Temperature",
  "Temperature (°C)",
  "Temperature aloft (°C)",
  "Temperature spread p10–p90 (°C)",
  "Topsoil moisture",
  "Tropical nights (≥20 °C)",
  "UV index",
  "UV index (now)",
  "WHO UV band",
  "Water balance (P−ET0)",
  "Water balance (mm)",
  "Wettest-day precipitation (mm)",
  "Wave height (m)",
  "Wave period (s)",
  "Wet-bulb temperature (°C)",
  "Wind aloft (km/h)",
  "Wind direction (°)",
  "Wind gusts (km/h)",
  "Wind speed",
  "Wind speed (km/h)",
  "Wind-wave height (m)",
] as const;

const BASE = (lang: string): string => lang.split("-")[0];

/**
 * Localize a Dataset's measurement terms for the page language. Unknown language or unknown
 * term → the English term, unchanged.
 */
export function dsVars(lang: string, vars: readonly string[]): string[] {
  const table = DS_VAR_LOCALES[lang] ?? DS_VAR_LOCALES[BASE(lang)];
  if (!table) return [...vars];
  return vars.map((v) => table[v] ?? v);
}
