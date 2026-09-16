// Single source of truth for the SSR internal-link sections (HomeExplore, ViewExplore,
// LegalLinks). Kept FREE of React / next / lucide imports so the whole link inventory is
// unit-testable in the node env and can't silently drift (self-links, dead views, dupes).
// The presentational components import these and attach their own icons/markup.
export interface LinkItem {
  href: string;
  label: string;
}
export interface HubLink extends LinkItem {
  desc: string;
}

/** Eine Stadt im Startseiten-Raster: englischer Name (Schluessel fuer localizedCity), ISO-2, Pfad. */
export interface ExploreCity {
  name: string;
  countryCode: string;
  path: string;
}

/**
 * Das Staedte-Raster der Startseite — KURATIERT, nicht nach Einwohnerzahl.
 *
 * Bis v1.26.70 kam es aus `topWorldCities(32)`: Schanghai, Kinshasa, Lahore, Dongguan, Foshan —
 * die groessten Staedte der Welt, fuer die Leserschaft (Westeuropa, Nordamerika) belanglos.
 * Vorgabe des Nutzers (16.09.2026): nur Westeuropa, USA, Japan, Kanada plus London, Dubai, Rio
 * und Mexiko-Stadt; keine chinesischen Staedte, keine Staedte mit wenig Publikum.
 * Jeder Pfad wurde am 16.09.2026 live geprueft: 200 und selbstkanonisch.
 * Nebenwirkung, die gewollt ist: kein Datenabruf mehr, das Raster kann also nicht mehr leer
 * eingebacken werden, wenn der Ortsspeicher zur Bauzeit nicht erreichbar ist.
 */
export const HOME_EXPLORE_CITIES: readonly ExploreCity[] = [
  { name: "London", countryCode: "GB", path: "/weather/united-kingdom/london" },
  { name: "Paris", countryCode: "FR", path: "/weather/france/paris" },
  { name: "Berlin", countryCode: "DE", path: "/weather/germany/berlin" },
  { name: "Madrid", countryCode: "ES", path: "/weather/spain/madrid" },
  { name: "Rome", countryCode: "IT", path: "/weather/italy/rome" },
  { name: "Barcelona", countryCode: "ES", path: "/weather/spain/barcelona" },
  { name: "Amsterdam", countryCode: "NL", path: "/weather/netherlands/amsterdam" },
  { name: "Vienna", countryCode: "AT", path: "/weather/austria/vienna" },
  { name: "Munich", countryCode: "DE", path: "/weather/germany/munich" },
  { name: "Hamburg", countryCode: "DE", path: "/weather/germany/hamburg" },
  { name: "Lisbon", countryCode: "PT", path: "/weather/portugal/lisbon" },
  { name: "Zurich", countryCode: "CH", path: "/weather/switzerland/zurich" },
  { name: "Milan", countryCode: "IT", path: "/weather/italy/milan" },
  { name: "New York", countryCode: "US", path: "/weather/united-states/new-york-city" },
  { name: "Los Angeles", countryCode: "US", path: "/weather/united-states/los-angeles" },
  { name: "Chicago", countryCode: "US", path: "/weather/united-states/chicago" },
  { name: "Miami", countryCode: "US", path: "/weather/united-states/miami" },
  { name: "San Francisco", countryCode: "US", path: "/weather/united-states/san-francisco" },
  { name: "Las Vegas", countryCode: "US", path: "/weather/united-states/las-vegas" },
  { name: "Tokyo", countryCode: "JP", path: "/weather/japan/tokyo" },
  { name: "Osaka", countryCode: "JP", path: "/weather/japan/osaka" },
  { name: "Kyoto", countryCode: "JP", path: "/weather/japan/kyoto" },
  { name: "Toronto", countryCode: "CA", path: "/weather/canada/toronto" },
  { name: "Vancouver", countryCode: "CA", path: "/weather/canada/vancouver" },
  { name: "Montreal", countryCode: "CA", path: "/weather/canada/montreal" },
  { name: "Dubai", countryCode: "AE", path: "/weather/united-arab-emirates/dubai" },
  { name: "Rio de Janeiro", countryCode: "BR", path: "/weather/brazil/rio-de-janeiro" },
  { name: "Mexico City", countryCode: "MX", path: "/weather/mexico/mexico-city" },
];

