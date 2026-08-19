// European depth extension — iteration 6: the British Isles & Ireland (Scotland, Wales,
// Northern Ireland, Republic of Ireland). Munro giants of the Cairngorms plus the most
// climbed peaks of Wales and Ireland — web-knowledge curated and validated (real names,
// plausible summit coordinates/elevations, unique slugs, deduped against earlier
// datasets). No blurb by design; native NAME localization for the nine non-Latin scripts
// is in mountains-l10n.ts. No nationalPeak (GB and IE already have theirs).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_EU6: Mountain[] = [
  // ---- Scotland ----
  { name: "Ben Macdui", slug: "ben-macdui", lat: 57.0703, lon: -3.6689, summitM: 1309, prominenceM: 950, valleyM: 300, range: "Cairngorms", country: "United Kingdom", countryCode: "GB", continent: "Europe", tier: 2, aliases: ["beinn-macduibh"], blurb: "The second-highest peak in Britain, a broad Cairngorm dome haunted by the legend of the Grey Man." },
  { name: "Braeriach", slug: "braeriach", lat: 57.0783, lon: -3.7292, summitM: 1296, prominenceM: 461, valleyM: 300, range: "Cairngorms", country: "United Kingdom", countryCode: "GB", continent: "Europe", tier: 1, blurb: "A vast plateau summit of the Cairngorms, Braeriach is the third-highest mountain in Britain." },
  { name: "Cairn Gorm", slug: "cairn-gorm", lat: 57.1169, lon: -3.6425, summitM: 1245, prominenceM: 200, valleyM: 300, range: "Cairngorms", country: "United Kingdom", countryCode: "GB", continent: "Europe", tier: 1, blurb: "The peak that gives its name to the Cairngorms, a rounded summit above a busy Scottish ski area." },
  { name: "Ben Lomond", slug: "ben-lomond-scotland", lat: 56.1906, lon: -4.6331, summitM: 974, prominenceM: 819, valleyM: 10, range: "Grampian Mountains", country: "United Kingdom", countryCode: "GB", continent: "Europe", tier: 2, aliases: ["ben-lomond-uk"], blurb: "The most southerly of Scotland's Munros and one of its best-loved climbs, rising above Loch Lomond." },

  // ---- Wales ----
  { name: "Tryfan", slug: "tryfan", lat: 53.1131, lon: -3.9058, summitM: 918, prominenceM: 180, valleyM: 150, range: "Snowdonia", country: "United Kingdom", countryCode: "GB", continent: "Europe", tier: 2, blurb: "A craggy Welsh favourite in Snowdonia, crowned by the leaping stones known as Adam and Eve." },

  // ---- Northern Ireland ----
  { name: "Slieve Donard", slug: "slieve-donard", lat: 54.1803, lon: -5.9219, summitM: 850, prominenceM: 819, valleyM: 5, range: "Mourne Mountains", country: "United Kingdom", countryCode: "GB", continent: "Europe", tier: 2, aliases: ["sliabh-donairt"], blurb: "The highest peak in Northern Ireland, sweeping down to the Irish Sea from the granite Mournes." },

  // ---- Republic of Ireland ----
  { name: "Lugnaquilla", slug: "lugnaquilla", lat: 52.9678, lon: -6.4644, summitM: 925, prominenceM: 905, valleyM: 200, range: "Wicklow Mountains", country: "Ireland", countryCode: "IE", continent: "Europe", tier: 1, aliases: ["lug"], blurb: "South of Dublin, Lugnaquilla is the highest peak of the Wicklow Mountains and of Leinster." },
  { name: "Mount Brandon", slug: "mount-brandon", lat: 52.2358, lon: -10.2558, summitM: 952, prominenceM: 850, valleyM: 20, range: "Brandon Group", country: "Ireland", countryCode: "IE", continent: "Europe", tier: 1, aliases: ["cnoc-breanainn"], blurb: "Rising above the Atlantic on the Dingle Peninsula, Mount Brandon has long been a place of Christian pilgrimage." },
  { name: "Galtymore", slug: "galtymore", lat: 52.3706, lon: -8.1783, summitM: 919, prominenceM: 898, valleyM: 200, range: "Galtee Mountains", country: "Ireland", countryCode: "IE", continent: "Europe", tier: 1, aliases: ["galtymore-mountain"], blurb: "The highest of the Galtee Mountains, the loftiest inland peak in Ireland." },
];
