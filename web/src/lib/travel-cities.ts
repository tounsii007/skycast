// DIE KURATIERTEN GROSSSTAEDTE — client-sicher abgetrennt von `travel-data.ts`.
//
// WARUM (gemessen 12.10.2026, docs/pagespeed-plan-2026-10-12.md, Befunde B3/B13). `travel-data.ts`
// ist 521 KB Quelltext, davon tragen BEACHES (~2.400 Zeilen) und SKI den groessten Teil. Vier
// Client-Komponenten brauchten davon aber nur die Grossstadtliste: `dashboard/WorldMetros` und
// `seo/SeoWorldStrip` filtern `LINKABLE_CITIES` auf SUGGEST_CC (37 Ziele), und
// `seo/WorldAirStrip` zieht `AIR_LINK_POOL`, das ebenfalls nur aus CITIES entsteht. Weil ein
// Importpfad das GANZE Modul ins Client-Buendel holt, zahlten sie die Straende mit.
//
// Diese Datei ist deshalb die eine client-erlaubte Haelfte; `travel-data.ts` traegt seit
// demselben Tag `import "server-only"` und re-exportiert von hier, damit kein Aufrufer sich
// umstellen muss. Wer im Browser eine der uebrigen Listen braucht, holt sie ueber
// /api/travel-destinations/<locale> (siehe lib/travel-destinations.ts).
export interface Destination {
  name: string;
  country: string;
  countryCode: string;
  lat: number;
  lon: number;
  blurb?: string;
}

// NOTE ON CURATION: every list below is curated by the app owner.
//
// SKI hemisphere tagging: the Ski list mixes Northern- and Southern-hemisphere
// resorts. A resort's hemisphere is encoded by the SIGN of its `lat` (>= 0 →
// Northern, < 0 → Southern). skiSeasonActive(month, lat) in travel.ts uses that to
// gate the Ski tab to the active snow season, so off-season resorts aren't ranked.