/** Homepage hub/tool grid — only indexable destinations (no noindex redirect shells). */
export const HOME_HUBS: HubLink[] = [
  { href: "/weather-countries", label: "Weather by country", desc: "Every country, its cities, regions and airports" },
  { href: "/weather-cities", label: "Cities directory", desc: "Browse the world's cities by country" },
  { href: "/weather-compare", label: "Compare cities", desc: "Side-by-side forecasts for any two places" },
  { href: "/beach-weather", label: "Beach weather", desc: "Sea temperature, waves and tides worldwide" },
  { href: "/ski-weather", label: "Ski conditions", desc: "Snow depth and mountain weather by resort" },
  { href: "/mountains", label: "Mountain weather", desc: "Summit forecasts & hiking scores for famous peaks" },
  { href: "/best-time-to-visit", label: "Best time to visit", desc: "Month-by-month climate for travel planning" },
  { href: "/climate", label: "Climate & averages", desc: "Long-term temperature and rainfall normals" },
  { href: "/aviation-weather", label: "Aviation weather", desc: "METAR, TAF and flight-category by airport" },
  { href: "/severe-weather", label: "Severe weather alerts", desc: "Official warnings for storms and extremes" },
  { href: "/weather-map", label: "Live weather radar", desc: "Rain, wind, temperature and cloud layers" },
  { href: "/hourly-weather", label: "Hourly forecast", desc: "48-hour hour-by-hour outlook" },
  { href: "/weather-map-forecast", label: "Country forecast map", desc: "National weather map with a 3-day forecast" },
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
    { href: "/weather-map-forecast", label: "Country forecast map" },
    { href: "/long-range-forecast", label: "Long-range forecast" },
    { href: "/weather-map", label: "Live radar map" },
    { href: "/severe-weather", label: "Severe weather" },
  ],
  longrange: [
    { href: "/weather-map-forecast", label: "Country forecast map" },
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
    { href: "/weather-map-forecast", label: "Country forecast map" },
    { href: "/aviation-weather", label: "Aviation weather" },
  ],
  severe: [
    { href: "/weather-map", label: "Live radar map" },
    { href: "/aviation-weather", label: "Aviation weather" },
    { href: "/weather-map-forecast", label: "Country forecast map" },
    { href: "/hourly-weather", label: "Hourly forecast" },
  ],
  aviation: [
    { href: "/weather-map", label: "Live radar map" },
    { href: "/severe-weather", label: "Severe weather" },
    { href: "/weather-map-forecast", label: "Country forecast map" },
    { href: "/hourly-weather", label: "Hourly forecast" },
  ],
  // Climate-risk and weather-records left the menu in v1.25.91; the climate view is their
  // natural parent (long-term normals → how they shift by 2050 → the extremes on record).
  climate: [
    { href: "/best-time-to-visit", label: "Best time to visit" },
    { href: "/weather-history", label: "Weather history" },
    { href: "/climate-risk", label: "Climate risk 2050" },
    { href: "/weather-records", label: "Weather records" },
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
  "flood-risk": [
    { href: "/river-weather", label: "River weather" },
    { href: "/severe-weather", label: "Severe weather" },
    { href: "/climate", label: "Climate averages" },
    { href: "/hourly-weather", label: "Hourly forecast" },
  ],
  "river-weather": [
    { href: "/flood-risk", label: "Flood risk" },
    { href: "/climate", label: "Climate averages" },
    { href: "/severe-weather", label: "Severe weather" },
    { href: "/weather-map", label: "Live radar map" },
  ],
  history: [
    { href: "/climate", label: "Climate averages" },
    { href: "/weather-map-forecast", label: "Country forecast map" },
    { href: "/long-range-forecast", label: "Long-range forecast" },
    { href: "/hourly-weather", label: "Hourly forecast" },
  ],
  // Surf left the menu in v1.25.91 and is deliberately not linked from city pages (an inland
  // city has no surf data) — travel, beside beach and ski, is where it belongs.
  travel: [
    { href: "/beach-weather", label: "Beach weather" },
    { href: "/ski-weather", label: "Ski conditions" },
    { href: "/surf-weather", label: "Surf forecast" },
    { href: "/best-time-to-visit", label: "Best time to visit" },
  ],
  copilot: [
    { href: "/hourly-weather", label: "Hourly forecast" },
    { href: "/weather-map", label: "Live radar map" },
    { href: "/weather-map-forecast", label: "Country forecast map" },
    { href: "/travel-weather", label: "Travel weather" },
  ],
  // The pro board's four deep-dives. Since v1.25.91 they are no longer separate menu entries
  // — the board already charts all four — so THIS is where a visitor steps from the board into
  // the full view, and where those hubs keep a link from a page every menu reaches.
  pro: [
    { href: "/solar-weather", label: "Solar & PV forecast" },
    { href: "/wind-energy", label: "Wind energy" },
    { href: "/aviation-weather", label: "Aviation weather" },
    { href: "/farming-weather", label: "Farming weather" },
  ],
  solar: [
    { href: "/professional-weather", label: "Pro weather board" },
    { href: "/hourly-weather", label: "Hourly forecast" },
    { href: "/climate", label: "Climate averages" },
    { href: "/weather-map", label: "Live radar map" },
  ],
  mountain: [
    { href: "/ski-weather", label: "Ski conditions" },
    { href: "/severe-weather", label: "Severe weather" },
    { href: "/hourly-weather", label: "Hourly forecast" },
    { href: "/weather-map", label: "Live radar map" },
  ],
  nowcast: [
    { href: "/severe-weather", label: "Severe weather" },
    { href: "/hourly-weather", label: "Hourly forecast" },
    { href: "/weather-map", label: "Live radar map" },
    { href: "/climate", label: "Climate averages" },
  ],
  soaring: [
    { href: "/severe-weather", label: "Severe weather" },
    { href: "/hourly-weather", label: "Hourly forecast" },
    { href: "/weather-map", label: "Live radar map" },
    { href: "/ski-weather", label: "Ski conditions" },
  ],
  heatstress: [
    { href: "/hourly-weather", label: "Hourly forecast" },
    { href: "/severe-weather", label: "Severe weather" },
    { href: "/fire-weather", label: "Fire weather" },
    { href: "/climate", label: "Climate averages" },
  ],
  farming: [
    { href: "/climate", label: "Climate averages" },
    { href: "/hourly-weather", label: "Hourly forecast" },
    { href: "/weather-map", label: "Live radar map" },
    { href: "/severe-weather", label: "Severe weather" },
  ],
  surf: [
    { href: "/weather-map", label: "Live radar map" },
    { href: "/hourly-weather", label: "Hourly forecast" },
    { href: "/severe-weather", label: "Severe weather" },
    { href: "/climate", label: "Climate averages" },
  ],
  windenergy: [
    { href: "/solar-weather", label: "Solar & PV forecast" },
    { href: "/professional-weather", label: "Pro weather board" },
    { href: "/hourly-weather", label: "Hourly forecast" },
    { href: "/weather-map", label: "Live radar map" },
  ],
  confidence: [
    { href: "/long-range-forecast", label: "Long-range outlook" },
    { href: "/hourly-weather", label: "Hourly forecast" },
    { href: "/severe-weather", label: "Severe weather" },
    { href: "/weather-map", label: "Live radar map" },
  ],
  fire: [
    { href: "/heat-stress", label: "Heat stress" },
    { href: "/farming-weather", label: "Farming weather" },
    { href: "/severe-weather", label: "Severe weather" },
    { href: "/hourly-weather", label: "Hourly forecast" },
  ],
  uv: [
    { href: "/heat-stress", label: "Heat stress" },
    { href: "/solar-weather", label: "Solar & PV forecast" },
    { href: "/hourly-weather", label: "Hourly forecast" },
    { href: "/weather-map", label: "Live radar map" },
  ],
  "climate-risk": [
    { href: "/climate", label: "Climate averages" },
    { href: "/flood-risk", label: "Flood risk" },
    { href: "/severe-weather", label: "Severe weather" },
    { href: "/weather-history", label: "Weather history" },
  ],
};

