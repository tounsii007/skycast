// Curated register of named world rivers → head-term routes like /flood-risk/germany/rhine and
// /river-weather/france/seine. Each entry is a well-known river anchored at a gauge point near a
// major city, so the GloFAS snap (±11 km) lands on the real main channel. The route resolver tries
// this register BEFORE the generic city resolver; if a coordinate ever lands on a dry cell the
// page's hasFloodData gate noindexes it gracefully, so an imperfect anchor can never ship a broken
// page. Country slug matches the URL convention (english-lowercase-hyphenated); countryCode is the
// ISO-3166 alpha-2 used for localisation + warnings.
import type { City } from "@/lib/world-cities";
import type { PageLang } from "@/lib/seo/i18n-seo";
import { RIVER_NAMES } from "@/lib/seo/locales/river-names-locales";

export interface RiverEntry {
  /** URL slug, unique within a country (e.g. "rhine"). */
  slug: string;
  /** Display name (e.g. "Rhine"). */
  name: string;
  /** ISO-3166 alpha-2 country code. */
  countryCode: string;
  /** Country URL slug (e.g. "germany"). */
  country: string;
  /** Gauge anchor on the river near a major city. */
  lat: number;
  lon: number;
}

// ~28 major rivers through major cities. Guadalquivir is deliberately omitted — GloFAS models it
// near zero, so it would never clear the hasFloodData gate.
export const RIVERS: RiverEntry[] = [
  { slug: "rhine", name: "Rhine", countryCode: "DE", country: "germany", lat: 50.94, lon: 6.96 }, // Cologne
  { slug: "elbe", name: "Elbe", countryCode: "DE", country: "germany", lat: 51.05, lon: 13.74 }, // Dresden
  { slug: "main", name: "Main", countryCode: "DE", country: "germany", lat: 50.11, lon: 8.68 }, // Frankfurt
  { slug: "weser", name: "Weser", countryCode: "DE", country: "germany", lat: 53.08, lon: 8.81 }, // Bremen
  { slug: "danube", name: "Danube", countryCode: "AT", country: "austria", lat: 48.21, lon: 16.41 }, // Vienna
  { slug: "danube", name: "Danube", countryCode: "HU", country: "hungary", lat: 47.50, lon: 19.04 }, // Budapest
  { slug: "thames", name: "Thames", countryCode: "GB", country: "united-kingdom", lat: 51.51, lon: -0.12 }, // London
  { slug: "seine", name: "Seine", countryCode: "FR", country: "france", lat: 48.85, lon: 2.35 }, // Paris
  { slug: "rhone", name: "Rhône", countryCode: "FR", country: "france", lat: 45.75, lon: 4.85 }, // Lyon
  { slug: "loire", name: "Loire", countryCode: "FR", country: "france", lat: 47.90, lon: 1.90 }, // Orléans
  { slug: "garonne", name: "Garonne", countryCode: "FR", country: "france", lat: 44.84, lon: -0.57 }, // Bordeaux
  { slug: "po", name: "Po", countryCode: "IT", country: "italy", lat: 45.05, lon: 7.68 }, // Turin
  { slug: "tiber", name: "Tiber", countryCode: "IT", country: "italy", lat: 41.89, lon: 12.48 }, // Rome
  { slug: "ebro", name: "Ebro", countryCode: "ES", country: "spain", lat: 41.65, lon: -0.88 }, // Zaragoza
  { slug: "tagus", name: "Tagus", countryCode: "ES", country: "spain", lat: 39.86, lon: -4.02 }, // Toledo
  { slug: "douro", name: "Douro", countryCode: "PT", country: "portugal", lat: 41.14, lon: -8.61 }, // Porto
  { slug: "vistula", name: "Vistula", countryCode: "PL", country: "poland", lat: 52.23, lon: 21.01 }, // Warsaw
  { slug: "scheldt", name: "Scheldt", countryCode: "BE", country: "belgium", lat: 51.22, lon: 4.40 }, // Antwerp
  { slug: "meuse", name: "Meuse", countryCode: "NL", country: "netherlands", lat: 50.85, lon: 5.69 }, // Maastricht
  { slug: "nile", name: "Nile", countryCode: "EG", country: "egypt", lat: 30.04, lon: 31.23 }, // Cairo
  { slug: "medjerda", name: "Medjerda", countryCode: "TN", country: "tunisia", lat: 36.85, lon: 9.91 }, // Jedeida
  { slug: "ganges", name: "Ganges", countryCode: "IN", country: "india", lat: 25.32, lon: 83.01 }, // Varanasi
  { slug: "yangtze", name: "Yangtze", countryCode: "CN", country: "china", lat: 30.58, lon: 114.30 }, // Wuhan
  { slug: "mekong", name: "Mekong", countryCode: "VN", country: "vietnam", lat: 10.03, lon: 105.78 }, // Can Tho
  { slug: "chao-phraya", name: "Chao Phraya", countryCode: "TH", country: "thailand", lat: 13.75, lon: 100.50 }, // Bangkok
  { slug: "mississippi", name: "Mississippi", countryCode: "US", country: "united-states", lat: 38.63, lon: -90.20 }, // St. Louis
  { slug: "volga", name: "Volga", countryCode: "RU", country: "russia", lat: 48.72, lon: 44.50 }, // Volgograd
  { slug: "vltava", name: "Vltava", countryCode: "CZ", country: "czechia", lat: 50.09, lon: 14.41 }, // Prague
  // ── Expansion: 30 of the world's largest / best-known rivers (global spread) ──────────────
  // South America
  { slug: "amazon", name: "Amazon", countryCode: "BR", country: "brazil", lat: -3.12, lon: -60.02 }, // Manaus
  { slug: "parana", name: "Paraná", countryCode: "AR", country: "argentina", lat: -32.95, lon: -60.65 }, // Rosario
  { slug: "orinoco", name: "Orinoco", countryCode: "VE", country: "venezuela", lat: 8.12, lon: -63.55 }, // Ciudad Bolívar
  { slug: "magdalena", name: "Magdalena", countryCode: "CO", country: "colombia", lat: 10.96, lon: -74.80 }, // Barranquilla
  { slug: "uruguay", name: "Uruguay", countryCode: "UY", country: "uruguay", lat: -32.32, lon: -58.08 }, // Paysandú
  // North America
  { slug: "missouri", name: "Missouri", countryCode: "US", country: "united-states", lat: 39.11, lon: -94.63 }, // Kansas City
  { slug: "ohio", name: "Ohio", countryCode: "US", country: "united-states", lat: 39.10, lon: -84.51 }, // Cincinnati
  { slug: "st-lawrence", name: "St. Lawrence", countryCode: "CA", country: "canada", lat: 45.50, lon: -73.55 }, // Montreal
  { slug: "fraser", name: "Fraser", countryCode: "CA", country: "canada", lat: 49.20, lon: -122.90 }, // Vancouver
  // Asia
  { slug: "yellow-river", name: "Yellow River", countryCode: "CN", country: "china", lat: 36.06, lon: 103.79 }, // Lanzhou
  { slug: "pearl-river", name: "Pearl River", countryCode: "CN", country: "china", lat: 23.13, lon: 113.26 }, // Guangzhou
  { slug: "brahmaputra", name: "Brahmaputra", countryCode: "IN", country: "india", lat: 26.14, lon: 91.74 }, // Guwahati
  { slug: "indus", name: "Indus", countryCode: "PK", country: "pakistan", lat: 25.39, lon: 68.37 }, // Hyderabad
  { slug: "irrawaddy", name: "Irrawaddy", countryCode: "MM", country: "myanmar", lat: 21.97, lon: 96.08 }, // Mandalay
  { slug: "godavari", name: "Godavari", countryCode: "IN", country: "india", lat: 17.00, lon: 81.78 }, // Rajahmundry
  { slug: "ob", name: "Ob", countryCode: "RU", country: "russia", lat: 55.03, lon: 82.92 }, // Novosibirsk
  { slug: "yenisei", name: "Yenisei", countryCode: "RU", country: "russia", lat: 56.01, lon: 92.85 }, // Krasnoyarsk
  { slug: "lena", name: "Lena", countryCode: "RU", country: "russia", lat: 62.03, lon: 129.73 }, // Yakutsk
  { slug: "amur", name: "Amur", countryCode: "RU", country: "russia", lat: 48.48, lon: 135.08 }, // Khabarovsk
  { slug: "tigris", name: "Tigris", countryCode: "IQ", country: "iraq", lat: 33.31, lon: 44.36 }, // Baghdad
  { slug: "euphrates", name: "Euphrates", countryCode: "IQ", country: "iraq", lat: 33.35, lon: 43.78 }, // Fallujah
  // Europe (additional)
  { slug: "dnieper", name: "Dnieper", countryCode: "UA", country: "ukraine", lat: 50.45, lon: 30.52 }, // Kyiv
  { slug: "don", name: "Don", countryCode: "RU", country: "russia", lat: 47.23, lon: 39.72 }, // Rostov-on-Don
  { slug: "oder", name: "Oder", countryCode: "PL", country: "poland", lat: 51.11, lon: 17.03 }, // Wrocław
  { slug: "tisza", name: "Tisza", countryCode: "HU", country: "hungary", lat: 46.25, lon: 20.15 }, // Szeged
  { slug: "neva", name: "Neva", countryCode: "RU", country: "russia", lat: 59.94, lon: 30.31 }, // Saint Petersburg
  { slug: "shannon", name: "Shannon", countryCode: "IE", country: "ireland", lat: 52.66, lon: -8.63 }, // Limerick
  // Africa
  { slug: "congo", name: "Congo", countryCode: "CD", country: "dr-congo", lat: -4.30, lon: 15.31 }, // Kinshasa
  { slug: "niger", name: "Niger", countryCode: "NE", country: "niger", lat: 13.51, lon: 2.11 }, // Niamey
  // Oceania
  { slug: "murray", name: "Murray", countryCode: "AU", country: "australia", lat: -35.12, lon: 139.27 }, // Murray Bridge
  // ── Expansion 2: more German + Europe-wide rivers ────────────────────────────────────────
  // Germany
  { slug: "moselle", name: "Moselle", countryCode: "DE", country: "germany", lat: 49.75, lon: 6.64 }, // Trier
  { slug: "neckar", name: "Neckar", countryCode: "DE", country: "germany", lat: 49.41, lon: 8.69 }, // Heidelberg
  { slug: "isar", name: "Isar", countryCode: "DE", country: "germany", lat: 48.14, lon: 11.58 }, // Munich
  { slug: "inn", name: "Inn", countryCode: "DE", country: "germany", lat: 48.57, lon: 13.46 }, // Passau
  { slug: "saale", name: "Saale", countryCode: "DE", country: "germany", lat: 51.48, lon: 11.97 }, // Halle
  { slug: "spree", name: "Spree", countryCode: "DE", country: "germany", lat: 52.52, lon: 13.40 }, // Berlin
  { slug: "danube", name: "Danube", countryCode: "DE", country: "germany", lat: 49.02, lon: 12.10 }, // Regensburg
  { slug: "lech", name: "Lech", countryCode: "DE", country: "germany", lat: 48.37, lon: 10.90 }, // Augsburg
  { slug: "ruhr", name: "Ruhr", countryCode: "DE", country: "germany", lat: 51.45, lon: 7.01 }, // Essen
  // Europe-wide
  { slug: "arno", name: "Arno", countryCode: "IT", country: "italy", lat: 43.77, lon: 11.25 }, // Florence
  { slug: "adige", name: "Adige", countryCode: "IT", country: "italy", lat: 45.44, lon: 10.99 }, // Verona
  { slug: "severn", name: "Severn", countryCode: "GB", country: "united-kingdom", lat: 51.86, lon: -2.25 }, // Gloucester
  { slug: "trent", name: "Trent", countryCode: "GB", country: "united-kingdom", lat: 52.95, lon: -1.15 }, // Nottingham
  { slug: "sava", name: "Sava", countryCode: "RS", country: "serbia", lat: 44.82, lon: 20.44 }, // Belgrade
  { slug: "drava", name: "Drava", countryCode: "HR", country: "croatia", lat: 45.55, lon: 18.69 }, // Osijek
  { slug: "warta", name: "Warta", countryCode: "PL", country: "poland", lat: 52.41, lon: 16.93 }, // Poznań
  { slug: "daugava", name: "Daugava", countryCode: "LV", country: "latvia", lat: 56.95, lon: 24.10 }, // Riga
  { slug: "nemunas", name: "Nemunas", countryCode: "LT", country: "lithuania", lat: 54.90, lon: 23.90 }, // Kaunas
  { slug: "dniester", name: "Dniester", countryCode: "MD", country: "moldova", lat: 46.84, lon: 29.64 }, // Tiraspol
  { slug: "glomma", name: "Glomma", countryCode: "NO", country: "norway", lat: 59.22, lon: 10.95 }, // Fredrikstad
  { slug: "kemijoki", name: "Kemijoki", countryCode: "FI", country: "finland", lat: 66.50, lon: 25.73 }, // Rovaniemi
  { slug: "gota-alv", name: "Göta älv", countryCode: "SE", country: "sweden", lat: 57.71, lon: 11.97 }, // Gothenburg
  { slug: "maritsa", name: "Maritsa", countryCode: "BG", country: "bulgaria", lat: 42.14, lon: 24.75 }, // Plovdiv
  { slug: "dordogne", name: "Dordogne", countryCode: "FR", country: "france", lat: 44.85, lon: 0.48 }, // Bergerac
  // ── Expansion 3: Switzerland, Berlin, Marburg, Netherlands ───────────────────────────────
  // Switzerland (Rhine + Rhône reuse the existing exonyms; Swiss-country routes of their own)
  { slug: "aare", name: "Aare", countryCode: "CH", country: "switzerland", lat: 46.95, lon: 7.44 }, // Bern
  { slug: "reuss", name: "Reuss", countryCode: "CH", country: "switzerland", lat: 47.05, lon: 8.31 }, // Lucerne
  { slug: "limmat", name: "Limmat", countryCode: "CH", country: "switzerland", lat: 47.37, lon: 8.54 }, // Zurich
  { slug: "rhine", name: "Rhine", countryCode: "CH", country: "switzerland", lat: 47.56, lon: 7.59 }, // Basel
  { slug: "rhone", name: "Rhône", countryCode: "CH", country: "switzerland", lat: 46.20, lon: 6.14 }, // Geneva
  // Berlin (Spree already present via germany/spree)
  { slug: "havel", name: "Havel", countryCode: "DE", country: "germany", lat: 52.42, lon: 13.19 }, // Berlin (Spandau)
  // Marburg — the Lahn
  { slug: "lahn", name: "Lahn", countryCode: "DE", country: "germany", lat: 50.81, lon: 8.77 }, // Marburg
  // Netherlands (Rhine reuses the existing exonym at the Lobith border gauge)
  { slug: "waal", name: "Waal", countryCode: "NL", country: "netherlands", lat: 51.85, lon: 5.87 }, // Nijmegen
  { slug: "ijssel", name: "IJssel", countryCode: "NL", country: "netherlands", lat: 52.51, lon: 6.09 }, // Zwolle
  { slug: "lek", name: "Lek", countryCode: "NL", country: "netherlands", lat: 51.95, lon: 5.23 }, // Culemborg
  { slug: "rhine", name: "Rhine", countryCode: "NL", country: "netherlands", lat: 51.86, lon: 6.11 }, // Lobith
  // ── Expansion 4 (Asia / Eurasia) ─────────────────────────────────────────────────────────
  { slug: "salween", name: "Salween", countryCode: "MM", country: "myanmar", lat: 16.89, lon: 97.63 }, // Hpa-An
  { slug: "red-river", name: "Red River", countryCode: "VN", country: "vietnam", lat: 21.03, lon: 105.85 }, // Hanoi
  { slug: "han", name: "Han", countryCode: "KR", country: "south-korea", lat: 37.55, lon: 126.99 }, // Seoul
  { slug: "nakdong", name: "Nakdong", countryCode: "KR", country: "south-korea", lat: 35.87, lon: 128.60 }, // Daegu
  { slug: "songhua", name: "Songhua", countryCode: "CN", country: "china", lat: 45.75, lon: 126.65 }, // Harbin
  { slug: "liao", name: "Liao", countryCode: "CN", country: "china", lat: 41.80, lon: 123.43 }, // Shenyang
  { slug: "min-river", name: "Min", countryCode: "CN", country: "china", lat: 26.07, lon: 119.30 }, // Fuzhou
  { slug: "gan", name: "Gan", countryCode: "CN", country: "china", lat: 28.68, lon: 115.86 }, // Nanchang
  { slug: "xiang", name: "Xiang", countryCode: "CN", country: "china", lat: 28.23, lon: 112.94 }, // Changsha
  { slug: "huai", name: "Huai", countryCode: "CN", country: "china", lat: 32.92, lon: 117.38 }, // Bengbu
  { slug: "hai", name: "Hai", countryCode: "CN", country: "china", lat: 39.13, lon: 117.20 }, // Tianjin
  { slug: "yamuna", name: "Yamuna", countryCode: "IN", country: "india", lat: 28.66, lon: 77.23 }, // Delhi
  { slug: "kaveri", name: "Kaveri", countryCode: "IN", country: "india", lat: 10.79, lon: 78.70 }, // Tiruchirappalli
  { slug: "krishna", name: "Krishna", countryCode: "IN", country: "india", lat: 16.51, lon: 80.63 }, // Vijayawada
  { slug: "narmada", name: "Narmada", countryCode: "IN", country: "india", lat: 21.70, lon: 72.99 }, // Bharuch
  { slug: "tapti", name: "Tapti", countryCode: "IN", country: "india", lat: 21.17, lon: 72.83 }, // Surat
  { slug: "mahanadi", name: "Mahanadi", countryCode: "IN", country: "india", lat: 20.46, lon: 85.88 }, // Cuttack
  { slug: "sutlej", name: "Sutlej", countryCode: "IN", country: "india", lat: 30.92, lon: 74.61 }, // Ferozepur
  { slug: "chenab", name: "Chenab", countryCode: "PK", country: "pakistan", lat: 30.95, lon: 71.90 }, // Trimmu
  { slug: "jhelum", name: "Jhelum", countryCode: "PK", country: "pakistan", lat: 32.94, lon: 73.73 }, // Jhelum
  { slug: "kabul", name: "Kabul", countryCode: "AF", country: "afghanistan", lat: 34.53, lon: 69.17 }, // Kabul
  { slug: "amu-darya", name: "Amu Darya", countryCode: "UZ", country: "uzbekistan", lat: 37.23, lon: 67.28 }, // Termez
  { slug: "syr-darya", name: "Syr Darya", countryCode: "KZ", country: "kazakhstan", lat: 44.85, lon: 65.51 }, // Kyzylorda
  { slug: "irtysh", name: "Irtysh", countryCode: "RU", country: "russia", lat: 54.99, lon: 73.37 }, // Omsk
  { slug: "ili", name: "Ili", countryCode: "KZ", country: "kazakhstan", lat: 43.87, lon: 77.06 }, // Kapchagay
  { slug: "selenga", name: "Selenga", countryCode: "RU", country: "russia", lat: 51.83, lon: 107.58 }, // Ulan-Ude
  { slug: "kolyma", name: "Kolyma", countryCode: "RU", country: "russia", lat: 67.46, lon: 153.71 }, // Srednekolymsk
  { slug: "kama", name: "Kama", countryCode: "RU", country: "russia", lat: 58.01, lon: 56.25 }, // Perm
  { slug: "northern-dvina", name: "Northern Dvina", countryCode: "RU", country: "russia", lat: 64.54, lon: 40.54 }, // Arkhangelsk
  { slug: "ural", name: "Ural", countryCode: "KZ", country: "kazakhstan", lat: 47.10, lon: 51.92 }, // Atyrau
  { slug: "kuban", name: "Kuban", countryCode: "RU", country: "russia", lat: 45.04, lon: 38.98 }, // Krasnodar
  { slug: "kura", name: "Kura", countryCode: "GE", country: "georgia", lat: 41.72, lon: 44.79 }, // Tbilisi
  { slug: "karun", name: "Karun", countryCode: "IR", country: "iran", lat: 31.32, lon: 48.67 }, // Ahvaz
  { slug: "sepik", name: "Sepik", countryCode: "PG", country: "papua-new-guinea", lat: -4.06, lon: 144.07 }, // Angoram
  { slug: "kapuas", name: "Kapuas", countryCode: "ID", country: "indonesia", lat: -0.03, lon: 109.34 }, // Pontianak
  { slug: "musi", name: "Musi", countryCode: "ID", country: "indonesia", lat: -2.99, lon: 104.76 }, // Palembang
  { slug: "mahakam", name: "Mahakam", countryCode: "ID", country: "indonesia", lat: -0.50, lon: 117.15 }, // Samarinda
  { slug: "chindwin", name: "Chindwin", countryCode: "MM", country: "myanmar", lat: 22.11, lon: 95.14 }, // Monywa
  { slug: "mahaweli", name: "Mahaweli", countryCode: "LK", country: "sri-lanka", lat: 7.93, lon: 81.05 }, // Manampitiya
  { slug: "yalu", name: "Yalu", countryCode: "CN", country: "china", lat: 40.12, lon: 124.39 }, // Dandong
  // ── Expansion 5 (Americas) ───────────────────────────────────────────────────────────────
  // North & Central America
  { slug: "columbia", name: "Columbia", countryCode: "US", country: "united-states", lat: 45.63, lon: -122.67 }, // Portland
  { slug: "yukon", name: "Yukon", countryCode: "CA", country: "canada", lat: 60.72, lon: -135.05 }, // Whitehorse
  { slug: "mackenzie", name: "Mackenzie", countryCode: "CA", country: "canada", lat: 61.86, lon: -121.35 }, // Fort Simpson
  { slug: "saskatchewan", name: "Saskatchewan", countryCode: "CA", country: "canada", lat: 52.13, lon: -106.67 }, // Saskatoon
  { slug: "nelson", name: "Nelson", countryCode: "CA", country: "canada", lat: 53.98, lon: -97.83 }, // Norway House
  { slug: "churchill", name: "Churchill", countryCode: "CA", country: "canada", lat: 58.77, lon: -94.17 }, // Churchill
  { slug: "athabasca", name: "Athabasca", countryCode: "CA", country: "canada", lat: 56.73, lon: -111.38 }, // Fort McMurray
  { slug: "arkansas", name: "Arkansas", countryCode: "US", country: "united-states", lat: 34.75, lon: -92.29 }, // Little Rock
  { slug: "tennessee", name: "Tennessee", countryCode: "US", country: "united-states", lat: 35.05, lon: -85.31 }, // Chattanooga
  { slug: "hudson", name: "Hudson", countryCode: "US", country: "united-states", lat: 42.65, lon: -73.75 }, // Albany
  { slug: "potomac", name: "Potomac", countryCode: "US", country: "united-states", lat: 38.89, lon: -77.04 }, // Washington
  { slug: "delaware", name: "Delaware", countryCode: "US", country: "united-states", lat: 39.95, lon: -75.14 }, // Philadelphia
  { slug: "susquehanna", name: "Susquehanna", countryCode: "US", country: "united-states", lat: 40.27, lon: -76.88 }, // Harrisburg
  { slug: "sacramento", name: "Sacramento", countryCode: "US", country: "united-states", lat: 38.58, lon: -121.50 }, // Sacramento
  { slug: "james", name: "James", countryCode: "US", country: "united-states", lat: 37.53, lon: -77.44 }, // Richmond
  { slug: "willamette", name: "Willamette", countryCode: "US", country: "united-states", lat: 45.52, lon: -122.68 }, // Portland
  { slug: "snake", name: "Snake", countryCode: "US", country: "united-states", lat: 46.42, lon: -117.02 }, // Lewiston
  { slug: "grijalva", name: "Grijalva", countryCode: "MX", country: "mexico", lat: 17.99, lon: -92.93 }, // Villahermosa
  { slug: "usumacinta", name: "Usumacinta", countryCode: "MX", country: "mexico", lat: 17.47, lon: -91.42 }, // Tenosique
  // South America
  { slug: "madeira", name: "Madeira", countryCode: "BR", country: "brazil", lat: -8.76, lon: -63.90 }, // Porto Velho
  { slug: "negro", name: "Negro", countryCode: "BR", country: "brazil", lat: -3.10, lon: -60.02 }, // Manaus
  { slug: "tocantins", name: "Tocantins", countryCode: "BR", country: "brazil", lat: -5.37, lon: -49.13 }, // Marabá
  { slug: "sao-francisco", name: "São Francisco", countryCode: "BR", country: "brazil", lat: -9.41, lon: -40.50 }, // Juazeiro
  { slug: "tapajos", name: "Tapajós", countryCode: "BR", country: "brazil", lat: -2.44, lon: -54.71 }, // Santarém
  { slug: "xingu", name: "Xingu", countryCode: "BR", country: "brazil", lat: -3.20, lon: -52.21 }, // Altamira
  { slug: "purus", name: "Purus", countryCode: "BR", country: "brazil", lat: -7.26, lon: -64.80 }, // Lábrea
  { slug: "araguaia", name: "Araguaia", countryCode: "BR", country: "brazil", lat: -7.19, lon: -48.20 }, // Araguaína
  { slug: "parnaiba", name: "Parnaíba", countryCode: "BR", country: "brazil", lat: -5.09, lon: -42.80 }, // Teresina
  { slug: "jurua", name: "Juruá", countryCode: "BR", country: "brazil", lat: -7.63, lon: -72.67 }, // Cruzeiro do Sul
  { slug: "paraguay", name: "Paraguay", countryCode: "PY", country: "paraguay", lat: -25.28, lon: -57.63 }, // Asunción
  { slug: "ucayali", name: "Ucayali", countryCode: "PE", country: "peru", lat: -8.38, lon: -74.55 }, // Pucallpa
  { slug: "maranon", name: "Marañón", countryCode: "PE", country: "peru", lat: -4.51, lon: -73.58 }, // Nauta
  { slug: "cauca", name: "Cauca", countryCode: "CO", country: "colombia", lat: 3.45, lon: -76.53 }, // Cali
  { slug: "caqueta", name: "Caquetá", countryCode: "CO", country: "colombia", lat: -0.60, lon: -72.41 }, // Araracuara
  { slug: "putumayo", name: "Putumayo", countryCode: "CO", country: "colombia", lat: 0.51, lon: -76.50 }, // Puerto Asís
  { slug: "guaviare", name: "Guaviare", countryCode: "CO", country: "colombia", lat: 2.57, lon: -72.64 }, // San José del Guaviare
  { slug: "essequibo", name: "Essequibo", countryCode: "GY", country: "guyana", lat: 6.40, lon: -58.62 }, // Bartica
  { slug: "beni", name: "Beni", countryCode: "BO", country: "bolivia", lat: -11.01, lon: -66.06 }, // Riberalta
  { slug: "mamore", name: "Mamoré", countryCode: "BO", country: "bolivia", lat: -14.83, lon: -64.90 }, // Trinidad
  { slug: "bio-bio", name: "Bío Bío", countryCode: "CL", country: "chile", lat: -36.83, lon: -73.05 }, // Concepción
  // ── Expansion 6 (Africa, more Europe, Oceania) ───────────────────────────────────────────
  // Africa
  { slug: "zambezi", name: "Zambezi", countryCode: "MZ", country: "mozambique", lat: -16.16, lon: 33.59 }, // Tete
  { slug: "orange", name: "Orange", countryCode: "ZA", country: "south-africa", lat: -28.45, lon: 21.26 }, // Upington
  { slug: "limpopo", name: "Limpopo", countryCode: "MZ", country: "mozambique", lat: -25.05, lon: 33.64 }, // Xai-Xai
  { slug: "senegal", name: "Senegal", countryCode: "SN", country: "senegal", lat: 16.02, lon: -16.50 }, // Saint-Louis
  { slug: "blue-nile", name: "Blue Nile", countryCode: "SD", country: "sudan", lat: 15.60, lon: 32.53 }, // Khartoum
  { slug: "white-nile", name: "White Nile", countryCode: "SD", country: "sudan", lat: 13.17, lon: 32.66 }, // Kosti
  { slug: "chari", name: "Chari", countryCode: "TD", country: "chad", lat: 12.11, lon: 15.03 }, // N'Djamena
  { slug: "ubangi", name: "Ubangi", countryCode: "CF", country: "central-african-republic", lat: 4.36, lon: 18.56 }, // Bangui
  { slug: "kasai", name: "Kasai", countryCode: "CD", country: "dr-congo", lat: -4.33, lon: 20.58 }, // Ilebo
  { slug: "gambia", name: "Gambia", countryCode: "GM", country: "gambia", lat: 13.55, lon: -14.77 }, // Georgetown
  { slug: "sanaga", name: "Sanaga", countryCode: "CM", country: "cameroon", lat: 3.80, lon: 10.13 }, // Edéa
  { slug: "ogooue", name: "Ogooué", countryCode: "GA", country: "gabon", lat: -0.70, lon: 10.24 }, // Lambaréné
  { slug: "rufiji", name: "Rufiji", countryCode: "TZ", country: "tanzania", lat: -8.02, lon: 38.77 }, // Utete
  { slug: "tana", name: "Tana", countryCode: "KE", country: "kenya", lat: -0.45, lon: 39.64 }, // Garissa
  { slug: "juba", name: "Juba", countryCode: "SO", country: "somalia", lat: 0.07, lon: 42.75 }, // Jamaame
  { slug: "shabelle", name: "Shabelle", countryCode: "SO", country: "somalia", lat: 4.74, lon: 45.20 }, // Beledweyne
  { slug: "okavango", name: "Okavango", countryCode: "BW", country: "botswana", lat: -19.98, lon: 23.42 }, // Maun
  { slug: "cross", name: "Cross", countryCode: "NG", country: "nigeria", lat: 4.96, lon: 8.32 }, // Calabar
  { slug: "benue", name: "Benue", countryCode: "NG", country: "nigeria", lat: 7.73, lon: 8.53 }, // Makurdi
  { slug: "vaal", name: "Vaal", countryCode: "ZA", country: "south-africa", lat: -26.67, lon: 27.93 }, // Vereeniging
  // More Europe
  { slug: "saone", name: "Saône", countryCode: "FR", country: "france", lat: 46.78, lon: 4.85 }, // Chalon-sur-Saône
  { slug: "isere", name: "Isère", countryCode: "FR", country: "france", lat: 45.19, lon: 5.72 }, // Grenoble
  { slug: "marne", name: "Marne", countryCode: "FR", country: "france", lat: 49.04, lon: 3.96 }, // Épernay
  { slug: "clyde", name: "Clyde", countryCode: "GB", country: "united-kingdom", lat: 55.86, lon: -4.25 }, // Glasgow
  { slug: "mersey", name: "Mersey", countryCode: "GB", country: "united-kingdom", lat: 53.41, lon: -2.99 }, // Liverpool
  { slug: "tyne", name: "Tyne", countryCode: "GB", country: "united-kingdom", lat: 54.97, lon: -1.61 }, // Newcastle
  { slug: "tay", name: "Tay", countryCode: "GB", country: "united-kingdom", lat: 56.40, lon: -3.43 }, // Perth
  { slug: "liffey", name: "Liffey", countryCode: "IE", country: "ireland", lat: 53.35, lon: -6.26 }, // Dublin
  { slug: "prut", name: "Prut", countryCode: "RO", country: "romania", lat: 47.20, lon: 27.80 }, // Ungheni
  { slug: "siret", name: "Siret", countryCode: "RO", country: "romania", lat: 46.57, lon: 26.91 }, // Bacău
  { slug: "mures", name: "Mureș", countryCode: "RO", country: "romania", lat: 46.18, lon: 21.31 }, // Arad
  { slug: "vardar", name: "Vardar", countryCode: "MK", country: "north-macedonia", lat: 41.99, lon: 21.43 }, // Skopje
  { slug: "neretva", name: "Neretva", countryCode: "BA", country: "bosnia-and-herzegovina", lat: 43.34, lon: 17.81 }, // Mostar
  { slug: "bug", name: "Bug", countryCode: "PL", country: "poland", lat: 52.59, lon: 21.46 }, // Wyszków
  { slug: "dalalven", name: "Dalälven", countryCode: "SE", country: "sweden", lat: 60.15, lon: 16.20 }, // Avesta
  { slug: "torne", name: "Torne", countryCode: "SE", country: "sweden", lat: 65.84, lon: 24.13 }, // Haparanda
  { slug: "kymijoki", name: "Kymijoki", countryCode: "FI", country: "finland", lat: 60.47, lon: 26.94 }, // Kotka
  { slug: "otra", name: "Otra", countryCode: "NO", country: "norway", lat: 58.15, lon: 8.00 }, // Kristiansand
  // Oceania
  { slug: "darling", name: "Darling", countryCode: "AU", country: "australia", lat: -30.09, lon: 145.94 }, // Bourke
  { slug: "waikato", name: "Waikato", countryCode: "NZ", country: "new-zealand", lat: -37.79, lon: 175.28 }, // Hamilton
  // ── Expansion 7 (Western Europe — Germany + France) ──────────────────────────────────────
  // Germany
  { slug: "fulda", name: "Fulda", countryCode: "DE", country: "germany", lat: 51.32, lon: 9.50 }, // Kassel
  { slug: "werra", name: "Werra", countryCode: "DE", country: "germany", lat: 51.19, lon: 10.05 }, // Eschwege
  { slug: "aller", name: "Aller", countryCode: "DE", country: "germany", lat: 52.92, lon: 9.23 }, // Verden
  { slug: "leine", name: "Leine", countryCode: "DE", country: "germany", lat: 52.37, lon: 9.74 }, // Hanover
  { slug: "ems", name: "Ems", countryCode: "DE", country: "germany", lat: 52.69, lon: 7.29 }, // Meppen
  { slug: "nahe", name: "Nahe", countryCode: "DE", country: "germany", lat: 49.97, lon: 7.90 }, // Bingen
  { slug: "regnitz", name: "Regnitz", countryCode: "DE", country: "germany", lat: 49.89, lon: 10.89 }, // Bamberg
  { slug: "iller", name: "Iller", countryCode: "DE", country: "germany", lat: 48.40, lon: 9.99 }, // Ulm
  { slug: "wupper", name: "Wupper", countryCode: "DE", country: "germany", lat: 51.26, lon: 7.18 }, // Wuppertal
  { slug: "lippe", name: "Lippe", countryCode: "DE", country: "germany", lat: 51.66, lon: 6.62 }, // Wesel
  { slug: "saar", name: "Saar", countryCode: "DE", country: "germany", lat: 49.23, lon: 6.99 }, // Saarbrücken
  { slug: "neisse", name: "Neisse", countryCode: "DE", country: "germany", lat: 51.15, lon: 14.99 }, // Görlitz
  { slug: "mulde", name: "Mulde", countryCode: "DE", country: "germany", lat: 51.83, lon: 12.24 }, // Dessau
  { slug: "unstrut", name: "Unstrut", countryCode: "DE", country: "germany", lat: 51.15, lon: 11.81 }, // Naumburg
  { slug: "altmuehl", name: "Altmühl", countryCode: "DE", country: "germany", lat: 48.92, lon: 11.87 }, // Kelheim
  { slug: "naab", name: "Naab", countryCode: "DE", country: "germany", lat: 49.33, lon: 12.11 }, // Schwandorf
  { slug: "sieg", name: "Sieg", countryCode: "DE", country: "germany", lat: 50.80, lon: 7.20 }, // Siegburg
  // France
  { slug: "somme", name: "Somme", countryCode: "FR", country: "france", lat: 49.90, lon: 2.30 }, // Amiens
  { slug: "oise", name: "Oise", countryCode: "FR", country: "france", lat: 49.42, lon: 2.82 }, // Compiègne
  { slug: "aisne", name: "Aisne", countryCode: "FR", country: "france", lat: 49.38, lon: 3.32 }, // Soissons
  { slug: "yonne", name: "Yonne", countryCode: "FR", country: "france", lat: 47.80, lon: 3.57 }, // Auxerre
  { slug: "allier", name: "Allier", countryCode: "FR", country: "france", lat: 46.57, lon: 3.33 }, // Moulins
  { slug: "cher", name: "Cher", countryCode: "FR", country: "france", lat: 47.22, lon: 2.07 }, // Vierzon
  { slug: "vienne", name: "Vienne", countryCode: "FR", country: "france", lat: 45.83, lon: 1.26 }, // Limoges
  { slug: "charente", name: "Charente", countryCode: "FR", country: "france", lat: 45.65, lon: 0.16 }, // Angoulême
  { slug: "adour", name: "Adour", countryCode: "FR", country: "france", lat: 43.49, lon: -1.47 }, // Bayonne
  { slug: "var", name: "Var", countryCode: "FR", country: "france", lat: 43.66, lon: 7.20 }, // Nice
  { slug: "durance", name: "Durance", countryCode: "FR", country: "france", lat: 43.84, lon: 5.04 }, // Cavaillon
  { slug: "lot", name: "Lot", countryCode: "FR", country: "france", lat: 44.45, lon: 1.44 }, // Cahors
  { slug: "tarn", name: "Tarn", countryCode: "FR", country: "france", lat: 44.02, lon: 1.35 }, // Montauban
  { slug: "aude", name: "Aude", countryCode: "FR", country: "france", lat: 43.21, lon: 2.35 }, // Carcassonne
  { slug: "meurthe", name: "Meurthe", countryCode: "FR", country: "france", lat: 48.69, lon: 6.18 }, // Nancy
  { slug: "doubs", name: "Doubs", countryCode: "FR", country: "france", lat: 47.24, lon: 6.02 }, // Besançon
  { slug: "herault", name: "Hérault", countryCode: "FR", country: "france", lat: 43.31, lon: 3.47 }, // Agde
  // ── Expansion 8 (Western Europe — Italy, Iberia, UK/Ireland, Benelux, Alpine) ─────────────
  // Italy
  { slug: "ticino", name: "Ticino", countryCode: "IT", country: "italy", lat: 45.19, lon: 9.16 }, // Pavia
  { slug: "adda", name: "Adda", countryCode: "IT", country: "italy", lat: 45.31, lon: 9.50 }, // Lodi
  { slug: "piave", name: "Piave", countryCode: "IT", country: "italy", lat: 46.14, lon: 12.22 }, // Belluno
  { slug: "reno", name: "Reno", countryCode: "IT", country: "italy", lat: 44.50, lon: 11.34 }, // Bologna
  { slug: "brenta", name: "Brenta", countryCode: "IT", country: "italy", lat: 45.41, lon: 11.88 }, // Padua
  { slug: "volturno", name: "Volturno", countryCode: "IT", country: "italy", lat: 41.10, lon: 14.21 }, // Capua
  { slug: "oglio", name: "Oglio", countryCode: "IT", country: "italy", lat: 45.22, lon: 10.30 }, // Ostiano
  { slug: "tanaro", name: "Tanaro", countryCode: "IT", country: "italy", lat: 44.91, lon: 8.62 }, // Alessandria
  // Iberia
  { slug: "mino", name: "Miño", countryCode: "ES", country: "spain", lat: 42.34, lon: -7.86 }, // Ourense
  { slug: "segura", name: "Segura", countryCode: "ES", country: "spain", lat: 37.98, lon: -1.13 }, // Murcia
  { slug: "turia", name: "Turia", countryCode: "ES", country: "spain", lat: 39.47, lon: -0.38 }, // Valencia
  { slug: "llobregat", name: "Llobregat", countryCode: "ES", country: "spain", lat: 41.32, lon: 2.10 }, // Barcelona
  { slug: "nervion", name: "Nervión", countryCode: "ES", country: "spain", lat: 43.26, lon: -2.92 }, // Bilbao
  { slug: "jucar", name: "Júcar", countryCode: "ES", country: "spain", lat: 39.16, lon: -0.25 }, // Cullera
  { slug: "mondego", name: "Mondego", countryCode: "PT", country: "portugal", lat: 40.21, lon: -8.43 }, // Coimbra
  { slug: "sado", name: "Sado", countryCode: "PT", country: "portugal", lat: 38.37, lon: -8.51 }, // Alcácer do Sal
  { slug: "lima", name: "Lima", countryCode: "PT", country: "portugal", lat: 41.69, lon: -8.83 }, // Viana do Castelo
  { slug: "vouga", name: "Vouga", countryCode: "PT", country: "portugal", lat: 40.68, lon: -8.55 }, // Aveiro
  // UK & Ireland
  { slug: "great-ouse", name: "Great Ouse", countryCode: "GB", country: "united-kingdom", lat: 52.40, lon: 0.26 }, // Ely
  { slug: "nene", name: "Nene", countryCode: "GB", country: "united-kingdom", lat: 52.57, lon: -0.24 }, // Peterborough
  { slug: "aire", name: "Aire", countryCode: "GB", country: "united-kingdom", lat: 53.80, lon: -1.55 }, // Leeds
  { slug: "ouse-york", name: "Ouse", countryCode: "GB", country: "united-kingdom", lat: 53.96, lon: -1.08 }, // York
  { slug: "wye", name: "Wye", countryCode: "GB", country: "united-kingdom", lat: 52.06, lon: -2.72 }, // Hereford
  { slug: "dee", name: "Dee", countryCode: "GB", country: "united-kingdom", lat: 53.19, lon: -2.89 }, // Chester
  { slug: "forth", name: "Forth", countryCode: "GB", country: "united-kingdom", lat: 56.12, lon: -3.94 }, // Stirling
  { slug: "ribble", name: "Ribble", countryCode: "GB", country: "united-kingdom", lat: 53.76, lon: -2.71 }, // Preston
  { slug: "lee", name: "Lee", countryCode: "IE", country: "ireland", lat: 51.90, lon: -8.47 }, // Cork
  { slug: "suir", name: "Suir", countryCode: "IE", country: "ireland", lat: 52.26, lon: -7.11 }, // Waterford
  // Benelux & Alpine
  { slug: "sambre", name: "Sambre", countryCode: "BE", country: "belgium", lat: 50.41, lon: 4.44 }, // Charleroi
  { slug: "lys", name: "Lys", countryCode: "BE", country: "belgium", lat: 51.05, lon: 3.72 }, // Ghent
  { slug: "vecht", name: "Vecht", countryCode: "NL", country: "netherlands", lat: 52.60, lon: 6.08 }, // Zwolle
  { slug: "thur", name: "Thur", countryCode: "CH", country: "switzerland", lat: 47.56, lon: 8.90 }, // Frauenfeld
  { slug: "sarine", name: "Sarine", countryCode: "CH", country: "switzerland", lat: 46.80, lon: 7.15 }, // Fribourg
  { slug: "salzach", name: "Salzach", countryCode: "AT", country: "austria", lat: 47.80, lon: 13.04 }, // Salzburg
  { slug: "enns", name: "Enns", countryCode: "AT", country: "austria", lat: 48.04, lon: 14.42 }, // Steyr
  { slug: "mur", name: "Mur", countryCode: "AT", country: "austria", lat: 47.07, lon: 15.44 }, // Graz
  // ── Expansion 9 (more United States rivers) ──────────────────────────────────────────────
  { slug: "brazos", name: "Brazos", countryCode: "US", country: "united-states", lat: 31.55, lon: -97.13 }, // Waco
  { slug: "trinity", name: "Trinity", countryCode: "US", country: "united-states", lat: 32.78, lon: -96.80 }, // Dallas
  { slug: "wabash", name: "Wabash", countryCode: "US", country: "united-states", lat: 39.47, lon: -87.41 }, // Terre Haute
  { slug: "illinois", name: "Illinois", countryCode: "US", country: "united-states", lat: 40.69, lon: -89.59 }, // Peoria
  { slug: "cumberland", name: "Cumberland", countryCode: "US", country: "united-states", lat: 36.16, lon: -86.78 }, // Nashville
  { slug: "minnesota", name: "Minnesota", countryCode: "US", country: "united-states", lat: 44.16, lon: -94.00 }, // Mankato
  { slug: "wisconsin", name: "Wisconsin", countryCode: "US", country: "united-states", lat: 43.55, lon: -89.46 }, // Portage
  { slug: "des-moines", name: "Des Moines", countryCode: "US", country: "united-states", lat: 41.59, lon: -93.62 }, // Des Moines
  { slug: "yellowstone", name: "Yellowstone", countryCode: "US", country: "united-states", lat: 45.78, lon: -108.50 }, // Billings
  { slug: "kansas", name: "Kansas", countryCode: "US", country: "united-states", lat: 39.05, lon: -95.68 }, // Topeka
  { slug: "red-river-north", name: "Red River of the North", countryCode: "US", country: "united-states", lat: 46.88, lon: -96.79 }, // Fargo
  { slug: "connecticut", name: "Connecticut", countryCode: "US", country: "united-states", lat: 41.76, lon: -72.67 }, // Hartford
  { slug: "merrimack", name: "Merrimack", countryCode: "US", country: "united-states", lat: 42.99, lon: -71.46 }, // Manchester
  { slug: "allegheny", name: "Allegheny", countryCode: "US", country: "united-states", lat: 40.44, lon: -79.99 }, // Pittsburgh
  { slug: "monongahela", name: "Monongahela", countryCode: "US", country: "united-states", lat: 40.42, lon: -79.99 }, // Pittsburgh
  { slug: "kanawha", name: "Kanawha", countryCode: "US", country: "united-states", lat: 38.35, lon: -81.63 }, // Charleston
  { slug: "savannah", name: "Savannah", countryCode: "US", country: "united-states", lat: 33.47, lon: -81.97 }, // Augusta
  { slug: "chattahoochee", name: "Chattahoochee", countryCode: "US", country: "united-states", lat: 32.46, lon: -84.99 }, // Columbus
  { slug: "alabama", name: "Alabama", countryCode: "US", country: "united-states", lat: 32.38, lon: -86.31 }, // Montgomery
  { slug: "mobile", name: "Mobile", countryCode: "US", country: "united-states", lat: 30.69, lon: -88.04 }, // Mobile
  { slug: "pearl", name: "Pearl", countryCode: "US", country: "united-states", lat: 32.30, lon: -90.18 }, // Jackson
  { slug: "st-johns", name: "St. Johns", countryCode: "US", country: "united-states", lat: 30.33, lon: -81.66 }, // Jacksonville
  { slug: "san-joaquin", name: "San Joaquin", countryCode: "US", country: "united-states", lat: 37.96, lon: -121.29 }, // Stockton
  { slug: "klamath", name: "Klamath", countryCode: "US", country: "united-states", lat: 41.53, lon: -124.04 }, // Klamath
  { slug: "platte", name: "Platte", countryCode: "US", country: "united-states", lat: 41.44, lon: -97.36 }, // Columbus NE
  { slug: "white", name: "White River", countryCode: "US", country: "united-states", lat: 34.29, lon: -91.33 }, // DeWitt AR
  { slug: "red-river-south", name: "Red River", countryCode: "US", country: "united-states", lat: 32.51, lon: -93.75 }, // Shreveport
  { slug: "ouachita", name: "Ouachita", countryCode: "US", country: "united-states", lat: 32.51, lon: -92.12 }, // Monroe
  { slug: "roanoke", name: "Roanoke", countryCode: "US", country: "united-states", lat: 36.42, lon: -77.60 }, // Weldon
  { slug: "cape-fear", name: "Cape Fear", countryCode: "US", country: "united-states", lat: 34.24, lon: -77.95 }, // Wilmington
  // ── Expansion 10 (more Mexico rivers) ────────────────────────────────────────────────────
  { slug: "balsas", name: "Balsas", countryCode: "MX", country: "mexico", lat: 17.93, lon: -99.60 }, // Mezcala
  { slug: "panuco", name: "Pánuco", countryCode: "MX", country: "mexico", lat: 22.22, lon: -97.86 }, // Tampico
  { slug: "lerma", name: "Lerma", countryCode: "MX", country: "mexico", lat: 20.57, lon: -101.19 }, // Salamanca
  { slug: "santiago", name: "Santiago", countryCode: "MX", country: "mexico", lat: 21.81, lon: -105.21 }, // Santiago Ixcuintla
  { slug: "yaqui", name: "Yaqui", countryCode: "MX", country: "mexico", lat: 27.49, lon: -109.93 }, // Ciudad Obregón
  { slug: "fuerte", name: "Fuerte", countryCode: "MX", country: "mexico", lat: 25.79, lon: -108.99 }, // Los Mochis
  { slug: "conchos", name: "Conchos", countryCode: "MX", country: "mexico", lat: 27.68, lon: -105.17 }, // Camargo
  { slug: "culiacan", name: "Culiacán", countryCode: "MX", country: "mexico", lat: 24.80, lon: -107.39 }, // Culiacán
  { slug: "papaloapan", name: "Papaloapan", countryCode: "MX", country: "mexico", lat: 18.09, lon: -96.13 }, // Tuxtepec
  { slug: "coatzacoalcos", name: "Coatzacoalcos", countryCode: "MX", country: "mexico", lat: 18.14, lon: -94.43 }, // Coatzacoalcos
  // ── Expansion 11 (more South America) ────────────────────────────────────────────────────
  // Brazil
  { slug: "paraiba-do-sul", name: "Paraíba do Sul", countryCode: "BR", country: "brazil", lat: -21.75, lon: -41.33 }, // Campos
  { slug: "doce", name: "Doce", countryCode: "BR", country: "brazil", lat: -18.85, lon: -41.95 }, // Governador Valadares
  { slug: "jequitinhonha", name: "Jequitinhonha", countryCode: "BR", country: "brazil", lat: -16.57, lon: -41.50 }, // Itaobim
  { slug: "paranaiba", name: "Paranaíba", countryCode: "BR", country: "brazil", lat: -18.42, lon: -49.22 }, // Itumbiara
  { slug: "paranapanema", name: "Paranapanema", countryCode: "BR", country: "brazil", lat: -22.90, lon: -49.99 }, // Salto Grande
  { slug: "tiete", name: "Tietê", countryCode: "BR", country: "brazil", lat: -22.47, lon: -48.56 }, // Barra Bonita
  { slug: "iguacu", name: "Iguaçu", countryCode: "BR", country: "brazil", lat: -26.23, lon: -51.09 }, // União da Vitória
  { slug: "guapore", name: "Guaporé", countryCode: "BR", country: "brazil", lat: -13.48, lon: -61.05 }, // Pimenteiras
  { slug: "branco", name: "Branco", countryCode: "BR", country: "brazil", lat: 2.82, lon: -60.67 }, // Boa Vista
  { slug: "itajai", name: "Itajaí", countryCode: "BR", country: "brazil", lat: -26.92, lon: -49.07 }, // Blumenau
  { slug: "capibaribe", name: "Capibaribe", countryCode: "BR", country: "brazil", lat: -8.05, lon: -34.90 }, // Recife
  // Peru & Ecuador
  { slug: "huallaga", name: "Huallaga", countryCode: "PE", country: "peru", lat: -5.90, lon: -76.08 }, // Yurimaguas
  { slug: "napo", name: "Napo", countryCode: "PE", country: "peru", lat: -2.49, lon: -73.68 }, // Santa Clotilde
  { slug: "madre-de-dios", name: "Madre de Dios", countryCode: "PE", country: "peru", lat: -12.60, lon: -69.18 }, // Puerto Maldonado
  { slug: "guayas", name: "Guayas", countryCode: "EC", country: "ecuador", lat: -2.19, lon: -79.88 }, // Guayaquil
  { slug: "esmeraldas", name: "Esmeraldas", countryCode: "EC", country: "ecuador", lat: 0.97, lon: -79.65 }, // Esmeraldas
  // Colombia & Venezuela
  { slug: "meta", name: "Meta", countryCode: "CO", country: "colombia", lat: 4.09, lon: -72.96 }, // Puerto López
  { slug: "atrato", name: "Atrato", countryCode: "CO", country: "colombia", lat: 5.69, lon: -76.66 }, // Quibdó
  { slug: "sinu", name: "Sinú", countryCode: "CO", country: "colombia", lat: 8.75, lon: -75.88 }, // Montería
  { slug: "arauca", name: "Arauca", countryCode: "CO", country: "colombia", lat: 7.08, lon: -70.76 }, // Arauca
  { slug: "apure", name: "Apure", countryCode: "VE", country: "venezuela", lat: 7.89, lon: -67.47 }, // San Fernando de Apure
  { slug: "caroni", name: "Caroní", countryCode: "VE", country: "venezuela", lat: 8.35, lon: -62.65 }, // Ciudad Guayana
  // Southern Cone & Guianas
  { slug: "negro", name: "Negro", countryCode: "AR", country: "argentina", lat: -40.81, lon: -63.00 }, // Viedma
  { slug: "maule", name: "Maule", countryCode: "CL", country: "chile", lat: -35.33, lon: -72.41 }, // Constitución
  { slug: "aconcagua", name: "Aconcagua", countryCode: "CL", country: "chile", lat: -32.75, lon: -70.72 }, // San Felipe
  { slug: "corantijn", name: "Corantijn", countryCode: "SR", country: "suriname", lat: 5.94, lon: -56.97 }, // Nieuw Nickerie
  { slug: "suriname-river", name: "Suriname", countryCode: "SR", country: "suriname", lat: 5.85, lon: -55.15 }, // Paramaribo
  { slug: "maroni", name: "Maroni", countryCode: "GF", country: "french-guiana", lat: 5.50, lon: -54.03 }, // Saint-Laurent-du-Maroni
  // ── Expansion 12: world-icon gaps + previously-uncovered countries (GloFAS-validated anchors) ──
  // World icons
  { slug: "colorado", name: "Colorado", countryCode: "US", country: "united-states", lat: 39.06, lon: -108.55 }, // Grand Junction (Grand Canyon river)
  { slug: "rio-grande", name: "Rio Grande", countryCode: "US", country: "united-states", lat: 35.08, lon: -106.65 }, // Albuquerque
  { slug: "jordan", name: "Jordan", countryCode: "JO", country: "jordan", lat: 31.85, lon: 35.52 }, // Jericho
  { slug: "volta", name: "Volta", countryCode: "GH", country: "ghana", lat: 6.10, lon: 0.11 }, // Akuse (below Akosombo)
  { slug: "tarim", name: "Tarim", countryCode: "CN", country: "china", lat: 41.17, lon: 84.28 }, // Alar (Aksu confluence)
  // Japan
  { slug: "tone", name: "Tone", countryCode: "JP", country: "japan", lat: 36.13, lon: 139.70 }, // Kurihashi (Tokyo)
  { slug: "shinano", name: "Shinano", countryCode: "JP", country: "japan", lat: 37.55, lon: 138.87 }, // Nagaoka
  { slug: "ishikari", name: "Ishikari", countryCode: "JP", country: "japan", lat: 43.22, lon: 141.35 }, // Ishikari (Sapporo)
  // Bangladesh (Ganges/Brahmaputra distributaries — world's largest flood delta)
  { slug: "padma", name: "Padma", countryCode: "BD", country: "bangladesh", lat: 23.83, lon: 89.75 }, // Goalando
  { slug: "jamuna", name: "Jamuna", countryCode: "BD", country: "bangladesh", lat: 25.18, lon: 89.67 }, // Bahadurabad
  { slug: "meghna", name: "Meghna", countryCode: "BD", country: "bangladesh", lat: 23.24, lon: 90.64 }, // Chandpur
  // Nepal (Himalayan headwaters)
  { slug: "kosi", name: "Koshi", countryCode: "NP", country: "nepal", lat: 26.87, lon: 87.15 }, // Chatara
  { slug: "gandaki", name: "Gandaki", countryCode: "NP", country: "nepal", lat: 27.70, lon: 84.43 }, // Narayanghat
  { slug: "karnali", name: "Karnali", countryCode: "NP", country: "nepal", lat: 28.64, lon: 81.28 }, // Chisapani
  // Cambodia & Laos (Mekong per-country, like the Danube pattern)
  { slug: "mekong", name: "Mekong", countryCode: "KH", country: "cambodia", lat: 11.57, lon: 104.93 }, // Phnom Penh
  { slug: "tonle-sap", name: "Tonle Sap", countryCode: "KH", country: "cambodia", lat: 12.15, lon: 104.20 }, // Kampong Chhnang
  { slug: "mekong", name: "Mekong", countryCode: "LA", country: "laos", lat: 17.96, lon: 102.61 }, // Vientiane
  // Philippines
  { slug: "cagayan", name: "Cagayan", countryCode: "PH", country: "philippines", lat: 17.61, lon: 121.73 }, // Tuguegarao
  { slug: "mindanao-river", name: "Mindanao", countryCode: "PH", country: "philippines", lat: 7.21, lon: 124.25 }, // Cotabato
  { slug: "agusan", name: "Agusan", countryCode: "PH", country: "philippines", lat: 8.95, lon: 125.53 }, // Butuan
  // Malaysia
  { slug: "rajang", name: "Rajang", countryCode: "MY", country: "malaysia", lat: 2.29, lon: 111.83 }, // Sibu
  { slug: "pahang", name: "Pahang", countryCode: "MY", country: "malaysia", lat: 3.55, lon: 103.20 }, // Pekan
  { slug: "kinabatangan", name: "Kinabatangan", countryCode: "MY", country: "malaysia", lat: 5.55, lon: 118.14 }, // Sandakan
  // Turkey
  { slug: "kizilirmak", name: "Kızılırmak", countryCode: "TR", country: "turkey", lat: 40.98, lon: 34.80 }, // Osmancık
  { slug: "sakarya", name: "Sakarya", countryCode: "TR", country: "turkey", lat: 41.13, lon: 30.62 }, // Karasu
  { slug: "seyhan", name: "Seyhan", countryCode: "TR", country: "turkey", lat: 36.99, lon: 35.32 }, // Adana
  // Morocco
  { slug: "sebou", name: "Sebou", countryCode: "MA", country: "morocco", lat: 34.26, lon: -6.58 }, // Kenitra
  { slug: "oum-er-rbia", name: "Oum Er-Rbia", countryCode: "MA", country: "morocco", lat: 33.30, lon: -8.34 }, // Azemmour
  // Algeria
  { slug: "chelif", name: "Chelif", countryCode: "DZ", country: "algeria", lat: 36.02, lon: 0.14 }, // Chlef
  // Syria (Euphrates per-country)
  { slug: "euphrates", name: "Euphrates", countryCode: "SY", country: "syria", lat: 35.34, lon: 40.14 }, // Deir ez-Zor
  // Angola
  { slug: "kwanza", name: "Kwanza", countryCode: "AO", country: "angola", lat: -9.30, lon: 14.50 }, // Dondo
  // Namibia
  { slug: "cunene", name: "Cunene", countryCode: "NA", country: "namibia", lat: -17.40, lon: 14.20 }, // Ruacana
  // Zambia (Zambezi per-country + Kafue)
  { slug: "zambezi", name: "Zambezi", countryCode: "ZM", country: "zambia", lat: -17.92, lon: 25.86 }, // Victoria Falls (Livingstone)
  { slug: "kafue", name: "Kafue", countryCode: "ZM", country: "zambia", lat: -15.77, lon: 28.19 }, // Kafue
];

