/**
 * KURATIERTE ORTSBILDER — Prioritaet 1 in der Kette aus §6.
 *
 * "1. bereits kuratiertes/gespeichertes Ortsbild" steht dort vor Pexels, und das ist keine
 * Rangfolge der Bequemlichkeit, sondern der Verantwortung: fuer die zwanzig Orte, die den
 * meisten Verkehr tragen, soll nicht ein Bewertungsautomat entscheiden, welches Foto die Stadt
 * repraesentiert.
 *
 * JEDER EINTRAG IST EIN ANGESEHENES FOTO. Ausgesucht am 21.09.2026 aus der Weltsonde (alle
 * Hauptstaedte, alle Staedte ueber drei Millionen): fuer die Orte, an denen der Automat falsch
 * oder gar nicht waehlte, wurden Commons-Kandidaten als Kontaktbogen angesehen, und Fotograf,
 * Lizenz, Groesse und Adresse stammen aus der Commons-API, nicht aus der Erinnerung. Ein
 * erfundener Eintrag waere eine erfundene Quellenangabe.
 *
 * `provider` bleibt "wikimedia": dann gelten dieselben Breitenstufen im Bildproxy, und die
 * Quellenangabe nennt die tatsaechliche Quelle — "Weathervio" waere fuer ein Commons-Foto
 * falsch. Die Lizenz steht mit dabei; CC BY-SA verlangt ihre Nennung.
 *
 * Bewusst NICHT eingetragen: Guang'an, Xiaogan, Dazhou, Baise — Commons hat dort nur
 * Bahnhoefe, Flughaefen und Schulen. Dort ist der Wetterverlauf die ehrlichere Antwort.
 *
 * `objectPosition` ist der eigentliche Grund, warum es diese Tabelle gibt (§4): das Marburger
 * Schloss steht im oberen Drittel des Bildes, und ein `center` schneidet es in einem
 * 2:1-Rahmen ab. Ein Automat kann das nicht wissen, ein Mensch sieht es sofort.
 */
import type { LocationHeroImage } from "./types";

