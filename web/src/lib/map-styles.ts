// Basemap-style palette for the unified weather map (/map). The map has TWO
// orthogonal axes: the BASEMAP style (this file) and the weather OVERLAY
// (precip / clouds / temp / wind). All tiles load through the same-origin tile
// proxy (/api/tiles/...), whose allowlist maps these short keys to Esri / Carto /
// NASA upstreams — the browser never names an upstream tile origin.
//
// Each style is modelled as a base raster + an optional separate labels raster:
// self-labelled providers (streets / topo / NatGeo) set `labels: null` and the
// label layer is hidden; imagery / canvas styles get a Carto label raster on top
// so place names stay readable. `bg` paints behind tiles while they stream in,
// `light` flips marker/label treatments for bright basemaps, and `maxzoom` caps
// the source so MapLibre OVERZOOMS (smoothly scales) the deepest native tile for
// low-resolution providers instead of requesting non-existent z18+ tiles.

export type BasemapKey =
  | "satellite"
  | "dark"
  | "light"
  | "streets"
  | "terrain"
  | "ocean"
  | "natgeo"
  | "livesat";

export interface Basemap {
  key: BasemapKey;
  /** i18n key for the human label shown on the style swatch. */
  labelKey: string;
  /** i18n key for the one-line description under the label (Apple-Maps-style card). */
  descKey: string;
  /** Base raster tile URL templates (proxied). For `livesat` see baseTilesFor(). */
  base: string[];
  /** Separate labels raster, or null when the base is already labelled. */
  labels: string[] | null;
  /** Background colour painted behind the tiles. */
  bg: string;
  /** True for bright basemaps (drives contrast tweaks at call sites). */
  light: boolean;
  /** Source maxzoom cap so MapLibre overzooms low-res providers. */
  maxzoom: number;
  /** Per-style upstream attribution (shown in the map's attribution control). */
  attribution: string;
}

const carto = (layer: string): string[] => [`/api/tiles/carto/${layer}/{z}/{x}/{y}.png`];
const esri = (service: string): string[] => [`/api/tiles/arcgis/${service}/{z}/{y}/{x}`];

const ATTR_ESRI = "Tiles © Esri · Data: Open-Meteo · Radar: RainViewer";
const ATTR_CARTO = "© OpenStreetMap, © CARTO · Data: Open-Meteo · Radar: RainViewer";
const ATTR_NASA = "Satellite: NASA EOSDIS GIBS · Data: Open-Meteo";

/**
 * Ordered palette — the first entry is the default and the order is the swatch
 * row order. Eight distinct looks: a true-colour satellite, two flat canvases
 * (dark / light), self-labelled streets / terrain / NatGeo, an ocean bathymetry
 * map, and yesterday's live NASA satellite pass.
 */
export const BASEMAPS: Record<BasemapKey, Basemap> = {
  satellite: {
    key: "satellite",
    labelKey: "map.layerSatellite", // reuse the existing "Satellite" key (all 30 locales)
    descKey: "map.desc.satellite",
    base: esri("imagery"),
    labels: carto("dark_only_labels"),
    bg: "#05070f",
    light: false,
    maxzoom: 19,
    attribution: ATTR_ESRI,
  },
  dark: {
    key: "dark",
    labelKey: "map.styleDark",
    descKey: "map.desc.dark",
    base: carto("dark_nolabels"),
    labels: carto("dark_only_labels"),
    bg: "#05070f",
    light: false,
    maxzoom: 20,
    attribution: ATTR_CARTO,
  },
  light: {
    key: "light",
    labelKey: "map.styleLight",
    descKey: "map.desc.light",
    base: carto("light_nolabels"),
    labels: carto("light_only_labels"),
    bg: "#e6ebf2",
    light: true,
    maxzoom: 20,
    attribution: ATTR_CARTO,
  },
  streets: {
    key: "streets",
    labelKey: "map.styleStreets",
    descKey: "map.desc.streets",
    base: esri("street"),
    labels: null,
    bg: "#e8e6df",
    light: true,
    maxzoom: 19,
    attribution: ATTR_ESRI,
  },
  terrain: {
    key: "terrain",
    labelKey: "map.styleTerrain",
    descKey: "map.desc.terrain",
    base: esri("topo"),
    labels: null,
    bg: "#dfe3da",
    light: true,
    maxzoom: 19,
    attribution: ATTR_ESRI,
  },
  ocean: {
    key: "ocean",
    labelKey: "map.styleOcean",
    descKey: "map.desc.ocean",
    base: esri("ocean"),
    labels: carto("dark_only_labels"),
    bg: "#0c2436",
    light: false,
    maxzoom: 13,
    attribution: ATTR_ESRI,
  },
  natgeo: {
    key: "natgeo",
    labelKey: "map.styleNatGeo",
    descKey: "map.desc.natgeo",
    base: esri("natgeo"),
    labels: null,
    bg: "#e4dfd2",
    light: true,
    maxzoom: 16,
    attribution: ATTR_ESRI,
  },
  livesat: {
    key: "livesat",
    labelKey: "map.styleLiveSat",
    descKey: "map.desc.livesat",
    base: [], // computed per-day in baseTilesFor()
    labels: carto("dark_only_labels"),
    bg: "#05070f",
    light: false,
    maxzoom: 9,
    attribution: ATTR_NASA,
  },
};

/** Ordered list for rendering the swatch row. */
export const BASEMAP_LIST: Basemap[] = Object.values(BASEMAPS);

/** Default basemap shown on first load. */
export const DEFAULT_BASEMAP: BasemapKey = "satellite";

/** Type guard for a URL/string param coming from outside. */
export function isBasemapKey(v: string | null | undefined): v is BasemapKey {
  return !!v && Object.prototype.hasOwnProperty.call(BASEMAPS, v);
}

/**
 * Base tiles for a style. `livesat` is the only dynamic one: NASA GIBS publishes
 * true-colour imagery with a ~1-day delay, so we request yesterday's pass (the
 * date is validated server-side by the tile proxy).
 */
export function baseTilesFor(key: BasemapKey): string[] {
  if (key === "livesat") {
    const date = new Date(Date.now() - 24 * 3600_000).toISOString().slice(0, 10);
    return [`/api/tiles/gibs/${date}/{z}/{y}/{x}.jpg`];
  }
  return BASEMAPS[key].base;
}
