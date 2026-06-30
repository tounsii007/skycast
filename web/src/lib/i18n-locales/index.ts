// Aggregates the per-language machine-first translation modules (added beyond the
// original core languages) and exposes them as merge maps consumed by the shared
// dictionaries: i18n-extra (UI), weather-i18n (conditions/UV/AQI) and legal-i18n.
// Add a language: drop in its `<lang>.ts` (generated from the translated JSON) and
// register it in MODULES below. These are machine-first translations — refine via
// native review; the structure/keys are validated against English at build/test time.
import * as ja from "./ja";
import * as zh from "./zh";
import * as ko from "./ko";
import * as vi from "./vi";

const MODULES = { ja, zh, ko, vi } as const;

export const LOCALE_UI: Record<string, Record<string, string>> = Object.fromEntries(
  Object.entries(MODULES).map(([k, m]) => [k, m.ui]),
);
export const LOCALE_LEGAL: Record<string, Record<string, string>> = Object.fromEntries(
  Object.entries(MODULES).map(([k, m]) => [k, m.legal]),
);
export const LOCALE_CONDITIONS: Record<string, Record<string, string>> = Object.fromEntries(
  Object.entries(MODULES).map(([k, m]) => [k, m.conditions.conditions]),
);
export const LOCALE_UV: Record<string, string[]> = Object.fromEntries(
  Object.entries(MODULES).map(([k, m]) => [k, m.conditions.uv]),
);
export const LOCALE_AQI: Record<string, string[]> = Object.fromEntries(
  Object.entries(MODULES).map(([k, m]) => [k, m.conditions.aqi]),
);
