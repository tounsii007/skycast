// European depth extension — iteration 2: the Nordic countries (Norway, Sweden,
// Finland, Iceland). Famous fells, glaciers and volcanoes — web-knowledge curated and
// validated (real names, plausible summit coordinates/elevations, unique slugs, deduped
// against the core + extra datasets). No blurb by design; native NAME localization for
// the nine non-Latin scripts is in mountains-l10n.ts. No nationalPeak (each of these
// countries already has its high point in an earlier dataset).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_EU2: Mountain[] = [
  // ---- Norway ----
  { name: "Glittertind", slug: "glittertind", lat: 61.6517, lon: 8.5558, summitM: 2452, prominenceM: 445, valleyM: 1150, range: "Jotunheimen", country: "Norway", countryCode: "NO", continent: "Europe", tier: 2, blurb: "A glacier-capped giant of the Jotunheimen, long Norway's highest until its ice crown melted below Galdhøpiggen." },
  { name: "Store Skagastølstind", slug: "store-skagastolstind", lat: 61.4728, lon: 7.8817, summitM: 2405, prominenceM: 887, valleyM: 1000, range: "Jotunheimen", country: "Norway", countryCode: "NO", continent: "Europe", tier: 1, aliases: ["storen"], blurb: "Known as Storen, the sharp spire of the Hurrungane is Norway's third-highest peak and its most storied climb." },
  { name: "Snøhetta", slug: "snohetta", lat: 62.3247, lon: 9.2694, summitM: 2286, prominenceM: 1675, valleyM: 900, range: "Dovrefjell", country: "Norway", countryCode: "NO", continent: "Europe", tier: 2, aliases: ["snoehetta"], blurb: "The proud peak of the Dovrefjell, long a symbol of Norway and home to wild musk oxen." },
  { name: "Gaustatoppen", slug: "gaustatoppen", lat: 59.8508, lon: 8.6553, summitM: 1883, prominenceM: 1013, valleyM: 500, range: "Telemark", country: "Norway", countryCode: "NO", continent: "Europe", tier: 2, blurb: "A famous Telemark viewpoint from which, on a clear day, one can see a sixth of all Norway." },
  { name: "Falketind", slug: "falketind", lat: 61.3811, lon: 7.9861, summitM: 2062, prominenceM: 377, valleyM: 1050, range: "Jotunheimen", country: "Norway", countryCode: "NO", continent: "Europe", tier: 1, blurb: "Above the Falk glacier in western Jotunheimen, Falketind was one of the earliest Norwegian summits ever climbed." },
  { name: "Trolltindene", slug: "trolltindene", lat: 62.5017, lon: 7.7500, summitM: 1788, prominenceM: 780, valleyM: 60, range: "Romsdal Alps", country: "Norway", countryCode: "NO", continent: "Europe", tier: 2, aliases: ["trolltinder"], blurb: "The jagged Troll Peaks above the Romsdal, home to the Troll Wall, Europe's tallest vertical rock face." },

  // ---- Sweden ----
  { name: "Sarektjåkkå", slug: "sarektjakka", lat: 67.4139, lon: 17.7597, summitM: 2089, prominenceM: 620, valleyM: 500, range: "Scandinavian Mountains", country: "Sweden", countryCode: "SE", continent: "Europe", tier: 1, aliases: ["sarektjakko"], blurb: "Deep in the wilderness of Sarek National Park, Sarektjåkkå is one of the highest peaks in Sweden." },
  { name: "Kaskasatjåkka", slug: "kaskasatjakka", lat: 67.9236, lon: 18.4200, summitM: 2076, prominenceM: 100, valleyM: 700, range: "Scandinavian Mountains", country: "Sweden", countryCode: "SE", continent: "Europe", tier: 1, blurb: "In Swedish Lapland, glaciated Kaskasatjåkka lies close to Kebnekaise, Sweden's highest mountain." },
  { name: "Helagsfjället", slug: "helagsfjallet", lat: 62.9219, lon: 12.4500, summitM: 1797, prominenceM: 807, valleyM: 700, range: "Scandinavian Mountains", country: "Sweden", countryCode: "SE", continent: "Europe", tier: 1, aliases: ["helags"], blurb: "Carrying the country's southernmost glacier, Helagsfjället is the highest mountain in Sweden south of the Arctic Circle." },
  { name: "Åreskutan", slug: "areskutan", lat: 63.4258, lon: 13.1000, summitM: 1420, prominenceM: 800, valleyM: 380, range: "Scandinavian Mountains", country: "Sweden", countryCode: "SE", continent: "Europe", tier: 1, blurb: "The mountain above the resort of Åre, one of Sweden's most popular ski destinations." },

  // ---- Finland ----
  { name: "Saana", slug: "saana", lat: 69.0417, lon: 20.8500, summitM: 1029, prominenceM: 550, valleyM: 480, range: "Scandinavian Mountains", country: "Finland", countryCode: "FI", continent: "Europe", tier: 1, blurb: "A sacred fell rising over Kilpisjärvi in the far northwest arm of Finnish Lapland." },
  { name: "Ylläs", slug: "yllas", lat: 67.5606, lon: 24.2400, summitM: 719, prominenceM: 400, valleyM: 250, range: "Fell Lapland", country: "Finland", countryCode: "FI", continent: "Europe", tier: 1, aliases: ["yllastunturi"], blurb: "A gently rounded fell of Finnish Lapland and one of the country's most popular ski resorts." },
  { name: "Pallastunturi", slug: "pallastunturi", lat: 68.0800, lon: 24.0500, summitM: 809, prominenceM: 350, valleyM: 300, range: "Fell Lapland", country: "Finland", countryCode: "FI", continent: "Europe", tier: 1, aliases: ["taivaskero"], blurb: "A chain of fells in Finnish Lapland, cradling one of the country's oldest national parks." },

  // ---- Iceland ----
  { name: "Hekla", slug: "hekla", lat: 63.9925, lon: -19.6600, summitM: 1491, prominenceM: 800, valleyM: 200, range: "Iceland volcanic zone", country: "Iceland", countryCode: "IS", continent: "Europe", tier: 2, blurb: "One of Iceland's most active volcanoes, feared in the Middle Ages as a gateway to Hell." },
  { name: "Eyjafjallajökull", slug: "eyjafjallajokull", lat: 63.6300, lon: -19.6200, summitM: 1651, prominenceM: 1000, valleyM: 50, range: "Iceland volcanic zone", country: "Iceland", countryCode: "IS", continent: "Europe", tier: 2, aliases: ["eyjafjallajoekull"], blurb: "The ice-covered Icelandic volcano whose 2010 eruption grounded air travel across Europe." },
  { name: "Snæfellsjökull", slug: "snaefellsjokull", lat: 64.8000, lon: -23.7800, summitM: 1446, prominenceM: 1446, valleyM: 20, range: "Snæfellsnes", country: "Iceland", countryCode: "IS", continent: "Europe", tier: 2, aliases: ["snaefellsjoekull"], blurb: "The glacier-capped volcano of Snæfellsnes, Jules Verne's gateway to the centre of the Earth." },
  { name: "Herðubreið", slug: "herdubreid", lat: 65.1783, lon: -16.3400, summitM: 1682, prominenceM: 1060, valleyM: 350, range: "Iceland highlands", country: "Iceland", countryCode: "IS", continent: "Europe", tier: 1, aliases: ["herdubreid-iceland"], blurb: "The Queen of Icelandic Mountains, a majestic flat-topped volcano rising alone from the northern desert." },
];
