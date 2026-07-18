// Single source of truth for the SSR internal-link sections (HomeExplore, ViewExplore,
// LegalLinks). Kept FREE of React / next / lucide imports so the whole link inventory is
// unit-testable in the node env and can't silently drift (self-links, dead views, dupes).
// The presentational components import these and attach their own icons/markup.
import { cityPath } from "@/lib/seo/place-format";
import { topWorldCities } from "@/lib/db/seo";

export interface LinkItem {
  href: string;
  label: string;
}
export interface HubLink extends LinkItem {
  desc: string;
}

/** How many popular cities the explore grids surface. */
export const EXPLORE_CITY_COUNT = 32;

/** Homepage hub/tool grid — only indexable destinations (no noindex redirect shells). */
export const HOME_HUBS: HubLink[] = [
  { href: "/weather-countries", label: "Weather by country", desc: "Every country, its cities, regions and airports" },
  { href: "/weather-cities", label: "Cities directory", desc: "Browse the world's cities by country" },
  { href: "/weather-compare", label: "Compare cities", desc: "Side-by-side forecasts for any two places" },
  { href: "/beach-weather", label: "Beach weather", desc: "Sea temperature, waves and tides worldwide" },
  { href: "/ski-weather", label: "Ski conditions", desc: "Snow depth and mountain weather by resort" },
  { href: "/best-time-to-visit", label: "Best time to visit", desc: "Month-by-month climate for travel planning" },
  { href: "/climate", label: "Climate & averages", desc: "Long-term temperature and rainfall normals" },
  { href: "/aviation-weather", label: "Aviation weather", desc: "METAR, TAF and flight-category by airport" },
  { href: "/severe-weather", label: "Severe weather alerts", desc: "Official warnings for storms and extremes" },
  { href: "/weather-map", label: "Live weather radar", desc: "Rain, wind, temperature and cloud layers" },
  { href: "/hourly-weather", label: "Hourly forecast", desc: "48-hour hour-by-hour outlook" },
  { href: "/weather-map-forecast", label: "16-day outlook", desc: "Two-week trend for any location" },
  { href: "/long-range-forecast", label: "Long-range forecast", desc: "Seasonal and monthly weather signals" },
  { href: "/best-weather-for-hiking", label: "Best weather now", desc: "Where it's ideal for hiking, running, cycling…" },
  { href: "/travel-weather", label: "Travel weather", desc: "Trip-ready forecasts for popular destinations" },
  { href: "/weather-copilot", label: "Weather copilot", desc: "Ask what to wear, when to go, what to expect" },
  { href: "/professional-weather", label: "Weathervio Pro", desc: "Ad-free, premium models and pro tools" },
];

/** Per-app-view sibling/hub cross-links (the view-specific flavour of ViewExplore). Keys
 *  MUST cover every app-view that renders <ViewExplore/>; a list must never link to its
 *  own view. All targets are indexable. */
