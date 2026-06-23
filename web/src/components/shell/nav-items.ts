import type { ComponentType } from "react";
import {
  CalendarClock,
  Flag,
  Flower2,
  Globe2,
  History,
  LayoutDashboard,
  LineChart,
  MapPinned,
  Plane,
  PlaneTakeoff,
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
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;
}

/** Everyday consumer views — always in the mobile bottom bar. */
export const PRIMARY_NAV: NavItem[] = [
  { href: "/", key: "nav.overview", shortKey: "nav.home", icon: LayoutDashboard },
  // The former radar (/map) and city (/cities) maps are now one unified view at
  // /map (basemap-style × weather-overlay axes + a city-pills toggle).
  { href: "/map", key: "nav.map", shortKey: "nav.mapShort", icon: MapPinned },
  { href: "/outlook", key: "nav.outlook", shortKey: "nav.outlookShort", icon: Globe2 },
  { href: "/copilot", key: "nav.ai", shortKey: "nav.copilot", icon: Sparkles },
  { href: "/travel", key: "nav.travel", shortKey: "nav.travelShort", icon: Plane },
];

/** Professional / fachlich views — grouped under "Profi" on desktop and behind
 *  the "Mehr" overflow sheet on mobile (so the bottom bar never crowds). New pro
 *  views append here and light up everywhere automatically. */
export const PRO_NAV: NavItem[] = [
  { href: "/pro", key: "nav.pro", shortKey: "nav.proShort", icon: Waves },
  { href: "/history", key: "nav.trends", shortKey: "nav.trendsShort", icon: LineChart },
  { href: "/aviation", key: "nav.flight", shortKey: "nav.flightShort", icon: PlaneTakeoff },
  { href: "/severe", key: "nav.severe", shortKey: "nav.severeShort", icon: Siren },
  { href: "/climate", key: "nav.climate", shortKey: "nav.climateShort", icon: History },
  { href: "/longrange", key: "nav.longrange", shortKey: "nav.longrangeShort", icon: CalendarClock },
  { href: "/countries", key: "nav.countries", shortKey: "nav.countriesShort", icon: Flag },
  // Location-aware entries: each redirects (LocationRedirect) to the SEO page for the user's
  // current place — air quality + pollen for the city, best weather for the whole country.
  { href: "/air-quality", key: "nav.airQuality", shortKey: "nav.airQualityShort", icon: Wind },
  { href: "/pollen", key: "nav.pollen", shortKey: "nav.pollenShort", icon: Flower2 },
  { href: "/best-weather", key: "nav.bestWeather", shortKey: "nav.bestWeatherShort", icon: Trophy },
];

/** True when the current path belongs to a nav item (exact for "/", prefix else). */
export function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}
