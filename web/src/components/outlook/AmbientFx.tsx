"use client";

import { useCallback, useMemo, useRef } from "react";
import type { GridPoint } from "@/lib/open-meteo";
import type { OutlookLayer } from "@/lib/outlook-layers";
import { useAmbientMotion } from "@/lib/use-ambient-motion";

interface Props {
  layer: OutlookLayer;
  grid: GridPoint[];
  /** Per-grid value for the ACTIVE layer (PoP % for precip, cover % for clouds). */
  field: number[];
  /** Silhouette clip — the veil never spills past the coastline. */
  path: Path2D;
  w: number;
  h: number;
}

/* ----------------------------------------------------------------------------
 * Module-scope, field-independent textures — built once, lazily, on first use.
 * -------------------------------------------------------------------------- */

const RAIN_TILE_W = 8;
const RAIN_TILE_H = 16; // dash period == tile height, so the falling loop is seamless
let rainTile: HTMLCanvasElement | null = null;
/** A thin vertical DASHED streak — drawn vertical so it tiles perfectly on both
 *  axes; the draw loop ROTATES the pattern to slant it with the wind and scrolls
 *  it along the streak direction so the dashes read as falling rain. */
function getRainTile(): HTMLCanvasElement | null {
  if (rainTile || typeof document === "undefined") return rainTile;
  const c = document.createElement("canvas");
  c.width = RAIN_TILE_W;
  c.height = RAIN_TILE_H;
  const x = c.getContext("2d");
  if (!x) return null;
  x.strokeStyle = "rgba(196,220,255,0.9)";
  x.lineWidth = 1.2;
  x.lineCap = "round";
  x.setLineDash([7, 9]); // dash 7 + gap 9 = 16 = tile height
  x.beginPath();
  x.moveTo(RAIN_TILE_W / 2, -1);
  x.lineTo(RAIN_TILE_W / 2, RAIN_TILE_H + 1);
  x.stroke();
  rainTile = c;
  return c;
}

const CLOUD_TILE = 128;
let cloudTile: HTMLCanvasElement | null = null;
/** Soft, perfectly tileable "overcast" texture from two octaves of sine noise
 *  (period == tile size, so it wraps), pale blue-white. Drifted slowly under low
 *  alpha it reads as gently moving cloud deck. */
function getCloudTile(): HTMLCanvasElement | null {
  if (cloudTile || typeof document === "undefined") return cloudTile;
  const S = CLOUD_TILE;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const x = c.getContext("2d");
  if (!x) return null;
  const im = x.createImageData(S, S);
  const d = im.data;
  const TAU = Math.PI * 2;
  for (let y = 0; y < S; y++) {
    for (let px = 0; px < S; px++) {
      const a = 0.5 + 0.5 * Math.sin((TAU * px) / S) * Math.sin((TAU * y) / S);
      const b = 0.5 + 0.5 * Math.sin((2 * TAU * px) / S + 1.7) * Math.sin((2 * TAU * y) / S + 0.6);
      const v = Math.max(0, Math.min(1, 0.6 * a + 0.5 * b - 0.12));
      const o = (y * S + px) * 4;
      d[o] = 234;
      d[o + 1] = 240;
      d[o + 2] = 255;
      d[o + 3] = Math.round(v * 255);
    }
  }
  x.putImageData(im, 0, 0);
  cloudTile = c;
  return c;
}

const HAZE_TILE = 128;
const hazeTiles: Record<"warm" | "cool", HTMLCanvasElement | null> = { warm: null, cool: null };
/** Soft, tileable atmospheric "haze" texture — same two-octave sine noise as the
 *  cloud deck but tinted (warm amber for hot regions, cool blue for cold). Drifted
 *  slowly under very low alpha it reads as heat shimmer / a cold atmospheric glow
 *  over the temperature field, without ever obscuring it. */
