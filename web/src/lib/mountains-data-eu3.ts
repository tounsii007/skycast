// European depth extension — iteration 3: Iberia & the Pyrenees (Spain, Portugal,
// Andorra, French Pyrenees). Picos de Europa, Pyrenean giants, island high points and
// famous Catalan/Occitan peaks — web-knowledge curated and validated (real names,
// plausible summit coordinates/elevations, unique slugs, deduped against earlier
// datasets). No blurb by design; native NAME localization for the nine non-Latin scripts
// is in mountains-l10n.ts. Portugal had no national high point in the dataset — Ponta do
// Pico (Azores, 2351 m) is its true highest point and is flagged nationalPeak here.
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_EU3: Mountain[] = [
  // ---- Spain (mainland + islands) ----
  { name: "Torre de Cerredo", slug: "torre-de-cerredo", lat: 43.1897, lon: -4.8517, summitM: 2650, prominenceM: 1936, valleyM: 300, range: "Picos de Europa", country: "Spain", countryCode: "ES", continent: "Europe", tier: 1, blurb: "The highest summit of the Picos de Europa, a limestone tower deep in northern Spain." },
  { name: "Posets", slug: "posets", lat: 42.6597, lon: 0.4283, summitM: 3375, prominenceM: 1109, valleyM: 1500, range: "Pyrenees", country: "Spain", countryCode: "ES", continent: "Europe", tier: 1, aliases: ["pico-posets", "llardana"], blurb: "A glaciated summit at the heart of the Posets-Maladeta park, Posets is the second-highest peak of the Pyrenees." },
  { name: "Peñalara", slug: "penalara", lat: 40.8506, lon: -3.9583, summitM: 2428, prominenceM: 855, valleyM: 1200, range: "Sierra de Guadarrama", country: "Spain", countryCode: "ES", continent: "Europe", tier: 1, aliases: ["penyalara"], blurb: "Its glacial cirques within easy reach of Madrid, Peñalara is the highest peak of the Sierra de Guadarrama." },
  { name: "Moncayo", slug: "moncayo", lat: 41.7897, lon: -1.8367, summitM: 2314, prominenceM: 1610, valleyM: 700, range: "Sistema Ibérico", country: "Spain", countryCode: "ES", continent: "Europe", tier: 1, blurb: "The highest peak of the Iberian System, a lone giant on the border of Aragón and Castile." },
  { name: "Puig Major", slug: "puig-major", lat: 39.8092, lon: 2.7883, summitM: 1445, prominenceM: 1400, valleyM: 100, range: "Serra de Tramuntana", country: "Spain", countryCode: "ES", continent: "Europe", tier: 1, blurb: "Beneath its landmark radar dome, Puig Major is the highest point of Mallorca, high on the Serra de Tramuntana." },
  { name: "Peña Vieja", slug: "pena-vieja", lat: 43.1758, lon: -4.8014, summitM: 2617, prominenceM: 300, valleyM: 900, range: "Picos de Europa", country: "Spain", countryCode: "ES", continent: "Europe", tier: 1, blurb: "Peña Vieja stands above the Fuente De cable car, a popular peak of the central Picos de Europa." },

  // ---- Portugal ----
  { name: "Ponta do Pico", slug: "ponta-do-pico", lat: 38.4686, lon: -28.3986, summitM: 2351, prominenceM: 2351, valleyM: 0, range: "Azores", country: "Portugal", countryCode: "PT", continent: "Europe", tier: 2, nationalPeak: true, aliases: ["montanha-do-pico", "mount-pico"], blurb: "Portugal's highest summit, a classic volcanic cone rising sheer from the Atlantic on the island of Pico." },
  { name: "Fóia", slug: "foia", lat: 37.3175, lon: -8.6000, summitM: 902, prominenceM: 767, valleyM: 200, range: "Serra de Monchique", country: "Portugal", countryCode: "PT", continent: "Europe", tier: 1, blurb: "Above the hills of Monchique, Fóia is the breezy highest point of the Algarve." },
  { name: "Pico da Vara", slug: "pico-da-vara", lat: 37.8069, lon: -25.2072, summitM: 1103, prominenceM: 1103, valleyM: 100, range: "São Miguel", country: "Portugal", countryCode: "PT", continent: "Europe", tier: 1, blurb: "Home to the rare Azores bullfinch, Pico da Vara is the highest point of São Miguel." },

  // ---- Andorra ----
  { name: "Pic de l'Estanyó", slug: "pic-de-lestanyo", lat: 42.6003, lon: 1.5711, summitM: 2915, prominenceM: 415, valleyM: 1400, range: "Pyrenees", country: "Andorra", countryCode: "AD", continent: "Europe", tier: 1, blurb: "Pic de l'Estanyó rises above the Ordino valley in the high eastern Pyrenees of Andorra." },
  { name: "Pic dels Pessons", slug: "pic-dels-pessons", lat: 42.5344, lon: 1.7061, summitM: 2865, prominenceM: 300, valleyM: 2050, range: "Pyrenees", country: "Andorra", countryCode: "AD", continent: "Europe", tier: 1, blurb: "Ringed by mountain lakes, Pic dels Pessons rises above the Grandvalira ski slopes in the Andorran Pyrenees." },

  // ---- French Pyrenees ----
  { name: "Pic du Midi de Bigorre", slug: "pic-du-midi-de-bigorre", lat: 42.9369, lon: 0.1411, summitM: 2877, prominenceM: 800, valleyM: 850, range: "Pyrenees", country: "France", countryCode: "FR", continent: "Europe", tier: 2, blurb: "A Pyrenean summit crowned by a historic observatory, with a sweeping view along the whole range." },
  { name: "Pic du Canigou", slug: "pic-du-canigou", lat: 42.5194, lon: 2.4564, summitM: 2784, prominenceM: 1577, valleyM: 500, range: "Pyrenees", country: "France", countryCode: "FR", continent: "Europe", tier: 2, aliases: ["canigou"], blurb: "The sacred mountain of the Catalans, a Pyrenean landmark lit by midsummer bonfires each Sant Joan." },
  { name: "Pic Carlit", slug: "pic-carlit", lat: 42.5706, lon: 1.9339, summitM: 2921, prominenceM: 1140, valleyM: 1600, range: "Pyrenees", country: "France", countryCode: "FR", continent: "Europe", tier: 1, aliases: ["carlit"], blurb: "Ringed by hundreds of glacial lakes above the Cerdagne, Pic Carlit is the highest peak of the eastern French Pyrenees." },
];
