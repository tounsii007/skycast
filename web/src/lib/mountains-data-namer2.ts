// World-ranges depth — iteration 26: the mountains of Canada — the St. Elias giants of
// the Yukon around the already-cored Mount Logan (Lucania, Steele, Wood, Vancouver,
// Hubbard, Kennedy, King Peak), and the depth of the Canadian Rockies, Selkirks and
// Purcells (Mount Alberta, Clemenceau, Forbes, Athabasca, Sir Sandford, Sir Donald, the
// Bugaboo spires). Mount Robson, Columbia, Assiniboine, Temple, Saint Elias, Fairweather
// and Waddington are already in the dataset. Web-knowledge curated and validated (real
// names, plausible summit coordinates/elevations, unique slugs, deduped). No blurb by
// design; native NAME localization for the nine non-Latin scripts is in mountains-l10n.ts.
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_NAMER2: Mountain[] = [
  // ---- The St. Elias Mountains (Yukon) ----
  { name: "Mount Lucania", slug: "mount-lucania", lat: 61.0200, lon: -140.4600, summitM: 5240, prominenceM: 1600, valleyM: 800, range: "Saint Elias Mountains", country: "Canada", countryCode: "CA", continent: "North America", tier: 1, blurb: "One of the highest and most remote peaks of Canada, a snowbound giant deep in the Yukon." },
  { name: "King Peak", slug: "king-peak", lat: 60.5900, lon: -140.6400, summitM: 5173, prominenceM: 400, valleyM: 800, range: "Saint Elias Mountains", country: "Canada", countryCode: "CA", continent: "North America", tier: 1, blurb: "A shining satellite of mighty Mount Logan, King Peak is Canada's fourth-highest mountain." },
  { name: "Mount Steele", slug: "mount-steele", lat: 61.0900, lon: -140.3100, summitM: 5073, prominenceM: 800, valleyM: 800, range: "Saint Elias Mountains", country: "Canada", countryCode: "CA", continent: "North America", tier: 1, blurb: "A vast ice peak of the Kluane wilderness, Mount Steele is Canada's fifth-highest mountain." },
  { name: "Mount Wood", slug: "mount-wood", lat: 61.2400, lon: -140.4100, summitM: 4842, prominenceM: 800, valleyM: 800, range: "Saint Elias Mountains", country: "Canada", countryCode: "CA", continent: "North America", tier: 1, blurb: "A towering ice peak of the Saint Elias, rising among the great glaciers of Kluane." },
  { name: "Mount Vancouver", slug: "mount-vancouver", lat: 60.3400, lon: -139.6900, summitM: 4812, prominenceM: 1200, valleyM: 800, range: "Saint Elias Mountains", country: "Canada", countryCode: "CA", alsoCountryCodes: ["US"], continent: "North America", tier: 1, blurb: "Straddling the Yukon-Alaska border, Mount Vancouver stands in the Saint Elias Mountains amid the vast Kluane icefields." },
  { name: "Mount Hubbard", slug: "mount-hubbard", lat: 60.3190, lon: -139.0720, summitM: 4557, prominenceM: 1600, valleyM: 800, range: "Saint Elias Mountains", country: "Canada", countryCode: "CA", alsoCountryCodes: ["US"], continent: "North America", tier: 1, blurb: "A vast glaciated peak on the Alaska–Yukon border, deep in the Saint Elias ice fields." },
  { name: "Mount Kennedy", slug: "mount-kennedy", lat: 60.3500, lon: -139.0000, summitM: 4238, prominenceM: 800, valleyM: 800, range: "Saint Elias Mountains", country: "Canada", countryCode: "CA", continent: "North America", tier: 1, blurb: "A Saint Elias peak named for John F. Kennedy, first climbed by his brother Robert in 1965." },

  // ---- The Canadian Rockies ----
  { name: "Mount Alberta", slug: "mount-alberta", lat: 52.2800, lon: -117.4700, summitM: 3619, prominenceM: 600, valleyM: 1500, range: "Canadian Rockies", country: "Canada", countryCode: "CA", continent: "North America", tier: 1, blurb: "A sheer black tower of the Rockies, long reckoned among the hardest summits in the range to reach." },
  { name: "Mount Clemenceau", slug: "mount-clemenceau", lat: 52.0200, lon: -117.9000, summitM: 3642, prominenceM: 1200, valleyM: 1400, range: "Canadian Rockies", country: "Canada", countryCode: "CA", continent: "North America", tier: 1, blurb: "A remote glaciated giant deep in the wilderness, Mount Clemenceau is the third-highest peak of the Canadian Rockies." },
  { name: "North Twin", slug: "north-twin", lat: 52.1800, lon: -117.4200, summitM: 3731, prominenceM: 700, valleyM: 1500, range: "Canadian Rockies", country: "Canada", countryCode: "CA", continent: "North America", tier: 1, blurb: "A broad summit above the Columbia Icefield, North Twin is one of the highest peaks of the Canadian Rockies." },
  { name: "Mount Forbes", slug: "mount-forbes", lat: 51.8500, lon: -116.9300, summitM: 3612, prominenceM: 1100, valleyM: 1500, range: "Canadian Rockies", country: "Canada", countryCode: "CA", continent: "North America", tier: 1, blurb: "A glaciated pyramid on the Continental Divide, Mount Forbes is the highest mountain in Banff National Park." },
  { name: "Mount Athabasca", slug: "mount-athabasca", lat: 52.1830, lon: -117.2500, summitM: 3491, prominenceM: 600, valleyM: 1900, range: "Canadian Rockies", country: "Canada", countryCode: "CA", continent: "North America", tier: 1, blurb: "A classic mountaineering peak above the Icefields Parkway, glittering with glaciers over the Columbia Icefield." },
  { name: "Mount Victoria", slug: "mount-victoria-rockies", lat: 51.3900, lon: -116.2700, summitM: 3464, prominenceM: 500, valleyM: 1700, range: "Canadian Rockies", country: "Canada", countryCode: "CA", continent: "North America", tier: 2, aliases: ["lake-louise"], blurb: "The glaciated pyramid on the Continental Divide, towering above the turquoise waters of Lake Louise." },
  { name: "Mount Andromeda", slug: "mount-andromeda", lat: 52.1600, lon: -117.2400, summitM: 3450, prominenceM: 400, valleyM: 1900, range: "Canadian Rockies", country: "Canada", countryCode: "CA", continent: "North America", tier: 1, blurb: "A peak above the Columbia Icefield, a favourite of climbers for its icy alpine routes." },

  // ---- The Selkirks & Purcells ----
  { name: "Mount Sir Sandford", slug: "mount-sir-sandford", lat: 51.6500, lon: -117.9200, summitM: 3519, prominenceM: 1800, valleyM: 800, range: "Selkirk Mountains", country: "Canada", countryCode: "CA", continent: "North America", tier: 1, blurb: "The highest peak of the Selkirk Mountains, a remote glaciated summit in the wilds of British Columbia." },
  { name: "Bugaboo Spire", slug: "bugaboo-spire", lat: 50.7500, lon: -116.7300, summitM: 3204, prominenceM: 500, valleyM: 1400, range: "Purcell Mountains", country: "Canada", countryCode: "CA", continent: "North America", tier: 1, blurb: "A soaring granite spire of the Bugaboos, one of the great rock-climbing summits of North America." },

  // ---- The Coast Mountains ----
  { name: "Mount Garibaldi", slug: "mount-garibaldi", lat: 49.8500, lon: -123.0040, summitM: 2678, prominenceM: 1500, valleyM: 200, range: "Coast Mountains", country: "Canada", countryCode: "CA", continent: "North America", tier: 1, blurb: "A glacier-clad volcano of British Columbia, a striking landmark on the road to Whistler." },
  { name: "Blackcomb Peak", slug: "blackcomb-peak", lat: 50.0814, lon: -122.8708, summitM: 2436, valleyM: 650, range: "Coast Mountains", country: "Canada", countryCode: "CA", continent: "North America", tier: 2, aliases: ["blackcomb-mountain"], blurb: "The high point of Blackcomb Mountain, half of the vast Whistler Blackcomb ski resort in British Columbia's Coast Mountains." },

  // ---- Banff tourist landmark ----
  { name: "Sulphur Mountain", slug: "sulphur-mountain", lat: 51.1236, lon: -115.5558, summitM: 2451, prominenceM: 271, valleyM: 1400, range: "Canadian Rockies", country: "Canada", countryCode: "CA", continent: "North America", tier: 2, aliases: ["sanson-peak"], blurb: "A Banff landmark reached by gondola, its summit boardwalk opening panoramic views over the Bow Valley and the surrounding Canadian Rockies." },
];
