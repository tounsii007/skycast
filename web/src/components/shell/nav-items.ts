import { ACCENT, ACCENTS, BRAND } from "@/lib/colors";
import { stripLocale } from "@/lib/seo-url";
import { VIEW_BASE_PATH } from "@/lib/seo/internal-links";
import type { LucideIcon } from "lucide-react";
import {
  Bird,
  Building2,
  CalendarHeart,
  CalendarRange,
  ChartColumn,
  Clock3,
  CloudLightning,
  CloudRain,
  Earth,
  Fan,
  Flag,
  Flame,
  Flower2,
  Gauge,
  History,
  House,
  Map as MapIcon,
  MountainSnow,
  Newspaper,
  Plane,
  PlaneLanding,
  Scale,
  Snowflake,
  SolarPanel,
  Sparkles,
  Sprout,
  Sun,
  Target,
  Tent,
  Thermometer,
  ThermometerSun,
  Ticket,
  TreePalm,
  Trophy,
  Waves,
  WavesArrowUp,
  Wind,
} from "lucide-react";

/** One navigable view. `key` is the full sidebar label, `shortKey` the compact
 *  mobile label (both i18n keys); `icon` is a lucide component. Since v1.25.94 the glyphs are
 *  weather motifs wherever one exists (rain cloud, lightning, palm, rising waves) instead of
 *  generic UI symbols (radar dish, siren, umbrella, droplets), and Start is a house so it no
 *  longer looks like the "Mehr" grid next to it. */
export interface NavItem {
  href: string;
  key: string;
  shortKey: string;
  icon: LucideIcon;
  /** Shown in the desktop sidebar without expanding "Mehr" (v1.25.96). Four at most — the whole
   *  point is that a wide screen no longer lists 24 views at once. */
  featured?: boolean;
}

/**
 * The menu's colour palette — ONE hue per section instead of one per item (v1.25.93). Until then
 * 24 entries carried nine different accents, amber and red included, so the menu looked like a
 * status board and the warning colours meant nothing. Now the everyday views share the brand
 * cyan and each Profi section takes one neighbour on the cool side of the wheel. All are theme
 * tokens, so both colour modes keep their AA-tuned values.
 */
export const NAV_TONES = {
  brand: BRAND,
  blue: "var(--color-brand-2)",
  teal: ACCENTS.teal,
  green: ACCENTS.good,
  violet: ACCENT,
  // Secondary rows (legal pages in the header menu): the same tile, without a hue of its own.
  neutral: "var(--color-ink-soft)",
} as const;
export type NavTone = keyof typeof NAV_TONES;

/** A named section of the Profi list: `key` is the i18n key of its heading, `tone` its hue. */
export interface NavGroup {
  key: string;
  tone: NavTone;
  items: NavItem[];
}

