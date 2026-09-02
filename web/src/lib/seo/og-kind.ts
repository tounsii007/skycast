import type { PageLang } from "./i18n-seo";
import { ps } from "./i18n-seo-pages";
import { seoDict } from "./i18n-seo";
import { tstr } from "@/lib/i18n-server";
import { hubStrings } from "./hub-i18n";
import type { OgIconName } from "./og-icon";

// ── Social-card IDENTITY per page type ───────────────────────────────────────────────────────
// Until now EVERY dynamic card looked the same: the "current conditions" kicker over the place
// name plus "16-Day Forecast · Hourly forecast · Air quality" — even on a rain-nowcast, fire-
// weather or pollen page. A Google Discover / image-search thumbnail therefore said nothing about
// what the page actually is, and contradicted its own title ("Nampula Rain Nowcast …" over a card
// reading CURRENT CONDITIONS).
//
// This registry gives each vertical its own accent pair, pictogram and — crucially — its own
// LOCALIZED label + fact chips. Every string here is resolved from a key that already ships in all
// 34 languages (`ps()` for the SEO page dictionary, `tstr()` for the UI strings), so a card in
// Japanese or Polish needs no new translation work. `en` is the last-resort fallback and is
// asserted to be unnecessary by og-kind.test.ts, which fails if a key ever disappears.
//
// NOTHING here is a measurement. The card states what the page IS, never a temperature or a rain
// probability: cards are cached hard by scrapers and CDNs (7 days), so a live-looking number would
// be stale — and wrong — for most of its life.

export type OgKind =
  | "weather"
  | "nowcast"
  | "aqi"
  | "airHistory"
  | "pollen"
  | "uv"
  | "heatstress"
  | "fire"
  | "solar"
  | "farming"
  | "windenergy"
  | "soaring"
  | "confidence"
  | "mountain"
  | "summit"
  | "ski"
  | "surf"
  | "surfspot"
  | "beach"
  | "flood"
  | "river"
  | "best"
  | "besttime"
  | "country"
  | "records"
  | "outdoor"
  | "climate"
  | "climateRisk"
  | "history"
  | "longrange"
  | "severe"
  | "airport"
  | "faq"
  | "compare"
  | "news"
  | "travel"
  | "cities"
  | "event"
  | "map"
  | "brand";

/** The city-page dictionary fields usable as a card label — scalar entries only, since a
 *  template like `h1(city, country)` needs arguments the card does not have. */
type SeoField = "forecast16" | "hourlyForecast" | "airQuality" | "currentConditions" | "pollenForecast" | "forecastRanges" | "nearbyCities";

/** One localized label: a key from the city dictionary (`seo`), the SEO page dictionary (`ps`),
 *  the UI strings (`ui`) or the vertical-hub tables (`hub`) — whichever ships that string.
 *  `en` is the last-resort fallback. */
interface Label {
  seo?: SeoField;
  ps?: string;
  ui?: string;
  hub?: string;
  en: string;
}

export interface OgKindSpec {
  /** Primary accent — the pill, the emblem glow, the top rule. */
  accent: string;
  /** Secondary accent, used for the gradient half of the pictogram and the corner wash. */
  accent2: string;
  icon: OgIconName;
  /** Kicker above the place name. Overridden by an explicit eyebrow or a forecast variant. */
  label: Label;
  /** Up to three facts the page actually contains — rendered as chips under the place. */
  chips?: Label[];
}

const L = (en: string, keys: { seo?: SeoField; ps?: string; ui?: string; hub?: string } = {}): Label => ({ en, ...keys });

