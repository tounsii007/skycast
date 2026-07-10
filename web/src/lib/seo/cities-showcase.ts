// Curated country roster for the /cities directory hub. These are the high-search,
// globally-recognised countries whose major cities anchor the grouped "browse by
// country" bridge (each country's cities come from topCitiesOf() at build time).
// Ordered by familiarity (most-searched first) and spread across continents so the
// continent filter still surfaces each region's best-known countries near the top.
// The full ~200-country tail lives at /countries; this hub is the CITY entry point.
export const DIRECTORY_CC: string[] = [
  // Europe
  "DE", "GB", "FR", "ES", "IT", "NL", "CH", "AT", "BE", "PT", "IE",
  "SE", "NO", "DK", "FI", "PL", "GR", "CZ", "HU", "RO", "RU", "UA",
  // Americas
  "US", "CA", "MX", "BR", "AR", "CL", "CO",
  // Asia & Middle East
  "JP", "CN", "IN", "KR", "TH", "SG", "ID", "MY", "VN", "PH",
  "AE", "SA", "QA", "TR", "IL",
  // Africa
  "EG", "MA", "TN", "DZ", "ZA", "NG", "KE",
  // Oceania
  "AU", "NZ",
];

// How many cities to list under each country in the directory grid (the country's
// most-populous / curated set). Small countries simply list fewer.
export const CITIES_PER_COUNTRY = 12;
