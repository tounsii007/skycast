// High Asia depth — iteration 12: the last High-Asia gaps — Bhutan's sacred giants
// (Jomolhari, Masang Gang, Jitchu Drake) behind the already-cored Gangkhar Puensum,
// the Hindu Kush of Chitral & Afghanistan (Tirich Mir — its highest — Istor-o-Nal,
// Saraghrar, Shakhawr) around the already-cored Noshaq, and the Mongolian Altai &
// Khangai (Khüiten Peak — Mongolia's highest — Munkh Khairkhan, Otgontenger). Web-
// knowledge curated and validated (real names, plausible summit coordinates/elevations,
// unique slugs, deduped). No blurb by design; native NAME localization for the nine
// non-Latin scripts is in mountains-l10n.ts.
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_ASIA12: Mountain[] = [
  // ---- Bhutan ----
  { name: "Jomolhari", slug: "jomolhari", lat: 27.8272, lon: 89.2703, summitM: 7326, prominenceM: 2077, valleyM: 4000, range: "Himalaya", country: "Bhutan", countryCode: "BT", alsoCountryCodes: ["CN"], continent: "Asia", tier: 2, aliases: ["chomolhari"], blurb: "A holy Himalayan peak on the Bhutan–Tibet border, revered as the bride of Kangchenjunga." },
  { name: "Masang Gang", slug: "masang-gang", lat: 28.0600, lon: 90.1500, summitM: 7194, prominenceM: 1300, valleyM: 3800, range: "Himalaya", country: "Bhutan", countryCode: "BT", continent: "Asia", tier: 1 },
  { name: "Jitchu Drake", slug: "jitchu-drake", lat: 27.9000, lon: 89.3000, summitM: 6714, prominenceM: 700, valleyM: 4000, range: "Himalaya", country: "Bhutan", countryCode: "BT", continent: "Asia", tier: 1 },
  { name: "Tserim Kang", slug: "tserim-kang", lat: 27.9500, lon: 89.3200, summitM: 7024, prominenceM: 700, valleyM: 4000, range: "Himalaya", country: "Bhutan", countryCode: "BT", continent: "Asia", tier: 1 },
  { name: "Zongophu Kang", slug: "zongophu-kang", lat: 28.1000, lon: 90.3000, summitM: 7060, prominenceM: 700, valleyM: 3900, range: "Himalaya", country: "Bhutan", countryCode: "BT", continent: "Asia", tier: 1, aliases: ["table-mountain-bhutan"] },
  { name: "Liankang Kangri", slug: "liankang-kangri", lat: 28.0600, lon: 90.4700, summitM: 7535, prominenceM: 550, valleyM: 4000, range: "Himalaya", country: "China", countryCode: "CN", alsoCountryCodes: ["BT"], continent: "Asia", tier: 1, aliases: ["gangkhar-puensum-north"] },

  // ---- Hindu Kush (Chitral & Afghanistan) ----
  { name: "Tirich Mir", slug: "tirich-mir", lat: 36.2553, lon: 71.8414, summitM: 7708, prominenceM: 3910, valleyM: 1500, range: "Hindu Kush", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 2, blurb: "The crowning summit of the Hindu Kush, towering over the valleys of Chitral in northern Pakistan." },
  { name: "Istor-o-Nal", slug: "istor-o-nal", lat: 36.3800, lon: 71.9000, summitM: 7403, prominenceM: 1040, valleyM: 2500, range: "Hindu Kush", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 1 },
  { name: "Saraghrar", slug: "saraghrar", lat: 36.5500, lon: 72.1000, summitM: 7338, prominenceM: 1900, valleyM: 2500, range: "Hindu Kush", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 1 },
  { name: "Buni Zom", slug: "buni-zom", lat: 36.2000, lon: 72.3000, summitM: 6551, prominenceM: 2100, valleyM: 2500, range: "Hindu Kush", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 1, blurb: "The highest peak of the Hindu Raj, a glacier-clad giant in the mountains of Chitral." },
  { name: "Shakhawr", slug: "shakhawr", lat: 36.4200, lon: 71.7500, summitM: 7116, prominenceM: 660, valleyM: 3000, range: "Hindu Kush", country: "Afghanistan", countryCode: "AF", alsoCountryCodes: ["PK"], continent: "Asia", tier: 1 },
  { name: "Lunkho e Dosare", slug: "lunkho-e-dosare", lat: 36.4500, lon: 71.7000, summitM: 6901, prominenceM: 900, valleyM: 3000, range: "Hindu Kush", country: "Afghanistan", countryCode: "AF", alsoCountryCodes: ["PK"], continent: "Asia", tier: 1 },
  { name: "Kohe Urgunt", slug: "kohe-urgunt", lat: 36.4000, lon: 71.6000, summitM: 7038, prominenceM: 900, valleyM: 3000, range: "Hindu Kush", country: "Afghanistan", countryCode: "AF", alsoCountryCodes: ["PK"], continent: "Asia", tier: 1 },
  { name: "Koh-e Bandaka", slug: "koh-e-bandaka", lat: 36.5000, lon: 71.3000, summitM: 6843, prominenceM: 1900, valleyM: 3000, range: "Hindu Kush", country: "Afghanistan", countryCode: "AF", continent: "Asia", tier: 1 },

  // ---- Mongolian Altai & Khangai ----
  { name: "Khüiten Peak", slug: "khuiten-peak", lat: 49.1700, lon: 87.8200, summitM: 4374, prominenceM: 1800, valleyM: 2500, range: "Altai", country: "Mongolia", countryCode: "MN", alsoCountryCodes: ["CN"], continent: "Asia", tier: 2, nationalPeak: true, aliases: ["huiten", "nairamdal"], blurb: "Mongolia's highest peak, a glaciated summit where the country meets Russia and China deep in the Altai." },
  { name: "Munkh Khairkhan", slug: "munkh-khairkhan", lat: 46.8500, lon: 91.1500, summitM: 4362, prominenceM: 2500, valleyM: 2500, range: "Altai", country: "Mongolia", countryCode: "MN", continent: "Asia", tier: 1, blurb: "A glaciated and sacred peak of the Mongolian Altai, standing above the western steppe." },
  { name: "Tsambagarav", slug: "tsambagarav", lat: 48.6500, lon: 90.8500, summitM: 4165, prominenceM: 2000, valleyM: 2500, range: "Altai", country: "Mongolia", countryCode: "MN", continent: "Asia", tier: 1, blurb: "A glacier-crowned and sacred peak of the Mongolian Altai, revered by the Kazakh herders below." },
  { name: "Sutai", slug: "sutai", lat: 46.5500, lon: 93.6000, summitM: 4220, prominenceM: 2400, valleyM: 2500, range: "Altai", country: "Mongolia", countryCode: "MN", continent: "Asia", tier: 1, blurb: "A sacred, ice-capped summit of the Mongolian Altai, a landmark of the far western deserts." },
  { name: "Otgontenger", slug: "otgontenger", lat: 47.6500, lon: 97.5500, summitM: 4008, prominenceM: 2300, valleyM: 2500, range: "Khangai", country: "Mongolia", countryCode: "MN", continent: "Asia", tier: 1, blurb: "The highest and most sacred peak of the Khangai, honoured in Mongolia with state ceremonies." },
];