const BY_KEY = new Map(RIVERS.map((r) => [`${r.country}/${r.slug}`, r]));

/**
 * A resolved curated river. Still a `City` — every consumer that takes a place keeps working —
 * PLUS the curated country slug its route is built from.
 *
 * That field used to be dropped on the floor, and dropping it is why the page could not rebuild its
 * own URL and fell back to echoing the request path: `/flood-risk/Turkey/Sakarya` answered 200 with
 * a mixed-case self-canonical and 70 hreflang entries aimed at it (measured 2026-08-29). Deriving
 * the slug from `countryCode` instead is not an option — for 4 of the 96 river countries and 9 of
 * the 385 entries the hand-written slug differs from countrySlugFromCode() (TR "turkey" vs
 * "turkiye", MM "myanmar" vs "myanmar-burma", CD "dr-congo" vs "congo-kinshasa", BA
 * "bosnia-and-herzegovina" vs "bosnia-herzegovina"), and the hand-written one is what riverPaths()
 * ships in the sitemap.
 */
export interface RiverPlace extends City {
  /** RiverEntry.country — the country segment of the river's canonical URL. */
  countrySlugOverride: string;
}

/** Resolve a /flood-risk|/river-weather/<country>/<river> slug to a river "place" (a City whose
 *  name is the river's name, anchored at its gauge). Returns null when the slug is not a named
 *  river, so the route falls through to the generic city resolver. Pop is set above the index
 *  threshold so the page is indexable when it carries real discharge.
 *
 *  The lookup is case-insensitive, so the CANONICAL pair must come from the register (see
 *  `countrySlugOverride`), never from the segments the visitor happened to send. Feed the result to
 *  riverViewPath() in lib/seo/view-path. */