// Notable global cities — used to rank "best weather today". 100+ globally spread.
export const CITIES: Destination[] = [
  { name: "Lisbon", country: "Portugal", countryCode: "PT", lat: 38.7223, lon: -9.1393 },
  { name: "Porto", country: "Portugal", countryCode: "PT", lat: 41.1579, lon: -8.6291 },
  { name: "Madrid", country: "Spain", countryCode: "ES", lat: 40.4168, lon: -3.7038 },
  { name: "Barcelona", country: "Spain", countryCode: "ES", lat: 41.3874, lon: 2.1686 },
  { name: "Valencia", country: "Spain", countryCode: "ES", lat: 39.4699, lon: -0.3763 },
  { name: "Seville", country: "Spain", countryCode: "ES", lat: 37.3891, lon: -5.9845 },
  { name: "Rome", country: "Italy", countryCode: "IT", lat: 41.9028, lon: 12.4964 },
  { name: "Milan", country: "Italy", countryCode: "IT", lat: 45.4642, lon: 9.19 },
  { name: "Naples", country: "Italy", countryCode: "IT", lat: 40.8518, lon: 14.2681 },
  { name: "Athens", country: "Greece", countryCode: "GR", lat: 37.9838, lon: 23.7275 },
  { name: "Thessaloniki", country: "Greece", countryCode: "GR", lat: 40.6401, lon: 22.9444 },
  { name: "Paris", country: "France", countryCode: "FR", lat: 48.8566, lon: 2.3522 },
  { name: "Nice", country: "France", countryCode: "FR", lat: 43.7102, lon: 7.262 },
  { name: "Lyon", country: "France", countryCode: "FR", lat: 45.764, lon: 4.8357 },
  { name: "Marseille", country: "France", countryCode: "FR", lat: 43.2965, lon: 5.3698 },
  { name: "London", country: "UK", countryCode: "GB", lat: 51.5074, lon: -0.1278 },
  { name: "Edinburgh", country: "UK", countryCode: "GB", lat: 55.9533, lon: -3.1883 },
  { name: "Dublin", country: "Ireland", countryCode: "IE", lat: 53.3498, lon: -6.2603 },
  { name: "Amsterdam", country: "Netherlands", countryCode: "NL", lat: 52.3676, lon: 4.9041 },
  { name: "Brussels", country: "Belgium", countryCode: "BE", lat: 50.8503, lon: 4.3517 },
  { name: "Berlin", country: "Germany", countryCode: "DE", lat: 52.52, lon: 13.405 },
  { name: "Munich", country: "Germany", countryCode: "DE", lat: 48.1351, lon: 11.582 },
  { name: "Hamburg", country: "Germany", countryCode: "DE", lat: 53.5511, lon: 9.9937 },
  { name: "Frankfurt", country: "Germany", countryCode: "DE", lat: 50.1109, lon: 8.6821 },
  { name: "Vienna", country: "Austria", countryCode: "AT", lat: 48.2082, lon: 16.3738 },
  { name: "Zürich", country: "Switzerland", countryCode: "CH", lat: 47.3769, lon: 8.5417 },
  { name: "Geneva", country: "Switzerland", countryCode: "CH", lat: 46.2044, lon: 6.1432 },
  { name: "Prague", country: "Czechia", countryCode: "CZ", lat: 50.0755, lon: 14.4378 },
  { name: "Budapest", country: "Hungary", countryCode: "HU", lat: 47.4979, lon: 19.0402 },
  { name: "Warsaw", country: "Poland", countryCode: "PL", lat: 52.2297, lon: 21.0122 },
  { name: "Kraków", country: "Poland", countryCode: "PL", lat: 50.0647, lon: 19.945 },
  { name: "Copenhagen", country: "Denmark", countryCode: "DK", lat: 55.6761, lon: 12.5683 },
  { name: "Stockholm", country: "Sweden", countryCode: "SE", lat: 59.3293, lon: 18.0686 },
  { name: "Oslo", country: "Norway", countryCode: "NO", lat: 59.9139, lon: 10.7522 },
  { name: "Helsinki", country: "Finland", countryCode: "FI", lat: 60.1699, lon: 24.9384 },
  { name: "Reykjavík", country: "Iceland", countryCode: "IS", lat: 64.1466, lon: -21.9426 },
  { name: "Bucharest", country: "Romania", countryCode: "RO", lat: 44.4268, lon: 26.1025 },
  { name: "Sofia", country: "Bulgaria", countryCode: "BG", lat: 42.6977, lon: 23.3219 },
  { name: "Zagreb", country: "Croatia", countryCode: "HR", lat: 45.815, lon: 15.9819 },
  { name: "Belgrade", country: "Serbia", countryCode: "RS", lat: 44.7866, lon: 20.4489 },
  { name: "Lisbon (Sintra)", country: "Portugal", countryCode: "PT", lat: 38.8029, lon: -9.3817 },
  { name: "Istanbul", country: "Türkiye", countryCode: "TR", lat: 41.0082, lon: 28.9784 },
  { name: "Ankara", country: "Türkiye", countryCode: "TR", lat: 39.9334, lon: 32.8597 },
  { name: "Kyiv", country: "Ukraine", countryCode: "UA", lat: 50.4501, lon: 30.5234 },
  { name: "Moscow", country: "Russia", countryCode: "RU", lat: 55.7558, lon: 37.6173 },
  { name: "Saint Petersburg", country: "Russia", countryCode: "RU", lat: 59.9311, lon: 30.3609 },
  { name: "Dubai", country: "UAE", countryCode: "AE", lat: 25.2048, lon: 55.2708 },
  { name: "Abu Dhabi", country: "UAE", countryCode: "AE", lat: 24.4539, lon: 54.3773 },
  { name: "Doha", country: "Qatar", countryCode: "QA", lat: 25.2854, lon: 51.531 },
  { name: "Riyadh", country: "Saudi Arabia", countryCode: "SA", lat: 24.7136, lon: 46.6753 },
  { name: "Amman", country: "Jordan", countryCode: "JO", lat: 31.9454, lon: 35.9284 },
  { name: "Beirut", country: "Lebanon", countryCode: "LB", lat: 33.8938, lon: 35.5018 },
  { name: "Muscat", country: "Oman", countryCode: "OM", lat: 23.588, lon: 58.3829 },
  { name: "Kuwait City", country: "Kuwait", countryCode: "KW", lat: 29.3759, lon: 47.9774 },
  { name: "Cairo", country: "Egypt", countryCode: "EG", lat: 30.0444, lon: 31.2357 },
  { name: "Casablanca", country: "Morocco", countryCode: "MA", lat: 33.5731, lon: -7.5898 },
  { name: "Marrakesh", country: "Morocco", countryCode: "MA", lat: 31.6295, lon: -7.9811 },
  { name: "Tunis", country: "Tunisia", countryCode: "TN", lat: 36.8065, lon: 10.1815 },
  { name: "Algiers", country: "Algeria", countryCode: "DZ", lat: 36.7538, lon: 3.0588 },
  { name: "Lagos", country: "Nigeria", countryCode: "NG", lat: 6.5244, lon: 3.3792 },
  { name: "Accra", country: "Ghana", countryCode: "GH", lat: 5.6037, lon: -0.187 },
  { name: "Nairobi", country: "Kenya", countryCode: "KE", lat: -1.2921, lon: 36.8219 },
  { name: "Addis Ababa", country: "Ethiopia", countryCode: "ET", lat: 9.03, lon: 38.74 },
  { name: "Dar es Salaam", country: "Tanzania", countryCode: "TZ", lat: -6.7924, lon: 39.2083 },
  { name: "Cape Town", country: "South Africa", countryCode: "ZA", lat: -33.9249, lon: 18.4241 },
  { name: "Johannesburg", country: "South Africa", countryCode: "ZA", lat: -26.2041, lon: 28.0473 },
  { name: "Nouakchott", country: "Mauritania", countryCode: "MR", lat: 18.0735, lon: -15.9582 },
  { name: "Dakar", country: "Senegal", countryCode: "SN", lat: 14.7167, lon: -17.4677 },
  { name: "Tokyo", country: "Japan", countryCode: "JP", lat: 35.6762, lon: 139.6503 },
  { name: "Osaka", country: "Japan", countryCode: "JP", lat: 34.6937, lon: 135.5023 },
  { name: "Seoul", country: "South Korea", countryCode: "KR", lat: 37.5665, lon: 126.978 },
  { name: "Beijing", country: "China", countryCode: "CN", lat: 39.9042, lon: 116.4074 },
  { name: "Shanghai", country: "China", countryCode: "CN", lat: 31.2304, lon: 121.4737 },
  { name: "Hong Kong", country: "Hong Kong", countryCode: "HK", lat: 22.3193, lon: 114.1694 },
  { name: "Taipei", country: "Taiwan", countryCode: "TW", lat: 25.033, lon: 121.5654 },
  { name: "Singapore", country: "Singapore", countryCode: "SG", lat: 1.3521, lon: 103.8198 },
  { name: "Bangkok", country: "Thailand", countryCode: "TH", lat: 13.7563, lon: 100.5018 },
  { name: "Kuala Lumpur", country: "Malaysia", countryCode: "MY", lat: 3.139, lon: 101.6869 },
  { name: "Jakarta", country: "Indonesia", countryCode: "ID", lat: -6.2088, lon: 106.8456 },
  { name: "Bali (Denpasar)", country: "Indonesia", countryCode: "ID", lat: -8.6705, lon: 115.2126 },
  { name: "Manila", country: "Philippines", countryCode: "PH", lat: 14.5995, lon: 120.9842 },
  { name: "Hanoi", country: "Vietnam", countryCode: "VN", lat: 21.0285, lon: 105.8542 },
  { name: "Ho Chi Minh City", country: "Vietnam", countryCode: "VN", lat: 10.8231, lon: 106.6297 },
  { name: "Mumbai", country: "India", countryCode: "IN", lat: 19.076, lon: 72.8777 },
  { name: "Delhi", country: "India", countryCode: "IN", lat: 28.6139, lon: 77.209 },
  { name: "Bengaluru", country: "India", countryCode: "IN", lat: 12.9716, lon: 77.5946 },
  { name: "Colombo", country: "Sri Lanka", countryCode: "LK", lat: 6.9271, lon: 79.8612 },
  { name: "Kathmandu", country: "Nepal", countryCode: "NP", lat: 27.7172, lon: 85.324 },
  { name: "Karachi", country: "Pakistan", countryCode: "PK", lat: 24.8607, lon: 67.0011 },
  { name: "Tashkent", country: "Uzbekistan", countryCode: "UZ", lat: 41.2995, lon: 69.2401 },
  { name: "Almaty", country: "Kazakhstan", countryCode: "KZ", lat: 43.222, lon: 76.8512 },
  { name: "Sydney", country: "Australia", countryCode: "AU", lat: -33.8688, lon: 151.2093 },
  { name: "Melbourne", country: "Australia", countryCode: "AU", lat: -37.8136, lon: 144.9631 },
  { name: "Brisbane", country: "Australia", countryCode: "AU", lat: -27.4698, lon: 153.0251 },
  { name: "Perth", country: "Australia", countryCode: "AU", lat: -31.9505, lon: 115.8605 },
  { name: "Auckland", country: "New Zealand", countryCode: "NZ", lat: -36.8485, lon: 174.7633 },
  { name: "Wellington", country: "New Zealand", countryCode: "NZ", lat: -41.2865, lon: 174.7762 },
  { name: "Honolulu", country: "USA", countryCode: "US", lat: 21.3069, lon: -157.8583 },
  { name: "Los Angeles", country: "USA", countryCode: "US", lat: 34.0522, lon: -118.2437 },
  { name: "San Francisco", country: "USA", countryCode: "US", lat: 37.7749, lon: -122.4194 },
  { name: "New York", country: "USA", countryCode: "US", lat: 40.7128, lon: -74.006 },
  { name: "Chicago", country: "USA", countryCode: "US", lat: 41.8781, lon: -87.6298 },
  { name: "Miami", country: "USA", countryCode: "US", lat: 25.7617, lon: -80.1918 },
  { name: "Seattle", country: "USA", countryCode: "US", lat: 47.6062, lon: -122.3321 },
  { name: "Toronto", country: "Canada", countryCode: "CA", lat: 43.6532, lon: -79.3832 },
  { name: "Vancouver", country: "Canada", countryCode: "CA", lat: 49.2827, lon: -123.1207 },
  { name: "Montréal", country: "Canada", countryCode: "CA", lat: 45.5019, lon: -73.5674 },
  { name: "Mexico City", country: "Mexico", countryCode: "MX", lat: 19.4326, lon: -99.1332 },
  { name: "Guadalajara", country: "Mexico", countryCode: "MX", lat: 20.6597, lon: -103.3496 },
  { name: "Havana", country: "Cuba", countryCode: "CU", lat: 23.1136, lon: -82.3666 },
  { name: "Panama City", country: "Panama", countryCode: "PA", lat: 8.9824, lon: -79.5199 },
  { name: "Bogotá", country: "Colombia", countryCode: "CO", lat: 4.711, lon: -74.0721 },
  { name: "Lima", country: "Peru", countryCode: "PE", lat: -12.0464, lon: -77.0428 },
  { name: "Quito", country: "Ecuador", countryCode: "EC", lat: -0.1807, lon: -78.4678 },
  { name: "Santiago", country: "Chile", countryCode: "CL", lat: -33.4489, lon: -70.6693 },
  { name: "Buenos Aires", country: "Argentina", countryCode: "AR", lat: -34.6037, lon: -58.3816 },
  { name: "Montevideo", country: "Uruguay", countryCode: "UY", lat: -34.9011, lon: -56.1645 },
  { name: "São Paulo", country: "Brazil", countryCode: "BR", lat: -23.5505, lon: -46.6333 },
  { name: "Rio de Janeiro", country: "Brazil", countryCode: "BR", lat: -22.9068, lon: -43.1729 },
];

/**
 * CITIES without the alias rows ("Lisbon (Sintra)", "Bali (Denpasar)") — what a crawlable strip may
 * LINK to. An alias duplicates a city under a second name, and its slug (/weather/indonesia/bali-denpasar)
 * is a noindex page: measured 16.09.2026, the "Worldwide" strip on /fire-weather/italy/rome linked
 * /fire-weather/indonesia/bali-denpasar, and the same strip runs on fifteen views in 34 languages.
 * CITIES itself keeps the rows, because resolution still needs them (see air-city-pool.ts).
 */
export const LINKABLE_CITIES: Destination[] = CITIES.filter((c) => !c.name.includes("("));
