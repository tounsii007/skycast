// World-ranges depth — iteration 34: the mountains of Türkiye beyond the cored Ararat,
// Kaçkar, Erciyes, Süphan, Cilo, Aladağlar and Uludağ. The Central and Western Taurus
// (Medetsiz of the Bolkar, Dedegöl, Barla, the Lycian Akdağ, Beydağı and the Tahtalı cable-car
// peak above Antalya), the volcanoes and highlands of the east (Little Ararat, Tendürek, Artos,
// Erek, Mescit, Palandöken, Karacadağ), the Pontic Verçenik near the Kaçkar, and the beloved
// hiking and ski massifs of the north and west (Ilgaz, Köroğlu, Davraz, Honaz, Kaz Dağı, and
// the UNESCO Nemrut of Adıyaman). Web-knowledge curated and validated (real names, plausible
// summit coordinates/elevations, unique slugs, deduped, no second nationalPeak per country).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_TURKEY1: Mountain[] = [
  // ---- Central & Western Taurus ----
  { name: "Medetsiz", slug: "medetsiz", lat: 37.4020, lon: 34.6250, summitM: 3524, prominenceM: 2000, valleyM: 700, range: "Bolkar Mountains", country: "Türkiye", countryCode: "TR", continent: "Asia", tier: 1, aliases: ["bolkar", "mount-medetsiz"], blurb: "The highest summit of the Bolkar Mountains, a stony crown of the central Taurus." },
  { name: "Dedegöl", slug: "dedegol", lat: 37.5500, lon: 31.3500, summitM: 2992, prominenceM: 1700, valleyM: 900, range: "Western Taurus", country: "Türkiye", countryCode: "TR", continent: "Asia", tier: 1, aliases: ["dedegol-dagi"], blurb: "A rugged limestone peak of the western Taurus, high above Türkiye's Lakes Region." },
  { name: "Barla", slug: "barla", lat: 38.0500, lon: 30.6500, summitM: 2799, prominenceM: 1500, valleyM: 900, range: "Western Taurus", country: "Türkiye", countryCode: "TR", continent: "Asia", tier: 1, aliases: ["barla-dagi"], blurb: "A steep peak of the western Taurus, rising abruptly above the shores of Lake Eğirdir." },
  { name: "Akdağ", slug: "akdag-lycia", lat: 36.5000, lon: 29.5500, summitM: 3016, prominenceM: 2200, valleyM: 200, range: "Lycian Taurus", country: "Türkiye", countryCode: "TR", continent: "Asia", tier: 1, aliases: ["lycian-akdag", "akdagi"], blurb: "The White Mountain of the Lycian Taurus, its snowy crest rising over Türkiye's turquoise coast." },
  { name: "Beydağı", slug: "bey-dagi", lat: 36.6000, lon: 30.2800, summitM: 3075, prominenceM: 1400, valleyM: 100, range: "Beydağları", country: "Türkiye", countryCode: "TR", continent: "Asia", tier: 1, aliases: ["kizlar-sivrisi", "beydaglari"] },
  { name: "Tahtalı", slug: "tahtali-dagi", lat: 36.4400, lon: 30.4000, summitM: 2366, prominenceM: 900, valleyM: 5, range: "Beydağları", country: "Türkiye", countryCode: "TR", continent: "Asia", tier: 1, aliases: ["tahtali", "olympos-tahtali"] },

  // ---- Eastern volcanoes & highlands ----
  { name: "Little Ararat", slug: "kucuk-agri", lat: 39.6300, lon: 44.4200, summitM: 3896, prominenceM: 1100, valleyM: 1500, range: "Ararat massif", country: "Türkiye", countryCode: "TR", continent: "Asia", tier: 1, aliases: ["little-ararat", "kucuk-agri-dagi"] },
  { name: "Tendürek", slug: "tendurek", lat: 39.3800, lon: 43.8700, summitM: 3584, prominenceM: 1300, valleyM: 2000, range: "East Anatolia", country: "Türkiye", countryCode: "TR", continent: "Asia", tier: 1, aliases: ["tendurek-dagi"] },
  { name: "Artos", slug: "artos", lat: 38.2800, lon: 43.1500, summitM: 3537, prominenceM: 1600, valleyM: 1650, range: "East Anatolia", country: "Türkiye", countryCode: "TR", continent: "Asia", tier: 1, aliases: ["artos-dagi", "mount-artos"], blurb: "A snow-streaked peak of eastern Anatolia, rising sharply above the blue expanse of Lake Van." },
  { name: "Erek", slug: "erek", lat: 38.4700, lon: 43.5500, summitM: 3204, prominenceM: 1300, valleyM: 1720, range: "East Anatolia", country: "Türkiye", countryCode: "TR", continent: "Asia", tier: 1, aliases: ["erek-dagi", "mount-erek"] },
  { name: "Mescit", slug: "mescit-dagi", lat: 40.3500, lon: 41.4200, summitM: 3239, prominenceM: 1400, valleyM: 1600, range: "Pontic Mountains", country: "Türkiye", countryCode: "TR", continent: "Asia", tier: 1, aliases: ["mescit-daglari"] },
  { name: "Palandöken", slug: "palandoken", lat: 39.8500, lon: 41.2500, summitM: 3271, prominenceM: 1000, valleyM: 1850, range: "East Anatolia", country: "Türkiye", countryCode: "TR", continent: "Asia", tier: 1, aliases: ["palandoken-dagi", "ejder"] },
  { name: "Karacadağ", slug: "karacadag", lat: 37.6700, lon: 39.8300, summitM: 1957, prominenceM: 900, valleyM: 700, range: "East Anatolia", country: "Türkiye", countryCode: "TR", continent: "Asia", tier: 1, aliases: ["karacadag-diyarbakir"] },
  { name: "Nemrut", slug: "nemrut-adiyaman", lat: 37.9800, lon: 38.7410, summitM: 2134, prominenceM: 500, valleyM: 700, range: "Anti-Taurus", country: "Türkiye", countryCode: "TR", continent: "Asia", tier: 2, aliases: ["mount-nemrut-adiyaman", "nemrut-dagi-commagene"], blurb: "The mountain of colossal stone heads, where a Commagene king built his tomb among the gods." },

  // ---- Pontic & northern hiking / ski massifs ----
  { name: "Verçenik", slug: "vercenik", lat: 40.8300, lon: 41.1300, summitM: 3711, prominenceM: 1400, valleyM: 1200, range: "Kaçkar Mountains", country: "Türkiye", countryCode: "TR", continent: "Asia", tier: 1, aliases: ["vercenik-dagi", "kavron"] },
  { name: "Ilgaz", slug: "ilgaz", lat: 41.0600, lon: 33.6300, summitM: 2587, prominenceM: 1500, valleyM: 900, range: "Ilgaz Mountains", country: "Türkiye", countryCode: "TR", continent: "Asia", tier: 1, aliases: ["ilgaz-dagi", "buyuk-hacet"], blurb: "The highest peak of the Ilgaz Mountains, a forested ski summit in the heart of northern Anatolia." },
  { name: "Köroğlu", slug: "koroglu", lat: 40.5500, lon: 32.1500, summitM: 2499, prominenceM: 1300, valleyM: 900, range: "Köroğlu Mountains", country: "Türkiye", countryCode: "TR", continent: "Asia", tier: 1, aliases: ["koroglu-daglari"] },
  { name: "Davraz", slug: "davraz", lat: 37.8500, lon: 30.7500, summitM: 2635, prominenceM: 1200, valleyM: 900, range: "Western Taurus", country: "Türkiye", countryCode: "TR", continent: "Asia", tier: 1, aliases: ["davraz-dagi"] },

  // ---- Aegean & Marmara ----
  { name: "Honaz", slug: "honaz", lat: 37.6800, lon: 29.2700, summitM: 2571, prominenceM: 1800, valleyM: 400, range: "Aegean Taurus", country: "Türkiye", countryCode: "TR", continent: "Asia", tier: 1, aliases: ["honaz-dagi", "cadmus"], blurb: "The highest mountain of western Anatolia, rising green above Denizli and the pools of Pamukkale." },
  { name: "Kaz Dağı", slug: "kaz-dagi", lat: 39.7000, lon: 26.8500, summitM: 1774, prominenceM: 1500, valleyM: 100, range: "Kaz Mountains", country: "Türkiye", countryCode: "TR", continent: "Asia", tier: 1, aliases: ["mount-ida-turkey", "kazdagi"] },
];