export function resolveRiverPlace(slug: string[]): RiverPlace | null {
  if (slug.length !== 2) return null;
  const r = BY_KEY.get(`${slug[0].toLowerCase()}/${slug[1].toLowerCase()}`);
  if (!r) return null;
  return { name: r.name, countryCode: r.countryCode, lat: r.lat, lon: r.lon, pop: 500_000, slug: r.slug, countrySlugOverride: r.country };
}

/** All named-river paths for a view ("flood-risk" | "river-weather"), for the sitemap. */
export function riverPaths(view: "flood-risk" | "river-weather"): string[] {
  return RIVERS.map((r) => `/${view}/${r.country}/${r.slug}`);
}

// English river name per slug (danube's two entries share a name), for the exonym fallback.
const EN_RIVER_NAME = new Map(RIVERS.map((r) => [r.slug, r.name]));

/** The river's name in the page language — the established exonym (Rhein, Donau, Themse, Nil,
 *  湄公河 …) from river-names-locales, falling back to the English name. `lang` "en" always
 *  returns the English form. */
export function localizedRiverName(slug: string, lang: PageLang): string {
  if (lang !== "en") {
    const localized = RIVER_NAMES[lang]?.[slug];
    if (localized) return localized;
  }
  return EN_RIVER_NAME.get(slug) ?? slug;
}
