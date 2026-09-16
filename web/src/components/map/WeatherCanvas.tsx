"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as MLMap } from "maplibre-gl";
import type { GridPoint } from "@/lib/open-meteo";
import { layerSpec } from "@/lib/outlook-layers";
import { adaptiveParticleBudget, emaFrameMs } from "@/lib/perf";
import { advect } from "@/lib/particle-field";

export interface FieldBounds {
  minLat: number;
  maxLat: number;
  minLon: number;
  maxLon: number;
}

interface Props {
  map: MLMap | null;
  layer: "precip" | "clouds" | "temp" | "wind" | "satellite";
  points: GridPoint[];
  gridN: number;
  bounds: FieldBounds | null;
  opacity: number;
  /** Whether the active basemap is a LIGHT one — selects the high-contrast wind
   *  palette so the flow stays clearly visible over pale streets/terrain maps. */
  lightBase?: boolean;
  /** Draw 5 °C isotherm contour lines over the temperature field (optional) so the
   *  gradient's structure — where it's steep, where it's flat — reads at a glance. */
  isotherms?: boolean;
}

interface Particle {
  lng: number;
  lat: number;
  age: number;
  max: number;
  // Previous frame's projected screen point, so each step projects once (the
  // new position) and draws the segment to the carried point.
  sx: number;
  sy: number;
}

// Wind-speed (km/h) → colour ramp. TWO palettes so the flow stays high-contrast on
// ANY basemap: bright cool→warm tones on DARK bases (satellite/dark/ocean), and DEEP
// SATURATED tones on LIGHT bases (light/streets/terrain/NatGeo) — a pale-blue calm
// particle is essentially invisible on a bright street map, so light bases get a
// deep-blue→teal→orange→crimson ramp that reads clearly over pale terrain.
const SPEED_STOPS_DARK: [number, [number, number, number]][] = [
  [0, [120, 190, 255]],
  [20, [120, 230, 200]],
  [40, [255, 210, 76]],
  [65, [255, 93, 108]],
];
const SPEED_STOPS_LIGHT: [number, [number, number, number]][] = [
  [0, [21, 101, 216]],
  [20, [0, 150, 120]],
  [40, [214, 108, 0]],
  [65, [190, 18, 52]],
];

// Particles only ever take one of a handful of distinct stroke colors, so
// quantize speed into fixed buckets and precompute the `rgb(...)` string for
// each bucket once. speedColor() is then a cheap clamp + index lookup with no
// per-call array or string allocation (was ~2400 allocs/frame).
const SPEED_BUCKET_KMH = 2; // 1 bucket per 2 km/h
const SPEED_MAX_KMH = 120;
function buildSpeedLUT(stops: [number, [number, number, number]][]): string[] {
  const n = Math.ceil(SPEED_MAX_KMH / SPEED_BUCKET_KMH) + 1;
  const lut = new Array<string>(n);
  for (let bi = 0; bi < n; bi++) {
    const s = bi * SPEED_BUCKET_KMH;
    let lo = stops[0];
    let hi = stops[stops.length - 1];
    for (let i = 0; i < stops.length - 1; i++) {
      if (s >= stops[i][0] && s <= stops[i + 1][0]) {
        lo = stops[i];
        hi = stops[i + 1];
        break;
      }
    }
    const span = hi[0] - lo[0] || 1;
    const t = Math.min(1, Math.max(0, (s - lo[0]) / span));
    const r = Math.round(lo[1][0] + (hi[1][0] - lo[1][0]) * t);
    const g = Math.round(lo[1][1] + (hi[1][1] - lo[1][1]) * t);
    const b = Math.round(lo[1][2] + (hi[1][2] - lo[1][2]) * t);
    lut[bi] = `rgb(${r},${g},${b})`;
  }
  return lut;
}
const SPEED_LUT_DARK = buildSpeedLUT(SPEED_STOPS_DARK);
const SPEED_LUT_LIGHT = buildSpeedLUT(SPEED_STOPS_LIGHT);
function speedColor(s: number, lut: string[]): string {
  let bi = Math.round(s / SPEED_BUCKET_KMH);
  if (bi < 0) bi = 0;
  else if (bi >= lut.length) bi = lut.length - 1;
  return lut[bi];
}