function getHazeTile(kind: "warm" | "cool"): HTMLCanvasElement | null {
  if (hazeTiles[kind] || typeof document === "undefined") return hazeTiles[kind];
  const S = HAZE_TILE;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const x = c.getContext("2d");
  if (!x) return null;
  const im = x.createImageData(S, S);
  const d = im.data;
  const TAU = Math.PI * 2;
  // Warm = soft amber; cool = soft blue. RGB stays constant; the noise drives alpha.
  const [rr, gg, bb] = kind === "warm" ? [255, 196, 138] : [150, 198, 255];
  for (let y = 0; y < S; y++) {
    for (let px = 0; px < S; px++) {
      const a = 0.5 + 0.5 * Math.sin((TAU * px) / S) * Math.sin((TAU * y) / S);
      const b = 0.5 + 0.5 * Math.sin((2 * TAU * px) / S + 1.7) * Math.sin((2 * TAU * y) / S + 0.6);
      const v = Math.max(0, Math.min(1, 0.6 * a + 0.5 * b - 0.12));
      const o = (y * S + px) * 4;
      d[o] = rr;
      d[o + 1] = gg;
      d[o + 2] = bb;
      d[o + 3] = Math.round(v * 255);
    }
  }
  x.putImageData(im, 0, 0);
  hazeTiles[kind] = c;
  return c;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const mean = (a: number[]) => (a.length ? a.reduce((s, v) => s + (Number.isFinite(v) ? v : 0), 0) / a.length : 0);

/**
 * Bounded ambient-motion overlay for the outlook CountryMap — one clipped canvas
 * owning one guarded rAF loop (via useAmbientMotion), painting motion for the
 * ACTIVE layer only:
 *   • precip → a drifting rain veil, opacity from mean PoP, slant from mean wind;
 *   • clouds → a slowly drifting overcast texture, alpha from mean cover;
 *   • temp   → a faint drifting + breathing atmospheric haze (warm amber when the
 *              country runs hot, cool blue when cold) so the heat field feels alive.
 * Wind returns null (WindStreaks already carries it); temp also no-ops in the mild
 * comfort band (no haze worth drawing).
 */
export function AmbientFx({ layer, grid, field, path, w, h }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const offRef = useRef(0); // scroll accumulator (px)
  const breathRef = useRef(0); // slow phase accumulator for the temp-haze alpha breath

  // Field/wind summaries that parameterise the veil — recomputed only when the
  // field changes, so the memoised `draw` stays stable between frames.
  const params = useMemo(() => {
    const meanVal = mean(field);
    // Mean wind east-component (u) → rain lean. u = -speed·sin(dir) (met → vector).
    let u = 0;
    let n = 0;
    for (const g of grid) {
      const r = (g.windDirection * Math.PI) / 180;
      u += -g.windSpeed * Math.sin(r);
      n += 1;
    }
    const meanU = n ? u / n : 0;
    // Temperature haze: warm amber when the country runs hot, cool blue when cold,
    // alpha scaling with distance from a ~18 °C comfort point. `field` here is °C
    // for the temp layer (the active-layer value), so meanVal is the mean temp.
    const warmth = meanVal - 18;
    const tempHaze =
      warmth > 2
        ? { kind: "warm" as const, alpha: clamp(((warmth - 2) / 22) * 0.13, 0, 0.13) }
        : warmth < -4
          ? { kind: "cool" as const, alpha: clamp(((-warmth - 4) / 22) * 0.11, 0, 0.11) }
          : null;
    return { meanVal, slantDeg: clamp(meanU * 0.5, -24, 24), tempHaze };
  }, [field, grid]);

  const active = layer === "precip" || layer === "clouds" || (layer === "temp" && !!params.tempHaze);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, dt: number) => {
      ctx.clearRect(0, 0, w, h);
      if (layer === "precip") {
        const tile = getRainTile();
        if (!tile) return;
        offRef.current = (offRef.current + dt * 1.5) % RAIN_TILE_H;
        const pat = ctx.createPattern(tile, "repeat");
        if (!pat) return;
        const m = new DOMMatrix();
        m.rotateSelf(params.slantDeg);
        m.translateSelf(0, Math.round(offRef.current));
        pat.setTransform(m);
        ctx.save();
        ctx.clip(path);
        ctx.globalAlpha = clamp(0.05 + 0.2 * (params.meanVal / 100), 0, 0.26);
        ctx.fillStyle = pat;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      } else if (layer === "clouds") {
        const tile = getCloudTile();
        if (!tile) return;
        offRef.current = (offRef.current + dt * 0.22) % CLOUD_TILE;
        const pat = ctx.createPattern(tile, "repeat");
        if (!pat) return;
        const m = new DOMMatrix();
        m.translateSelf(Math.round(offRef.current), Math.round(offRef.current * 0.18));
        pat.setTransform(m);
        ctx.save();
        ctx.clip(path);
        ctx.globalAlpha = clamp(0.04 + 0.1 * (params.meanVal / 100), 0, 0.16);
        ctx.fillStyle = pat;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      } else if (layer === "temp" && params.tempHaze) {
        const tile = getHazeTile(params.tempHaze.kind);
        if (!tile) return;
        // Drift very slowly (slower than clouds) so it reads as atmospheric, not
        // moving weather; a gentle ~6s alpha breath makes hot regions "pulse".
        offRef.current = (offRef.current + dt * 0.12) % HAZE_TILE;
        breathRef.current = (breathRef.current + dt * 0.012) % (Math.PI * 2);
        const pat = ctx.createPattern(tile, "repeat");
        if (!pat) return;
        const m = new DOMMatrix();
        m.translateSelf(Math.round(offRef.current), Math.round(-offRef.current * 0.12));
        pat.setTransform(m);
        ctx.save();
        ctx.clip(path);
        const breath = 0.8 + 0.2 * Math.sin(breathRef.current);
        ctx.globalAlpha = params.tempHaze.alpha * breath;
        ctx.fillStyle = pat;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }
    },
    [layer, w, h, path, params.slantDeg, params.meanVal, params.tempHaze],
  );

  useAmbientMotion(canvasRef, { w, h, enabled: active, draw });

  if (!active) return null;
  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
      aria-hidden
      style={{ width: w, height: h }}
    />
  );
}
