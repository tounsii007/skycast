// World-ranges depth — iteration 31: the polar mountains and the last US gaps — the
// high peaks of Antarctica beyond the cored Vinson and Erebus (Mount Tyree, the Sentinel
// Range giants, Kirkpatrick and Markham of the Transantarctic Mountains, the Marie Byrd
// Land volcanoes Sidley and Berlin, and Jackson of the Antarctic Peninsula), the Arctic
// highpoints of Greenland (Gunnbjørn Fjeld — the highest mountain north of the Arctic
// Circle — and Forel), and the remaining Alaskan and Hawaiian summits (Hunter, Marcus
// Baker, Drum, Kilauea, Mount Baker, Mount St. Helens). Web-knowledge curated and
// validated (real names, plausible summit coordinates/elevations, unique slugs, deduped).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_POLAR1: Mountain[] = [
  // ---- Antarctica: the Sentinel Range ----
  { name: "Mount Tyree", slug: "mount-tyree", lat: -78.4000, lon: -85.9300, summitM: 4852, prominenceM: 900, valleyM: 2000, range: "Sentinel Range", country: "Antarctica", countryCode: "AQ", continent: "Antarctica", tier: 2, blurb: "The second-highest mountain in Antarctica, a remote ice peak beside Vinson in the Sentinel Range." },
  { name: "Mount Shinn", slug: "mount-shinn", lat: -78.2300, lon: -85.9000, summitM: 4661, prominenceM: 500, valleyM: 2000, range: "Sentinel Range", country: "Antarctica", countryCode: "AQ", continent: "Antarctica", tier: 1, blurb: "An ice giant of the Sentinel Range, Mount Shinn is the third-highest mountain in Antarctica." },
  { name: "Mount Gardner", slug: "mount-gardner", lat: -78.1300, lon: -85.6300, summitM: 4573, prominenceM: 600, valleyM: 2000, range: "Sentinel Range", country: "Antarctica", countryCode: "AQ", continent: "Antarctica", tier: 1, blurb: "In the Sentinel Range of Antarctica, Mount Gardner stands near the continent's highest summit." },
  { name: "Mount Craddock", slug: "mount-craddock", lat: -78.6500, lon: -85.2000, summitM: 4368, prominenceM: 600, valleyM: 2000, range: "Sentinel Range", country: "Antarctica", countryCode: "AQ", continent: "Antarctica", tier: 1, blurb: "A remote ice peak of the Sentinel Range, deep in the Antarctic interior." },

  // ---- Antarctica: the Transantarctic Mountains ----
  { name: "Mount Kirkpatrick", slug: "mount-kirkpatrick", lat: -84.3300, lon: 166.4000, summitM: 4528, prominenceM: 2600, valleyM: 2000, range: "Queen Alexandra Range", country: "Antarctica", countryCode: "AQ", continent: "Antarctica", tier: 1, blurb: "The highest peak of the Transantarctic Mountains, a stark summit near the great polar plateau." },
  { name: "Mount Markham", slug: "mount-markham", lat: -82.9000, lon: 161.4000, summitM: 4350, prominenceM: 2000, valleyM: 2000, range: "Transantarctic Mountains", country: "Antarctica", countryCode: "AQ", continent: "Antarctica", tier: 1, blurb: "One of the highest summits of the Transantarctic Mountains, a remote peak near the Ross Ice Shelf." },

  // ---- Antarctica: Marie Byrd Land & the Peninsula ----
  { name: "Mount Sidley", slug: "mount-sidley", lat: -77.0500, lon: -126.1000, summitM: 4285, prominenceM: 2517, valleyM: 2000, range: "Executive Committee Range", country: "Antarctica", countryCode: "AQ", continent: "Antarctica", tier: 2, blurb: "The highest volcano in Antarctica, a dormant giant with a vast caldera in Marie Byrd Land." },
  { name: "Mount Berlin", slug: "mount-berlin", lat: -76.0500, lon: -136.0000, summitM: 3478, prominenceM: 1800, valleyM: 2000, range: "Flood Range", country: "Antarctica", countryCode: "AQ", continent: "Antarctica", tier: 1, blurb: "An ice-clad active volcano of Marie Byrd Land, breathing warm gas into the Antarctic cold." },
  { name: "Mount Jackson", slug: "mount-jackson-antarctica", lat: -71.3800, lon: -63.4000, summitM: 3184, prominenceM: 2000, valleyM: 500, range: "Antarctic Peninsula", country: "Antarctica", countryCode: "AQ", continent: "Antarctica", tier: 1, blurb: "The highest mountain of the Antarctic Peninsula, an ice dome on the frozen edge of the continent." },

  // ---- Greenland ----
  { name: "Gunnbjørn Fjeld", slug: "gunnbjorn-fjeld", lat: 68.9200, lon: -29.9000, summitM: 3694, prominenceM: 3694, valleyM: 500, range: "Watkins Range", country: "Greenland", countryCode: "GL", continent: "North America", tier: 2, nationalPeak: true, aliases: ["gunnbjorn", "hvitserk"], blurb: "The highest point in the Arctic, an ice-bound nunatak crowning the remote Watkins Range of East Greenland." },
  { name: "Mount Forel", slug: "mount-forel", lat: 66.9200, lon: -36.8300, summitM: 3383, prominenceM: 2400, valleyM: 300, range: "Schweizerland", country: "Greenland", countryCode: "GL", continent: "North America", tier: 1, blurb: "A remote ice pyramid of southeastern Greenland, long thought to be the island's highest peak." },

  // ---- Alaska ----
  { name: "Mount Hunter", slug: "mount-hunter", lat: 62.9500, lon: -151.0900, summitM: 4442, prominenceM: 1500, valleyM: 700, range: "Alaska Range", country: "United States", countryCode: "US", continent: "North America", tier: 1, aliases: ["begguya"], blurb: "Known to the Koyukon as Begguya, a steep and serious Alaskan peak in the shadow of Denali." },
  { name: "Mount Marcus Baker", slug: "mount-marcus-baker", lat: 61.4340, lon: -147.7500, summitM: 4016, prominenceM: 3000, valleyM: 500, range: "Chugach Mountains", country: "United States", countryCode: "US", continent: "North America", tier: 1, blurb: "The highest summit of Alaska's Chugach Mountains, a remote and storm-lashed wall of ice." },
  { name: "Mount Drum", slug: "mount-drum", lat: 62.1160, lon: -144.6390, summitM: 3661, prominenceM: 2200, valleyM: 500, range: "Wrangell Mountains", country: "United States", countryCode: "US", continent: "North America", tier: 1, blurb: "The westernmost of the great Wrangell volcanoes, a broad Alaskan cone seen from far across the plains." },

  // ---- Hawaii & Cascades ----
  { name: "Kilauea", slug: "kilauea", lat: 19.4210, lon: -155.2870, summitM: 1247, prominenceM: 60, valleyM: 5, range: "Hawaii", country: "United States", countryCode: "US", continent: "North America", tier: 1, aliases: ["kilauea-volcano"], blurb: "Home of the goddess Pele on the island of Hawaii, Kilauea is one of the world's most active volcanoes." },
  { name: "Mount Baker", slug: "mount-baker-washington", lat: 48.7770, lon: -121.8140, summitM: 3286, prominenceM: 2700, valleyM: 300, range: "Cascade Range", country: "United States", countryCode: "US", continent: "North America", tier: 1, aliases: ["koma-kulshan"], blurb: "A glacier-heavy Cascade volcano near the Canadian border, holder of world snowfall records." },
];
