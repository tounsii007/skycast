// Greedy label/pill overlap pruning for the map overlays. The caller projects each
// pill to screen space and sorts it by priority (highest first); this walks that
// order and hides any pill whose box would collide with one already kept — so the
// most important pills win the space.
//
// The naive version is O(n²) (every pill tested against every kept pill). With up
// to ~150 pills repositioned every animation frame on pan/zoom that is wasteful, so
// this uses a SPATIAL HASH: cells are sized to the largest pill (+ the collision
// padding), which guarantees two overlapping pills always land in adjacent cells —
// so a 3×3 neighbour scan is provably equivalent to the all-pairs test while
// touching only O(1) candidates per pill on average. `prunePillOverlapsBrute` is
// the reference implementation the property test checks this against.

export interface Pill {
  x: number;
  y: number;
  w: number;
  h: number;
  onScreen: boolean;
}

// Two centred boxes collide when their centre gap is less than half their summed
// size plus a little breathing room (6 px horizontal, 4 px vertical) — the exact
// test the map has always used.
const PAD_X = 6;
const PAD_Y = 4;
function hits(a: Pill, b: { x: number; y: number; w: number; h: number }): boolean {
  return Math.abs(a.x - b.x) * 2 < a.w + b.w + PAD_X && Math.abs(a.y - b.y) * 2 < a.h + b.h + PAD_Y;
}

type Rect = { x: number; y: number; w: number; h: number };

/** Reference O(n²) pruner — kept as the spec the spatial-hash version must match. */
export function prunePillOverlapsBrute(pills: Pill[]): boolean[] {
  const placed: Rect[] = [];
  return pills.map((en) => {
    let hide = !en.onScreen;
    if (!hide) {
      for (const q of placed) {
        if (hits(en, q)) {
          hide = true;
          break;
        }
      }
    }
    if (!hide) placed.push({ x: en.x, y: en.y, w: en.w, h: en.h });
    return hide;
  });
}

/** O(n) spatial-hash pruner — same result as the brute-force version. */
export function prunePillOverlaps(pills: Pill[]): boolean[] {
  // Cell size = the largest pill plus padding. A collision needs the centre gap to
  // be < (w_a + w_b)/2 + pad ≤ maxW + pad = cellW, so two colliding pills can be at
  // most one cell apart on each axis → the 3×3 neighbour scan finds every collider.
  let maxW = 1;
  let maxH = 1;
  for (const p of pills) {
    if (p.w > maxW) maxW = p.w;
    if (p.h > maxH) maxH = p.h;
  }
  const cellW = maxW + PAD_X;
  const cellH = maxH + PAD_Y;
  const grid = new Map<string, Rect[]>();

  return pills.map((en) => {
    let hide = !en.onScreen;
    const cx = Math.floor(en.x / cellW);
    const cy = Math.floor(en.y / cellH);
    if (!hide) {
      for (let gx = cx - 1; gx <= cx + 1 && !hide; gx++) {
        for (let gy = cy - 1; gy <= cy + 1; gy++) {
          const bucket = grid.get(`${gx},${gy}`);
          if (!bucket) continue;
          for (const q of bucket) {
            if (hits(en, q)) {
              hide = true;
              break;
            }
          }
          if (hide) break;
        }
      }
    }
    if (!hide) {
      const key = `${cx},${cy}`;
      const rect: Rect = { x: en.x, y: en.y, w: en.w, h: en.h };
      const bucket = grid.get(key);
      if (bucket) bucket.push(rect);
      else grid.set(key, [rect]);
    }
    return hide;
  });
}
