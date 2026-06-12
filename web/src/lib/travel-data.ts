export interface Destination {
  name: string;
  country: string;
  countryCode: string;
  lat: number;
  lon: number;
  blurb?: string;
}

// Notable global cities — used to rank "best weather today".
export const CITIES: Destination[] = [
  { name: "Lisbon", country: "Portugal", countryCode: "PT", lat: 38.7223, lon: -9.1393 },
  { name: "Barcelona", country: "Spain", countryCode: "ES", lat: 41.3874, lon: 2.1686 },
  { name: "Rome", country: "Italy", countryCode: "IT", lat: 41.9028, lon: 12.4964 },
  { name: "Athens", country: "Greece", countryCode: "GR", lat: 37.9838, lon: 23.7275 },
  { name: "Dubai", country: "UAE", countryCode: "AE", lat: 25.2048, lon: 55.2708 },
  { name: "Cape Town", country: "South Africa", countryCode: "ZA", lat: -33.9249, lon: 18.4241 },
  { name: "Sydney", country: "Australia", countryCode: "AU", lat: -33.8688, lon: 151.2093 },
  { name: "Tokyo", country: "Japan", countryCode: "JP", lat: 35.6762, lon: 139.6503 },
  { name: "Singapore", country: "Singapore", countryCode: "SG", lat: 1.3521, lon: 103.8198 },
  { name: "Bangkok", country: "Thailand", countryCode: "TH", lat: 13.7563, lon: 100.5018 },
  { name: "Marrakesh", country: "Morocco", countryCode: "MA", lat: 31.6295, lon: -7.9811 },
  { name: "Istanbul", country: "Türkiye", countryCode: "TR", lat: 41.0082, lon: 28.9784 },
  { name: "Mexico City", country: "Mexico", countryCode: "MX", lat: 19.4326, lon: -99.1332 },
  { name: "Rio de Janeiro", country: "Brazil", countryCode: "BR", lat: -22.9068, lon: -43.1729 },
  { name: "Los Angeles", country: "USA", countryCode: "US", lat: 34.0522, lon: -118.2437 },
  { name: "Miami", country: "USA", countryCode: "US", lat: 25.7617, lon: -80.1918 },
  { name: "Honolulu", country: "USA", countryCode: "US", lat: 21.3069, lon: -157.8583 },
  { name: "Paris", country: "France", countryCode: "FR", lat: 48.8566, lon: 2.3522 },
  { name: "London", country: "UK", countryCode: "GB", lat: 51.5074, lon: -0.1278 },
  { name: "Reykjavík", country: "Iceland", countryCode: "IS", lat: 64.1466, lon: -21.9426 },
  { name: "Bali (Denpasar)", country: "Indonesia", countryCode: "ID", lat: -8.6705, lon: 115.2126 },
  { name: "Cairo", country: "Egypt", countryCode: "EG", lat: 30.0444, lon: 31.2357 },
  { name: "Vancouver", country: "Canada", countryCode: "CA", lat: 49.2827, lon: -123.1207 },
  { name: "Auckland", country: "New Zealand", countryCode: "NZ", lat: -36.8485, lon: 174.7633 },
  { name: "Tunis", country: "Tunisia", countryCode: "TN", lat: 36.8065, lon: 10.1815 },
  { name: "Doha", country: "Qatar", countryCode: "QA", lat: 25.2854, lon: 51.531 },
  { name: "Amman", country: "Jordan", countryCode: "JO", lat: 31.9454, lon: 35.9284 },
  { name: "Beirut", country: "Lebanon", countryCode: "LB", lat: 33.8938, lon: 35.5018 },
];

export const BEACHES: Destination[] = [
  { name: "Maldives", country: "Maldives", countryCode: "MV", lat: 3.2028, lon: 73.2207, blurb: "Turquoise atolls" },
  { name: "Algarve", country: "Portugal", countryCode: "PT", lat: 37.0179, lon: -7.9304, blurb: "Golden cliffs" },
  { name: "Mykonos", country: "Greece", countryCode: "GR", lat: 37.4467, lon: 25.3289, blurb: "Aegean blue" },
  { name: "Maui", country: "USA", countryCode: "US", lat: 20.7984, lon: -156.3319, blurb: "Pacific surf" },
  { name: "Phuket", country: "Thailand", countryCode: "TH", lat: 7.8804, lon: 98.3923, blurb: "Andaman coast" },
  { name: "Tulum", country: "Mexico", countryCode: "MX", lat: 20.2114, lon: -87.4654, blurb: "Caribbean white sand" },
  { name: "Gold Coast", country: "Australia", countryCode: "AU", lat: -28.0167, lon: 153.4, blurb: "Surfers paradise" },
  { name: "Zanzibar", country: "Tanzania", countryCode: "TZ", lat: -6.1659, lon: 39.2026, blurb: "Spice island shores" },
  { name: "Djerba", country: "Tunisia", countryCode: "TN", lat: 33.8076, lon: 10.8451, blurb: "Mediterranean island" },
  { name: "Sousse", country: "Tunisia", countryCode: "TN", lat: 35.8256, lon: 10.6369, blurb: "Sahel golden sand" },
  { name: "Mahdia", country: "Tunisia", countryCode: "TN", lat: 35.5047, lon: 11.0622, blurb: "Quiet turquoise coast" },
  { name: "Hammamet", country: "Tunisia", countryCode: "TN", lat: 36.4, lon: 10.6167, blurb: "Jasmine bay" },
];

export const SKI: Destination[] = [
  { name: "Zermatt", country: "Switzerland", countryCode: "CH", lat: 46.0207, lon: 7.7491, blurb: "Matterhorn slopes" },
  { name: "Chamonix", country: "France", countryCode: "FR", lat: 45.9237, lon: 6.8694, blurb: "Mont Blanc" },
  { name: "St. Anton", country: "Austria", countryCode: "AT", lat: 47.13, lon: 10.2641, blurb: "Arlberg powder" },
  { name: "Aspen", country: "USA", countryCode: "US", lat: 39.1911, lon: -106.8175, blurb: "Rocky Mountain" },
  { name: "Whistler", country: "Canada", countryCode: "CA", lat: 50.1163, lon: -122.9574, blurb: "Coast Mountains" },
  { name: "Niseko", country: "Japan", countryCode: "JP", lat: 42.8048, lon: 140.6874, blurb: "Hokkaido powder" },
  { name: "Val Thorens", country: "France", countryCode: "FR", lat: 45.2976, lon: 6.5807, blurb: "High-altitude snow" },
  { name: "Cortina", country: "Italy", countryCode: "IT", lat: 46.5405, lon: 12.1357, blurb: "Dolomites" },
  { name: "Oukaïmeden", country: "Morocco", countryCode: "MA", lat: 31.2061, lon: -7.8569, blurb: "High Atlas slopes" },
  { name: "The Cedars", country: "Lebanon", countryCode: "LB", lat: 34.2417, lon: 36.0496, blurb: "Mount Lebanon" },
];
