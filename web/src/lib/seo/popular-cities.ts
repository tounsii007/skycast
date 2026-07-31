// A curated, BUNDLED list of globally-recognizable cities used to build the crawlable city
// indexes on the /hourly-weather and /travel-weather distributor pages. Hardcoded on purpose:
// these are static app-view pages (no per-request DB call), so a bundled constant means the
// index can never bake empty when the Java place backend is unreachable at build time (the
// documented "build-time empty lists" trap) and adds ZERO upstream cost to a hot page.
//
// Each entry carries an explicit ISO-2 `cc` + city `slug`. The country segment is derived with
// countrySlug(cc); the city slug is the canonical lowercase slug. Both distributor leaves resolve
// these loosely:
//   - hourly:  /weather/<countrySlug>/<slug>/hourly     (forecast-variant leaf, resolveCityLoose)
//   - travel:  /best-time-to-visit/<slug>               (resolveBestTime, city dataset)
// Every city here is well above the 50k population floor, so its /hourly variant leaf is indexable.

export interface PopularCity {
  name: string; // English display name (localized per-request via localizedCity)
  cc: string; // ISO-2 country code → countrySlug(cc) for the /weather path segment
  slug: string; // canonical city slug
}

// Grouped by region so the index reads as a scannable, editorially-ordered list. The order is
// stable (crawlers see a deterministic list); marquee metros lead each region. Curated so EVERY
// region carries the SAME number of cities (8), spread across many countries, with AT MOST 3
// cities per country — no single nation dominates a list. Israel (IL) is excluded to match the
// rest of the travel catalogue (operator policy; see nearby.ts / travel-data.test.ts).
export const POPULAR_CITIES_BY_REGION: Array<{ region: string; cities: PopularCity[] }> = [
  {
    region: "Europe",
    cities: [
      { name: "London", cc: "GB", slug: "london" },
      { name: "Paris", cc: "FR", slug: "paris" },
      { name: "Berlin", cc: "DE", slug: "berlin" },
      { name: "Rome", cc: "IT", slug: "rome" },
      { name: "Madrid", cc: "ES", slug: "madrid" },
      { name: "Amsterdam", cc: "NL", slug: "amsterdam" },
      { name: "Vienna", cc: "AT", slug: "vienna" },
      { name: "Lisbon", cc: "PT", slug: "lisbon" },
    ],
  },
  {
    region: "North America",
    cities: [
      { name: "New York", cc: "US", slug: "new-york" },
      { name: "Los Angeles", cc: "US", slug: "los-angeles" },
      { name: "Chicago", cc: "US", slug: "chicago" },
      { name: "Toronto", cc: "CA", slug: "toronto" },
      { name: "Vancouver", cc: "CA", slug: "vancouver" },
      { name: "Mexico City", cc: "MX", slug: "mexico-city" },
      { name: "Havana", cc: "CU", slug: "havana" },
      { name: "Panama City", cc: "PA", slug: "panama-city" },
    ],
  },
  {
    region: "South America",
    cities: [
      { name: "São Paulo", cc: "BR", slug: "sao-paulo" },
      { name: "Rio de Janeiro", cc: "BR", slug: "rio-de-janeiro" },
      { name: "Buenos Aires", cc: "AR", slug: "buenos-aires" },
      { name: "Lima", cc: "PE", slug: "lima" },
      { name: "Santiago", cc: "CL", slug: "santiago" },
      { name: "Bogotá", cc: "CO", slug: "bogota" },
      { name: "Quito", cc: "EC", slug: "quito" },
      { name: "Montevideo", cc: "UY", slug: "montevideo" },
    ],
  },
  {
    region: "Asia",
    cities: [
      { name: "Tokyo", cc: "JP", slug: "tokyo" },
      { name: "Osaka", cc: "JP", slug: "osaka" },
      { name: "Seoul", cc: "KR", slug: "seoul" },
      { name: "Singapore", cc: "SG", slug: "singapore" },
      { name: "Bangkok", cc: "TH", slug: "bangkok" },
      { name: "Mumbai", cc: "IN", slug: "mumbai" },
      { name: "Shanghai", cc: "CN", slug: "shanghai" },
      { name: "Jakarta", cc: "ID", slug: "jakarta" },
    ],
  },
  {
    region: "Middle East & Africa",
    cities: [
      { name: "Cairo", cc: "EG", slug: "cairo" },
      { name: "Cape Town", cc: "ZA", slug: "cape-town" },
      { name: "Nairobi", cc: "KE", slug: "nairobi" },
      { name: "Casablanca", cc: "MA", slug: "casablanca" },
      { name: "Dubai", cc: "AE", slug: "dubai" },
      { name: "Doha", cc: "QA", slug: "doha" },
      { name: "Lagos", cc: "NG", slug: "lagos" },
      { name: "Addis Ababa", cc: "ET", slug: "addis-ababa" },
    ],
  },
  {
    region: "Oceania",
    cities: [
      { name: "Sydney", cc: "AU", slug: "sydney" },
      { name: "Melbourne", cc: "AU", slug: "melbourne" },
      { name: "Brisbane", cc: "AU", slug: "brisbane" },
      { name: "Auckland", cc: "NZ", slug: "auckland" },
      { name: "Wellington", cc: "NZ", slug: "wellington" },
      { name: "Suva", cc: "FJ", slug: "suva" },
      { name: "Nouméa", cc: "NC", slug: "noumea" },
      { name: "Port Moresby", cc: "PG", slug: "port-moresby" },
    ],
  },
];

/** Flat list of all popular cities (de-duped by cc+slug), for callers that don't group by region. */
export const POPULAR_CITIES: PopularCity[] = POPULAR_CITIES_BY_REGION.flatMap((g) => g.cities);
