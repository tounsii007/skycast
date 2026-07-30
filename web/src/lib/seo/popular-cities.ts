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
// stable (crawlers see a deterministic list); marquee metros lead each region.
export const POPULAR_CITIES_BY_REGION: Array<{ region: string; cities: PopularCity[] }> = [
  {
    region: "Europe",
    cities: [
      { name: "London", cc: "GB", slug: "london" },
      { name: "Paris", cc: "FR", slug: "paris" },
      { name: "Berlin", cc: "DE", slug: "berlin" },
      { name: "Madrid", cc: "ES", slug: "madrid" },
      { name: "Rome", cc: "IT", slug: "rome" },
      { name: "Amsterdam", cc: "NL", slug: "amsterdam" },
      { name: "Barcelona", cc: "ES", slug: "barcelona" },
      { name: "Vienna", cc: "AT", slug: "vienna" },
      { name: "Munich", cc: "DE", slug: "munich" },
      { name: "Milan", cc: "IT", slug: "milan" },
      { name: "Lisbon", cc: "PT", slug: "lisbon" },
      { name: "Prague", cc: "CZ", slug: "prague" },
      { name: "Warsaw", cc: "PL", slug: "warsaw" },
      { name: "Budapest", cc: "HU", slug: "budapest" },
      { name: "Dublin", cc: "IE", slug: "dublin" },
      { name: "Copenhagen", cc: "DK", slug: "copenhagen" },
      { name: "Stockholm", cc: "SE", slug: "stockholm" },
      { name: "Oslo", cc: "NO", slug: "oslo" },
      { name: "Helsinki", cc: "FI", slug: "helsinki" },
      { name: "Zurich", cc: "CH", slug: "zurich" },
      { name: "Brussels", cc: "BE", slug: "brussels" },
      { name: "Athens", cc: "GR", slug: "athens" },
      { name: "Istanbul", cc: "TR", slug: "istanbul" },
    ],
  },
  {
    region: "North America",
    cities: [
      { name: "New York", cc: "US", slug: "new-york" },
      { name: "Los Angeles", cc: "US", slug: "los-angeles" },
      { name: "Chicago", cc: "US", slug: "chicago" },
      { name: "San Francisco", cc: "US", slug: "san-francisco" },
      { name: "Miami", cc: "US", slug: "miami" },
      { name: "Boston", cc: "US", slug: "boston" },
      { name: "Seattle", cc: "US", slug: "seattle" },
      { name: "Las Vegas", cc: "US", slug: "las-vegas" },
      { name: "Toronto", cc: "CA", slug: "toronto" },
      { name: "Vancouver", cc: "CA", slug: "vancouver" },
      { name: "Montreal", cc: "CA", slug: "montreal" },
      { name: "Mexico City", cc: "MX", slug: "mexico-city" },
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
    ],
  },
  {
    region: "Asia",
    cities: [
      { name: "Tokyo", cc: "JP", slug: "tokyo" },
      { name: "Osaka", cc: "JP", slug: "osaka" },
      { name: "Singapore", cc: "SG", slug: "singapore" },
      { name: "Hong Kong", cc: "HK", slug: "hong-kong" },
      { name: "Bangkok", cc: "TH", slug: "bangkok" },
      { name: "Dubai", cc: "AE", slug: "dubai" },
      { name: "Seoul", cc: "KR", slug: "seoul" },
      { name: "Mumbai", cc: "IN", slug: "mumbai" },
      { name: "Delhi", cc: "IN", slug: "delhi" },
      { name: "Shanghai", cc: "CN", slug: "shanghai" },
      { name: "Beijing", cc: "CN", slug: "beijing" },
      { name: "Kuala Lumpur", cc: "MY", slug: "kuala-lumpur" },
      { name: "Jakarta", cc: "ID", slug: "jakarta" },
      { name: "Manila", cc: "PH", slug: "manila" },
    ],
  },
  {
    region: "Middle East & Africa",
    cities: [
      { name: "Cairo", cc: "EG", slug: "cairo" },
      { name: "Cape Town", cc: "ZA", slug: "cape-town" },
      { name: "Johannesburg", cc: "ZA", slug: "johannesburg" },
      { name: "Nairobi", cc: "KE", slug: "nairobi" },
      { name: "Casablanca", cc: "MA", slug: "casablanca" },
      { name: "Marrakesh", cc: "MA", slug: "marrakesh" },
      { name: "Doha", cc: "QA", slug: "doha" },
      { name: "Tel Aviv", cc: "IL", slug: "tel-aviv" },
    ],
  },
  {
    region: "Oceania",
    cities: [
      { name: "Sydney", cc: "AU", slug: "sydney" },
      { name: "Melbourne", cc: "AU", slug: "melbourne" },
      { name: "Brisbane", cc: "AU", slug: "brisbane" },
      { name: "Perth", cc: "AU", slug: "perth" },
      { name: "Auckland", cc: "NZ", slug: "auckland" },
    ],
  },
];

/** Flat list of all popular cities (de-duped by cc+slug), for callers that don't group by region. */
export const POPULAR_CITIES: PopularCity[] = POPULAR_CITIES_BY_REGION.flatMap((g) => g.cities);
