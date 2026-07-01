// Curated aliases for famous ISLANDS / REGIONS / tourist destinations. The Postgres
// `places` store only holds populated places (GeoNames class P), so island names like
// Djerba, Mallorca or Teneriffa return nothing (or match a tiny same-named hamlet
// elsewhere). Each alias maps common spellings → the island's representative city +
// coordinates, so search resolves them correctly. Weather is shown for the given coords.

export interface AliasPlace {
  name: string; country: string; countryCode: string;
  lat: number; lon: number; slug: string; population: number;
}
interface Alias { keys: string[]; place: AliasPlace }

const A = (keys: string[], name: string, country: string, countryCode: string, lat: number, lon: number, slug: string, population: number): Alias =>
  ({ keys, place: { name, country, countryCode, lat, lon, slug, population } });

// Fold accents/umlauts so "teneriffe", "Teneriffa", "tenerife" all match.
export function normAlias(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss").trim();
}

const ALIASES: Alias[] = [
  // Tunisia — islands + Sahara/oasis towns (common spellings incl. typos with a trailing e)
  A(["djerba", "jerba", "houmt souk"], "Djerba", "Tunisia", "TN", 33.8758, 10.8571, "houmt-souk", 89228),
  A(["douz", "douze"], "Douz", "Tunisia", "TN", 33.4569, 9.0203, "douz", 28000),
  A(["tozeur", "tozeour"], "Tozeur", "Tunisia", "TN", 33.9197, 8.1335, "tozeur", 41000),
  A(["nefta"], "Nefta", "Tunisia", "TN", 33.8734, 7.8778, "nefta", 20000),
  A(["matmata"], "Matmata", "Tunisia", "TN", 33.5439, 9.9715, "matmata", 2000),
  A(["sidi bou said", "sidi bou saïd"], "Sidi Bou Saïd", "Tunisia", "TN", 36.8703, 10.3417, "sidi-bou-said", 5000),
  A(["tabarka"], "Tabarka", "Tunisia", "TN", 36.9544, 8.7581, "tabarka", 16000),
  // Balearic Islands (Spain)
  A(["mallorca", "palma de mallorca", "palma"], "Mallorca", "Spain", "ES", 39.5696, 2.6502, "palma", 409661),
  A(["menorca", "mahon", "mao"], "Menorca", "Spain", "ES", 39.8885, 4.2658, "mahon", 28449),
  A(["ibiza", "eivissa"], "Ibiza", "Spain", "ES", 38.9067, 1.4206, "ibiza", 49975),
  A(["formentera"], "Formentera", "Spain", "ES", 38.6863, 1.4324, "sant-francesc-xavier", 12000),
  // Canary Islands (Spain)
  A(["teneriffa", "teneriffe", "tenerife"], "Teneriffa", "Spain", "ES", 28.4682, -16.2546, "santa-cruz-de-tenerife", 207312),
  A(["gran canaria", "grancanaria"], "Gran Canaria", "Spain", "ES", 28.1235, -15.4363, "las-palmas", 379925),
  A(["lanzarote"], "Lanzarote", "Spain", "ES", 28.963, -13.5477, "arrecife", 56834),
  A(["fuerteventura"], "Fuerteventura", "Spain", "ES", 28.5004, -13.8627, "puerto-del-rosario", 40658),
  A(["la palma"], "La Palma", "Spain", "ES", 28.6835, -17.7642, "santa-cruz-de-la-palma", 15716),
  // Greek islands
  A(["kreta", "crete", "kriti"], "Kreta", "Greece", "GR", 35.3387, 25.1442, "heraklion", 211370),
  A(["rhodos", "rhodes", "rodos"], "Rhodos", "Greece", "GR", 36.4349, 28.2176, "rhodes", 50636),
  A(["korfu", "corfu", "kerkyra"], "Korfu", "Greece", "GR", 39.6243, 19.9217, "corfu", 39674),
  A(["kos"], "Kos", "Greece", "GR", 36.8925, 27.2877, "kos", 19432),
  A(["santorin", "santorini", "thira"], "Santorin", "Greece", "GR", 36.4126, 25.4319, "fira", 1500),
  A(["mykonos"], "Mykonos", "Greece", "GR", 37.4467, 25.3289, "mykonos", 10134),
  A(["zakynthos", "zante"], "Zakynthos", "Greece", "GR", 37.787, 20.899, "zakynthos", 9900),
  // Portugal / Italy
  A(["madeira", "funchal"], "Madeira", "Portugal", "PT", 32.6669, -16.9241, "funchal", 111892),
  A(["sizilien", "sicilia", "sicily"], "Sizilien", "Italy", "IT", 38.1157, 13.3615, "palermo", 673735),
  A(["sardinien", "sardegna", "sardinia"], "Sardinien", "Italy", "IT", 39.2238, 9.1217, "cagliari", 154460),
  // German islands
  A(["sylt", "westerland"], "Sylt", "Germany", "DE", 54.9079, 8.311, "westerland", 9075),
  A(["ruegen", "rugen"], "Rügen", "Germany", "DE", 54.4159, 13.43, "bergen-auf-rugen", 13700),
  A(["usedom"], "Usedom", "Germany", "DE", 53.9667, 14.0667, "usedom", 1900),
  // Further afield
  A(["bali", "denpasar"], "Bali", "Indonesia", "ID", -8.6705, 115.2126, "denpasar", 897300),
  A(["phuket"], "Phuket", "Thailand", "TH", 7.8804, 98.3923, "phuket", 89000),
  A(["malediven", "maldives", "male"], "Malediven", "Maldives", "MV", 4.1755, 73.5093, "male", 133412),
];

// Aliases whose any spelling starts with the (normalized) query — prefix autocomplete.
export function searchAliases(q: string, limit = 3): AliasPlace[] {
  const ql = normAlias(q);
  if (ql.length < 2) return [];
  const out: AliasPlace[] = [];
  for (const a of ALIASES) {
    if (a.keys.some((k) => normAlias(k).startsWith(ql))) out.push(a.place);
    if (out.length >= limit) break;
  }
  return out;
}
