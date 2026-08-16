// ── Per-city SPECIALIST-VERTICAL link set ────────────────────────────────────────────────────
// Every one of these verticals renders a real, data-backed page for any city
// (/heat-stress/<country>/<city>, /fire-weather/…, /soaring-weather/…, …), but until now not one
// of them was linked from anywhere in the UI: the city page's "More for <city>" cluster only knew
// air-quality · pollen · best-time · weather-history · climate, and the vertical HUBS only link
// their own 24 popular world cities. A visitor in a mid-sized city therefore had no path at all to
// their own heat-stress / fire / soaring page — the page existed and worked, but was unreachable
// except by typing the URL. This module is the missing backbone, shared so the city page and any
// future fan-out surface emit the SAME set under the SAME gates.
//
// Gates mirror each target's own robots meta exactly, so a link is never emitted to a noindex page:
//   • "secondary"  → cityDataRobots / SECONDARY_CITY_MIN_POP (50k + admin-seat exemption)
//   • "microNiche" → microNicheRobots / MICRO_NICHE_MIN_POP (300k, no admin-seat exemption)
//
// Deliberately NOT included:
//   • river-weather — cross-canonicalises to its /flood-risk twin, so linking both would just point
//     two chips at one canonical.
//   • flood-risk — indexability depends on hasFloodData (a real GloFAS watercourse, not a land
//     cell), which needs an upstream fetch. The city page must not add a per-vertical fetch just to
//     decide a link, and linking blind would send visitors to "no river here" pages.
import type { City } from "@/lib/world-cities";
import type { PageLang } from "./i18n-seo";
import { ps } from "./i18n-seo-pages";
import { cityPath } from "./place-format";
import { viewCityTarget } from "./internal-links";
import { citySecondaryIndexable, cityMicroNicheIndexable } from "./robots";

/** view key (as used by viewCityTarget + the "<key>.breadcrumb" label, translated in all 34
 *  languages) → which population gate its per-city page applies. Ordered most- to least-universal;
 *  the city page renders them in this order. */
const CITY_VERTICALS: { view: string; tier: "secondary" | "microNiche" }[] = [
  { view: "uv", tier: "secondary" },
  { view: "heatstress", tier: "secondary" },
  { view: "nowcast", tier: "secondary" },
  { view: "fire", tier: "secondary" },
  { view: "mountain", tier: "secondary" },
  { view: "solar", tier: "secondary" },
  { view: "farming", tier: "secondary" },
  { view: "windenergy", tier: "secondary" },
  { view: "soaring", tier: "microNiche" },
  { view: "confidence", tier: "microNiche" },
];

export interface CityVerticalLink {
  view: string;
  href: string;
  label: string;
}

/**
 * The specialist-vertical links for one city, already localized and prefixed for `lang`.
 * Returns only the verticals whose per-city page is actually indexable for this city, so link
 * emission stays in lockstep with the robots meta (never fanning Googlebot into the noindex tail).
 */
export function cityVerticalLinks(city: City, lang: PageLang): CityVerticalLink[] {
  const secondary = citySecondaryIndexable(city);
  const micro = cityMicroNicheIndexable(city);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const base = cityPath(city);
  return CITY_VERTICALS.filter((v) => (v.tier === "secondary" ? secondary : micro)).map((v) => ({
    view: v.view,
    href: `${prefix}${viewCityTarget(v.view, base)}`,
    label: ps(lang, `${v.view}.breadcrumb`),
  }));
}
