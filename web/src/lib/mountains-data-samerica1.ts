// World-ranges depth — iteration 40: non-Andean South America. Brazil is huge yet had only two
// cored peaks, so its great highland ranges are deepened — the Mantiqueira giants (Pico 31 de
// Março, Pedra da Mina, Pico das Agulhas Negras, Morro do Couto, Pico dos Marins), the Caparaó
// (Pico do Cristal), the Serra dos Órgãos above Rio (Pedra do Sino, Pedra Açu, the iconic Dedo
// de Deus), the Espinhaço (Itambé), southern Brazil's Pico Paraná and the Amazon-border Caburaí.
// Plus the Guiana-Shield tepuis — Venezuela's Auyán-tepui (Angel Falls) and Autana, Guyana's
// Ayanganna and Wokomung — the new French Guiana high point (Bellevue de l'Inini) and Uruguay's
// Cerro de las Ánimas. Web-knowledge curated and validated (real names, plausible coordinates/
// elevations, unique slugs, deduped, one nationalPeak per country).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_SAMERICA1: Mountain[] = [
  // ---- Brazil — Mantiqueira, Caparaó, Serra dos Órgãos, Espinhaço ----
  { name: "Pico 31 de Março", slug: "pico-31-de-marco", lat: 0.9800, lon: -66.0200, summitM: 2974, prominenceM: 400, valleyM: 200, range: "Serra do Imeri", country: "Brazil", countryCode: "BR", continent: "South America", tier: 1, aliases: ["pico-31-marco"] },
  { name: "Pedra da Mina", slug: "pedra-da-mina", lat: -22.4200, lon: -44.8500, summitM: 2798, prominenceM: 1200, valleyM: 900, range: "Mantiqueira", country: "Brazil", countryCode: "BR", continent: "South America", tier: 1, aliases: ["pedra-mina"], blurb: "The highest peak in the state of São Paulo, standing in the wild Mantiqueira highlands." },
  { name: "Pico das Agulhas Negras", slug: "agulhas-negras", lat: -22.3830, lon: -44.6500, summitM: 2791, prominenceM: 700, valleyM: 1100, range: "Mantiqueira", country: "Brazil", countryCode: "BR", continent: "South America", tier: 1, aliases: ["agulhas-negras-itatiaia", "black-needles"] },
  { name: "Pico do Cristal", slug: "pico-do-cristal", lat: -20.4200, lon: -41.8300, summitM: 2770, prominenceM: 600, valleyM: 900, range: "Serra do Caparaó", country: "Brazil", countryCode: "BR", continent: "South America", tier: 1, aliases: ["cristal-caparao"] },
  { name: "Morro do Couto", slug: "morro-do-couto", lat: -22.3600, lon: -44.6800, summitM: 2680, prominenceM: 300, valleyM: 1100, range: "Mantiqueira", country: "Brazil", countryCode: "BR", continent: "South America", tier: 1, aliases: ["morro-couto"] },
  { name: "Pico dos Marins", slug: "pico-dos-marins", lat: -22.4800, lon: -45.1300, summitM: 2420, prominenceM: 900, valleyM: 900, range: "Mantiqueira", country: "Brazil", countryCode: "BR", continent: "South America", tier: 1, aliases: ["marins"] },
  { name: "Pedra do Sino", slug: "pedra-do-sino", lat: -22.4700, lon: -43.0000, summitM: 2263, prominenceM: 900, valleyM: 100, range: "Serra dos Órgãos", country: "Brazil", countryCode: "BR", continent: "South America", tier: 1, aliases: ["pedra-sino-teresopolis"] },
  { name: "Pedra Açu", slug: "pedra-acu", lat: -22.3500, lon: -42.5500, summitM: 2232, prominenceM: 700, valleyM: 200, range: "Serra dos Órgãos", country: "Brazil", countryCode: "BR", continent: "South America", tier: 1, aliases: ["pedra-assu"] },
  { name: "Pico do Itambé", slug: "pico-do-itambe", lat: -18.4000, lon: -43.3300, summitM: 2062, prominenceM: 900, valleyM: 900, range: "Espinhaço", country: "Brazil", countryCode: "BR", continent: "South America", tier: 1, aliases: ["itambe"] },
  { name: "Pico Paraná", slug: "pico-parana", lat: -25.2500, lon: -48.8500, summitM: 1877, prominenceM: 1000, valleyM: 300, range: "Serra do Mar", country: "Brazil", countryCode: "BR", continent: "South America", tier: 1, aliases: ["parana-peak"] },
  { name: "Dedo de Deus", slug: "dedo-de-deus", lat: -22.4830, lon: -43.0200, summitM: 1692, prominenceM: 300, valleyM: 100, range: "Serra dos Órgãos", country: "Brazil", countryCode: "BR", continent: "South America", tier: 2, aliases: ["gods-finger"], blurb: "God's Finger, a slender granite spire pointing skyward above the Serra dos Órgãos near Rio." },
  { name: "Monte Caburaí", slug: "monte-caburai", lat: 5.2000, lon: -60.1800, summitM: 1465, prominenceM: 500, valleyM: 400, range: "Serra de Pacaraima", country: "Brazil", countryCode: "BR", continent: "South America", tier: 1, aliases: ["caburai"] },

  // ---- Guiana Shield tepuis ----
  { name: "Auyán-tepui", slug: "auyan-tepui", lat: 5.9200, lon: -62.5300, summitM: 2450, prominenceM: 1600, valleyM: 400, range: "Guiana Highlands", country: "Venezuela", countryCode: "VE", continent: "South America", tier: 1, aliases: ["auyantepui", "angel-falls-tepui"], blurb: "The vast tabletop mountain from which Angel Falls, the tallest waterfall on Earth, plunges into the jungle." },
  { name: "Cerro Autana", slug: "cerro-autana", lat: 4.7500, lon: -67.4300, summitM: 1300, prominenceM: 700, valleyM: 200, range: "Guiana Highlands", country: "Venezuela", countryCode: "VE", continent: "South America", tier: 2, aliases: ["autana", "tepui-autana"], blurb: "A sacred tepui of the Amazon, revered by the Piaroa as the Tree of Life and pierced by a vast cave." },
  { name: "Mount Ayanganna", slug: "mount-ayanganna", lat: 5.3900, lon: -59.9500, summitM: 2042, prominenceM: 1600, valleyM: 500, range: "Guiana Highlands", country: "Guyana", countryCode: "GY", continent: "South America", tier: 1, aliases: ["ayanganna"], blurb: "A remote table mountain deep in the rainforest of Guyana, rising sheer from the Pakaraima highlands." },
  { name: "Mount Wokomung", slug: "mount-wokomung", lat: 5.0500, lon: -59.8300, summitM: 1680, prominenceM: 1000, valleyM: 500, range: "Guiana Highlands", country: "Guyana", countryCode: "GY", continent: "South America", tier: 1, aliases: ["wokomung"] },
  { name: "Bellevue de l'Inini", slug: "bellevue-inini", lat: 3.6200, lon: -53.7500, summitM: 851, prominenceM: 500, valleyM: 100, range: "Guiana Highlands", country: "French Guiana", countryCode: "GF", continent: "South America", tier: 1, nationalPeak: true, aliases: ["bellevue-de-linini"], blurb: "The highest point of French Guiana, buried in the untouched rainforest of the Amazon interior." },

  // ---- Uruguay ----
  { name: "Cerro de las Ánimas", slug: "cerro-de-las-animas", lat: -34.7500, lon: -55.3000, summitM: 501, prominenceM: 350, valleyM: 50, range: "Sierra de las Ánimas", country: "Uruguay", countryCode: "UY", continent: "South America", tier: 1, aliases: ["cerro-animas"] },
];