/** Schluessel: `<cc>:<slug>` — siehe PlaceKey in types.ts. */
export const CURATED_HERO_IMAGES: Record<string, LocationHeroImage> = {
  // Das Kapitol von Osten. Der Automat waehlte "Bellevue, Washington skyline" — der Bundesstaat.
  "us:washington-dc": {
    placeKey: "us:washington-dc",
    provider: "wikimedia",
    providerImageId: "US Capitol east side.JPG",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/9/9f/US_Capitol_east_side.JPG",
    photographer: "Martin Falbisoner",
    photographerUrl: "https://commons.wikimedia.org/wiki/File:US_Capitol_east_side.JPG",
    providerUrl: "https://commons.wikimedia.org/wiki/File:US_Capitol_east_side.JPG",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    width: 4515,
    height: 2397,
    dominantColor: "#6d8bbb",
    objectPosition: "50% 60%",
    queryUsed: "curated",
    title: "US Capitol east side.JPG",
    qualityScore: 1,
    verified: true,
    lastCheckedAt: "2026-09-21T00:00:00.000Z",
    place: "Washington, D.C., United States",
  },

  // Oberstadt mit Schloss von Suedosten. Das Schloss steht im oberen Drittel: 50% 30%.
  "de:marburg": {
    placeKey: "de:marburg",
    provider: "wikimedia",
    providerImageId: "Marburg Oberstadt von SO (cropped).jpg",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/f/fc/Marburg_Oberstadt_von_SO_%28cropped%29.jpg",
    photographer: "Heinrich Stürzl",
    photographerUrl: "https://commons.wikimedia.org/wiki/File:Marburg_Oberstadt_von_SO_(cropped).jpg",
    providerUrl: "https://commons.wikimedia.org/wiki/File:Marburg_Oberstadt_von_SO_(cropped).jpg",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    width: 5184,
    height: 2703,
    dominantColor: "#757778",
    objectPosition: "50% 30%",
    queryUsed: "curated",
    title: "Marburg Oberstadt von SO (cropped).jpg",
    qualityScore: 1,
    verified: true,
    lastCheckedAt: "2026-09-21T00:00:00.000Z",
    place: "Marburg, Germany",
  },

  // Stadtansicht 2024. Der Automat fand nur Veranstaltungsfotos (Tech Meetup) und danach nichts.
  "ps:ramallah": {
    placeKey: "ps:ramallah",
    provider: "wikimedia",
    providerImageId: "Ramallah 2024.jpg",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/6/6d/Ramallah_2024.jpg",
    photographer: "أمين",
    photographerUrl: "https://commons.wikimedia.org/wiki/File:Ramallah_2024.jpg",
    providerUrl: "https://commons.wikimedia.org/wiki/File:Ramallah_2024.jpg",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    width: 12000,
    height: 9000,
    dominantColor: "#7e9299",
    objectPosition: "50% 55%",
    queryUsed: "curated",
    title: "Ramallah 2024.jpg",
    qualityScore: 1,
    verified: true,
    lastCheckedAt: "2026-09-21T00:00:00.000Z",
    place: "Ramallah, Palestine",
  },

  // Die Kathedrale St. Peter und Paul von oben, Weltkulturerbe-Altstadt. Automatisch: ein Zoo-Eingang.
  "sr:paramaribo": {
    placeKey: "sr:paramaribo",
    provider: "wikimedia",
    providerImageId: "View from above of the Sint Peter and Paul Cathedral located in Paramaribo, Suriname.jpg",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/e/e9/View_from_above_of_the_Sint_Peter_and_Paul_Cathedral_located_in_Paramaribo%2C_Suriname.jpg",
    photographer: "Junie609",
    photographerUrl: "https://commons.wikimedia.org/wiki/File:View_from_above_of_the_Sint_Peter_and_Paul_Cathedral_located_in_Paramaribo,_Suriname.jpg",
    providerUrl: "https://commons.wikimedia.org/wiki/File:View_from_above_of_the_Sint_Peter_and_Paul_Cathedral_located_in_Paramaribo,_Suriname.jpg",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    width: 4000,
    height: 3000,
    dominantColor: "#4a433b",
    objectPosition: "50% 45%",
    queryUsed: "curated",
    title: "View from above of the Sint Peter and Paul Cathedral located in Paramaribo, Suriname.jpg",
    qualityScore: 1,
    verified: true,
    lastCheckedAt: "2026-09-21T00:00:00.000Z",
    place: "Paramaribo, Suriname",
  },

  // Stadtansicht im Winter. Automatisch: kein Kandidat ueber der Schwelle.
  "cn:qiqihar": {
    placeKey: "cn:qiqihar",
    provider: "wikimedia",
    providerImageId: "Qiqiharskyline4.JPG",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/7/7f/Qiqiharskyline4.JPG",
    photographer: "NewSpeaks",
    photographerUrl: "https://commons.wikimedia.org/wiki/File:Qiqiharskyline4.JPG",
    providerUrl: "https://commons.wikimedia.org/wiki/File:Qiqiharskyline4.JPG",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    width: 4416,
    height: 3312,
    dominantColor: "#7f7d7b",
    objectPosition: "50% 40%",
    queryUsed: "curated",
    title: "Qiqiharskyline4.JPG",
    qualityScore: 1,
    verified: true,
    lastCheckedAt: "2026-09-21T00:00:00.000Z",
    place: "Qiqihar, China",
  },

  // Karstberg im Nanshan-Park. Automatisch: ein Bahnsteig.
  "cn:guigang": {
    placeKey: "cn:guigang",
    provider: "wikimedia",
    providerImageId: "Nanshan Park Guigang (17).jpg",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/1/14/Nanshan_Park_Guigang_%2817%29.jpg",
    photographer: "STW932",
    photographerUrl: "https://commons.wikimedia.org/wiki/File:Nanshan_Park_Guigang_(17).jpg",
    providerUrl: "https://commons.wikimedia.org/wiki/File:Nanshan_Park_Guigang_(17).jpg",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    width: 4000,
    height: 3000,
    dominantColor: "#768168",
    objectPosition: "50% 40%",
    queryUsed: "curated",
    title: "Nanshan Park Guigang (17).jpg",
    qualityScore: 1,
    verified: true,
    lastCheckedAt: "2026-09-21T00:00:00.000Z",
    place: "Guigang, China",
  },

  // Uferpanorama am Hau-Fluss aus der Luft. Automatisch: kein Kandidat ueber der Schwelle.
  "vn:can-tho": {
    placeKey: "vn:can-tho",
    provider: "wikimedia",
    providerImageId: "Can-tho-tuonglamphotos.jpg",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/c/c4/Can-tho-tuonglamphotos.jpg",
    photographer: "Trantuonglam",
    photographerUrl: "https://commons.wikimedia.org/wiki/User:Trantuonglam",
    providerUrl: "https://commons.wikimedia.org/wiki/File:Can-tho-tuonglamphotos.jpg",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    width: 4000,
    height: 2250,
    dominantColor: "#86897e",
    objectPosition: "50% 50%",
    queryUsed: "curated",
    title: "Can-tho-tuonglamphotos.jpg",
    qualityScore: 1,
    verified: true,
    lastCheckedAt: "2026-09-21T00:00:00.000Z",
    place: "Cần Thơ, Vietnam",
  },

  // Regenwald mit Felskegel bei Oyala — die Hauptstadt entsteht dort gerade; Stadtfotos gibt es auf Commons nicht, nur Baustellen. Automatisch: "Imports - 192 of 449".
  "gq:ciudad-de-la-paz": {
    placeKey: "gq:ciudad-de-la-paz",
    provider: "wikimedia",
    providerImageId: "Dschungel bei Oyala.JPG",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/e/e7/Dschungel_bei_Oyala.JPG",
    photographer: "Mehlauge",
    photographerUrl: "https://commons.wikimedia.org/wiki/File:Dschungel_bei_Oyala.JPG",
    providerUrl: "https://commons.wikimedia.org/wiki/File:Dschungel_bei_Oyala.JPG",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    width: 4000,
    height: 3000,
    dominantColor: "#919183",
    objectPosition: "50% 45%",
    queryUsed: "curated",
    title: "Dschungel bei Oyala.JPG",
    qualityScore: 1,
    verified: true,
    lastCheckedAt: "2026-09-21T00:00:00.000Z",
    place: "Ciudad de la Paz, Equatorial Guinea",
  },
};

