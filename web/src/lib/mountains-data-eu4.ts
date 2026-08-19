// European depth extension — iteration 4: the Balkans (Greece, Bulgaria, Romania,
// Serbia, Croatia, Bosnia & Herzegovina, Montenegro, Albania, North Macedonia). Pindus,
// Rila/Pirin, the Carpathians and the Dinaric giants — web-knowledge curated and
// validated (real names, plausible summit coordinates/elevations, unique slugs, deduped
// against earlier datasets). No blurb by design; native NAME localization for the nine
// non-Latin scripts is in mountains-l10n.ts. North Macedonia had no national high point
// in the dataset — Titov Vrv (2748 m, the highest summit entirely within the country) is
// flagged nationalPeak here; all other countries already have their high point.
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_EU4: Mountain[] = [
  // ---- Greece ----
  { name: "Smolikas", slug: "smolikas", lat: 40.0872, lon: 20.9161, summitM: 2637, prominenceM: 2035, valleyM: 900, range: "Pindus", country: "Greece", countryCode: "GR", continent: "Europe", tier: 1, blurb: "The second-highest mountain in Greece, a vast Pindus peak sheltering an alpine Dragon Lake." },
  { name: "Mount Parnassus", slug: "parnassus", lat: 38.5356, lon: 22.6206, summitM: 2457, prominenceM: 1519, valleyM: 800, range: "Central Greece", country: "Greece", countryCode: "GR", continent: "Europe", tier: 2, aliases: ["parnassos", "liakoura"], blurb: "The mountain of Apollo and the Muses, rising above the ancient sanctuary of Delphi." },
  { name: "Psiloritis", slug: "psiloritis", lat: 35.2281, lon: 24.7728, summitM: 2456, prominenceM: 2456, valleyM: 400, range: "Crete", country: "Greece", countryCode: "GR", continent: "Europe", tier: 2, aliases: ["mount-ida-crete", "timios-stavros"], blurb: "The highest peak of Crete, where legend cradled the infant Zeus in the Idaean Cave." },
  { name: "Taygetus", slug: "taygetus", lat: 37.0764, lon: 22.3583, summitM: 2407, prominenceM: 2344, valleyM: 400, range: "Taygetus", country: "Greece", countryCode: "GR", continent: "Europe", tier: 1, aliases: ["taygetos", "profitis-ilias"], blurb: "The highest peak of the Peloponnese, a rugged ridge that has watched over Sparta since antiquity." },

  // ---- Bulgaria ----
  { name: "Vihren", slug: "vihren", lat: 41.7658, lon: 23.4108, summitM: 2914, prominenceM: 1783, valleyM: 1000, range: "Pirin", country: "Bulgaria", countryCode: "BG", continent: "Europe", tier: 2, blurb: "Bulgaria's second-highest summit, a sharp marble peak crowning the Pirin mountains." },
  { name: "Botev Peak", slug: "botev-peak", lat: 42.7150, lon: 24.9203, summitM: 2376, prominenceM: 1567, valleyM: 500, range: "Balkan Mountains", country: "Bulgaria", countryCode: "BG", continent: "Europe", tier: 1, aliases: ["botev"], blurb: "The highest peak of the Balkan Mountains, the great range that gives the whole peninsula its name." },
  { name: "Cherni Vrah", slug: "cherni-vrah", lat: 42.5628, lon: 23.2814, summitM: 2290, prominenceM: 1231, valleyM: 550, range: "Vitosha", country: "Bulgaria", countryCode: "BG", continent: "Europe", tier: 1, blurb: "Cherni Vrah is the summit of Vitosha, the mountain looming directly above the Bulgarian capital of Sofia." },
  { name: "Malyovitsa", slug: "malyovitsa", lat: 42.1806, lon: 23.3703, summitM: 2729, prominenceM: 300, valleyM: 1700, range: "Rila", country: "Bulgaria", countryCode: "BG", continent: "Europe", tier: 1, blurb: "A cradle of Bulgarian mountaineering, Malyovitsa is a beloved peak of the Rila Mountains above the Malyovitsa valley." },

  // ---- Romania ----
  { name: "Negoiu", slug: "negoiu", lat: 45.5936, lon: 24.5478, summitM: 2535, prominenceM: 320, valleyM: 700, range: "Fagaras Mountains", country: "Romania", countryCode: "RO", continent: "Europe", tier: 1, blurb: "On the great alpine crest of the Făgăraş in the Southern Carpathians, Negoiu is the range's second-highest peak." },
  { name: "Parangul Mare", slug: "parangul-mare", lat: 45.3389, lon: 23.5497, summitM: 2519, prominenceM: 1143, valleyM: 800, range: "Parang Mountains", country: "Romania", countryCode: "RO", continent: "Europe", tier: 1, blurb: "Parangul Mare is the high point of the Parâng, a broad range of the Southern Carpathians." },
  { name: "Omu", slug: "omu-peak", lat: 45.4456, lon: 25.4569, summitM: 2514, prominenceM: 1489, valleyM: 800, range: "Bucegi Mountains", country: "Romania", countryCode: "RO", continent: "Europe", tier: 1, aliases: ["varful-omu"], blurb: "A windswept summit above the Prahova valley, Omu is the highest point of Romania's Bucegi Mountains." },
  { name: "Peleaga", slug: "peleaga", lat: 45.3661, lon: 22.8703, summitM: 2509, prominenceM: 1275, valleyM: 900, range: "Retezat Mountains", country: "Romania", countryCode: "RO", continent: "Europe", tier: 1, blurb: "Peleaga heads the Retezat, a granite range of glacial lakes in the Southern Carpathians." },

  // ---- Serbia ----
  { name: "Pancic Peak", slug: "pancic-peak", lat: 43.2761, lon: 20.8203, summitM: 2017, prominenceM: 1055, valleyM: 900, range: "Kopaonik", country: "Serbia", countryCode: "RS", continent: "Europe", tier: 1, aliases: ["pancicev-vrh", "kopaonik"], blurb: "The summit of Serbia's largest ski resort, Pancic Peak is the highest point of Kopaonik." },
  { name: "Rtanj", slug: "rtanj", lat: 43.7783, lon: 21.8931, summitM: 1565, prominenceM: 1000, valleyM: 300, range: "Carpathian foothills", country: "Serbia", countryCode: "RS", continent: "Europe", tier: 1, aliases: ["siljak"], blurb: "Long wrapped in legends of mystery, Rtanj is a pyramid-shaped mountain of eastern Serbia." },

  // ---- Croatia ----
  { name: "Sveti Jure", slug: "sveti-jure", lat: 43.3181, lon: 17.0525, summitM: 1762, prominenceM: 1250, valleyM: 100, range: "Biokovo", country: "Croatia", countryCode: "HR", continent: "Europe", tier: 1, blurb: "Rising steeply above the Makarska Riviera on the Adriatic, Sveti Jure is the highest peak of the Biokovo range." },
  { name: "Vojak", slug: "vojak", lat: 45.2894, lon: 14.2019, summitM: 1401, prominenceM: 936, valleyM: 100, range: "Ucka", country: "Croatia", countryCode: "HR", continent: "Europe", tier: 1, aliases: ["ucka"], blurb: "Above the Kvarner coast, Vojak tops the Učka range, gazing across the Adriatic to the Alps." },

  // ---- Bosnia and Herzegovina ----
  { name: "Bjelasnica", slug: "bjelasnica", lat: 43.7133, lon: 18.2597, summitM: 2067, prominenceM: 837, valleyM: 900, range: "Dinaric Alps", country: "Bosnia and Herzegovina", countryCode: "BA", continent: "Europe", tier: 1, blurb: "A mountain above Sarajevo that hosted the 1984 Winter Olympics, now a popular ski resort." },
  { name: "Cvrsnica", slug: "cvrsnica", lat: 43.6208, lon: 17.6289, summitM: 2228, prominenceM: 1067, valleyM: 300, range: "Dinaric Alps", country: "Bosnia and Herzegovina", countryCode: "BA", continent: "Europe", tier: 1, aliases: ["plocno"], blurb: "A rugged limestone massif of Herzegovina, rising above the emerald Blidinje plateau." },

  // ---- Montenegro ----
  { name: "Bobotov Kuk", slug: "bobotov-kuk", lat: 43.1231, lon: 19.0311, summitM: 2523, prominenceM: 1521, valleyM: 700, range: "Durmitor", country: "Montenegro", countryCode: "ME", continent: "Europe", tier: 2, blurb: "The rocky crown of Montenegro's Durmitor, one of the country's highest and most striking peaks." },

  // ---- Albania ----
  { name: "Maja Jezerce", slug: "maja-jezerce", lat: 42.4344, lon: 19.8006, summitM: 2694, prominenceM: 2036, valleyM: 700, range: "Accursed Mountains (Prokletije)", country: "Albania", countryCode: "AL", continent: "Europe", tier: 1, aliases: ["jezerca"], blurb: "The highest peak of the Accursed Mountains, a rugged crown above the glacial lakes of the Albanian Alps." },

  // ---- North Macedonia ----
  { name: "Titov Vrv", slug: "titov-vrv", lat: 42.0006, lon: 20.8331, summitM: 2748, prominenceM: 1666, valleyM: 900, range: "Sar Mountains", country: "North Macedonia", countryCode: "MK", continent: "Europe", tier: 2, nationalPeak: true, aliases: ["titov-vrh"], blurb: "The rooftop of North Macedonia, set high on the grassy ridges of the Šar Mountains." },
];