export const OG_KINDS: Record<OgKind, OgKindSpec> = {
  weather: {
    accent: "#4cc9ff",
    accent2: "#8b7bff",
    icon: "sun",
    label: L("Current conditions", { seo: "currentConditions" }),
    chips: [L("16-Day Forecast", { seo: "forecast16" }), L("Hourly forecast", { seo: "hourlyForecast" }), L("Air quality", { seo: "airQuality" })],
  },
  nowcast: {
    accent: "#38bdf8",
    accent2: "#818cf8",
    icon: "rain",
    label: L("Rain nowcast", { ps: "nowcast.breadcrumb" }),
    chips: [L("Next 2 hours", { ps: "nowcast.timelineHeading" }), L("Precipitation rate", { ps: "nowcast.precipRate" }), L("Peak", { ps: "nowcast.peakLabel" })],
  },
  aqi: {
    accent: "#34d399",
    accent2: "#22d3ee",
    icon: "haze",
    label: L("Air Quality", { ps: "aqi.breadcrumb" }),
    chips: [L("US AQI", { ps: "aqi.usAqi" }), L("Air quality index", { ps: "aqi.indexSection" })],
  },
  airHistory: {
    accent: "#2dd4bf",
    accent2: "#38bdf8",
    icon: "chart",
    label: L("Air Quality", { ps: "aqi.breadcrumb" }),
    chips: [L("US AQI", { ps: "aqi.usAqi" })],
  },
  pollen: {
    accent: "#a3e635",
    accent2: "#22c55e",
    icon: "leaf",
    label: L("Pollen", { ps: "pollen.breadcrumb" }),
    chips: [L("Grass", { ps: "pollen.type.grass" }), L("Birch", { ps: "pollen.type.birch" }), L("Ragweed", { ps: "pollen.type.ragweed" })],
  },
  uv: {
    accent: "#c084fc",
    accent2: "#fb7185",
    icon: "sun",
    label: L("UV index", { ps: "uv.breadcrumb" }),
    chips: [L("Peak today", { ps: "uv.peakLabel" }), L("Protection window", { ps: "uv.protection" })],
  },
  heatstress: {
    accent: "#fb923c",
    accent2: "#f43f5e",
    icon: "thermometer",
    label: L("Heat stress", { ps: "heatstress.breadcrumb" }),
    chips: [L("Feels like", { ps: "heatstress.apparent" }), L("Wet-bulb", { ps: "heatstress.wetBulb" }), L("Humidity", { ps: "heatstress.humidity" })],
  },
  fire: {
    accent: "#f97316",
    accent2: "#ef4444",
    icon: "flame",
    label: L("Fire weather", { ps: "fire.breadcrumb" }),
    chips: [L("Humidity", { ps: "fire.humidity" }), L("Wind", { ps: "fire.wind" }), L("Days since rain", { ps: "fire.daysSinceRain" })],
  },
  solar: {
    accent: "#fbbf24",
    accent2: "#f97316",
    icon: "sun",
    label: L("Solar", { ps: "solar.breadcrumb" }),
    chips: [L("Irradiance (GHI)", { ps: "solar.irradiance" }), L("Output now", { ps: "solar.powerNow" })],
  },
  farming: {
    accent: "#4ade80",
    accent2: "#a3e635",
    icon: "leaf",
    label: L("Farming weather", { ps: "farming.breadcrumb" }),
    chips: [L("Rain today", { ps: "farming.rainToday" }), L("Reference ET0 today", { ps: "farming.et0Today" })],
  },
  windenergy: {
    accent: "#5eead4",
    accent2: "#38bdf8",
    icon: "wind",
    label: L("Wind energy", { ps: "windenergy.breadcrumb" }),
    chips: [L("Capacity factor", { ps: "windenergy.capacityFactor" }), L("Gusts", { ps: "windenergy.gusts" }), L("Direction", { ps: "windenergy.direction" })],
  },
  soaring: {
    accent: "#60a5fa",
    accent2: "#a78bfa",
    icon: "wind",
    label: L("Soaring weather", { ps: "soaring.breadcrumb" }),
    chips: [L("Thermal top", { ps: "soaring.thermalTop" }), L("Cloud base", { ps: "soaring.cloudBase" })],
  },
  confidence: {
    accent: "#818cf8",
    accent2: "#22d3ee",
    icon: "gauge",
    label: L("Forecast confidence", { ps: "confidence.breadcrumb" }),
    chips: [L("Confidence", { ps: "confidence.confidenceLevel" }), L("Uncertainty", { ps: "confidence.spreadLabel" }), L("Next 3 days", { ps: "confidence.nearTermLabel" })],
  },
  mountain: {
    accent: "#7dd3fc",
    accent2: "#c4b5fd",
    icon: "mountain",
    label: L("Mountain weather", { ps: "mountain.breadcrumb" }),
    chips: [L("Freezing level", { ps: "mountain.freezingLevel" }), L("Snow line", { ps: "mountain.snowLine" }), L("Wind", { ps: "mountain.wind" })],
  },
  summit: {
    accent: "#93c5fd",
    accent2: "#c7d2fe",
    icon: "mountain",
    label: L("Mountains", { ps: "summit.breadcrumb" }),
    chips: [L("Summit temperature", { ps: "summit.summitTemp" }), L("Summit wind", { ps: "summit.wind" }), L("Freezing level", { ps: "summit.freezingLevel" })],
  },
  ski: {
    accent: "#7dd3fc",
    accent2: "#e0f2fe",
    icon: "snowflake",
    // Deliberately just "Ski": ski.breadcrumb answers "Ski" in German, French and Japanese too,
    // and the card kicker should match the breadcrumb the reader sees on the page itself. Adding
    // nav.ski ("Skiwetter") here would never fire anyway — ps is consulted first — so it would
    // be dead code that looks like a fix.
    label: L("Ski", { ps: "ski.breadcrumb", hub: "ski.crumb" }),
  },
  surf: {
    accent: "#22d3ee",
    accent2: "#3b82f6",
    icon: "wave",
    label: L("Surf forecast", { ps: "surf.breadcrumb" }),
    chips: [L("Wave height", { ps: "surf.waveHeight" }), L("Period", { ps: "surf.period" }), L("Swell", { ps: "surf.swell" })],
  },
  surfspot: {
    accent: "#06b6d4",
    accent2: "#6366f1",
    icon: "wave",
    label: L("Surf spots", { ps: "surfspot.breadcrumb" }),
  },
  beach: {
    accent: "#38bdf8",
    accent2: "#fbbf24",
    icon: "wave",
    label: L("Beach", { hub: "beach.crumb" }),
  },
  flood: {
    accent: "#60a5fa",
    accent2: "#22d3ee",
    icon: "droplet",
    label: L("Flood risk", { ps: "flood.breadcrumb" }),
    chips: [L("Current discharge", { ps: "hydro.current" }), L("Seasonal normal", { ps: "hydro.seasonalNormal" })],
  },
  river: {
    accent: "#2dd4bf",
    accent2: "#3b82f6",
    icon: "droplet",
    label: L("River weather", { ps: "river.breadcrumb" }),
    chips: [L("Current discharge", { ps: "hydro.current" }), L("Discharge trend", { ps: "hydro.trendSection" })],
  },
  best: {
    accent: "#4ade80",
    accent2: "#38bdf8",
    icon: "sun",
    label: L("Best weather", { ps: "best.breadcrumb" }),
  },
  besttime: {
    accent: "#fbbf24",
    accent2: "#34d399",
    icon: "calendar",
    label: L("Best time to visit", { hub: "bt.crumb" }),
  },
  country: {
    accent: "#4cc9ff",
    accent2: "#8b7bff",
    icon: "globe",
    label: L("Countries", { ui: "nav.countries" }),
  },
  records: {
    accent: "#f472b6",
    accent2: "#fb923c",
    icon: "chart",
    label: L("Weather extremes", { ps: "records.crumb" }),
    chips: [L("Hottest", { ps: "records.ex.hottest" }), L("Coldest", { ps: "records.ex.coldest" }), L("Windiest", { ps: "records.ex.windiest" })],
  },
  outdoor: {
    accent: "#a3e635",
    accent2: "#22d3ee",
    icon: "chart",
    label: L("Outdoor", { ps: "outdoor.crumb" }),
    chips: [L("Hiking", { ps: "outdoor.act.hiking" }), L("Running", { ps: "outdoor.act.running" }), L("Cycling", { ps: "outdoor.act.cycling" })],
  },
  climate: {
    accent: "#fb923c",
    accent2: "#f472b6",
    icon: "chart",
    label: L("Climate", { ps: "climate.city.crumb", ui: "nav.climate" }),
  },
  climateRisk: {
    accent: "#f43f5e",
    accent2: "#fb923c",
    icon: "alert",
    label: L("Climate", { ps: "climate.city.crumb", ui: "nav.climate" }),
  },
  history: {
    accent: "#94a3b8",
    accent2: "#4cc9ff",
    icon: "calendar",
    label: L("Weather history", { ui: "nav.trends" }),
  },
  longrange: {
    accent: "#a78bfa",
    accent2: "#38bdf8",
    icon: "calendar",
    label: L("Long-range forecast", { ui: "nav.longrange" }),
  },
  severe: {
    accent: "#fbbf24",
    accent2: "#ef4444",
    icon: "alert",
    label: L("Severe weather", { ui: "nav.severe" }),
  },
  airport: {
    accent: "#7dd3fc",
    accent2: "#818cf8",
    icon: "plane",
    label: L("Aviation", { ui: "nav.flight" }),
  },
  faq: {
    accent: "#8b7bff",
    accent2: "#4cc9ff",
    icon: "globe",
    label: L("FAQ"),
  },
  compare: {
    accent: "#22d3ee",
    accent2: "#a78bfa",
    icon: "chart",
    label: L("Compare", { hub: "cmp.crumb" }),
  },
  news: {
    accent: "#f472b6",
    accent2: "#8b7bff",
    icon: "radar",
    // "Weather news" stood in every language because the label carried no key at all. The
    // footer link has said "Wetternachrichten" / "気象ニュース" / "أخبار الطقس" all along.
    label: L("Weather news", { ui: "foot.news" }),
  },
  travel: {
    accent: "#34d399",
    accent2: "#fbbf24",
    icon: "pin",
    label: L("Travel", { ui: "nav.travel" }),
  },
  cities: {
    accent: "#4cc9ff",
    accent2: "#34d399",
    icon: "pin",
    label: L("Cities", { hub: "dir.crumb" }),
  },
  event: {
    accent: "#f472b6",
    accent2: "#fbbf24",
    icon: "calendar",
    label: L("Event weather", { ui: "evh.heading" }),
  },
  map: {
    accent: "#4cc9ff",
    accent2: "#22d3ee",
    icon: "radar",
    label: L("Radar & map", { ui: "nav.radar" }),
  },
  brand: {
    accent: "#4cc9ff",
    accent2: "#8b7bff",
    icon: "radar",
    label: L("Global weather intelligence"),
  },
};

