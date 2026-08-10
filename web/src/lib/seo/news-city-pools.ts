// Curated coordinate pools for the geography-scoped weather-news topics that do NOT come from the
// DB city table. Europe (heat/cold/air/dust/rain/uv) and Germany (storm/pollen) are sourced inline
// in WeatherNewsView; this file holds the specialist pools. Pure data → client-safe.

/** Alpine ski towns & resort valleys across the arc (AT/CH/FR/IT/DE/SI) for the snow-alps ranking.
 *  Each links out via cityWeatherPath(name, cc); coordinates target the resort village, not the
 *  summit, so the snow reading reflects where people actually are. */
export const ALPS_RESORTS: Array<{ name: string; lat: number; lon: number; cc: string }> = [
  { name: "Chamonix", lat: 45.92, lon: 6.87, cc: "FR" },
  { name: "Zermatt", lat: 46.02, lon: 7.75, cc: "CH" },
  { name: "St. Moritz", lat: 46.5, lon: 9.84, cc: "CH" },
  { name: "Davos", lat: 46.8, lon: 9.83, cc: "CH" },
  { name: "Verbier", lat: 46.1, lon: 7.23, cc: "CH" },
  { name: "Grindelwald", lat: 46.62, lon: 8.04, cc: "CH" },
  { name: "Innsbruck", lat: 47.27, lon: 11.39, cc: "AT" },
  { name: "St. Anton", lat: 47.13, lon: 10.26, cc: "AT" },
  { name: "Ischgl", lat: 47.01, lon: 10.29, cc: "AT" },
  { name: "Sölden", lat: 46.97, lon: 11.01, cc: "AT" },
  { name: "Kitzbühel", lat: 47.45, lon: 12.39, cc: "AT" },
  { name: "Mayrhofen", lat: 47.16, lon: 11.86, cc: "AT" },
  { name: "Lech", lat: 47.21, lon: 10.14, cc: "AT" },
  { name: "Bad Gastein", lat: 47.11, lon: 13.13, cc: "AT" },
  { name: "Garmisch-Partenkirchen", lat: 47.49, lon: 11.1, cc: "DE" },
  { name: "Oberstdorf", lat: 47.41, lon: 10.28, cc: "DE" },
  { name: "Berchtesgaden", lat: 47.63, lon: 13.0, cc: "DE" },
  { name: "Cortina d'Ampezzo", lat: 46.54, lon: 12.14, cc: "IT" },
  { name: "Courmayeur", lat: 45.79, lon: 6.97, cc: "IT" },
  { name: "Livigno", lat: 46.54, lon: 10.13, cc: "IT" },
  { name: "Val Gardena", lat: 46.56, lon: 11.68, cc: "IT" },
  { name: "Sestriere", lat: 44.96, lon: 6.88, cc: "IT" },
  { name: "Val d'Isère", lat: 45.45, lon: 6.98, cc: "FR" },
  { name: "Tignes", lat: 45.47, lon: 6.91, cc: "FR" },
  { name: "Val Thorens", lat: 45.3, lon: 6.58, cc: "FR" },
  { name: "Méribel", lat: 45.4, lon: 6.57, cc: "FR" },
  { name: "Kranjska Gora", lat: 46.48, lon: 13.78, cc: "SI" },
];