/**
 * Renders the temperature/cloud color field and the animated wind-particle flow
 * on a canvas glued to the MapLibre viewport. Precipitation is handled by the
 * map's national-radar raster tiles, so this canvas hides for that layer.
 */
export function WeatherCanvas({ map, layer, points, gridN, bounds, opacity, lightBase, isotherms }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef(0);
  const fieldRafRef = useRef(0);
  // Adaptive scale (0.25..1) on the area-derived particle budget, driven by the
  // measured frame-time EMA. Persists across re-seeds so a slow device stays
  // throttled when data refreshes.
  const perfScaleRef = useRef(1);
  // Latest props for the imperative render loop (avoids re-binding listeners).
  const stateRef = useRef({ layer, points, gridN, bounds, opacity, lightBase, isotherms });
  useEffect(() => {
    stateRef.current = { layer, points, gridN, bounds, opacity, lightBase, isotherms };
  }, [layer, points, gridN, bounds, opacity, lightBase, isotherms]);
  // Imperative API set up inside the map effect, called by the prop effects below.
  const apiRef = useRef<{ start: () => void; refreshData: () => void } | null>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv || !map) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const sizeCanvas = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const el = map.getContainer();
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
        cv.width = Math.max(1, Math.round(w * dpr));
        cv.height = Math.max(1, Math.round(h * dpr));
        cv.style.width = `${w}px`;
        cv.style.height = `${h}px`;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w, h };
    };

    // Per-grid-point wind components, precomputed whenever `points` changes so
    // the hot loop does no trig and no per-sample allocation. uBuf/vBuf are
    // flat n×n (row-major, matching pts[i*n+j]); fieldN tracks the grid they
    // were built for. sampleUV writes its bilinear result into the reused
    // `uvOut` tuple and returns true/false (no array allocation per particle).
    let uBuf: Float32Array | null = null;
    let vBuf: Float32Array | null = null;
    let fieldN = 0;
    const uvOut: [number, number] = [0, 0];

    const buildField = () => {
      const { points: pts, gridN: n } = stateRef.current;
      if (pts.length < n * n) {
        uBuf = vBuf = null;
        fieldN = 0;
        return;
      }
      if (!uBuf || !vBuf || uBuf.length !== n * n) {
        uBuf = new Float32Array(n * n);
        vBuf = new Float32Array(n * n);
      }
      for (let idx = 0; idx < n * n; idx++) {
        const p = pts[idx];
        const r = (p.windDirection * Math.PI) / 180;
        uBuf[idx] = -p.windSpeed * Math.sin(r);
        vBuf[idx] = -p.windSpeed * Math.cos(r);
      }
      fieldN = n;
    };

    /* Bilinear wind vector (u east, v north, km/h) into `uvOut`; false if off-grid. */
    const sampleUV = (lng: number, lat: number): boolean => {
      const { gridN: n, bounds: b } = stateRef.current;
      if (!b || !uBuf || !vBuf || fieldN !== n) return false;
      const fi = ((lat - b.minLat) / (b.maxLat - b.minLat)) * (n - 1);
      const fj = ((lng - b.minLon) / (b.maxLon - b.minLon)) * (n - 1);
      if (fi < 0 || fi > n - 1 || fj < 0 || fj > n - 1) return false;
      const i0 = Math.floor(fi), j0 = Math.floor(fj);
      const i1 = Math.min(n - 1, i0 + 1), j1 = Math.min(n - 1, j0 + 1);
      const ti = fi - i0, tj = fj - j0;
      const k00 = i0 * n + j0, k01 = i0 * n + j1, k10 = i1 * n + j0, k11 = i1 * n + j1;
      uvOut[0] =
        (uBuf[k00] * (1 - tj) + uBuf[k01] * tj) * (1 - ti) +
        (uBuf[k10] * (1 - tj) + uBuf[k11] * tj) * ti;
      uvOut[1] =
        (vBuf[k00] * (1 - tj) + vBuf[k01] * tj) * (1 - ti) +
        (vBuf[k10] * (1 - tj) + vBuf[k11] * tj) * ti;
      return true;
    };

    const respawn = (p: Particle, b: FieldBounds) => {
      p.lng = b.minLon + Math.random() * (b.maxLon - b.minLon);
      p.lat = b.minLat + Math.random() * (b.maxLat - b.minLat);
      p.age = 0;
      p.max = 50 + Math.random() * 90;
      // Invalidate the carried screen point so the next step re-projects fresh
      // instead of drawing a long streak from a stale position.
      p.sx = NaN;
      p.sy = NaN;
    };

    // Area-derived ceiling (folds in the capped DPR so hi-DPR canvases don't pay
    // full particle cost), and the perf-scaled live target. The adaptive loop
    // adjusts perfScaleRef between 0.25 and 1.
    const PARTICLE_FLOOR = 500;
    const PARTICLE_CEIL = 2400;
    // Per-frame segment scratch (allocated once): stepParticles fills these while
    // advecting so it can draw a batched contrast HALO under all cores, then the
    // coloured cores on top — without a second projection pass.
    const segX0 = new Float32Array(PARTICLE_CEIL);
    const segY0 = new Float32Array(PARTICLE_CEIL);
    const segX1 = new Float32Array(PARTICLE_CEIL);
    const segY1 = new Float32Array(PARTICLE_CEIL);
    const segCol = new Array<string>(PARTICLE_CEIL);
    const areaCount = () => {
      const el = map.getContainer();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const area = (el.clientWidth * el.clientHeight) / 650 / dpr;
      return Math.max(PARTICLE_FLOOR, Math.min(PARTICLE_CEIL, Math.round(area)));
    };
    const targetCount = () =>
      Math.max(PARTICLE_FLOOR, Math.round(areaCount() * perfScaleRef.current));

    const initParticles = () => {
      buildField();
      const b = stateRef.current.bounds;
      const count = targetCount();
      const ps: Particle[] = [];
      for (let i = 0; i < count; i++) {
        const p: Particle = { lng: 0, lat: 0, age: 0, max: 1, sx: NaN, sy: NaN };
        if (b) respawn(p, b);
        p.age = Math.random() * p.max;
        ps.push(p);
      }
      particlesRef.current = ps;
    };

    // Reused offscreen canvas for the low-res IDW field raster.
    let fieldOff: HTMLCanvasElement | null = null;
    let fieldOctx: CanvasRenderingContext2D | null = null;
    // Raw interpolated field values (temperature °C) at each raster cell, kept so
    // the isotherm pass can contour the SAME field the colours came from.
    let valGrid: Float32Array | null = null;

    /* Temperature / cloud field as a SMOOTH inverse-distance-weighted raster
     * (1/d² over the projected grid), blurred + upscaled — a clean continuous
     * gradient instead of the old overlapping radial blobs. Temperature uses the
     * bold broadcast ramp (vivid, clear red on hot) at a strong opacity so it
     * reads as a real heat layer over the basemap (place labels stay on top via
     * the map's labels layer); clouds are white with a per-pixel coverage alpha. */
    const drawField = () => {
      const { points: pts, opacity: op, layer: ly, bounds: b } = stateRef.current;
      const { w, h } = sizeCanvas();
      ctx.clearRect(0, 0, w, h);
      if (!pts.length || !b || (ly !== "temp" && ly !== "clouds")) return;
      const ramp = layerSpec("temp").rgb;

      // The field lives in SCREEN space — project each grid point to CSS px.
      const proj: { x: number; y: number; v: number }[] = [];
      for (const p of pts) {
        const pr = map.project([p.lon, p.lat]);
        proj.push({ x: pr.x, y: pr.y, v: ly === "temp" ? p.temperature : p.cloudCover });
      }
      const np = proj.length;
      if (!np) return;

      const CELL = 8; // px per raster cell (the blur + upscale hide the coarseness)
      const rw = Math.max(2, Math.ceil(w / CELL));
      const rh = Math.max(2, Math.ceil(h / CELL));
      if (!fieldOff) {
        fieldOff = document.createElement("canvas");
        fieldOctx = fieldOff.getContext("2d");
      }
      if (!fieldOctx) return;
      fieldOff.width = rw;
      fieldOff.height = rh;
      const img = fieldOctx.createImageData(rw, rh);
      const data = img.data;
      // Shepard smoothing term: soften the 1/d² weight to 1/(d²+SOFT) so a sample
      // point no longer forms a sharp "bullseye" peak — that peaky kernel is what
      // made the old field read as blotches/blobs. SOFT scales with the on-screen
      // grid spacing so the field stays smooth (creamy gradients, no hard edges)
      // yet still resolves the real temperature structure at any zoom.
      const spacing = Math.sqrt((w * h) / np);
      const SOFT = (spacing * 0.62) * (spacing * 0.62);
      const wantIso = ly === "temp" && stateRef.current.isotherms;
      if (wantIso && (!valGrid || valGrid.length !== rw * rh)) valGrid = new Float32Array(rw * rh);
      let fMin = Infinity, fMax = -Infinity;
      for (let py = 0; py < rh; py++) {
        for (let px = 0; px < rw; px++) {
          const cx = (px + 0.5) * CELL;
          const cy = (py + 0.5) * CELL;
          let wsum = 0;
          let vsum = 0;
          for (let k = 0; k < np; k++) {
            const dx = proj[k].x - cx;
            const dy = proj[k].y - cy;
            const d2 = dx * dx + dy * dy;
            const wk = 1 / (d2 + SOFT);
            wsum += wk;
            vsum += wk * proj[k].v;
          }
          const val = wsum ? vsum / wsum : 0;
          if (wantIso && valGrid) {
            valGrid[py * rw + px] = val;
            if (val < fMin) fMin = val;
            if (val > fMax) fMax = val;
          }
          const o = (py * rw + px) * 4;
          if (ly === "temp") {
            const [r, g, bl] = ramp(val);
            data[o] = r;
            data[o + 1] = g;
            data[o + 2] = bl;
            data[o + 3] = 255;
          } else {
            data[o] = 226;
            data[o + 1] = 236;
            data[o + 2] = 255;
            data[o + 3] = Math.round(Math.max(0, Math.min(1, val / 100)) * 255);
          }
        }
      }
      fieldOctx.putImageData(img, 0, 0);

      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.filter = `blur(${Math.min(9, CELL * 0.7)}px)`;
      // Temperature stays 40–55 % transparent so the terrain/relief of the basemap
      // (mountains, coastlines, rivers) reads clearly THROUGH the heat field —
      // it's a tint over the map, not an opaque sheet. Clouds keep their heavier
      // coverage alpha.
      ctx.globalAlpha = ly === "temp" ? Math.min(0.6, 0.36 + op * 0.3) : Math.min(1, op + 0.1);
      ctx.drawImage(fieldOff, 0, 0, rw, rh, 0, 0, w, h);
      ctx.restore();
      ctx.globalAlpha = 1;
      ctx.filter = "none";

      // ── Isotherms ─────────────────────────────────────────────────────────
      // Crisp 5 °C contour lines over the temperature field (marching squares on
      // the same interpolated grid the colours came from), so the reader sees the
      // gradient's SHAPE — tight bands = a sharp front, wide bands = a calm mass.
      // Drawn after the blurred fill, unblurred, as one batched path stroked twice
      // (soft dark underlay + light core) so the lines stay legible on any colour.
      if (wantIso && valGrid && Number.isFinite(fMin) && fMax - fMin > 0.5) {
        const STEP = 5;
        const t0 = Math.ceil(fMin / STEP) * STEP;
        const t1 = Math.floor(fMax / STEP) * STEP;
        const iso = new Path2D();
        const seg = (ax: number, ay: number, bx: number, by: number) => {
          iso.moveTo((ax + 0.5) * CELL, (ay + 0.5) * CELL);
          iso.lineTo((bx + 0.5) * CELL, (by + 0.5) * CELL);
        };
        for (let T = t0; T <= t1; T += STEP) {
          for (let py = 0; py < rh - 1; py++) {
            for (let px = 0; px < rw - 1; px++) {
              const tl = valGrid[py * rw + px];
              const tr = valGrid[py * rw + px + 1];
              const br = valGrid[(py + 1) * rw + px + 1];
              const bl = valGrid[(py + 1) * rw + px];
              const ci = (tl > T ? 8 : 0) | (tr > T ? 4 : 0) | (br > T ? 2 : 0) | (bl > T ? 1 : 0);
              if (ci === 0 || ci === 15) continue;
              // Edge crossings (linear interpolation) in raster coords.
              const top = px + (T - tl) / (tr - tl || 1e-6);
              const rgt = py + (T - tr) / (br - tr || 1e-6);
              const bot = px + (T - bl) / (br - bl || 1e-6);
              const lft = py + (T - tl) / (bl - tl || 1e-6);
              switch (ci) {
                case 1: case 14: seg(px, lft, bot, py + 1); break;
                case 2: case 13: seg(bot, py + 1, px + 1, rgt); break;
                case 3: case 12: seg(px, lft, px + 1, rgt); break;
                case 4: case 11: seg(top, py, px + 1, rgt); break;
                case 6: case 9: seg(top, py, bot, py + 1); break;
                case 7: case 8: seg(px, lft, top, py); break;
                case 5: seg(px, lft, top, py); seg(bot, py + 1, px + 1, rgt); break;
                case 10: seg(top, py, px + 1, rgt); seg(px, lft, bot, py + 1); break;
              }
            }
          }
        }
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.strokeStyle = "rgba(12,16,28,0.28)";
        ctx.lineWidth = 2.2;
        ctx.stroke(iso);
        ctx.strokeStyle = "rgba(255,255,255,0.55)";
        ctx.lineWidth = 0.9;
        ctx.stroke(iso);
      }
    };

    const scheduleField = () => {
      if (fieldRafRef.current) return;
      fieldRafRef.current = requestAnimationFrame(() => {
        fieldRafRef.current = 0;
        drawField();
      });
    };

    // Reused projection target to avoid the per-call object MapLibre returns.
    const projOut = { x: 0, y: 0 };
    const project = (lng: number, lat: number) => {
      const r = map.project([lng, lat]);
      projOut.x = r.x;
      projOut.y = r.y;
      return projOut;
    };

    // Set by the map "move" handler whenever the camera changes (pan OR zoom).
    // A particle's START point is normally carried from last frame's END
    // projection (one project() per particle) — but that carried point was
    // projected at the PREVIOUS camera. If the camera moved between frames (a
    // +/- zoom, a fling, a pinch), the carried start is at the old zoom/offset
    // while the fresh end is at the new one, so every segment streaks across the
    // camera delta. On a dirty frame we re-project the start from the particle's
    // live geo position, so the flow stays a clean short step at the new camera.
    let cameraDirty = false;

    /*
     * One animation step of the wind-particle flow. `dtFactor` scales advance &
     * ageing to the measured frame time (1 = a nominal 60fps frame) so motion is
     * frame-rate independent. Each particle projects only its NEW position and
     * draws to the screen point carried from last frame (p.sx/p.sy) — one
     * map.project() per particle instead of two (except on camera-dirty frames,
     * where the start is re-projected to avoid zoom/pan streaking).
     */
    const stepParticles = (dtFactor = 1) => {
      const { bounds: b, opacity: op, lightBase } = stateRef.current;
      const dirty = cameraDirty;
      cameraDirty = false;
      const lut = lightBase ? SPEED_LUT_LIGHT : SPEED_LUT_DARK;
      const el = map.getContainer();
      const w = el.clientWidth, h = el.clientHeight;
      if (!b) return;
      // Fade the previous frame toward TRANSPARENT (not dark): destination-out
      // lowers the alpha of existing pixels, leaving comet trails while keeping
      // the basemap + city labels visible under the flow (was a dark veil that
      // accumulated over the map).
      ctx.globalCompositeOperation = "destination-out";
      ctx.globalAlpha = 0.12;
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "source-over";

      const k = 0.0017 * Math.pow(2, 5 - map.getZoom()) * dtFactor;
      ctx.lineCap = "round";
      ctx.globalAlpha = Math.min(1, 0.66 + op * 0.34);
      // First advect + project every particle and STORE its segment, so we can draw a
      // batched contrast HALO under the whole flow, then the coloured cores on top. The
      // halo is the OPPOSITE luminance to the palette (dark under bright/dark-base tones,
      // light under deep/light-base tones), so the flow pops even on MIXED backgrounds —
      // satellite fields, ocean, terrain — where a single-luminance stroke locally washes.
      let n = 0;
      for (const p of particlesRef.current) {
        if (!sampleUV(p.lng, p.lat)) {
          respawn(p, b);
          continue;
        }
        const u = uvOut[0], v = uvOut[1];
        const [lng2, lat2] = advect(p.lng, p.lat, u, v, k);
        // Start point: carried from last frame; re-project on (re)spawn OR when
        // the camera moved this frame (else the carried point is at the old
        // zoom/offset and the segment streaks across the camera delta).
        let ax = p.sx, ay = p.sy;
        if (dirty || Number.isNaN(ax)) {
          const a = project(p.lng, p.lat);
          ax = a.x;
          ay = a.y;
        }
        const c = project(lng2, lat2);
        segX0[n] = ax; segY0[n] = ay; segX1[n] = c.x; segY1[n] = c.y;
        segCol[n] = speedColor(Math.sqrt(u * u + v * v), lut);
        n++;
        p.lng = lng2;
        p.lat = lat2;
        p.sx = c.x;
        p.sy = c.y;
        p.age += dtFactor;
        if (
          p.age > p.max ||
          lat2 < b.minLat || lat2 > b.maxLat || lng2 < b.minLon || lng2 > b.maxLon ||
          c.x < -30 || c.y < -30 || c.x > w + 30 || c.y > h + 30
        ) {
          respawn(p, b);
        }
      }
      // Halo — a single batched stroke (constant style) beneath every segment.
      ctx.lineWidth = 3.4;
      ctx.strokeStyle = lightBase ? "rgba(255,255,255,0.6)" : "rgba(3,7,18,0.5)";
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        ctx.moveTo(segX0[i], segY0[i]);
        ctx.lineTo(segX1[i], segY1[i]);
      }
      ctx.stroke();
      // Coloured cores on top (speed palette), grouped by colour to cut state churn.
      ctx.lineWidth = 1.9;
      let curColor = "";
      for (let i = 0; i < n; i++) {
        if (segCol[i] !== curColor) {
          ctx.strokeStyle = segCol[i];
          curColor = segCol[i];
        }
        ctx.beginPath();
        ctx.moveTo(segX0[i], segY0[i]);
        ctx.lineTo(segX1[i], segY1[i]);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const FRAME_MS = 1000 / 60; // nominal frame, used to normalize dt
    const BUDGET = { target: 24, min: PARTICLE_FLOOR, max: PARTICLE_CEIL }; // ~40fps
    let mode = "";
    let pageVisible = typeof document === "undefined" || !document.hidden;
    let onScreen = true; // updated by IntersectionObserver
    let last = 0;
    let emaMs = 0;
    let tuneCounter = 0;

    const reducedMotion = () =>
      typeof window !== "undefined" &&
      !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    // Grow/shrink the live particle array toward the adaptive target. Growth
    // reseeds the extra particles; shrink just truncates.
    const applyBudget = () => {
      const b = stateRef.current.bounds;
      const want = targetCount();
      const ps = particlesRef.current;
      if (want < ps.length) {
        ps.length = want;
      } else if (want > ps.length && b) {
        for (let i = ps.length; i < want; i++) {
          const p: Particle = { lng: 0, lat: 0, age: 0, max: 1, sx: NaN, sy: NaN };
          respawn(p, b);
          p.age = Math.random() * p.max;
          ps.push(p);
        }
      }
    };

    const loop = (now: number) => {
      if (last === 0) last = now;
      const dtMs = now - last;
      last = now;
      // Normalize to a 60fps step but clamp so a long stall (tab resume) doesn't
      // teleport every particle across the map.
      const dtFactor = Math.max(0.1, Math.min(3, dtMs / FRAME_MS));
      stepParticles(dtFactor);

      // Feed measured frame time into the EMA and retune the budget every ~30
      // frames (cheap, avoids thrashing the particle array each frame).
      emaMs = emaFrameMs(emaMs, dtMs, 0.1);
      if (++tuneCounter >= 30 && emaMs > 0) {
        tuneCounter = 0;
        const ceil = areaCount();
        // Adapt the live count within [floor, area-ceiling] from the frame-time
        // EMA, then express it as the perfScale ratio that targetCount() reads.
        const next = adaptiveParticleBudget(particlesRef.current.length, emaMs, {
          ...BUDGET,
          max: ceil,
        });
        perfScaleRef.current = Math.max(0.25, Math.min(1, next / Math.max(1, ceil)));
        applyBudget();
      }
      rafRef.current = requestAnimationFrame(loop);
    };

    // Start (or resume) the wind rAF chain. Idempotent: never stacks chains.
    const startWind = () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
      if (mode !== "wind" || reducedMotion() || !pageVisible || !onScreen) return;
      last = 0;
      rafRef.current = requestAnimationFrame(loop);
    };
    const stopWind = () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    };

    // Reduced-motion wind: render a one-shot static streak snapshot (no rAF
    // loop). Re-run on pan / resize / data-refresh so the snapshot can't drift
    // out of geographic alignment after a pan or blank after a resize clears the
    // backing store (the animated path re-projects every frame, so it never had
    // this problem — this is reduced-motion-specific).
    const renderStatic = () => {
      if (stateRef.current.layer !== "wind") return;
      cv.style.display = "block";
      sizeCanvas();
      ctx.clearRect(0, 0, cv.clientWidth, cv.clientHeight);
      if (mode !== "wind" || particlesRef.current.length === 0) initParticles();
      mode = "wind";
      for (let i = 0; i < 26; i++) stepParticles(1);
    };

    const start = () => {
      const ly = stateRef.current.layer;
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
      if (ly === "wind") {
        cv.style.display = "block";
        sizeCanvas();
        ctx.clearRect(0, 0, cv.clientWidth, cv.clientHeight);
        if (mode !== "wind" || particlesRef.current.length === 0) initParticles();
        mode = "wind";
        if (reducedMotion()) {
          // Respect prefers-reduced-motion: render a static streak snapshot
          // instead of the continuous flowing-particle animation.
          for (let i = 0; i < 26; i++) stepParticles(1);
          return;
        }
        startWind();
      } else if (ly === "temp" || ly === "clouds") {
        cv.style.display = "block";
        mode = ly;
        drawField();
      } else {
        cv.style.display = "none";
        mode = "";
        const { w, h } = sizeCanvas();
        ctx.clearRect(0, 0, w, h);
      }
    };

    const refreshData = () => {
      const ly = stateRef.current.layer;
      if (ly === "wind") {
        initParticles();
        if (reducedMotion()) renderStatic();
        else startWind();
      } else if (ly === "temp" || ly === "clouds") {
        drawField();
      }
    };

    apiRef.current = { start, refreshData };

    const onMove = () => {
      // The camera moved: the animated-wind loop must re-project particle starts
      // next frame (see cameraDirty) so the flow doesn't streak during zoom/pan.
      cameraDirty = true;
      const ly = stateRef.current.layer;
      if (ly === "temp" || ly === "clouds") scheduleField();
      else if (ly === "wind" && reducedMotion()) renderStatic();
      // animated wind re-projects every animation frame; the dirty flag above
      // handles the extra start re-projection needed while the camera moves.
    };
    const onResize = () => {
      sizeCanvas();
      onMove();
    };

    // Pause the wind loop in a backgrounded tab (mirrors WeatherBackground's
    // Precipitation canvas) — the heaviest hot path in the app should not run
    // when nothing is observable.
    const onVis = () => {
      pageVisible = !document.hidden;
      if (pageVisible) startWind();
      else stopWind();
    };

    // Pause the loop when the map canvas is scrolled out of the viewport.
    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          onScreen = entries[entries.length - 1].intersectionRatio > 0;
          if (onScreen) startWind();
          else stopWind();
        },
        { threshold: 0 },
      );
      io.observe(cv);
    }

    map.on("move", onMove);
    map.on("resize", onResize);
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", onVis);
    }
    start();

    return () => {
      cancelAnimationFrame(rafRef.current);
      cancelAnimationFrame(fieldRafRef.current);
      fieldRafRef.current = 0;
      apiRef.current = null;
      map.off("move", onMove);
      map.off("resize", onResize);
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", onVis);
      }
      io?.disconnect();
    };
  }, [map]);

  // Switch render mode when the active layer changes — and crossfade rather than
  // hard-cut: drop the canvas to transparent for one frame, then let the CSS
  // opacity transition (below) ease the freshly-rendered layer back in. Under
  // reduced motion the global transition-collapse makes this instant.
  const [shown, setShown] = useState(true);
  useEffect(() => {
    apiRef.current?.start();
    let showFrame = 0;
    const hideFrame = requestAnimationFrame(() => {
      setShown(false);
      showFrame = requestAnimationFrame(() => setShown(true));
    });
    return () => {
      cancelAnimationFrame(hideFrame);
      cancelAnimationFrame(showFrame);
    };
  }, [layer]);

  // Rebuild field / repopulate particles when fresh samples arrive.
  useEffect(() => {
    apiRef.current?.refreshData();
  }, [points, bounds, opacity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ opacity: shown ? 1 : 0 }}
      className="pointer-events-none absolute inset-0 z-[2] h-full w-full transition-opacity duration-[400ms] ease-out"
    />
  );
}