/** Deep-link target for a popular city under a given view. /hourly has a per-city leaf
 *  variant; the pollen/air-quality hubs point at their own rich per-city SEO pages so the
 *  hub feeds link equity into the surface it is actually about; every other view links to
 *  the always-valid /weather canonical page. */
/** The app-view's own base route, so a view can look its own localized label up in
 *  LINK_LABEL_KEY. viewCityTarget() only reveals it for the views that rewrite the city
 *  path, and not at all for /weather-map or /climate — hence an explicit map. */
export const VIEW_BASE_PATH: Record<string, string> = {
  "air-quality": "/air-quality", aviation: "/aviation-weather", climate: "/climate",
  "climate-risk": "/climate-risk", confidence: "/forecast-confidence", copilot: "/weather-copilot",
  farming: "/farming-weather", fire: "/fire-weather", "flood-risk": "/flood-risk",
  heatstress: "/heat-stress", history: "/weather-history", hourly: "/hourly-weather",
  longrange: "/long-range-forecast", map: "/weather-map", mountain: "/mountain-weather",
  nowcast: "/rain-nowcast", outlook: "/weather-map-forecast", pollen: "/pollen",
  pro: "/professional-weather", "river-weather": "/river-weather", severe: "/severe-weather",
  soaring: "/soaring-weather", solar: "/solar-weather", surf: "/surf-weather",
  travel: "/travel-weather", uv: "/uv-index", windenergy: "/wind-energy",
};