/** Das kuratierte Bild eines Ortes, falls eines gepflegt ist. */
/**
 * WEITERE SCHLUESSEL FUER DENSELBEN ORT.
 *
 * Der Schluessel ist `<cc>:<slug>` des Ortsnamens, und der Name kommt in Produktion aus der
 * Ortsdatenbank der Java-api — nicht aus dem lokalen Rueckfall. Nach dem Deploy vom 21.09.2026
 * gemessen: live heisst Marburg "Marburg an der Lahn" (`de:marburg-an-der-lahn`, kanonisch
 * /weather/germany/marburg-an-der-lahn) und Washington D.C. `us:washington`
 * (/weather/united-states/washington). Die kuratierten Bilder standen unter den lokalen
 * Schluesseln und griffen dort nicht; sechs der acht trafen.
 */
const CURATED_ALIASES: Record<string, string> = {
  "de:marburg-an-der-lahn": "de:marburg",
  "us:washington": "us:washington-dc",
};

/** Das kuratierte Bild eines Ortes, falls eines gepflegt ist — auch unter einem Alias-Schluessel. */
export function curatedHero(placeKey: string | undefined): LocationHeroImage | null {
  if (!placeKey) return null;
  return CURATED_HERO_IMAGES[placeKey] ?? CURATED_HERO_IMAGES[CURATED_ALIASES[placeKey] ?? ""] ?? null;
}
