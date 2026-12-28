// Accessible name for a weather-map legend's colour ramp. The gradient bar itself
// is purely visual, so screen readers get nothing from it — this assembles a label
// from the already-localized title + first/last ticks + unit (no new i18n), e.g.
// "Precipitation: 0.2–25 mm/h". Pure + unit-tested.
import { numRange, labelSep } from "./i18n-punctuation";

export function legendAriaLabel(title: string, ticks: readonly string[], unit?: string, lang = "en"): string {
  const lo = ticks[0] ?? "";
  const hi = ticks[ticks.length - 1] ?? "";
  const range = lo && hi && lo !== hi ? numRange(lo, hi, lang) : lo || hi;
  const u = unit ? ` ${unit}` : "";
  return range ? `${title}${labelSep(lang)}${range}${u}` : title;
}
