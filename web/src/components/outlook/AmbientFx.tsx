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

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const mean = (a: number[]) => (a.length ? a.reduce((s, v) => s + (Number.isFinite(v) ? v : 0), 0) / a.length : 0);

/**
 * Bounded ambient-motion overlay for the outlook CountryMap — one clipped canvas
 * owning one guarded rAF loop (via useAmbientMotion), painting motion for the
 * ACTIVE layer only:
 *   • precip → a drifting rain veil, opacity from mean PoP, slant from mean wind;
 *   • clouds → a slowly drifting overcast texture, alpha from mean cover.
 * Temp & wind return null (the isotherms + WindStreaks already carry those).
 */
export function AmbientFx({ layer, grid, field, path, w, h }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const offRef = useRef(0); // scroll accumulator (px)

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
    return { meanVal, slantDeg: clamp(meanU * 0.5, -24, 24) };
  }, [field, grid]);

  const active = layer === "precip" || layer === "clouds";

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, dt: number, _t: number) => {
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
      }
    },
    [layer, w, h, path, params.slantDeg, params.meanVal],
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