export function viewCityTarget(view: string, path: string): string {
  if (view === "hourly") return `${path}/hourly`;
  if (view === "pollen") return path.replace("/weather/", "/pollen/");
  if (view === "air-quality") return path.replace("/weather/", "/air-quality/");
  if (view === "solar") return path.replace("/weather/", "/solar-weather/");
  if (view === "flood-risk") return path.replace("/weather/", "/flood-risk/");
  if (view === "river-weather") return path.replace("/weather/", "/river-weather/");
  if (view === "mountain") return path.replace("/weather/", "/mountain-weather/");
  if (view === "nowcast") return path.replace("/weather/", "/rain-nowcast/");
  if (view === "soaring") return path.replace("/weather/", "/soaring-weather/");
  if (view === "heatstress") return path.replace("/weather/", "/heat-stress/");
  if (view === "farming") return path.replace("/weather/", "/farming-weather/");
  if (view === "surf") return path.replace("/weather/", "/surf-weather/");
  if (view === "windenergy") return path.replace("/weather/", "/wind-energy/");
  if (view === "confidence") return path.replace("/weather/", "/forecast-confidence/");
  if (view === "fire") return path.replace("/weather/", "/fire-weather/");
  if (view === "uv") return path.replace("/weather/", "/uv-index/");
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
  for (const c of HOME_EXPLORE_CITIES) {
    if (seen.has(c.path)) continue;
    seen.add(c.path);
    items.push({ name: `${c.name} weather`, url: c.path });
  }
  for (const h of HOME_HUBS) {
    if (seen.has(h.href)) continue;
    seen.add(h.href);
    items.push({ name: h.label, url: h.href });
  }
  return items;
}

/** The curated cities the HomeExplore grid renders. */
export function homeExploreCities(): readonly ExploreCity[] {
  return HOME_EXPLORE_CITIES;
}

/**
 * i18n key for each internal-link destination, so the SSR link lists can render in the route's
 * language instead of the English label baked in above.
 *
 * Every key here already ships in all 34 languages — `nav.*` from the sidebar, `foot.*` from the
 * footer, `bt./beach./ski./dir./cmp.*` from the hub tables — so localizing these lists needed no
 * new strings at all. The English `label` stays the fallback for anything unmapped, and for the
 * un-prefixed English routes which are their own canonical surface.
 *
 * The consuming component resolves a key by trying the UI strings, the hub tables and the legal
 * table in turn — the prefix is not a reliable discriminator. This module stays React-free.
 */
export const LINK_LABEL_KEY: Record<string, string> = {
  "/": "nav.overview",
  "/air-quality": "nav.airQuality",
  "/flood-risk": "page.floodRiskTitle",
  "/river-weather": "page.riverWeatherTitle",
  "/aviation-weather": "nav.flight",
  "/climate": "nav.climate",
  "/hourly-weather": "nav.hourly",
  "/long-range-forecast": "nav.longrange",
  "/pollen": "nav.pollen",
  "/professional-weather": "nav.pro",
  "/severe-weather": "nav.severe",
  "/travel-weather": "nav.travel",
  "/weather-compare": "cmp.crumb",
  "/weather-copilot": "nav.ai",
  "/weather-countries": "nav.countries",
  "/weather-history": "nav.trends",
  "/weather-map": "nav.map",
  "/weather-map-forecast": "nav.outlook",
  "/event-weather": "evh.heading",
  "/mountains": "nav.mountains",
  "/solar-weather": "nav.solar",
  "/heat-stress": "nav.heat",
  "/farming-weather": "nav.farming",
  // Former menu entries (v1.25.91) now reached through VIEW_RELATED — their nav.* labels are
  // already translated in every language, so the links stay native with no new strings.
  "/wind-energy": "nav.windEnergy",
  "/fire-weather": "nav.fire",
  "/surf-weather": "nav.surf",
  "/climate-risk": "nav.climateRisk",
  "/weather-records": "nav.records",
  // Hub tables (hubStrings) — no nav entry exists for these.
  "/beach-weather": "beach.crumb",
  "/ski-weather": "ski.crumb",
  "/best-time-to-visit": "bt.crumb",
  "/weather-cities": "dir.crumb",
  // Footer/legal copy.
  "/about": "foot.about",
  "/best-weather-for-hiking": "foot.bestHiking",
  "/best-weather-for-cycling": "foot.bestCycling",
  "/contact": "foot.contact",
  "/imprint": "foot.imprint",
  "/privacy": "foot.privacy",
};

// NOTE: the prefix does NOT identify the table — "foot.about" lives in the UI strings while
// "foot.imprint" lives in the separate legal table. Consumers resolve by trying each table in
// turn (see labelOf in ViewExplore) rather than by guessing from the prefix.