/** Everyday consumer views — always in the mobile bottom bar. */
export const PRIMARY_NAV: NavItem[] = [
  { href: "/", key: "nav.overview", shortKey: "nav.home", icon: House },
  // The former radar (/weather-map) and city (/cities) maps are now one unified view at
  // /weather-map (basemap-style × weather-overlay axes + a city-pills toggle).
  { href: "/weather-map", key: "nav.map", shortKey: "nav.mapShort", icon: MapIcon },
  { href: "/weather-map-forecast", key: "nav.outlook", shortKey: "nav.outlookShort", icon: Earth },
  { href: "/weather-copilot", key: "nav.ai", shortKey: "nav.copilot", icon: Sparkles },
  { href: "/travel-weather", key: "nav.travel", shortKey: "nav.travelShort", icon: Plane },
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
    tone: "brand",
    items: [
      { href: "/rain-nowcast", key: "nav.nowcast", shortKey: "nav.nowcast", icon: CloudRain, featured: true },
      // Detailed 48-hour table (short label nav.hourly so it doesn't wrap).
      { href: "/hourly-weather", key: "nav.hourly", shortKey: "nav.hourly", icon: Clock3, featured: true },
      { href: "/long-range-forecast", key: "nav.longrange", shortKey: "nav.longrangeShort", icon: CalendarRange, featured: true },
      { href: "/professional-weather", key: "nav.pro", shortKey: "nav.proShort", icon: Gauge },
    ],
  },
  {
    // Looking back: the past days + the long-term climate normals.
    key: "navg.past",
    tone: "blue",
    items: [
      { href: "/weather-history", key: "nav.trends", shortKey: "nav.trendsShort", icon: History },
      { href: "/climate", key: "nav.climate", shortKey: "nav.climateShort", icon: ChartColumn },
    ],
  },
  {
    // Health & hazards: what affects safety and wellbeing today. Air quality, pollen, heat stress
    // and UV redirect (LocationRedirect) to the SEO page for the user's city.
    key: "navg.health",
    tone: "teal",
    items: [
      { href: "/severe-weather", key: "nav.severe", shortKey: "nav.severeShort", icon: CloudLightning, featured: true },
      { href: "/air-quality", key: "nav.airQuality", shortKey: "nav.airQualityShort", icon: Wind },
      { href: "/pollen", key: "nav.pollen", shortKey: "nav.pollenShort", icon: Flower2 },
      { href: "/heat-stress", key: "nav.heat", shortKey: "nav.heat", icon: ThermometerSun },
      { href: "/uv-index", key: "nav.uv", shortKey: "nav.uv", icon: Sun },
      // River discharge (GloFAS). The label reuses the page.* title key, already translated in every
      // language. /river-weather shows the same data under another name and left the menu in v1.25.91.
      { href: "/flood-risk", key: "page.floodRiskTitle", shortKey: "page.floodRiskTitle", icon: WavesArrowUp },
    ],
  },
  {
    // Outdoor & leisure: activity/holiday verticals.
    key: "navg.outdoor",
    tone: "green",
    items: [
      { href: "/mountains", key: "nav.mountains", shortKey: "nav.mountains", icon: MountainSnow },
      { href: "/beach-weather", key: "nav.beach", shortKey: "nav.beach", icon: TreePalm },
      { href: "/ski-weather", key: "nav.ski", shortKey: "nav.ski", icon: Snowflake },
    ],
  },
  {
    // Explore & compare: discover somewhere new, then rank/contrast places.
    key: "navg.explore",
    tone: "violet",
    items: [
      { href: "/best-time-to-visit", key: "nav.bestTime", shortKey: "nav.bestTime", icon: CalendarHeart },
      { href: "/event-weather", key: "evh.heading", shortKey: "evh.heading", icon: Ticket },
      { href: "/weather-countries", key: "nav.countries", shortKey: "nav.countriesShort", icon: Flag },
      // Compare two cities head-to-head — /compare redirects to the user's city vs a
      // random European capital; the in-page pickers swap in any city worldwide.
      { href: "/weather-compare", key: "nav.compare", shortKey: "nav.compareShort", icon: Scale },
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
  return href === "/" ? bare === "/" : bare === href || bare.startsWith(`${href}/`);
}

/** The featured Profi views, each with its section's tone, in menu order. */
export const FEATURED_PRO: Array<{ item: NavItem; tone: NavTone }> = PRO_GROUPS.flatMap((g) =>
  g.items.filter((it) => it.featured).map((item) => ({ item, tone: g.tone })),
);

/** Groups minus their featured entries — what the sidebar's "Mehr" disclosure holds. */
export function withoutFeatured(groups: NavGroup[]): NavGroup[] {
  return groups.map((g) => ({ ...g, items: g.items.filter((it) => !it.featured) })).filter((g) => g.items.length > 0);
}
/** The glyph and hue a view's own page header carries. */
export interface ViewIcon {
  icon: LucideIcon;
  tone: NavTone;
}

/**
 * Views that left the menu in v1.25.91 (or never were in it) but still have a page of their own.
 * Each gets a glyph from the same weather-motif family and the hue of the section it would sit in,
 * so its header tile looks like a sibling of the menu tiles rather than a stranger.
 */
const OFF_MENU_VIEWS: Array<{ href: string } & ViewIcon> = [
  // Forecast horizon — the specialist boards /professional-weather charts and links into.
  { href: "/solar-weather", icon: SolarPanel, tone: "brand" },
  { href: "/wind-energy", icon: Fan, tone: "brand" },
  { href: "/farming-weather", icon: Sprout, tone: "brand" },
  { href: "/aviation-weather", icon: Plane, tone: "brand" },
  { href: "/airport-weather", icon: PlaneLanding, tone: "brand" },
  { href: "/soaring-weather", icon: Bird, tone: "brand" },
  { href: "/forecast-confidence", icon: Target, tone: "brand" },
  { href: "/weather-news", icon: Newspaper, tone: "brand" },
  // Looking back.
  { href: "/climate-risk", icon: Thermometer, tone: "blue" },
  { href: "/weather-records", icon: Trophy, tone: "blue" },
  { href: "/air-quality-history", icon: Wind, tone: "blue" },
  // Health & hazards.
  { href: "/fire-weather", icon: Flame, tone: "teal" },
  { href: "/river-weather", icon: Waves, tone: "teal" },
  // Outdoor & leisure.
  { href: "/mountain-weather", icon: MountainSnow, tone: "green" },
  { href: "/surf-weather", icon: Waves, tone: "green" },
  { href: "/surf-spots", icon: Waves, tone: "green" },
  { href: "/outdoor-weather", icon: Tent, tone: "green" },
  // Explore & compare.
  { href: "/weather-cities", icon: Building2, tone: "violet" },
];

/** `view` keys used by the page headers that are not a VIEW_BASE_PATH key. */
const VIEW_KEY_PATH: Record<string, string> = {
  summit: "/mountain-weather",
  mountains: "/mountains",
  ski: "/ski-weather",
  beach: "/beach-weather",
  "best-time": "/best-time-to-visit",
  events: "/event-weather",
  flood: "/flood-risk",
  river: "/river-weather",
  records: "/weather-records",
  news: "/weather-news",
  countries: "/weather-countries",
  compare: "/weather-compare",
  cities: "/weather-cities",
  "air-history": "/air-quality-history",
  airport: "/airport-weather",
  outdoor: "/outdoor-weather",
};

/**
 * The header glyph for a view — by `view` key ("heatstress", "summit") or by path
 * ("/de/heat-stress/germany/berlin"). A view in the menu gets EXACTLY its menu tile (glyph and
 * section hue), so the page and the row that led to it are recognisably the same thing; the start
 * page and the primary views take the brand hue like the bottom bar does. `null` for anything else
 * — a header without a tile is better than one with a guessed glyph.
 */
export function viewIconFor(keyOrPath: string): ViewIcon | null {
  const path = keyOrPath.startsWith("/")
    ? stripLocale(keyOrPath)
    : VIEW_KEY_PATH[keyOrPath] ?? VIEW_BASE_PATH[keyOrPath];
  if (!path || path === "/") return null;
  const hit = (href: string) => path === href || path.startsWith(`${href}/`);
  for (const g of PRO_GROUPS) for (const it of g.items) if (hit(it.href)) return { icon: it.icon, tone: g.tone };
  for (const it of PRIMARY_NAV) if (it.href !== "/" && hit(it.href)) return { icon: it.icon, tone: "brand" };
  for (const v of OFF_MENU_VIEWS) if (hit(v.href)) return { icon: v.icon, tone: v.tone };
  return null;
}
