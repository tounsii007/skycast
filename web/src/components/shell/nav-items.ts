import type { ComponentType, CSSProperties } from "react";
import type { ACCENTS } from "@/lib/colors";
import { stripLocale } from "@/lib/seo-url";
import {
  CalendarClock,
  Clock3,
  Flag,
  Flower2,
  Globe2,
  History,
  LayoutDashboard,
  LineChart,
  MapPinned,
  Plane,
  PlaneTakeoff,
  Scale,
  Siren,
  Sparkles,
  Trophy,
  Waves,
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

/** Everyday consumer views — always in the mobile bottom bar. */
export const PRIMARY_NAV: NavItem[] = [
  { href: "/", key: "nav.overview", shortKey: "nav.home", icon: LayoutDashboard, accent: "info" },
  // The former radar (/map) and city (/cities) maps are now one unified view at
  // /map (basemap-style × weather-overlay axes + a city-pills toggle).
  { href: "/map", key: "nav.map", shortKey: "nav.mapShort", icon: MapPinned, accent: "teal" },
  { href: "/outlook", key: "nav.outlook", shortKey: "nav.outlookShort", icon: Globe2, accent: "good" },
  { href: "/copilot", key: "nav.ai", shortKey: "nav.copilot", icon: Sparkles, accent: "extreme" },
  { href: "/travel", key: "nav.travel", shortKey: "nav.travelShort", icon: Plane, accent: "warn" },
];

/** Professional / fachlich views — grouped under "Profi" on desktop and behind
 *  the "Mehr" overflow sheet on mobile (so the bottom bar never crowds). New pro
 *  views append here and light up everywhere automatically. */
export const PRO_NAV: NavItem[] = [
  // Detailed 48-hour table — moved off the overview into its own view. Reuses the
  // existing "sec.hourly" label ("Hourly forecast" / "Stündliche Vorhersage" / …),
  // so no new i18n keys (keeps the translation-drift gate green).
  { href: "/hourly", key: "sec.hourly", shortKey: "sec.hourly", icon: Clock3, accent: "info" },
  { href: "/pro", key: "nav.pro", shortKey: "nav.proShort", icon: Waves, accent: "info" },
  { href: "/history", key: "nav.trends", shortKey: "nav.trendsShort", icon: LineChart, accent: "teal" },
  { href: "/aviation", key: "nav.flight", shortKey: "nav.flightShort", icon: PlaneTakeoff, accent: "cold" },
  { href: "/severe", key: "nav.severe", shortKey: "nav.severeShort", icon: Siren, accent: "bad" },
  { href: "/climate", key: "nav.climate", shortKey: "nav.climateShort", icon: History, accent: "hot" },
  { href: "/longrange", key: "nav.longrange", shortKey: "nav.longrangeShort", icon: CalendarClock, accent: "extreme" },
  { href: "/countries", key: "nav.countries", shortKey: "nav.countriesShort", icon: Flag, accent: "good" },
  // Compare two cities head-to-head — /compare redirects to the user's city vs a
  // random European capital; the in-page pickers swap in any city worldwide.
  { href: "/compare", key: "nav.compare", shortKey: "nav.compareShort", icon: Scale, accent: "teal" },
  // Location-aware entries: each redirects (LocationRedirect) to the SEO page for the user's
  // current place — air quality + pollen for the city, best weather for the whole country.
  { href: "/air-quality", key: "nav.airQuality", shortKey: "nav.airQualityShort", icon: Wind, accent: "warn" },
  { href: "/pollen", key: "nav.pollen", shortKey: "nav.pollenShort", icon: Flower2, accent: "good" },
  { href: "/best-weather", key: "nav.bestWeather", shortKey: "nav.bestWeatherShort", icon: Trophy, accent: "mod" },
];

/** True when the current path belongs to a nav item (exact for "/", prefix else).
 *  Locale-prefix tolerant: /de/map highlights the /map item. */
export function isActive(pathname: string, href: string): boolean {
  const bare = stripLocale(pathname);
  return href === "/" ? bare === "/" : bare.startsWith(href);
}
