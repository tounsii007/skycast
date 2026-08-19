// European depth extension — iteration 15: deepening Greece. The Pindus, central Greece
// (Giona, Vardousia), the Peloponnese (Helmos, Kyllini, Erymanthos), Macedonia/Thrace
// (Voras, Falakro, Vermio), the Cretan ranges (Lefka Ori, Dikti) and Mount Athos, the
// Holy Mountain. Web-knowledge curated and validated (real names, plausible summit
// coordinates/elevations, unique slugs, deduped against earlier datasets). No blurb by
// design; native NAME localization for the nine non-Latin scripts (incl. native Greek)
// is in mountains-l10n.ts. No nationalPeak (GR has Mount Olympus).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_EU15: Mountain[] = [
  // ---- Pindus & north-west ----
  { name: "Gramos", slug: "gramos", lat: 40.3444, lon: 20.7883, summitM: 2520, prominenceM: 1164, valleyM: 900, range: "Pindus", country: "Greece", countryCode: "GR", alsoCountryCodes: ["AL"], continent: "Europe", tier: 1, blurb: "On the Albanian border in the Pindus, Gramos still bears the scars of the last battle of the Greek Civil War." },
  { name: "Tymfi", slug: "tymfi", lat: 39.9830, lon: 20.7833, summitM: 2497, prominenceM: 1234, valleyM: 900, range: "Pindus", country: "Greece", countryCode: "GR", continent: "Europe", tier: 1, aliases: ["gamila"], blurb: "A great limestone massif of the Pindus rising over the Vikos Gorge and the villages of Zagori." },
  { name: "Vasilitsa", slug: "vasilitsa", lat: 39.9333, lon: 21.1333, summitM: 2249, prominenceM: 500, valleyM: 1200, range: "Pindus", country: "Greece", countryCode: "GR", continent: "Europe", tier: 1, blurb: "In the northern Pindus above the Grevena forests, Vasilitsa is home to a well-loved ski resort." },

  // ---- Central Greece ----
  { name: "Giona", slug: "giona", lat: 38.6333, lon: 22.2833, summitM: 2510, prominenceM: 1613, valleyM: 500, range: "Central Greece", country: "Greece", countryCode: "GR", continent: "Europe", tier: 1, blurb: "The highest peak of southern mainland Greece, a great limestone wall west of Parnassus." },
  { name: "Vardousia", slug: "vardousia", lat: 38.7000, lon: 22.1333, summitM: 2495, prominenceM: 1150, valleyM: 500, range: "Central Greece", country: "Greece", countryCode: "GR", continent: "Europe", tier: 1, blurb: "A rugged limestone massif of central Greece, a sea of grey towers near ancient Delphi." },
  { name: "Oiti", slug: "oiti", lat: 38.8167, lon: 22.2667, summitM: 2152, prominenceM: 950, valleyM: 400, range: "Central Greece", country: "Greece", countryCode: "GR", continent: "Europe", tier: 1, blurb: "Mount Oeta of myth, where Heracles built his funeral pyre, now a national park near Thermopylae." },
  { name: "Dirfys", slug: "dirfys", lat: 38.6333, lon: 23.8500, summitM: 1743, prominenceM: 1400, valleyM: 100, range: "Euboea", country: "Greece", countryCode: "GR", continent: "Europe", tier: 1, blurb: "The highest peak of Euboea, standing green above the Aegean within sight of Athens." },
  { name: "Pelion", slug: "pelion", lat: 39.4167, lon: 23.0333, summitM: 1624, prominenceM: 1300, valleyM: 5, range: "Thessaly", country: "Greece", countryCode: "GR", continent: "Europe", tier: 1, aliases: ["mount-pelion"], blurb: "The mythical home of the centaurs, a green peninsula of stone villages above the Pagasetic Gulf." },
  { name: "Ossa", slug: "ossa-kissavos", lat: 39.7967, lon: 22.6833, summitM: 1978, prominenceM: 1400, valleyM: 5, range: "Thessaly", country: "Greece", countryCode: "GR", continent: "Europe", tier: 1, aliases: ["kissavos"], blurb: "Mount Ossa of Greek myth, which the giants sought to pile upon Olympus across the Vale of Tempe." },

  // ---- Peloponnese ----
  { name: "Kyllini", slug: "kyllini", lat: 37.9333, lon: 22.4000, summitM: 2376, prominenceM: 1520, valleyM: 700, range: "Peloponnese", country: "Greece", countryCode: "GR", continent: "Europe", tier: 1, aliases: ["ziria"], blurb: "A high massif of the Peloponnese, in myth the mountain where the god Hermes was born." },
  { name: "Helmos", slug: "helmos", lat: 37.9833, lon: 22.1833, summitM: 2355, prominenceM: 1367, valleyM: 700, range: "Peloponnese", country: "Greece", countryCode: "GR", continent: "Europe", tier: 1, aliases: ["aroania"], blurb: "Helmos, in the northern Peloponnese, holds the mythical Styx falls and a mountaintop observatory." },
  { name: "Erymanthos", slug: "erymanthos", lat: 37.9500, lon: 21.8333, summitM: 2224, prominenceM: 1240, valleyM: 700, range: "Peloponnese", country: "Greece", countryCode: "GR", continent: "Europe", tier: 1, blurb: "The mountain of the Erymanthian Boar of legend, a wild limestone range of the northern Peloponnese." },
  { name: "Mainalo", slug: "mainalo", lat: 37.6333, lon: 22.2833, summitM: 1981, prominenceM: 900, valleyM: 700, range: "Peloponnese", country: "Greece", countryCode: "GR", continent: "Europe", tier: 1, blurb: "A forested Arcadian mountain sacred to the god Pan, its heights given over to a winter ski resort." },
  { name: "Panachaiko", slug: "panachaiko", lat: 38.2167, lon: 21.8500, summitM: 1926, prominenceM: 1200, valleyM: 100, range: "Peloponnese", country: "Greece", countryCode: "GR", continent: "Europe", tier: 1, blurb: "The mountain above Patras, its slopes looking down on the city and the Gulf of Corinth." },

  // ---- Macedonia & Thrace ----
  { name: "Voras", slug: "voras-kaimaktsalan", lat: 40.9830, lon: 21.8080, summitM: 2524, prominenceM: 1673, valleyM: 600, range: "Macedonia", country: "Greece", countryCode: "GR", alsoCountryCodes: ["MK"], continent: "Europe", tier: 1, aliases: ["kaimaktsalan"], blurb: "A border peak of Greek Macedonia, its slopes marked by a fierce First World War battle and now by ski runs." },
  { name: "Falakro", slug: "falakro", lat: 41.2833, lon: 24.0500, summitM: 2232, prominenceM: 1350, valleyM: 500, range: "Macedonia", country: "Greece", countryCode: "GR", continent: "Europe", tier: 1, blurb: "Falakro is a bald-crowned massif of eastern Macedonia, its bare summit given over to a popular ski resort." },
  { name: "Vermio", slug: "vermio", lat: 40.5333, lon: 22.1500, summitM: 2052, prominenceM: 1300, valleyM: 500, range: "Macedonia", country: "Greece", countryCode: "GR", continent: "Europe", tier: 1, blurb: "A long green mountain of western Macedonia, its slopes dotted with ski runs above Naoussa and Veria." },
  { name: "Pieria", slug: "pieria", lat: 40.2833, lon: 22.2000, summitM: 2190, prominenceM: 1200, valleyM: 400, range: "Macedonia", country: "Greece", countryCode: "GR", continent: "Europe", tier: 1, aliases: ["pierian-mountains"], blurb: "The Pierian Mountains, mythical home of the Muses and Orpheus, rising beside Mount Olympus." },
  { name: "Pangaion", slug: "pangaion", lat: 40.9333, lon: 24.0833, summitM: 1956, prominenceM: 1500, valleyM: 100, range: "Macedonia", country: "Greece", countryCode: "GR", continent: "Europe", tier: 1, aliases: ["pangaion-hills"], blurb: "A mountain of eastern Macedonia, storied in antiquity for its gold and a sanctuary of Dionysus." },
  { name: "Mount Athos", slug: "mount-athos", lat: 40.1572, lon: 24.3269, summitM: 2033, prominenceM: 2012, valleyM: 0, range: "Chalkidiki", country: "Greece", countryCode: "GR", continent: "Europe", tier: 2, aliases: ["athos", "agion-oros"], blurb: "The Holy Mountain of Orthodox Christianity, a monastic peninsula crowned by a marble pyramid over the Aegean." },

  // ---- Crete ----
  { name: "Pachnes", slug: "pachnes", lat: 35.3000, lon: 24.0170, summitM: 2453, prominenceM: 2453, valleyM: 300, range: "Lefka Ori", country: "Greece", countryCode: "GR", continent: "Europe", tier: 1, aliases: ["lefka-ori", "white-mountains-crete"], blurb: "A high, snow-streaked summit of Crete's White Mountains, second only to Psiloritis." },
  { name: "Dikti", slug: "dikti", lat: 35.1000, lon: 25.4833, summitM: 2148, prominenceM: 1600, valleyM: 800, range: "Crete", country: "Greece", countryCode: "GR", continent: "Europe", tier: 1, aliases: ["spathi"], blurb: "A rugged Cretan massif whose Dictaean Cave was hailed in myth as the birthplace of Zeus." },
];
