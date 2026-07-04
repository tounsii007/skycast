// JMA issues warnings per prefectural office (府県予報区). Their JSON is keyed by an office
// code, not by lat/lon — so we map a point to the NEAREST office centroid. Approximate
// centroids are fine: warnings are regional, and a wrong pick simply fetches a neighbouring
// prefecture (a bad code would 404 → resolver returns null → derived-advisory fallback).
// Codes verified against https://www.jma.go.jp/bosai/warning/data/warning/{code}.json
// (Hokkaido is one island-wide entry via Sapporo; Kagoshima/Okinawa use their office codes).

export interface JmaOffice { code: string; lat: number; lon: number }

export const JMA_OFFICES: JmaOffice[] = [
  { code: "016000", lat: 43.06, lon: 141.35 }, // Hokkaido (Sapporo)
  { code: "020000", lat: 40.82, lon: 140.74 }, // Aomori
  { code: "030000", lat: 39.70, lon: 141.15 }, // Iwate
  { code: "040000", lat: 38.27, lon: 140.87 }, // Miyagi
  { code: "050000", lat: 39.72, lon: 140.10 }, // Akita
  { code: "060000", lat: 38.24, lon: 140.36 }, // Yamagata
  { code: "070000", lat: 37.75, lon: 140.47 }, // Fukushima
  { code: "080000", lat: 36.34, lon: 140.45 }, // Ibaraki
  { code: "090000", lat: 36.57, lon: 139.88 }, // Tochigi
  { code: "100000", lat: 36.39, lon: 139.06 }, // Gunma
  { code: "110000", lat: 35.86, lon: 139.65 }, // Saitama
  { code: "120000", lat: 35.61, lon: 140.12 }, // Chiba
  { code: "130000", lat: 35.69, lon: 139.69 }, // Tokyo
  { code: "140000", lat: 35.45, lon: 139.64 }, // Kanagawa
  { code: "150000", lat: 37.90, lon: 139.02 }, // Niigata
  { code: "160000", lat: 36.70, lon: 137.21 }, // Toyama
  { code: "170000", lat: 36.59, lon: 136.63 }, // Ishikawa
  { code: "180000", lat: 36.07, lon: 136.22 }, // Fukui
  { code: "190000", lat: 35.66, lon: 138.57 }, // Yamanashi
  { code: "200000", lat: 36.65, lon: 138.18 }, // Nagano
  { code: "210000", lat: 35.39, lon: 136.72 }, // Gifu
  { code: "220000", lat: 34.98, lon: 138.38 }, // Shizuoka
  { code: "230000", lat: 35.18, lon: 136.91 }, // Aichi
  { code: "240000", lat: 34.73, lon: 136.51 }, // Mie
  { code: "250000", lat: 35.00, lon: 135.87 }, // Shiga
  { code: "260000", lat: 35.02, lon: 135.76 }, // Kyoto
  { code: "270000", lat: 34.69, lon: 135.52 }, // Osaka
  { code: "280000", lat: 34.69, lon: 135.18 }, // Hyogo
  { code: "290000", lat: 34.69, lon: 135.83 }, // Nara
  { code: "300000", lat: 34.23, lon: 135.17 }, // Wakayama
  { code: "310000", lat: 35.50, lon: 134.24 }, // Tottori
  { code: "320000", lat: 35.47, lon: 133.05 }, // Shimane
  { code: "330000", lat: 34.66, lon: 133.93 }, // Okayama
  { code: "340000", lat: 34.40, lon: 132.46 }, // Hiroshima
  { code: "350000", lat: 34.19, lon: 131.47 }, // Yamaguchi
  { code: "360000", lat: 34.07, lon: 134.56 }, // Tokushima
  { code: "370000", lat: 34.34, lon: 134.04 }, // Kagawa
  { code: "380000", lat: 33.84, lon: 132.77 }, // Ehime
  { code: "390000", lat: 33.56, lon: 133.53 }, // Kochi
  { code: "400000", lat: 33.61, lon: 130.42 }, // Fukuoka
  { code: "410000", lat: 33.25, lon: 130.30 }, // Saga
  { code: "420000", lat: 32.74, lon: 129.87 }, // Nagasaki
  { code: "430000", lat: 32.79, lon: 130.74 }, // Kumamoto
  { code: "440000", lat: 33.24, lon: 131.61 }, // Oita
  { code: "450000", lat: 31.91, lon: 131.42 }, // Miyazaki
  { code: "460100", lat: 31.56, lon: 130.56 }, // Kagoshima
  { code: "471000", lat: 26.21, lon: 127.68 }, // Okinawa (main island)
];

/** Nearest JMA office code to a point (cheap squared-distance; Japan is small enough that a
 *  plain lat/lon metric is fine). */
export function nearestJmaOffice(lat: number, lon: number): string {
  let best = JMA_OFFICES[0];
  let bestD = Infinity;
  for (const o of JMA_OFFICES) {
    const d = (o.lat - lat) ** 2 + (o.lon - lon) ** 2;
    if (d < bestD) { bestD = d; best = o; }
  }
  return best.code;
}
