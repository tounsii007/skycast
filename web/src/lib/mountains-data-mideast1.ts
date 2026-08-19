// World-ranges depth — iteration 24: the mountains of Iran — the Alborz around the
// already-cored Damavand (Alam-Kuh, Takht-e Suleyman, Tochal above Tehran), the
// north-western volcano Sabalan, the Zagros spine (Dena, Zard-Kuh, Oshtorankuh) and
// the ranges of the east and south-east (Hazaran, Taftan, Shirkuh, Binalud). Web-
// knowledge curated and validated (real names, plausible summit coordinates/elevations,
// unique slugs, deduped). No blurb by design; native NAME localization for the nine
// non-Latin scripts is in mountains-l10n.ts.
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_MIDEAST1: Mountain[] = [
  // ---- The Alborz ----
  { name: "Alam-Kuh", slug: "alam-kuh", lat: 36.4000, lon: 51.1000, summitM: 4850, prominenceM: 1000, valleyM: 2200, range: "Alborz", country: "Iran", countryCode: "IR", continent: "Asia", tier: 2, aliases: ["alam-kooh"], blurb: "Iran's second-highest summit, a granite wall in the Alborz beloved by the country's climbers." },
  { name: "Takht-e Suleyman", slug: "takht-e-suleyman", lat: 36.4200, lon: 51.0000, summitM: 4659, prominenceM: 700, valleyM: 2200, range: "Alborz", country: "Iran", countryCode: "IR", continent: "Asia", tier: 1, blurb: "A great glaciated peak deep in the Takht-e Suleyman massif of the central Alborz." },
  { name: "Khaleno", slug: "khaleno", lat: 36.0000, lon: 51.3000, summitM: 4375, prominenceM: 600, valleyM: 2200, range: "Alborz", country: "Iran", countryCode: "IR", continent: "Asia", tier: 1, blurb: "Khaleno sits within the Takht-e Suleyman massif, in the central Alborz of northern Iran." },
  { name: "Azad Kuh", slug: "azad-kuh", lat: 36.1000, lon: 51.3000, summitM: 4355, prominenceM: 600, valleyM: 2200, range: "Alborz", country: "Iran", countryCode: "IR", continent: "Asia", tier: 1, blurb: "A pyramidal landmark above the Haraz valley, Azad Kuh punctuates the central Alborz." },
  { name: "Sialan", slug: "sialan", lat: 36.5000, lon: 50.7000, summitM: 4175, prominenceM: 900, valleyM: 2000, range: "Alborz", country: "Iran", countryCode: "IR", continent: "Asia", tier: 1, blurb: "Sialan overlooks the Caspian forests of northern Iran, in the central Alborz." },
  { name: "Tochal", slug: "tochal", lat: 35.8800, lon: 51.4000, summitM: 3964, prominenceM: 700, valleyM: 1500, range: "Alborz", country: "Iran", countryCode: "IR", continent: "Asia", tier: 1, blurb: "The mountain rising directly above Tehran, reached from the city by a long cable car." },

  // ---- The north-western volcanoes ----
  { name: "Sabalan", slug: "sabalan", lat: 38.3000, lon: 47.8300, summitM: 4811, prominenceM: 3296, valleyM: 1500, range: "Sabalan", country: "Iran", countryCode: "IR", continent: "Asia", tier: 2, aliases: ["savalan"], blurb: "A dormant Iranian volcano cradling a jewel-like crater lake, long revered in local tradition." },
  { name: "Sahand", slug: "sahand", lat: 37.7500, lon: 46.4300, summitM: 3707, prominenceM: 2000, valleyM: 1400, range: "Sahand", country: "Iran", countryCode: "IR", continent: "Asia", tier: 1, blurb: "A broad dormant volcano near Tabriz, its many peaks and meadows crowning northwestern Iran." },

  // ---- The Zagros ----
  { name: "Dena", slug: "dena", lat: 30.9000, lon: 51.4400, summitM: 4409, prominenceM: 2100, valleyM: 1500, range: "Zagros", country: "Iran", countryCode: "IR", continent: "Asia", tier: 1, aliases: ["qash-mastan"], blurb: "The highest massif of the Zagros, a long snowbound ridge running through the heart of Iran." },
  { name: "Zard-Kuh", slug: "zard-kuh", lat: 32.3600, lon: 50.1100, summitM: 4221, prominenceM: 1600, valleyM: 1800, range: "Zagros", country: "Iran", countryCode: "IR", continent: "Asia", tier: 1, blurb: "A great massif of the central Zagros whose snows feed Iran's mightiest rivers." },
  { name: "Oshtorankuh", slug: "oshtorankuh", lat: 33.3000, lon: 49.4000, summitM: 4150, prominenceM: 1500, valleyM: 1600, range: "Zagros", country: "Iran", countryCode: "IR", continent: "Asia", tier: 1, blurb: "A jagged high massif of the central Zagros in Lorestan, its name meaning the Mountain of the Camels." },
  { name: "Kuh-e Bul", slug: "kuh-e-bul", lat: 30.7000, lon: 52.0000, summitM: 4135, prominenceM: 1300, valleyM: 1800, range: "Zagros", country: "Iran", countryCode: "IR", continent: "Asia", tier: 1, blurb: "A high grassland summit of the Zagros Mountains in southern Iran, in the Dena region." },

  // ---- The eastern & south-eastern ranges ----
  { name: "Hazaran", slug: "hazaran", lat: 29.4200, lon: 57.3000, summitM: 4501, prominenceM: 2400, valleyM: 1800, range: "Kerman", country: "Iran", countryCode: "IR", continent: "Asia", tier: 1, blurb: "The highest peak of southeastern Iran, a snow-dusted crown above the deserts of Kerman." },
  { name: "Lalehzar", slug: "lalehzar", lat: 29.5000, lon: 56.8000, summitM: 4374, prominenceM: 1400, valleyM: 1800, range: "Kerman", country: "Iran", countryCode: "IR", continent: "Asia", tier: 1, blurb: "Towering over the deserts of Kerman, Lalehzar is one of the highest peaks of southeastern Iran." },
  { name: "Shirkuh", slug: "shirkuh", lat: 31.6300, lon: 54.0500, summitM: 4075, prominenceM: 2000, valleyM: 1500, range: "Central Iran", country: "Iran", countryCode: "IR", continent: "Asia", tier: 1, blurb: "The highest peak near Yazd, a snow-streaked massif looming over the deserts of central Iran." },
  { name: "Karkas", slug: "karkas", lat: 33.4600, lon: 51.7000, summitM: 3899, prominenceM: 1700, valleyM: 1600, range: "Central Iran", country: "Iran", countryCode: "IR", continent: "Asia", tier: 1, blurb: "A high desert massif of central Iran, its snowy ridge rising between Kashan and Natanz." },
  { name: "Taftan", slug: "taftan", lat: 28.6000, lon: 61.1300, summitM: 4050, prominenceM: 2000, valleyM: 1500, range: "Baluchestan", country: "Iran", countryCode: "IR", continent: "Asia", tier: 1, blurb: "A remote, fuming volcano on the deserts of southeastern Iran, near the Pakistani border." },
  { name: "Binalud", slug: "binalud", lat: 36.5000, lon: 58.9000, summitM: 3211, prominenceM: 1600, valleyM: 1200, range: "Binalud", country: "Iran", countryCode: "IR", continent: "Asia", tier: 1, blurb: "The highest peak of northeastern Iran, standing between the poets' city of Nishapur and holy Mashhad." },
];