const KINDS = new Set(Object.keys(OG_KINDS));
export function isOgKind(s: string): s is OgKind {
  return KINDS.has(s);
}

/** Resolve one label in `lang`. `ps`/`tstr` echo the KEY back when it is missing, which is exactly
 *  the "raw i18n key on a live page" failure mode — so a key that does not resolve is discarded
 *  and the English fallback wins instead. */
function labelText(l: Label, lang: PageLang): string {
  if (l.seo) {
    const v = seoDict(lang)[l.seo];
    if (v) return v;
  }
  if (l.ps) {
    const v = ps(lang, l.ps);
    if (v && v !== l.ps) return v;
  }
  if (l.ui) {
    const v = tstr(lang, l.ui);
    if (v && v !== l.ui) return v;
  }
  if (l.hub) {
    const v = hubStrings(lang)(l.hub);
    if (v && v !== l.hub) return v;
  }
  return l.en;
}

/** The localized kicker for a kind, e.g. "Regen-Nowcast" for `nowcast` in German. */
export function ogKindLabel(kind: OgKind, lang: PageLang): string {
  return labelText(OG_KINDS[kind].label, lang);
}

/** Chip budget: three short labels fit the card, but German/Finnish compounds are far longer than
 *  their English source. Take chips only while they still fit on one line — dropping the tail is
 *  better than a wrapped or clipped row. */
const CHIP_BUDGET = 46;

export function ogKindChips(kind: OgKind, lang: PageLang): string[] {
  const chips = OG_KINDS[kind].chips;
  if (!chips) return [];
  const out: string[] = [];
  let used = 0;
  for (const c of chips) {
    const text = labelText(c, lang);
    if (out.length && used + text.length > CHIP_BUDGET) break;
    out.push(text);
    used += text.length;
  }
  return out;
}
