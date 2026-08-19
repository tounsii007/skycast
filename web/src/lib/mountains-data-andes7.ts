// Andes depth — iteration 19: the volcanoes of Ecuador — the Avenue of the Volcanoes
// around the already-cored Chimborazo and Cotopaxi: the twin Illinizas, active Sangay
// and Reventador, the Pichinchas above Quito, and the inter-Andean cones (Cotacachi,
// Imbabura, Corazón, Rumiñahui). Chimborazo, Cotopaxi, Cayambe, Antisana, El Altar and
// Tungurahua are already in the dataset. Web-knowledge curated and validated (real
// names, plausible summit coordinates/elevations, unique slugs, deduped). No blurb by
// design; native NAME localization for the nine non-Latin scripts is in mountains-l10n.ts.
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_ANDES7: Mountain[] = [
  // ---- The high volcanoes ----
  { name: "Illiniza Sur", slug: "illiniza-sur", lat: -0.6600, lon: -78.7100, summitM: 5248, prominenceM: 800, valleyM: 2900, range: "Andes", country: "Ecuador", countryCode: "EC", continent: "South America", tier: 1, aliases: ["iliniza-sur"], blurb: "The glaciated southern twin of the Illinizas, a serious ice climb within reach of Quito." },
  { name: "Illiniza Norte", slug: "illiniza-norte", lat: -0.6500, lon: -78.7100, summitM: 5126, prominenceM: 400, valleyM: 2900, range: "Andes", country: "Ecuador", countryCode: "EC", continent: "South America", tier: 1, aliases: ["iliniza-norte"], blurb: "The rocky, ice-free northern twin of the Illinizas, a rugged scramble within reach of Quito." },
  { name: "Sangay", slug: "sangay", lat: -2.0050, lon: -78.3410, summitM: 5230, prominenceM: 1600, valleyM: 1500, range: "Andes", country: "Ecuador", countryCode: "EC", continent: "South America", tier: 2, blurb: "One of the most continuously active volcanoes on Earth, smouldering deep in the Ecuadorean Andes." },
  { name: "Carihuairazo", slug: "carihuairazo", lat: -1.4000, lon: -78.7500, summitM: 5018, prominenceM: 700, valleyM: 3400, range: "Andes", country: "Ecuador", countryCode: "EC", continent: "South America", tier: 1, blurb: "A jagged remnant of a collapsed volcano beside Chimborazo, its ridges torn and glacier-hung." },
  { name: "Sara Urco", slug: "sara-urco", lat: -0.2000, lon: -78.0000, summitM: 4676, prominenceM: 900, valleyM: 3000, range: "Andes", country: "Ecuador", countryCode: "EC", continent: "South America", tier: 1, blurb: "In the wild páramo beside Antisana, Sara Urco is a remote peak of Ecuador's eastern cordillera." },

  // ---- The Pichinchas (above Quito) ----
  { name: "Guagua Pichincha", slug: "guagua-pichincha", lat: -0.1710, lon: -78.6000, summitM: 4784, prominenceM: 1600, valleyM: 2850, range: "Andes", country: "Ecuador", countryCode: "EC", continent: "South America", tier: 2, aliases: ["pichincha"], blurb: "An active volcano looming right above Quito, whose 1999 eruption blanketed the capital in ash." },
  { name: "Rucu Pichincha", slug: "rucu-pichincha", lat: -0.1700, lon: -78.5300, summitM: 4696, prominenceM: 500, valleyM: 2850, range: "Andes", country: "Ecuador", countryCode: "EC", continent: "South America", tier: 1, blurb: "Reached from Quito by a soaring cable car, Rucu Pichincha is one of the twin summits of Pichincha above the city." },
  { name: "Atacazo", slug: "atacazo", lat: -0.3500, lon: -78.6200, summitM: 4463, prominenceM: 900, valleyM: 2850, range: "Andes", country: "Ecuador", countryCode: "EC", continent: "South America", tier: 1, blurb: "A weathered volcano just southwest of Quito, an easy escape into the high Andes." },

  // ---- The Cotopaxi ring ----
  { name: "Sincholagua", slug: "sincholagua", lat: -0.5300, lon: -78.3700, summitM: 4873, prominenceM: 900, valleyM: 3000, range: "Andes", country: "Ecuador", countryCode: "EC", continent: "South America", tier: 1, blurb: "An eroded old volcano near Cotopaxi, a jagged summit rising from the Andean páramo." },
  { name: "Rumiñahui", slug: "ruminahui", lat: -0.6600, lon: -78.4300, summitM: 4721, prominenceM: 700, valleyM: 3000, range: "Andes", country: "Ecuador", countryCode: "EC", continent: "South America", tier: 1, blurb: "An eroded volcano in Cotopaxi National Park, named for the Inca general who fought the conquistadors." },
  { name: "Corazón", slug: "corazon", lat: -0.5400, lon: -78.6600, summitM: 4790, prominenceM: 900, valleyM: 3000, range: "Andes", country: "Ecuador", countryCode: "EC", continent: "South America", tier: 1, blurb: "An extinct volcano of the western cordillera near Quito, among the first Ecuadorian summits ever climbed." },
  { name: "Pasochoa", slug: "pasochoa", lat: -0.4700, lon: -78.4800, summitM: 4200, prominenceM: 600, valleyM: 3000, range: "Andes", country: "Ecuador", countryCode: "EC", continent: "South America", tier: 1, blurb: "An extinct volcano with a broken horseshoe crater, sheltering a cloud-forest reserve near Quito." },
  { name: "Quilotoa", slug: "quilotoa", lat: -0.8580, lon: -78.9000, summitM: 3914, prominenceM: 700, valleyM: 3000, range: "Andes", country: "Ecuador", countryCode: "EC", continent: "South America", tier: 1, blurb: "A volcano famed for the turquoise lake filling its crater, one of the great sights of the Ecuadorian Andes." },
  { name: "Reventador", slug: "reventador", lat: -0.0780, lon: -77.6560, summitM: 3562, prominenceM: 1300, valleyM: 1000, range: "Andes", country: "Ecuador", countryCode: "EC", continent: "South America", tier: 1, blurb: "The Exploder, one of Ecuador's most restless volcanoes, smoking above the eastern rainforest." },

  // ---- The northern inter-Andean cones ----
  { name: "Cotacachi", slug: "cotacachi", lat: 0.3600, lon: -78.3400, summitM: 4944, prominenceM: 1600, valleyM: 2400, range: "Andes", country: "Ecuador", countryCode: "EC", continent: "South America", tier: 1, blurb: "An extinct Ecuadorean volcano rising above the deep blue crater lake of Cuicocha." },
  { name: "Imbabura", slug: "imbabura", lat: 0.2600, lon: -78.1800, summitM: 4621, prominenceM: 1700, valleyM: 2200, range: "Andes", country: "Ecuador", countryCode: "EC", continent: "South America", tier: 1, blurb: "A dormant Ecuadorean volcano revered in local legend as Taita Imbabura, father of the northern highlands." },
  { name: "Fuya Fuya", slug: "fuya-fuya", lat: 0.1300, lon: -78.2800, summitM: 4263, prominenceM: 500, valleyM: 3000, range: "Andes", country: "Ecuador", countryCode: "EC", continent: "South America", tier: 1, blurb: "A gentle green volcano above the Mojanda lakes near Otavalo, a favourite acclimatization hike." },
  { name: "Chiles", slug: "chiles", lat: 0.8200, lon: -77.9400, summitM: 4723, prominenceM: 1200, valleyM: 3000, range: "Andes", country: "Ecuador", countryCode: "EC", alsoCountryCodes: ["CO"], continent: "South America", tier: 1, blurb: "A volcano on the Ecuador-Colombia border, its flanks warmed by hot springs on the high páramo." },
];
