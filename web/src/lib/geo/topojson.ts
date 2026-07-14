// Minimal, dependency-free TopoJSON country extractor. Fetches world-atlas
// countries-110m once (cached at module scope), decodes ONE country's rings,
// and frames on its largest landmass PLUS the coastal-island cluster around it
// so nearby islands (ES→Balearics, IT→Sicily/Sardinia, GR→Aegean) are kept in
// frame, while FAR overseas territories (ES→Canaries, FR→Guiana, US→Alaska)
// still fall outside the frame and don't blow up the equirectangular projection.
import { ISO_A2_TO_NUM } from "./iso-a2-to-num";
import { EXTRA_ISLANDS } from "./extra-islands";

export type LonLat = [number, number];
export interface CountryShape {
  rings: LonLat[][]; // all rings incl. islands — drawn (clipped to the panel)
  // Framing bbox = mainland (largest-bbox ring) UNIONED with every nearby
  // coastal-island ring (see resolveCountry). Drives BOTH the projector and the
  // weather grid, so the grid now samples the coastal islands too (desirable —
  // the islands get real conditions instead of mainland-only data). Far overseas
  // territories are deliberately excluded so the fit doesn't degenerate.
  frame: { minLon: number; minLat: number; maxLon: number; maxLat: number };
  name: string;
}

// Same-origin atlas route (proxies the jsDelivr world-atlas file server-side and
// caches it hard), so the browser never names the CDN origin.
const TOPO_URL = "/api/atlas";

interface RawTopo {
  transform?: { scale: [number, number]; translate: [number, number] };
  arcs: [number, number][][];
  objects: { countries: { geometries: RawGeom[] } };
}
interface RawGeom {
  type: string;
  id?: string | number;
  properties?: { name?: string };
  arcs: number[][] | number[][][];
}

let topoCache: RawTopo | null = null;
let topoPromise: Promise<RawTopo> | null = null;

// One-time static asset — deliberately NOT tied to a per-request AbortSignal
// (a cancelled weather fetch must not poison the shared, cached topology).
async function loadTopo(): Promise<RawTopo> {
  if (topoCache) return topoCache;
  if (!topoPromise) {
    topoPromise = fetch(TOPO_URL, { signal: AbortSignal.timeout(10000) })
      .then((r) => {
        if (!r.ok) throw new Error(`world-atlas ${r.status}`);
        return r.json() as Promise<RawTopo>;
      })
      .catch((e) => {
        topoPromise = null; // allow a later call to retry after a transient failure
        throw e;
      });
  }
  topoCache = await topoPromise;
  return topoCache;
}

function makeRingDecoder(topo: RawTopo) {
  const t = topo.transform;
  const arcs = topo.arcs;
  const decodeArc = (i: number): LonLat[] => {
    let x = 0;
    let y = 0;
    return arcs[i].map(([dx, dy]) => {
      x += dx;
      y += dy;
      return (t ? [x * t.scale[0] + t.translate[0], y * t.scale[1] + t.translate[1]] : [x, y]) as LonLat;
    });
  };
  return (indices: number[]): LonLat[] => {
    const ring: LonLat[] = [];
    for (const idx of indices) {
      let pts = decodeArc(idx < 0 ? ~idx : idx);
      if (idx < 0) pts = pts.slice().reverse();
      if (ring.length) pts = pts.slice(1); // drop the shared join vertex
      for (const p of pts) ring.push(p);
    }
    return ring;
  };
}

const bboxArea = (ring: LonLat[]) => {
  let a = 180;
  let b = 90;
  let c = -180;
  let d = -90;
  for (const [lon, lat] of ring) {
    if (lon < a) a = lon;
    if (lon > c) c = lon;
    if (lat < b) b = lat;
    if (lat > d) d = lat;
  }
  return { area: (c - a) * (d - b), box: { minLon: a, minLat: b, maxLon: c, maxLat: d } };
};

