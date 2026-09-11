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
}

/** A named section of the Profi list: `key` is the i18n key of its heading. */
export interface NavGroup {
  key: string;
  items: NavItem[];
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
// Grouped by user intent so related views sit together. Since v1.25.92 every group carries a
// visible heading (navg.*), in the desktop sidebar and in the mobile "Mehr" sheet alike, so the
// list reads as five short sections instead of one long wall.
//
// v1.25.91 cut this list from 30 to 20. Removed from the MENU only — every page still exists
// and is linked from elsewhere: /aviation-weather, /solar-weather, /wind-energy,
// /farming-weather (all charted on /professional-weather, which links to each),
// /river-weather (same GloFAS data as /flood-risk), /climate-risk and /weather-records (linked
// from /climate), /surf-weather (from /travel-weather), /fire-weather (from /heat-stress and
// every city page), /best-weather (a noindex redirect; its country rankings are linked from
// every city and country page).
export const PRO_GROUPS: NavGroup[] = [
  {
    // Forecast horizon: extend the time axis beyond the overview's "now/today". The professional
    // board closes it — ONE entry; it charts solar, wind energy, aviation, agriculture and marine,
    // and its related links lead into each of those views (internal-links VIEW_RELATED.pro).
    key: "navg.forecast",
    items: [
      { href: "/rain-nowcast", key: "nav.nowcast", shortKey: "nav.nowcast", icon: Radar, accent: "info" },
      // Detailed 48-hour table (short label nav.hourly so it doesn't wrap).
      { href: "/hourly-weather", key: "nav.hourly", shortKey: "nav.hourly", icon: Clock3, accent: "info" },
      { href: "/long-range-forecast", key: "nav.longrange", shortKey: "nav.longrangeShort", icon: CalendarClock, accent: "extreme" },
      { href: "/professional-weather", key: "nav.pro", shortKey: "nav.proShort", icon: Gauge, accent: "teal" },
    ],
  },
  {
    // Looking back: the past days + the long-term climate normals.
    key: "navg.past",
    items: [
      { href: "/weather-history", key: "nav.trends", shortKey: "nav.trendsShort", icon: LineChart, accent: "teal" },
      { href: "/climate", key: "nav.climate", shortKey: "nav.climateShort", icon: History, accent: "hot" },
    ],
  },
  {
    // Health & hazards: what affects safety and wellbeing today. Air quality, pollen, heat stress
    // and UV redirect (LocationRedirect) to the SEO page for the user's city.
    key: "navg.health",
    items: [
      { href: "/severe-weather", key: "nav.severe", shortKey: "nav.severeShort", icon: Siren, accent: "bad" },
      { href: "/air-quality", key: "nav.airQuality", shortKey: "nav.airQualityShort", icon: Wind, accent: "warn" },
      { href: "/pollen", key: "nav.pollen", shortKey: "nav.pollenShort", icon: Flower2, accent: "good" },
      { href: "/heat-stress", key: "nav.heat", shortKey: "nav.heat", icon: Thermometer, accent: "hot" },
      { href: "/uv-index", key: "nav.uv", shortKey: "nav.uv", icon: SunMedium, accent: "warn" },
      // River discharge (GloFAS). The label reuses the page.* title key, already translated in every
      // language. /river-weather shows the same data under another name and left the menu in v1.25.91.
      { href: "/flood-risk", key: "page.floodRiskTitle", shortKey: "page.floodRiskTitle", icon: Droplets, accent: "info" },
    ],
  },
  {
    // Outdoor & leisure: activity/holiday verticals.
    key: "navg.outdoor",
    items: [
      { href: "/mountains", key: "nav.mountains", shortKey: "nav.mountains", icon: Mountain, accent: "teal" },
      { href: "/beach-weather", key: "nav.beach", shortKey: "nav.beach", icon: Umbrella, accent: "warn" },
      { href: "/ski-weather", key: "nav.ski", shortKey: "nav.ski", icon: Snowflake, accent: "cold" },
    ],
  },
  {
    // Explore & compare: discover somewhere new, then rank/contrast places.
    key: "navg.explore",
    items: [
      { href: "/best-time-to-visit", key: "nav.bestTime", shortKey: "nav.bestTime", icon: CalendarCheck, accent: "good" },
      { href: "/event-weather", key: "evh.heading", shortKey: "evh.heading", icon: PartyPopper, accent: "extreme" },
      { href: "/weather-countries", key: "nav.countries", shortKey: "nav.countriesShort", icon: Flag, accent: "good" },
      // Compare two cities head-to-head — /compare redirects to the user's city vs a
      // random European capital; the in-page pickers swap in any city worldwide.
      { href: "/weather-compare", key: "nav.compare", shortKey: "nav.compareShort", icon: Scale, accent: "teal" },
    ],
  },
];

/** The same views as one flat list (active-state checks, guards). */
export const PRO_NAV: NavItem[] = PRO_GROUPS.flatMap((g) => g.items);

/** The Profi groups for a place: pollen is CAMS-Europe data (a lat/lon box, not political), so
 *  outside that box its entry is dropped — a Spanish-but-southern place like Tenerife would
 *  otherwise open an always-empty page. A group left empty disappears with it. */
export function proGroupsFor(pollenCovered: boolean): NavGroup[] {
  if (pollenCovered) return PRO_GROUPS;
  return PRO_GROUPS.map((g) => ({ ...g, items: g.items.filter((it) => it.href !== "/pollen") })).filter((g) => g.items.length > 0);
}

/** True when the current path belongs to a nav item (exact for "/", prefix else).
 *  Locale-prefix tolerant: /de/weather-map highlights the /weather-map item. */
export function isActive(pathname: string, href: string): boolean {
  const bare = stripLocale(pathname);
  return href === "/" ? bare === "/" : bare.startsWith(href);
}
