// Basemap palette for the unified weather map — the mobile half of the web
// `map-styles.ts`, and the ONE place a basemap tile address is built.
//
// NO CARTO TILES. CARTO has required an API key since 2026 and answers every keyless
// request with an image stamped "API KEY REQUIRED" — at **status 200**, so no counter
// moves and no log line appears; only the user sees the stamp tiled across the map.
// Measured 27.09.2026: `dark_nolabels` at z3 over the Atlantic and at z6 over Berlin came
// back byte-identical (2.513 B, same MD5) — one constant placeholder, not map data. The
// web app dropped CARTO that day (2edaa3ce, v1.35.27) and the app was left behind.
//
// The replacement is Esri (ArcGIS Online) — the same source the satellite, streets,
// terrain, ocean and NatGeo styles already drew from, key-less, over fixed paths:
//   dark / light                  -> Canvas/World_(Dark|Light)_Gray_Base + _Reference
//   satellite / ocean / live sat  -> Reference/World_Boundaries_and_Places
//
// Unlike the web app the phone reaches the upstreams directly (no CORS), so these are the
// real tile URLs rather than a proxy path.

import 'package:flutter/material.dart';

const _esri = 'https://server.arcgisonline.com/ArcGIS/rest/services/';

/// Esri MapServer rasters are addressed `{z}/{y}/{x}` — ROW before COLUMN, the reverse of
/// the XYZ order CARTO and GIBS use. A CARTO-shaped `{z}/{x}/{y}` template pointed at an
/// Esri host does not fail: measured 27.09.2026, z3 y/x swapped answered 200 with a
/// different square of the world (2.850 B vs 10.013 B), and coordinates past the edge
/// answered 200 with a blank grey tile. Nothing but the eye catches it, so
/// `basemap_no_carto_test.dart` holds the order.
const _tile = '/MapServer/tile/{z}/{y}/{x}';

/// Where the Canvas basemaps actually stop. Esri advertises LODs to z23 but serves a pale
/// "map data not yet available" tile from z17 on (measured over Berlin: z16 = 8.823 B of
/// real map, z17 = 2.521 B of grey). Inert while [MapOptions.maxZoom] stays at 12 — the
/// cap is here so raising that ceiling does not turn the map white.
const kCanvasMaxNativeZoom = 16;

/// One basemap style: a base raster plus an optional separate labels raster, kept legible
/// over a vivid weather overlay.
///
/// Every provider here is addressed by a plain path, so there is no `{s}` subdomain and no
/// `{r}` retina suffix to fill in — see the note on [Basemap.url].
class Basemap {
  final String labelKey;
  final IconData icon;

  /// Tile template. Carries `{z}/{y}/{x}` (Esri) or `{z}/{x}/{y}` (GIBS), and `{date}`
  /// when [live]. It must NOT carry `{s}` or `{r}`: flutter_map reads `retinaMode: true`
  /// on a template without `{r}` as *simulated* retina, which quietly drops a zoom level
  /// off the layer and requests the coarser tile instead.
  final String url;

  /// Separate labels raster, or null when the base is already labelled.
  final String? labels;

  /// Deepest zoom the provider has real data for; above it flutter_map upscales.
  final int maxNativeZoom;

  /// livesat only: fill `{date}` with yesterday's NASA pass.
  final bool live;

  const Basemap(this.labelKey, this.icon, this.url,
      {this.labels, this.maxNativeZoom = 19, this.live = false});
}

/// Flat unlabelled canvas — the base of the dark / light styles.
const _canvasDark = '${_esri}Canvas/World_Dark_Gray_Base$_tile';
const _canvasLight = '${_esri}Canvas/World_Light_Gray_Base$_tile';

/// Its matching reference layer (transparent, restrained).
const _canvasDarkLabels = '${_esri}Canvas/World_Dark_Gray_Reference$_tile';
const _canvasLightLabels = '${_esri}Canvas/World_Light_Gray_Reference$_tile';

/// Labels over imagery (satellite / ocean / NASA): light type with a dark seam.
const _imageryLabels = '${_esri}Reference/World_Boundaries_and_Places$_tile';

/// Ordered palette — index 0 (satellite) is the default and the order is the style-picker
/// row order. Mirrors the web `BASEMAP_LIST`.
const kBasemaps = <Basemap>[
  Basemap('map.layerSatellite', Icons.satellite_alt_rounded, '${_esri}World_Imagery$_tile',
      labels: _imageryLabels),
  Basemap('map.styleDark', Icons.dark_mode_rounded, _canvasDark,
      labels: _canvasDarkLabels, maxNativeZoom: kCanvasMaxNativeZoom),
  Basemap('map.styleLight', Icons.light_mode_rounded, _canvasLight,
      labels: _canvasLightLabels, maxNativeZoom: kCanvasMaxNativeZoom),
  Basemap('map.styleStreets', Icons.map_rounded, '${_esri}World_Street_Map$_tile'),
  Basemap('map.styleTerrain', Icons.terrain_rounded, '${_esri}World_Topo_Map$_tile'),
  Basemap('map.styleOcean', Icons.water_rounded, '${_esri}Ocean/World_Ocean_Base$_tile',
      labels: _imageryLabels, maxNativeZoom: 13),
  Basemap('map.styleNatGeo', Icons.public_rounded, '${_esri}NatGeo_World_Map$_tile',
      maxNativeZoom: 16),
  Basemap(
      'map.styleLiveSat',
      Icons.brightness_5_rounded,
      'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/'
          'MODIS_Terra_CorrectedReflectance_TrueColor/default/{date}/'
          'GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg',
      labels: _imageryLabels,
      maxNativeZoom: 9,
      live: true),
];

/// Fills `{date}` with yesterday's date (UTC): NASA GIBS publishes true-colour imagery
/// about a day late, so today's pass is not there yet. Shared by the map layer and the
/// style thumbnail so one style cannot ask for a different day than its own preview.
String gibsTileUrl(String template, {DateTime? now}) {
  final d = (now ?? DateTime.now()).toUtc().subtract(const Duration(days: 1));
  final date = '${d.year}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';
  return template.replaceAll('{date}', date);
}

/// A representative z3 tile URL for a style, used as its live thumbnail in the picker.
/// The substitution is by name, so it serves both tile orders.
String basemapSwatchUrl(Basemap b, {DateTime? now}) {
  final u = b.live ? gibsTileUrl(b.url, now: now) : b.url;
  return u.replaceAll('{z}', '3').replaceAll('{x}', '4').replaceAll('{y}', '3');
}
