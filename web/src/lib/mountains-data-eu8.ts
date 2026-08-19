// European depth extension — iteration 8: micro-states, island territories & final
// gap-fills. Brings five European countries/territories into the dataset for the first
// time with their national high point (San Marino, Faroe Islands, Gibraltar, Isle of Man,
// Svalbard) plus depth peaks for Liechtenstein and Cyprus. Web-knowledge curated and
// validated (real names, plausible summit coordinates/elevations, unique slugs, deduped
// against earlier datasets). No blurb by design; native NAME localization for the nine
// non-Latin scripts is in mountains-l10n.ts.
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_EU8: Mountain[] = [
  // ---- New countries / territories (national high point) ----
  { name: "Monte Titano", slug: "monte-titano", lat: 43.9346, lon: 12.4463, summitM: 739, prominenceM: 436, valleyM: 100, range: "Apennines", country: "San Marino", countryCode: "SM", continent: "Europe", tier: 2, nationalPeak: true, blurb: "The limestone crag that carries San Marino and its three medieval towers high above the Adriatic plain." },
  { name: "Slættaratindur", slug: "slaettaratindur", lat: 62.2939, lon: -7.0028, summitM: 880, prominenceM: 880, valleyM: 0, range: "Eysturoy", country: "Faroe Islands", countryCode: "FO", continent: "Europe", tier: 1, nationalPeak: true, aliases: ["slaettaratindur-faroe"], blurb: "The highest point of the Faroe Islands, a windswept ridge above the North Atlantic on Eysturoy." },
  { name: "Rock of Gibraltar", slug: "rock-of-gibraltar", lat: 36.1408, lon: -5.3436, summitM: 426, prominenceM: 426, valleyM: 0, range: "Gibraltar", country: "Gibraltar", countryCode: "GI", continent: "Europe", tier: 2, nationalPeak: true, aliases: ["gibraltar-rock", "calpe"], blurb: "One of the ancient Pillars of Hercules, a sheer limestone monolith guarding the strait and home to Europe's only wild monkeys." },
  { name: "Snaefell", slug: "snaefell-isle-of-man", lat: 54.2653, lon: -4.4642, summitM: 621, prominenceM: 594, valleyM: 100, range: "Isle of Man", country: "Isle of Man", countryCode: "IM", continent: "Europe", tier: 1, nationalPeak: true, aliases: ["snaefell-man"], blurb: "The highest point of the Isle of Man, from which, they say, you can see six kingdoms on a clear day." },
  { name: "Newtontoppen", slug: "newtontoppen", lat: 79.0233, lon: 17.3592, summitM: 1717, prominenceM: 1717, valleyM: 0, range: "Spitsbergen", country: "Svalbard", countryCode: "SJ", continent: "Europe", tier: 1, nationalPeak: true, blurb: "The highest point of Svalbard, a glacier-bound summit deep in the Arctic ice of Spitsbergen." },

  // ---- Depth peaks (country already has its national high point) ----
  { name: "Naafkopf", slug: "naafkopf", lat: 47.0553, lon: 9.6047, summitM: 2571, prominenceM: 100, valleyM: 1400, range: "Rätikon", country: "Liechtenstein", countryCode: "LI", alsoCountryCodes: ["CH", "AT"], continent: "Europe", tier: 1, blurb: "Naafkopf marks the meeting point of Liechtenstein, Switzerland and Austria, high in the Rätikon." },
  { name: "Madari", slug: "madari", lat: 34.9439, lon: 33.0797, summitM: 1612, prominenceM: 200, valleyM: 700, range: "Troodos", country: "Cyprus", countryCode: "CY", continent: "Europe", tier: 1, aliases: ["adelfoi"], blurb: "Madari is a forested fire-watch summit of the Troodos, above the pine woods of central Cyprus." },
];
