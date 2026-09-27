// Basemap-style palette for the unified weather map (/map). The map has TWO
// orthogonal axes: the BASEMAP style (this file) and the weather OVERLAY
// (precip / clouds / temp / wind). All tiles load through the same-origin tile
// proxy (/api/tiles/...), whose allowlist maps these short keys to Esri / NASA
// upstreams — the browser never names an upstream tile origin.
//
// Each style is modelled as a base raster + an optional separate labels raster:
// self-labelled providers (streets / topo / NatGeo) set `labels: null` and the
// label layer is hidden; imagery / canvas styles get an Esri label raster on top
// so place names stay readable. `bg` paints behind tiles while they stream in,
// `light` flips marker/label treatments for bright basemaps, and `maxzoom` caps
// the source so MapLibre OVERZOOMS (smoothly scales) the deepest native tile for
// low-resolution providers instead of requesting non-existent z18+ tiles.

import { tileCredit } from "./map-attribution";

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

const esri = (service: string): string[] => [`/api/tiles/arcgis/${service}/{z}/{y}/{x}`];

/**
 * KEINE CARTO-KACHELN MEHR (v1.35.27). CARTO verlangt seit 2026 einen API-Schluessel und
 * liefert ohne ihn eine Kachel mit dem Aufdruck "API KEY REQUIRED" — mit **Status 200**, also
 * ohne dass ein Fehler auffaellt. Gemessen am 27.09.2026 auf weathervio.com: die Kachel kam
 * mit 2005 Byte durch den eigenen Proxy, und da eine Karte aus Dutzenden Kacheln besteht,
 * lag der Aufdruck als Raster ueber der ganzen Flaeche. Betroffen waren ALLE vier Karten der
 * Seite (Hauptkarte, Stadt-Radar, Radar-Vorschau, Kartenvorschau).
 *
 * Der Ersatz kommt von Esri (ArcGIS Online): dieselbe Quelle, die die Satelliten- und
 * Strassenkarte schon tragen, keyfrei, ueber denselben Proxy. Die drei Helfer unten sind der
 * EINZIGE Ort, an dem eine Grundkarten-Adresse entsteht — die anderen drei Karten holen sie
 * hier ab, damit ein Anbieterwechsel nie wieder an vier Stellen nachgezogen werden muss.
 */
/** Flache Leinwand ohne Beschriftung — die Basis fuer den dunklen / hellen Stil. */
export const canvasBaseTiles = (theme: "dark" | "light"): string[] =>
  esri(theme === "light" ? "graylight" : "graydark");
/** Die passende Beschriftungsebene dazu (transparent, dezent). */
export const canvasLabelTiles = (theme: "dark" | "light"): string[] =>
  esri(theme === "light" ? "graylightref" : "graydarkref");
/** Beschriftung ueber Bildkarten (Satellit / Ozean / NASA): heller Text mit dunklem Saum. */
export const imageryLabelTiles = (): string[] => esri("places");

/**
 * Wo die echten Daten aufhoeren. Esris Canvas-Dienste melden im Metadatensatz LODs bis z23,
 * liefern ab **z17** aber eine hellgraue "Map data not yet available"-Kachel (gemessen ueber
 * Berlin: z16 = 9.739 Byte, dunkel; z17 = 2.521 Byte, zu 94 % #cccccc). Ohne diese Kappung
 * waere aus dem CARTO-Wasserzeichen also nur der naechste sichtbare Fehler geworden — eine
 * Karte, die beim Hineinzoomen weiss wird. Mit ihr ueberzoomt MapLibre die z16-Kachel.
 */
export const CANVAS_MAXZOOM = 16;

/**
 * DER NACHWEIS JE STIL, aus den Diensten, die der Stil WIRKLICH anfragt — Grundkarte plus
 * Beschriftungsebene. Bis v1.35.42 stand hier ein Blankettext ("Tiles © Esri") fuer sieben
 * Stile auf sechs verschiedenen Diensten; er nannte die Datenlieferanten nicht, die Esri
 * verlangt, und beim Satellitenstil auch nicht dieselben wie beim Strassenstil. Woher die Namen
 * kommen und was Esri genau fordert, steht in `lib/map-attribution.ts`.
 *
 * "· Data: Open-Meteo" bleibt daneben stehen: das betrifft nicht die Kacheln, sondern die
 * Wetterebene darueber.
 */
const withData = (credit: string) => `${credit} · Data: Open-Meteo`;
const ATTR_IMAGERY = withData(tileCredit(["imagery", "places"]));
const ATTR_CANVAS = withData(tileCredit(["graylight", "graylightref"]));
const ATTR_STREET = withData(tileCredit(["street"]));
const ATTR_TOPO = withData(tileCredit(["topo"]));
const ATTR_OCEAN = withData(tileCredit(["ocean", "places"]));
const ATTR_NATGEO = withData(tileCredit(["natgeo"]));
// Der Satellitenstil von NASA, die Beschriftung darueber aber von Esri — deshalb nennt dieser
// Nachweis BEIDE. Vorher nannte er nur NASA, obwohl auf jeder Kachel eine Esri-Ebene lag.
const ATTR_LIVESAT = withData(tileCredit(["gibs", "places"]));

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
    labels: imageryLabelTiles(),
    bg: "#05070f",
    light: false,
    maxzoom: 19,
    attribution: ATTR_IMAGERY,
  },
  dark: {
    key: "dark",
    labelKey: "map.styleDark",
    descKey: "map.desc.dark",
    base: canvasBaseTiles("dark"),
    labels: canvasLabelTiles("dark"),
    bg: "#05070f",
    light: false,
    maxzoom: CANVAS_MAXZOOM,
    attribution: ATTR_CANVAS,
  },
  light: {
    key: "light",
    labelKey: "map.styleLight",
    descKey: "map.desc.light",
    base: canvasBaseTiles("light"),
    labels: canvasLabelTiles("light"),
    bg: "#e6ebf2",
    light: true,
    maxzoom: CANVAS_MAXZOOM,
    attribution: ATTR_CANVAS,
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
    attribution: ATTR_STREET,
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
    attribution: ATTR_TOPO,
  },
  ocean: {
    key: "ocean",
    labelKey: "map.styleOcean",
    descKey: "map.desc.ocean",
    base: esri("ocean"),
    labels: imageryLabelTiles(),
    bg: "#0c2436",
    light: false,
    maxzoom: 13,
    attribution: ATTR_OCEAN,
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
    attribution: ATTR_NATGEO,
  },
  livesat: {
    key: "livesat",
    labelKey: "map.styleLiveSat",
    descKey: "map.desc.livesat",
    base: [], // computed per-day in baseTilesFor()
    labels: imageryLabelTiles(),
    bg: "#05070f",
    light: false,
    maxzoom: 9,
    attribution: ATTR_LIVESAT,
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