export const VIEW_RELATED: Record<string, LinkItem[]> = {
  hourly: [
    { href: "/weather-map-forecast", label: "16-day outlook" },
    { href: "/long-range-forecast", label: "Long-range forecast" },
    { href: "/weather-map", label: "Live radar map" },
    { href: "/severe-weather", label: "Severe weather" },
  ],
  longrange: [
    { href: "/weather-map-forecast", label: "16-day outlook" },
    { href: "/hourly-weather", label: "Hourly forecast" },
    { href: "/climate", label: "Climate averages" },
    { href: "/weather-map", label: "Live radar map" },
  ],
  outlook: [
    { href: "/hourly-weather", label: "Hourly forecast" },
    { href: "/long-range-forecast", label: "Long-range forecast" },
    { href: "/weather-countries", label: "Weather by country" },
    { href: "/weather-map", label: "Live radar map" },
  ],
  map: [
    { href: "/severe-weather", label: "Severe weather" },
    { href: "/hourly-weather", label: "Hourly forecast" },
    { href: "/weather-map-forecast", label: "16-day outlook" },
    { href: "/aviation-weather", label: "Aviation weather" },
  ],
  severe: [
    { href: "/weather-map", label: "Live radar map" },
    { href: "/aviation-weather", label: "Aviation weather" },
    { href: "/weather-map-forecast", label: "16-day outlook" },
    { href: "/hourly-weather", label: "Hourly forecast" },
  ],
  aviation: [
    { href: "/weather-map", label: "Live radar map" },
    { href: "/severe-weather", label: "Severe weather" },
    { href: "/weather-map-forecast", label: "16-day outlook" },
    { href: "/hourly-weather", label: "Hourly forecast" },
  ],
  climate: [
    { href: "/best-time-to-visit", label: "Best time to visit" },
    { href: "/weather-history", label: "Weather history" },
    { href: "/weather-countries", label: "Weather by country" },
    { href: "/weather-map-forecast", label: "16-day outlook" },
  ],
  pollen: [
    { href: "/air-quality", label: "Air quality" },
    { href: "/severe-weather", label: "Severe weather" },
    { href: "/climate", label: "Climate averages" },
    { href: "/hourly-weather", label: "Hourly forecast" },
  ],
  "air-quality": [
    { href: "/pollen", label: "Pollen forecast" },
    { href: "/severe-weather", label: "Severe weather" },
    { href: "/hourly-weather", label: "Hourly forecast" },
    { href: "/weather-map", label: "Live radar map" },
  ],
  history: [
    { href: "/climate", label: "Climate averages" },
    { href: "/weather-map-forecast", label: "16-day outlook" },
    { href: "/long-range-forecast", label: "Long-range forecast" },
    { href: "/hourly-weather", label: "Hourly forecast" },
  ],
  travel: [
    { href: "/beach-weather", label: "Beach weather" },
    { href: "/ski-weather", label: "Ski conditions" },
    { href: "/best-time-to-visit", label: "Best time to visit" },
    { href: "/weather-compare", label: "Compare cities" },
  ],
  copilot: [
    { href: "/hourly-weather", label: "Hourly forecast" },
    { href: "/weather-map", label: "Live radar map" },
    { href: "/weather-map-forecast", label: "16-day outlook" },
    { href: "/travel-weather", label: "Travel weather" },
  ],
  pro: [
    { href: "/aviation-weather", label: "Aviation weather" },
    { href: "/weather-map", label: "Live radar map" },
    { href: "/hourly-weather", label: "Hourly forecast" },
    { href: "/severe-weather", label: "Severe weather" },
  ],
};

/** Deep-link target for a popular city under a given view. /hourly has a per-city leaf
 *  variant; the pollen/air-quality hubs point at their own rich per-city SEO pages so the
 *  hub feeds link equity into the surface it is actually about; every other view links to
 *  the always-valid /weather canonical page. */
export function viewCityTarget(view: string, path: string): string {
  if (view === "hourly") return `${path}/hourly`;
  if (view === "pollen") return path.replace("/weather/", "/pollen/");
  if (view === "air-quality") return path.replace("/weather/", "/air-quality/");
  return path;
}

/** Legal/trust cluster (E-E-A-T) shown on every legal page. */
export const LEGAL_TRUST: LinkItem[] = [
  { href: "/about", label: "About & methodology" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy policy" },
  { href: "/imprint", label: "Imprint" },
];

/** Main entry hubs linked from the legal pages so they aren't crawl dead-ends. */
export const LEGAL_EXPLORE: LinkItem[] = [
  { href: "/", label: "Home" },
  { href: "/weather-countries", label: "Weather by country" },
  { href: "/weather-cities", label: "Cities directory" },
  { href: "/weather-map", label: "Live radar map" },
  { href: "/severe-weather", label: "Severe weather" },
  { href: "/professional-weather", label: "Weathervio Pro" },
];

/** Popular-city + hub entries for the homepage ItemList JSON-LD (shape `{name,url}` to
 *  feed itemListLd, mirrors HomeExplore's links). De-duped by URL so the ItemList never
 *  lists a place twice (two same-slug popular cities would otherwise collide on one
 *  /weather path). */
export async function homeExploreItems(): Promise<{ name: string; url: string }[]> {
  const seen = new Set<string>();
  const items: { name: string; url: string }[] = [];
  for (const c of await topWorldCities(EXPLORE_CITY_COUNT)) {
    const url = cityPath(c);
    if (seen.has(url)) continue;
    seen.add(url);
    items.push({ name: `${c.name} weather`, url });
  }
  for (const h of HOME_HUBS) {
    if (seen.has(h.href)) continue;
    seen.add(h.href);
    items.push({ name: h.label, url: h.href });
  }
  return items;
}

/** The de-duped popular cities the HomeExplore grid renders (as City objects). */
export async function homeExploreCities() {
  const seen = new Set<string>();
  return (await topWorldCities(EXPLORE_CITY_COUNT)).filter((c) => {
    const url = cityPath(c);
    if (seen.has(url)) return false;
    seen.add(url);
    return true;
  });
}
