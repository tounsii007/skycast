// North America depth extension — iteration 18 (USA, part 2): the eastern high points
// (Appalachians), the Utah/Great Basin ranges, more Colorado 14ers, the desert Southwest,
// the Oregon Cascade volcanoes and national-park icons like Devils Tower. Web-knowledge
// curated and validated (real names, plausible summit coordinates/elevations, unique
// slugs, deduped against earlier datasets). No blurb by design; native NAME localization
// for the nine non-Latin scripts is in mountains-l10n.ts. No nationalPeak (US has Denali).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_US2: Mountain[] = [
  // ---- Appalachians / eastern high points ----
  { name: "Mount Rogers", slug: "mount-rogers", lat: 36.6598, lon: -81.5447, summitM: 1746, prominenceM: 1300, valleyM: 600, range: "Blue Ridge Mountains", country: "United States", countryCode: "US", continent: "North America", tier: 1, blurb: "The highest point in Virginia, its spruce-fir summit ringed by the open balds and wild ponies of the Grayson Highlands." },
  { name: "Grandfather Mountain", slug: "grandfather-mountain", lat: 36.0955, lon: -81.8310, summitM: 1818, prominenceM: 700, valleyM: 800, range: "Blue Ridge Mountains", country: "United States", countryCode: "US", continent: "North America", tier: 1 },
  { name: "Spruce Knob", slug: "spruce-knob", lat: 38.6998, lon: -79.5320, summitM: 1482, prominenceM: 800, valleyM: 700, range: "Allegheny Mountains", country: "United States", countryCode: "US", continent: "North America", tier: 1 },
  { name: "Mount Mansfield", slug: "mount-mansfield", lat: 44.5438, lon: -72.8143, summitM: 1339, prominenceM: 1150, valleyM: 300, range: "Green Mountains", country: "United States", countryCode: "US", continent: "North America", tier: 1, blurb: "The highest peak of Vermont, its long ridge forming a human profile above the Green Mountains." },
  { name: "Camels Hump", slug: "camels-hump", lat: 44.3197, lon: -72.8870, summitM: 1244, prominenceM: 600, valleyM: 300, range: "Green Mountains", country: "United States", countryCode: "US", continent: "North America", tier: 1 },
  { name: "Mount Greylock", slug: "mount-greylock", lat: 42.6376, lon: -73.1665, summitM: 1063, prominenceM: 800, valleyM: 200, range: "Berkshires", country: "United States", countryCode: "US", continent: "North America", tier: 1 },
  { name: "Brasstown Bald", slug: "brasstown-bald", lat: 34.8741, lon: -83.8110, summitM: 1458, prominenceM: 900, valleyM: 500, range: "Blue Ridge Mountains", country: "United States", countryCode: "US", continent: "North America", tier: 1, blurb: "The highest point in Georgia, its lookout tower opening a view across four states from the Blue Ridge." },

  // ---- Utah & Great Basin ----
  { name: "Mount Timpanogos", slug: "mount-timpanogos", lat: 40.3908, lon: -111.6461, summitM: 3582, prominenceM: 1745, valleyM: 1400, range: "Wasatch Range", country: "United States", countryCode: "US", continent: "North America", tier: 2, blurb: "A beloved landmark of the Wasatch above Utah Valley, second only to Mount Nebo in the range." },
  { name: "Mount Nebo", slug: "mount-nebo-utah", lat: 39.8221, lon: -111.7600, summitM: 3636, prominenceM: 1096, valleyM: 1500, range: "Wasatch Range", country: "United States", countryCode: "US", continent: "North America", tier: 1, blurb: "The highest summit of the Wasatch Range, anchoring its southern end above the Utah Valley." },
  { name: "Lone Peak", slug: "lone-peak", lat: 40.5024, lon: -111.7580, summitM: 3427, prominenceM: 800, valleyM: 1400, range: "Wasatch Range", country: "United States", countryCode: "US", continent: "North America", tier: 1 },
  { name: "Mount Peale", slug: "mount-peale", lat: 38.4380, lon: -109.2290, summitM: 4123, prominenceM: 1943, valleyM: 1500, range: "La Sal Mountains", country: "United States", countryCode: "US", continent: "North America", tier: 1, blurb: "The highest peak of the La Sal Mountains, a snowy island of summits above the red desert near Moab." },

  // ---- More Colorado 14ers ----
  { name: "Mount Evans", slug: "mount-evans", lat: 39.5883, lon: -105.6438, summitM: 4348, prominenceM: 750, valleyM: 2400, range: "Front Range", country: "United States", countryCode: "US", continent: "North America", tier: 1, aliases: ["mount-blue-sky"] },
  { name: "Quandary Peak", slug: "quandary-peak", lat: 39.3972, lon: -106.1060, summitM: 4350, prominenceM: 800, valleyM: 3000, range: "Tenmile Range", country: "United States", countryCode: "US", continent: "North America", tier: 1, blurb: "A popular Colorado fourteener near Breckenridge, its slopes home to bands of mountain goats." },
  { name: "Mount Bierstadt", slug: "mount-bierstadt", lat: 39.5828, lon: -105.6690, summitM: 4287, prominenceM: 300, valleyM: 3400, range: "Front Range", country: "United States", countryCode: "US", continent: "North America", tier: 1 },

  // ---- Desert Southwest ----
  { name: "Sandia Crest", slug: "sandia-crest", lat: 35.2075, lon: -106.4480, summitM: 3255, prominenceM: 1300, valleyM: 1600, range: "Sandia Mountains", country: "United States", countryCode: "US", continent: "North America", tier: 1, blurb: "The crest above Albuquerque, reached by aerial tramway and named for the watermelon-pink glow its granite takes at sunset." },
  { name: "Mount Lemmon", slug: "mount-lemmon", lat: 32.4425, lon: -110.7880, summitM: 2792, prominenceM: 1600, valleyM: 800, range: "Santa Catalina Mountains", country: "United States", countryCode: "US", continent: "North America", tier: 1, blurb: "A cool sky island above the Arizona desert, its pine forests towering over the city of Tucson." },
  { name: "Sierra Blanca Peak", slug: "sierra-blanca-peak", lat: 33.3744, lon: -105.8090, summitM: 3652, prominenceM: 1800, valleyM: 2000, range: "Sacramento Mountains", country: "United States", countryCode: "US", continent: "North America", tier: 1, aliases: ["sierra-blanca-new-mexico"], blurb: "The highest peak of southern New Mexico, a sacred mountain of the Mescalero Apache." },
  { name: "Telescope Peak", slug: "telescope-peak", lat: 36.1697, lon: -117.0890, summitM: 3366, prominenceM: 1900, valleyM: -85, range: "Panamint Range", country: "United States", countryCode: "US", continent: "North America", tier: 2, blurb: "The high point above Death Valley, its Panamint crest gazing from the lowest ground in North America." },

  // ---- Oregon Cascade volcanoes ----
  { name: "Mount McLoughlin", slug: "mount-mcloughlin", lat: 42.4453, lon: -122.3150, summitM: 2894, prominenceM: 1200, valleyM: 1400, range: "Cascade Range", country: "United States", countryCode: "US", continent: "North America", tier: 1, blurb: "A symmetrical volcanic cone over the Klamath Basin, the highest peak between Mount Shasta and the Three Sisters." },
  { name: "Mount Thielsen", slug: "mount-thielsen", lat: 43.1519, lon: -122.0660, summitM: 2799, prominenceM: 1100, valleyM: 1500, range: "Cascade Range", country: "United States", countryCode: "US", continent: "North America", tier: 1, blurb: "The Lightning Rod of the Cascades, a spiky eroded volcano near Crater Lake often struck by summer storms." },
  { name: "Mount Bachelor", slug: "mount-bachelor", lat: 43.9792, lon: -121.6880, summitM: 2764, prominenceM: 900, valleyM: 1900, range: "Cascade Range", country: "United States", countryCode: "US", continent: "North America", tier: 1, blurb: "A stratovolcano and celebrated ski mountain rising above the pine forests near Bend, Oregon." },

  // ---- National-park icons & Hawaii ----
  { name: "Devils Tower", slug: "devils-tower", lat: 44.5902, lon: -104.7146, summitM: 1558, prominenceM: 265, valleyM: 1280, range: "Black Hills", country: "United States", countryCode: "US", continent: "North America", tier: 2, blurb: "A colossal fluted rock tower rising from the plains of Wyoming, America's first national monument." },
  { name: "Enchanted Rock", slug: "enchanted-rock", lat: 30.5064, lon: -98.8190, summitM: 579, prominenceM: 130, valleyM: 400, range: "Llano Uplift", country: "United States", countryCode: "US", continent: "North America", tier: 1 },
  { name: "Hualālai", slug: "hualalai", lat: 19.6920, lon: -155.8700, summitM: 2521, prominenceM: 900, valleyM: 0, range: "Island of Hawaii", country: "United States", countryCode: "US", continent: "North America", tier: 1, aliases: ["hualalai-volcano"], blurb: "The third and westernmost volcano of the Big Island, its long slopes overlooking the Kona coast." },
];
