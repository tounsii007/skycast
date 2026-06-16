// Curated hand-drawn island outlines for places that are too small to survive
// the coarse world-atlas 110m simplification (so they vanish from a country's
// decoded rings entirely). Each entry is keyed by ISO-A2 and holds a list of
// CLOSED rings (first point repeated as last), every vertex a [lon, lat] pair in
// the SAME geographic space as the decoded TopoJSON rings.
//
// resolveCountry() appends these to the country's rings BEFORE it computes the
// frame, so a curated island is both (a) DRAWN as part of the silhouette and
// (b) able to pull the frame outward via the coastal-proximity rule — provided
// it sits near the mainland (these are coastal by definition, so it does).
//
// To add another island: pick its ISO-A2 country, trace a coarse 6–12 point
// polygon (lon/lat, going around the coast), close the ring by repeating the
// first vertex, and drop it under that country's key. Keep it deliberately
// low-poly — this is a recognisable silhouette blob, not a survey outline.
import type { LonLat } from "./topojson";

export const EXTRA_ISLANDS: Record<string, LonLat[][]> = {
  // Spain — the Balearic Islands, a coastal cluster ~1° east of the mainland that
  // the 110m dataset drops entirely (Spain decodes to a single mainland ring).
  // Three coarse blobs (Ibiza, Mallorca, Menorca); they sit just past the
  // mainland's eastern edge so the proximity rule frames them in as a cluster.
  // (The far-flung Canaries are intentionally NOT here — they must stay absent.)
  ES: [
    // Ibiza (~lon 1.2–1.6, lat 38.6–39.1)
    [
      [1.22, 38.92],
      [1.45, 38.65],
      [1.60, 38.70],
      [1.55, 39.02],
      [1.32, 39.10],
      [1.22, 38.92],
    ],
    // Mallorca (~lon 2.35–3.48, lat 39.26–39.96)
    [
      [2.35, 39.55],
      [2.75, 39.28],
      [3.16, 39.30],
      [3.48, 39.76],
      [3.18, 39.96],
      [2.74, 39.92],
      [2.42, 39.74],
      [2.35, 39.55],
    ],
    // Menorca (~lon 3.80–4.32, lat 39.80–40.10)
    [
      [3.80, 39.92],
      [4.08, 39.81],
      [4.32, 39.93],
      [4.22, 40.10],
      [3.92, 40.06],
      [3.80, 39.92],
    ],
  ],
  // Djerba (~514 km²), off SE Tunisia — absent from the 110m dataset. A coarse
  // octagon roughly covering lon 10.75–11.05, lat 33.65–33.90.
  TN: [
    [
      [10.80, 33.68],
      [10.95, 33.66],
      [11.05, 33.73],
      [11.04, 33.82],
      [10.95, 33.89],
      [10.83, 33.88],
      [10.75, 33.80],
      [10.76, 33.72],
      [10.80, 33.68],
    ],
  ],
};
