// Server-side tile-proxy allowlist: maps an INTERNAL tile path to the correct
// upstream URL, or null when the path isn't on the allowlist. The /api/tiles route
// 404s on null — a tile proxy must never become an open relay (no SSRF / no path
// traversal). Every segment is validated. Kept in its own module so the allowlist
// (the security boundary) is unit-tested independently of the route handler.

// Carto raster layers actually used by the maps. Voyager layers live under a
// `rastertiles/` prefix upstream; the allowlist maps our short key to the real
// upstream sub-path so the client never names a raw upstream URL.
const CARTO_LAYERS: Record<string, string> = {
  dark_only_labels: "dark_only_labels",
  dark_nolabels: "dark_nolabels",
  light_only_labels: "light_only_labels",
  light_nolabels: "light_nolabels",
  voyager_nolabels: "rastertiles/voyager_nolabels",
  voyager_only_labels: "rastertiles/voyager_only_labels",
};

// Esri (ArcGIS Online) MapServer raster basemaps — free, key-less, all served from
// the SAME host under .../<service>/MapServer/tile/{z}/{y}/{x}. Exposed by a SHORT
// internal key so the client never names a raw upstream service path, and only these
// allowlisted services resolve (no SSRF / arbitrary service access).
const ESRI_SERVICES: Record<string, string> = {
  imagery: "World_Imagery",
  street: "World_Street_Map",
  topo: "World_Topo_Map",
  ocean: "Ocean/World_Ocean_Base",
  natgeo: "NatGeo_World_Map",
  physical: "World_Physical_Map",
  graydark: "Canvas/World_Dark_Gray_Base",
  graylight: "Canvas/World_Light_Gray_Base",
  // Beschriftungsebenen (transparentes PNG). Seit v1.35.27 tragen ALLE Karten der Seite
  // ihre Beschriftung von hier statt von CARTO, siehe map-styles.ts.
  graydarkref: "Canvas/World_Dark_Gray_Reference",
  graylightref: "Canvas/World_Light_Gray_Reference",
  places: "Reference/World_Boundaries_and_Places",
};

/**
 * Haengt den CARTO-Basemaps-Schluessel an eine Carto-Adresse (`?key=…`, so dokumentiert auf
 * carto.com/basemaps/apikey). Seit CARTO ihn verlangt, liefert jede Kachel ohne Schluessel ein
 * Bild mit dem Aufdruck "API KEY REQUIRED" — mit Status 200, also ohne dass ein Fehler
 * auffaellt. Gemessen am 21.09.2026 auf weathervio.com: alle Grundkarten betroffen.
 *
 * Nur fuer den DIREKTEN Abruf. Laeuft die Kachel ueber den Java-Tile-Streamer (Produktion),
 * haengt DER den Schluessel an — sonst stuende er als `?url=`-Parameter in dessen Zugriffslog.
 * Andere Hosts bekommen ihn nie. Der Schluessel ist serverseitig (`CARTO_BASEMAPS_KEY`, NIE
 * `NEXT_PUBLIC_*`); die Adresse, die der Browser sieht, ist immer `/api/tiles/carto/…`.
 */
export function withCartoKey(upstream: string, key: string | undefined): string {
  const k = (key ?? "").trim();
  if (!k) return upstream;
  try {
    const u = new URL(upstream);
    if (!u.hostname.endsWith(".basemaps.cartocdn.com") || u.search) return upstream;
    u.searchParams.set("key", k);
    return u.toString();
  } catch {
    return upstream;
  }
}

const isInt = (s: string) => /^\d{1,3}$/.test(s);
const isZ = (s: string) => /^\d{1,2}$/.test(s);
const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);
// Two-letter ISO country code for flags.
const isCc = (s: string) => /^[a-z]{2}$/.test(s);

/** Build the upstream URL for an internal tile path, or null if it isn't on the
 *  allowlist (every segment is validated so no path traversal / SSRF is possible). */
export function upstreamFor(parts: string[]): string | null {
  const [provider, ...rest] = parts;

  if (provider === "carto") {
    // carto/<layer>/<z>/<x>/<y>.png  (the y may carry an @2x retina suffix)
    if (rest.length !== 4) return null;
    const [layer, z, x, yFile] = rest;
    const sub = CARTO_LAYERS[layer];
    if (!sub) return null;
    const m = yFile.match(/^(\d{1,3})(@2x)?\.png$/);
    if (!m || !isZ(z) || !isInt(x)) return null;
    const y = m[1];
    const retina = m[2] ?? "";
    // Carto serves the same tile from a/b/c subdomains; pick one deterministically.
    const host = ["a", "b", "c"][(Number(x) + Number(y)) % 3];
    return `https://${host}.basemaps.cartocdn.com/${sub}/${z}/${x}/${y}${retina}.png`;
  }

  if (provider === "arcgis") {
    // arcgis/<service>/<z>/<y>/<x>  (Esri MapServer rasters — note z/y/x order).
    // Back-compat: arcgis/<z>/<y>/<x> with no service segment = World Imagery.
    let service: string;
    let z: string;
    let y: string;
    let x: string;
    if (rest.length === 4) {
      [service, z, y, x] = rest;
    } else if (rest.length === 3) {
      service = "imagery";
      [z, y, x] = rest;
    } else {
      return null;
    }
    const svc = ESRI_SERVICES[service];
    if (!svc || !isZ(z) || !isInt(y) || !isInt(x)) return null;
    return `https://server.arcgisonline.com/ArcGIS/rest/services/${svc}/MapServer/tile/${z}/${y}/${x}`;
  }

  if (provider === "gibs") {
    // gibs/<date>/<z>/<y>/<x>.jpg  (NASA GIBS true-colour)
    if (rest.length !== 4) return null;
    const [date, z, y, xFile] = rest;
    const m = xFile.match(/^(\d{1,3})\.jpg$/);
    if (!isDate(date) || !isZ(z) || !isInt(y) || !m) return null;
    const x = m[1];
    return `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_CorrectedReflectance_TrueColor/default/${date}/GoogleMapsCompatible_Level9/${z}/${y}/${x}.jpg`;
  }

  if (provider === "flag") {
    // flag/<cc>.svg → flagcdn country flag
    if (rest.length !== 1) return null;
    const m = rest[0].match(/^([a-z]{2})\.svg$/);
    if (!m || !isCc(m[1])) return null;
    return `https://flagcdn.com/${m[1]}.svg`;
  }

  return null;
}