export async function resolveCountry(
  countryCode: string,
  countryName?: string,
): Promise<CountryShape | null> {
  let topo: RawTopo;
  try {
    topo = await loadTopo();
  } catch {
    return null;
  }
  const geoms = topo.objects?.countries?.geometries ?? [];
  const num = ISO_A2_TO_NUM[(countryCode || "").toUpperCase()];
  let g = num ? geoms.find((x) => String(x.id) === num) : undefined;
  if (!g && countryName) {
    const norm = (s: string) => s.toLowerCase().replace(/^the /, "").replace(/&/g, "and").replace(/[^a-z]/g, "");
    const target = norm(countryName);
    g = geoms.find((x) => norm(String(x.properties?.name ?? "")) === target);
  }
  if (!g) return null;

  try {
    const ringFrom = makeRingDecoder(topo);
    const rings: LonLat[][] = [];
    if (g.type === "Polygon") {
      for (const r of g.arcs as number[][]) rings.push(ringFrom(r));
    } else if (g.type === "MultiPolygon") {
      for (const poly of g.arcs as number[][][]) for (const r of poly) rings.push(ringFrom(r));
    }
    // Append any curated mini-islands (too small for the 110m dataset, e.g.
    // Tunisia's Djerba) BEFORE framing, so they're both drawn AND able to pull
    // the frame out via the coastal-proximity rule below.
    const extra = EXTRA_ISLANDS[(countryCode || "").toUpperCase()];
    if (extra) for (const r of extra) rings.push(r);
    if (!rings.length) return null;

    // Start the frame on the largest-bbox-area ring (the mainland).
    let mainland = bboxArea(rings[0]);
    let mainlandRing = rings[0];
    for (const r of rings.slice(1)) {
      const bb = bboxArea(r);
      if (bb.area > mainland.area) {
        mainland = bb;
        mainlandRing = r;
      }
    }
    const m = mainland.box;
    // Coastal-island clustering: expand the frame to include any OTHER ring whose
    // bbox sits CLOSE to the mainland, while leaving FAR overseas territories
    // outside the frame (they stay clipped, as before). "Close" = the lon AND lat
    // gaps between the ring's bbox and the mainland bbox are each under a
    // proximity threshold. The threshold scales with the mainland's larger
    // dimension (so a wide country tolerates a slightly wider island gap) but is
    // clamped between an absolute FLOOR (so tiny mainlands still grab very-near
    // islands) and an absolute CEIL. The CEIL is the load-bearing part: without
    // it a continent-sized mainland (US span ~58°) would get a ~20° tolerance and
    // wrongly swallow Alaska (~5° gap). Measured gaps: coastal islands sit ≤~1.3°
    // out (IT Sicily/Sardinia 0°, GR Crete 0.7°, FR Corsica 0.4°, ES Balearics
    // ~1.3°), while excluded territories are far beyond 3° (US Alaska ~5°, ES
    // Canaries ~6.5° lat) — so a 3° ceiling cleanly separates the two.
    const PROXIMITY_FRAC = 0.35; // fraction of the mainland's larger span
    const PROXIMITY_FLOOR = 1.5; // degrees — always-near band for tiny mainlands
    const PROXIMITY_CEIL = 3.0; // degrees — cap so huge mainlands don't grab far landmasses
    const span = Math.max(m.maxLon - m.minLon, m.maxLat - m.minLat);
    const nearLimit = Math.min(Math.max(span * PROXIMITY_FRAC, PROXIMITY_FLOOR), PROXIMITY_CEIL);
    // 1-D gap between two intervals (0 when they overlap or touch).
    const gap = (loA: number, hiA: number, loB: number, hiB: number) =>
      loA > hiB ? loA - hiB : loB > hiA ? loB - hiA : 0;
    const frame = { ...m };
    for (const r of rings) {
      if (r === mainlandRing) continue; // skip the mainland itself
      const { box: b } = bboxArea(r);
      const dLon = gap(b.minLon, b.maxLon, m.minLon, m.maxLon);
      const dLat = gap(b.minLat, b.maxLat, m.minLat, m.maxLat);
      if (dLon > nearLimit || dLat > nearLimit) continue; // far territory — leave clipped
      if (b.minLon < frame.minLon) frame.minLon = b.minLon;
      if (b.minLat < frame.minLat) frame.minLat = b.minLat;
      if (b.maxLon > frame.maxLon) frame.maxLon = b.maxLon;
      if (b.maxLat > frame.maxLat) frame.maxLat = b.maxLat;
    }
    // Antimeridian guard: a frame wider than 180° means the country wraps the
    // dateline (e.g. Russia / Fiji) — the equirectangular fit degenerates, so
    // bail to the no-data state rather than render a crushed sliver. These
    // countries are also excluded from the picker. (Checked on the EXPANDED
    // frame so a far-flung-but-near-ish ring can't silently widen us past 180°.)
    if (frame.maxLon - frame.minLon > 180) return null;
    return { rings, frame, name: String(g.properties?.name ?? countryCode) };
  } catch {
    return null; // malformed / out-of-range arc index — honor the null contract
  }
}
