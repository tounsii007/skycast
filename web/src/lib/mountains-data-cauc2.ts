// World-ranges depth — iteration 22: the volcanoes and ranges of Russia beyond the
// Caucasus — the great Kamchatka stratovolcanoes (Klyuchevskaya Sopka, Eurasia's
// highest active volcano, Tolbachik, Kronotsky, Koryaksky, Avachinsky), the Siberian
// Altai (Belukha), the Sayan and Chersky ranges, and the highpoints of the Urals
// (Narodnaya, Manaraga). Web-knowledge curated and validated (real names, plausible
// summit coordinates/elevations, unique slugs, deduped). No blurb by design; native
// NAME localization for the nine non-Latin scripts is in mountains-l10n.ts.
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_CAUC2: Mountain[] = [
  // ---- Kamchatka ----
  { name: "Klyuchevskaya Sopka", slug: "klyuchevskaya-sopka", lat: 56.0560, lon: 160.6420, summitM: 4750, prominenceM: 4649, valleyM: 300, range: "Kamchatka", country: "Russia", countryCode: "RU", continent: "Asia", tier: 2, aliases: ["klyuchevskaya", "kliuchevskoi"], blurb: "Eurasia's highest active volcano, a steep, smoking cone at the fiery heart of Kamchatka." },
  { name: "Kamen", slug: "kamen", lat: 56.0200, lon: 160.6000, summitM: 4585, prominenceM: 800, valleyM: 300, range: "Kamchatka", country: "Russia", countryCode: "RU", continent: "Asia", tier: 1, blurb: "A steep extinct volcano beside the great Klyuchevskaya, among the highest peaks of Kamchatka." },
  { name: "Ushkovsky", slug: "ushkovsky", lat: 56.1100, lon: 160.4700, summitM: 3943, prominenceM: 700, valleyM: 300, range: "Kamchatka", country: "Russia", countryCode: "RU", continent: "Asia", tier: 1, blurb: "A broad glacier-clad volcano of Kamchatka, rising beside the great Klyuchevskaya group." },
  { name: "Tolbachik", slug: "tolbachik", lat: 55.8300, lon: 160.3300, summitM: 3682, prominenceM: 1600, valleyM: 500, range: "Kamchatka", country: "Russia", countryCode: "RU", continent: "Asia", tier: 1, aliases: ["plosky-tolbachik"], blurb: "A Kamchatkan volcano whose vast lava fields are so Mars-like that Soviet rovers were tested there." },
  { name: "Ichinsky", slug: "ichinsky", lat: 55.6800, lon: 157.7300, summitM: 3607, prominenceM: 3050, valleyM: 500, range: "Sredinny Range", country: "Russia", countryCode: "RU", continent: "Asia", tier: 1, blurb: "The highest volcano of Kamchatka's central range, a glacier-mantled peak far from any road." },
  { name: "Kronotsky", slug: "kronotsky", lat: 54.7530, lon: 160.5270, summitM: 3528, prominenceM: 3300, valleyM: 200, range: "Kamchatka", country: "Russia", countryCode: "RU", continent: "Asia", tier: 1, blurb: "A near-perfect volcanic cone above Kronotsky Lake, jewel of Kamchatka's wild nature reserve." },
  { name: "Koryaksky", slug: "koryaksky", lat: 53.3200, lon: 158.7100, summitM: 3456, prominenceM: 3456, valleyM: 300, range: "Kamchatka", country: "Russia", countryCode: "RU", continent: "Asia", tier: 1, blurb: "A steep, active stratovolcano looming over Petropavlovsk on Russia's Kamchatka coast." },
  { name: "Shiveluch", slug: "shiveluch", lat: 56.6530, lon: 161.3600, summitM: 3283, prominenceM: 2618, valleyM: 200, range: "Kamchatka", country: "Russia", countryCode: "RU", continent: "Asia", tier: 1, blurb: "One of Kamchatka's largest and most restless volcanoes, forever rebuilding its shattered dome." },
  { name: "Avachinsky", slug: "avachinsky", lat: 53.2560, lon: 158.8300, summitM: 2741, prominenceM: 1655, valleyM: 400, range: "Kamchatka", country: "Russia", countryCode: "RU", continent: "Asia", tier: 1, aliases: ["avacha"], blurb: "An active volcano rising close to Petropavlovsk, one of the home volcanoes of Kamchatka." },
  { name: "Mutnovsky", slug: "mutnovsky", lat: 52.4530, lon: 158.1950, summitM: 2322, prominenceM: 1000, valleyM: 500, range: "Kamchatka", country: "Russia", countryCode: "RU", continent: "Asia", tier: 1, blurb: "An active volcano of Kamchatka whose steaming crater and fumaroles draw trekkers near Petropavlovsk." },

  // ---- The Altai & Sayan ----
  { name: "Belukha", slug: "belukha", lat: 49.8070, lon: 86.5910, summitM: 4506, prominenceM: 3342, valleyM: 2000, range: "Altai", country: "Russia", countryCode: "RU", alsoCountryCodes: ["KZ"], continent: "Asia", tier: 2, blurb: "The twin-peaked crown of the Altai, sacred to the peoples of the region and the source of the Katun river." },
  { name: "Maashej-Bash", slug: "maashej-bash", lat: 50.0800, lon: 87.7500, summitM: 4173, prominenceM: 900, valleyM: 2000, range: "Altai", country: "Russia", countryCode: "RU", continent: "Asia", tier: 1, blurb: "Close to the Maashei glacier, Maashej-Bash is a high summit of the North Chuya range in the Russian Altai." },
  { name: "Aktru", slug: "aktru", lat: 50.0500, lon: 87.7000, summitM: 4075, prominenceM: 700, valleyM: 2000, range: "Altai", country: "Russia", countryCode: "RU", continent: "Asia", tier: 1, blurb: "Aktru anchors a cluster of mountaineering camps beside its glaciers in the North Chuya Altai." },
  { name: "Munku-Sardyk", slug: "munku-sardyk", lat: 51.7200, lon: 100.6000, summitM: 3491, prominenceM: 1900, valleyM: 1500, range: "Eastern Sayan", country: "Russia", countryCode: "RU", alsoCountryCodes: ["MN"], continent: "Asia", tier: 1, blurb: "The highest peak of the Sayan Mountains, a glaciated summit on the Russia–Mongolia border near Baikal." },

  // ---- Chersky Range & Transbaikal ----
  { name: "Peak BAM", slug: "peak-bam", lat: 56.1700, lon: 117.7500, summitM: 3072, prominenceM: 1300, valleyM: 900, range: "Kodar", country: "Russia", countryCode: "RU", continent: "Asia", tier: 1, aliases: ["pik-bam"], blurb: "Named for the Baikal-Amur railway below, Peak BAM is the highest of the remote Kodar range in Siberia." },
  { name: "Gora Pobeda", slug: "gora-pobeda", lat: 65.2000, lon: 146.0000, summitM: 3003, prominenceM: 2000, valleyM: 700, range: "Chersky Range", country: "Russia", countryCode: "RU", continent: "Asia", tier: 1, blurb: "The highest peak of the Chersky Range, in the frozen heart of northeastern Siberia." },

  // ---- The Urals ----
  { name: "Narodnaya", slug: "narodnaya", lat: 65.0300, lon: 60.1100, summitM: 1895, prominenceM: 1772, valleyM: 300, range: "Ural Mountains", country: "Russia", countryCode: "RU", continent: "Europe", tier: 1, aliases: ["gora-narodnaya"], blurb: "The highest peak of the Ural Mountains, the modest crown of the range that divides Europe from Asia." },
  { name: "Manaraga", slug: "manaraga", lat: 65.0300, lon: 59.7700, summitM: 1662, prominenceM: 500, valleyM: 300, range: "Ural Mountains", country: "Russia", countryCode: "RU", continent: "Europe", tier: 1, blurb: "A jagged, many-toothed peak of the Subpolar Urals, long an emblem of the Komi wilderness." },
];
