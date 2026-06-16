// Dependency-free fit-bbox equirectangular projector with cos(lat) aspect
// correction. ONE projector instance is shared by the silhouette path, the
// heatmap raster, the city markers and the wind arrows — that shared transform
// is what guarantees pixel-exact alignment.
import type { LonLat } from "./topojson";

export interface Projector {
  project(p: LonLat): [number, number];
}

export function makeProjector(
  frame: { minLon: number; minLat: number; maxLon: number; maxLat: number },
  width: number,
  height: number,
  pad = 16,
): Projector {
  const { minLon, minLat, maxLon, maxLat } = frame;
  const midLat = (minLat + maxLat) / 2;
  const kx = Math.cos((midLat * Math.PI) / 180); // shrink lon so the country isn't stretched
  const geoW = Math.max((maxLon - minLon) * kx, 1e-6);
  const geoH = Math.max(maxLat - minLat, 1e-6);
  const availW = Math.max(width - pad * 2, 1);
  const availH = Math.max(height - pad * 2, 1);
  const scale = Math.min(availW / geoW, availH / geoH); // fit the longest axis
  const drawW = geoW * scale;
  const drawH = geoH * scale;
  const offX = pad + (availW - drawW) / 2;
  const offY = pad + (availH - drawH) / 2;
  return {
    project([lon, lat]) {
      return [offX + (lon - minLon) * kx * scale, offY + (maxLat - lat) * scale]; // north at top
    },
  };
}

export function buildPath2D(rings: LonLat[][], proj: Projector): Path2D {
  const path = new Path2D();
  for (const ring of rings) {
    for (let i = 0; i < ring.length; i++) {
      const [x, y] = proj.project(ring[i]);
      if (i === 0) path.moveTo(x, y);
      else path.lineTo(x, y);
    }
    path.closePath();
  }
  return path;
}

export function buildPathD(rings: LonLat[][], proj: Projector): string {
  let d = "";
  for (const ring of rings) {
    for (let i = 0; i < ring.length; i++) {
      const [x, y] = proj.project(ring[i]);
      d += (i === 0 ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1);
    }
    d += "Z";
  }
  return d;
}
