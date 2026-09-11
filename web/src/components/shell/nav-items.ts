import type { ComponentType, CSSProperties } from "react";
import type { ACCENTS } from "@/lib/colors";
import { stripLocale } from "@/lib/seo-url";
import {
  CalendarCheck,
  CalendarClock,
  Clock3,
  Droplets,
  Flag,
  Flower2,
  Gauge,
  Globe2,
  History,
  LayoutDashboard,
  LineChart,
  MapPinned,
  Mountain,
  PartyPopper,
  Plane,
  Radar,
  Scale,
  Siren,
  Snowflake,
  Sparkles,
  SunMedium,
  Thermometer,
  Umbrella,
  Wind,
} from "lucide-react";

/** One navigable view. `key` is the full sidebar label, `shortKey` the compact
 *  mobile label (both i18n keys); `icon` is a lucide component. */
export interface NavItem {
  href: string;
  key: string;
  shortKey: string;
  icon: ComponentType<{ className?: string; style?: CSSProperties; "aria-hidden"?: boolean | "true" | "false" }>;
  /** Per-item accent (key into ACCENTS) — tints the icon so the menu reads as a
   *  colourful, glanceable set rather than a monochrome list. */
  accent: keyof typeof ACCENTS;
  /** First item of an intent cluster — the sidebar draws a faint divider above it so the
   *  long Profi list reads as scannable chunks (forecast · looking back · health & hazards ·
   *  pro & industry · outdoor · explore) instead of one flat 30-item wall. No new strings. */
  startsGroup?: boolean;
}

/** Everyday consumer views — always in the mobile bottom bar. */
export const PRIMARY_NAV: NavItem[] = [
  { href: "/", key: "nav.overview", shortKey: "nav.home", icon: LayoutDashboard, accent: "info" },
  // The former radar (/weather-map) and city (/cities) maps are now one unified view at
  // /weather-map (basemap-style × weather-overlay axes + a city-pills toggle).
  { href: "/weather-map", key: "nav.map", shortKey: "nav.mapShort", icon: MapPinned, accent: "teal" },
  { href: "/weather-map-forecast", key: "nav.outlook", shortKey: "nav.outlookShort", icon: Globe2, accent: "good" },
  { href: "/weather-copilot", key: "nav.ai", shortKey: "nav.copilot", icon: Sparkles, accent: "extreme" },
  { href: "/travel-weather", key: "nav.travel", shortKey: "nav.travelShort", icon: Plane, accent: "warn" },
];

/** Professional / fachlich views — grouped under "Profi" on desktop and behind
 *  the "Mehr" overflow sheet on mobile (so the bottom bar never crowds). New pro
 *  views append here and light up everywhere automatically. */
// Grouped by user intent so related views sit together (forecast horizon → looking
// back → health & hazards → outdoor → explore → for professionals). The groups aren't
// rendered as separate headers — the ORDER alone makes the menu scan as clusters.
//
// v1.25.91 cut this list from 30 to 20. Removed from the MENU only — every page still exists
// and is linked from elsewhere: /aviation-weather, /solar-weather, /wind-energy,
// /farming-weather (all charted on /professional-weather, which links to each),
// /river-weather (same GloFAS data as /flood-risk), /climate-risk and /weather-records (linked
// from /climate), /surf-weather (from /travel-weather), /fire-weather (from /heat-stress and
// every city page), /best-weather (a noindex redirect; its country rankings are linked from
// every city and country page).
export const PRO_NAV: NavItem[] = [
  // — Forecast horizon: extend the time axis beyond the overview's "now/today".
  // Detailed 48-hour table — moved off the overview into its own view (short label
  // nav.hourly so it doesn't wrap; the long "sec.hourly" stays a section title).
  { href: "/rain-nowcast", key: "nav.nowcast", shortKey: "nav.nowcast", icon: Radar, accent: "info" },
  { href: "/hourly-weather", key: "nav.hourly", shortKey: "nav.hourly", icon: Clock3, accent: "info" },
  { href: "/long-range-forecast", key: "nav.longrange", shortKey: "nav.longrangeShort", icon: CalendarClock, accent: "extreme" },
  // — Looking back: the past days + the long-term climate normals.
  { href: "/weather-history", key: "nav.trends", shortKey: "nav.trendsShort", icon: LineChart, accent: "teal", startsGroup: true },
  { href: "/climate", key: "nav.climate", shortKey: "nav.climateShort", icon: History, accent: "hot" },
  // — Health & hazards: what affects safety and wellbeing today. The air-quality and
  // pollen entries redirect (LocationRedirect) to the SEO page for the user's city.
  { href: "/severe-weather", key: "nav.severe", shortKey: "nav.severeShort", icon: Siren, accent: "bad", startsGroup: true },
  { href: "/air-quality", key: "nav.airQuality", shortKey: "nav.airQualityShort", icon: Wind, accent: "warn" },
  { href: "/pollen", key: "nav.pollen", shortKey: "nav.pollenShort", icon: Flower2, accent: "good" },
  // Heat-stress / fire / UV — all city-contextual, redirect to the user's place like air-quality/pollen.
  { href: "/heat-stress", key: "nav.heat", shortKey: "nav.heat", icon: Thermometer, accent: "hot" },
  { href: "/uv-index", key: "nav.uv", shortKey: "nav.uv", icon: SunMedium, accent: "warn" },
  // River discharge (GloFAS). The label reuses the page.* title key, already translated in every
  // language. /river-weather shows the same data under another name and left the menu in v1.25.91.
  { href: "/flood-risk", key: "page.floodRiskTitle", shortKey: "page.floodRiskTitle", icon: Droplets, accent: "info" },
  // — Outdoor & leisure: activity/holiday verticals.
  { href: "/mountains", key: "nav.mountains", shortKey: "nav.mountains", icon: Mountain, accent: "teal", startsGroup: true },
  { href: "/beach-weather", key: "nav.beach", shortKey: "nav.beach", icon: Umbrella, accent: "warn" },
  { href: "/ski-weather", key: "nav.ski", shortKey: "nav.ski", icon: Snowflake, accent: "cold" },
  // — Explore & compare: discover somewhere new, then rank/contrast places.
  { href: "/best-time-to-visit", key: "nav.bestTime", shortKey: "nav.bestTime", icon: CalendarCheck, accent: "good", startsGroup: true },
  { href: "/event-weather", key: "evh.heading", shortKey: "evh.heading", icon: PartyPopper, accent: "extreme" },
  { href: "/weather-countries", key: "nav.countries", shortKey: "nav.countriesShort", icon: Flag, accent: "good" },
  // Compare two cities head-to-head — /compare redirects to the user's city vs a
  // random European capital; the in-page pickers swap in any city worldwide.
  { href: "/weather-compare", key: "nav.compare", shortKey: "nav.compareShort", icon: Scale, accent: "teal" },
  // — For professionals: ONE entry. The board charts solar, wind energy, aviation, agriculture
  // and marine; those four views left the menu in v1.25.91 and the board's related links now
  // lead into each of them (internal-links VIEW_RELATED.pro).
  { href: "/professional-weather", key: "nav.pro", shortKey: "nav.proShort", icon: Gauge, accent: "info", startsGroup: true },
];

/** True when the current path belongs to a nav item (exact for "/", prefix else).
 *  Locale-prefix tolerant: /de/weather-map highlights the /weather-map item. */
export function isActive(pathname: string, href: string): boolean {
  const bare = stripLocale(pathname);
  return href === "/" ? bare === "/" : bare.startsWith(href);
}
