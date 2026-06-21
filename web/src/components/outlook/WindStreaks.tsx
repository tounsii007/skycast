"use client";

import { useEffect, useRef } from "react";
import type { GridPoint } from "@/lib/open-meteo";
import type { Projector } from "@/lib/geo/project";
import { advect } from "@/lib/particle-field";

interface Props {
  grid: GridPoint[];
  gridN: number;
  projector: Projector;
  path: Path2D;
  w: number;
  h: number;
  frame: { minLat: number; maxLat: number; minLon: number; maxLon: number };
}

/** Wind-speed (km/h) → calm-blue → teal → amber → red, quantized into a LUT so
 *  the hot loop does a clamp + index lookup with no per-segment allocation
 *  (mirrors WeatherCanvas.speedColor). */
const SPEED_STOPS: [number, [number, number, number]][] = [
  [0, [120, 190, 255]],
  [20, [120, 230, 200]],
  [40, [255, 210, 76]],
  [65, [255, 93, 108]],
];
const SPEED_LUT: string[] = (() => {
  const lut: string[] = [];
  for (let s = 0; s <= 120; s += 2) {
    let lo = SPEED_STOPS[0];
    let hi = SPEED_STOPS[SPEED_STOPS.length - 1];
    for (let i = 0; i < SPEED_STOPS.length - 1; i++) {
      if (s >= SPEED_STOPS[i][0] && s <= SPEED_STOPS[i + 1][0]) {
        lo = SPEED_STOPS[i];
        hi = SPEED_STOPS[i + 1];
        break;
      }
    }
    const span = hi[0] - lo[0] || 1;
    const t = Math.min(1, Math.max(0, (s - lo[0]) / span));
    const r = Math.round(lo[1][0] + (hi[1][0] - lo[1][0]) * t);
    const g = Math.round(lo[1][1] + (hi[1][1] - lo[1][1]) * t);
    const b = Math.round(lo[1][2] + (hi[1][2] - lo[1][2]) * t);
    lut.push(`rgb(${r},${g},${b})`);
  }
  return lut;
})();
const speedColor = (s: number) => SPEED_LUT[Math.min(SPEED_LUT.length - 1, Math.max(0, Math.round(s / 2)))];

/**
 * Silhouette-clipped animated wind streaks for the outlook panel. Reuses the
 * pure advect() stepper and the WeatherCanvas particle pattern, but the
 * projector is the SAME static equirectangular one the heatmap/pills use, so
 * each step projects with one mul-add (no map round-trip) — far cheaper than the
 * radar canvas. Triple-gated for prefers-reduced-motion + document visibility +
 * IntersectionObserver, mirroring MapWeatherFx discipline. Sits just above the
 * heatmap, below the pills.
 */
export function WindStreaks({ grid, gridN, projector, path, w, h, frame }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv || !w || !h || !grid.length) return;
    const n = gridN;
    if (grid.length < n * n) return; // expects a row-major n×n field
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const { minLat, maxLat, minLon, maxLon } = frame;
    // dpr is read fresh in sizeCanvas() so a later density change (display move /
    // browser zoom) can re-rasterise the backing store at the new ratio.
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const sizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    sizeCanvas();
    ctx.clearRect(0, 0, w, h);

    // Precompute u/v (km/h) per grid node — row-major, same convention as the
    // grid sample and WeatherCanvas (u east, v north).
    const uBuf = new Float32Array(n * n);
    const vBuf = new Float32Array(n * n);
    for (let i = 0; i < n * n; i++) {
      const p = grid[i];
      const r = (p.windDirection * Math.PI) / 180;
      uBuf[i] = -p.windSpeed * Math.sin(r);
      vBuf[i] = -p.windSpeed * Math.cos(r);
    }

    const uv: [number, number] = [0, 0];
    const sampleUV = (lng: number, lat: number): boolean => {
      const fi = ((lat - minLat) / (maxLat - minLat)) * (n - 1);
      const fj = ((lng - minLon) / (maxLon - minLon)) * (n - 1);
      if (fi < 0 || fi > n - 1 || fj < 0 || fj > n - 1) return false;
      const i0 = Math.floor(fi);
      const j0 = Math.floor(fj);
      const i1 = Math.min(n - 1, i0 + 1);
      const j1 = Math.min(n - 1, j0 + 1);
      const ti = fi - i0;
      const tj = fj - j0;
      const k00 = i0 * n + j0;
      const k01 = i0 * n + j1;
      const k10 = i1 * n + j0;
      const k11 = i1 * n + j1;
      uv[0] = (uBuf[k00] * (1 - tj) + uBuf[k01] * tj) * (1 - ti) + (uBuf[k10] * (1 - tj) + uBuf[k11] * tj) * ti;
      uv[1] = (vBuf[k00] * (1 - tj) + vBuf[k01] * tj) * (1 - ti) + (vBuf[k10] * (1 - tj) + vBuf[k11] * tj) * ti;
      return true;
    };

    type P = { lng: number; lat: number; age: number; max: number; sx: number; sy: number };
    // Fixed cap (static panel) scaled by area, clamped tight — far below
    // WeatherCanvas's 2400 ceiling.
    const COUNT = Math.max(340, Math.min(760, Math.round((w * h) / 920)));
    const respawn = (p: P) => {
      p.lng = minLon + Math.random() * (maxLon - minLon);
      p.lat = minLat + Math.random() * (maxLat - minLat);
      p.age = 0;
      p.max = 40 + Math.random() * 70;
      p.sx = NaN;
      p.sy = NaN;
    };
    const ps: P[] = Array.from({ length: COUNT }, () => {
      const p = { lng: 0, lat: 0, age: 0, max: 1, sx: NaN, sy: NaN };
      respawn(p);
      p.age = Math.random() * p.max;
      return p;
    });

    const step = (dt = 1) => {
      ctx.save();
      ctx.clip(path); // streaks never spill past the coastline
      ctx.globalCompositeOperation = "destination-out";
      // Lower fade → longer-lived trails, so the wind motion reads clearly.
      ctx.globalAlpha = 0.1;
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 0.68; // brighter streaks for clearer movement
      ctx.lineWidth = 1.5;
      ctx.lineCap = "round";
      const k = 0.07 * dt; // degrees/frame scaler tuned for this static panel
      let cur = "";
      for (const p of ps) {
        if (!sampleUV(p.lng, p.lat)) {
          respawn(p);
          continue;
        }
        const u = uv[0];
        const v = uv[1];
        const [l2, a2] = advect(p.lng, p.lat, u, v, k);
        let ax = p.sx;
        let ay = p.sy;
        if (Number.isNaN(ax)) {
          const a = projector.project([p.lng, p.lat]);
          ax = a[0];
          ay = a[1];
        }
        const c = projector.project([l2, a2]);
        const col = speedColor(Math.hypot(u, v));
        if (col !== cur) {
          ctx.strokeStyle = col;
          cur = col;
        }
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(c[0], c[1]);
        ctx.stroke();
        p.lng = l2;
        p.lat = a2;
        p.sx = c[0];
        p.sy = c[1];
        p.age += dt;
        if (p.age > p.max || a2 < minLat || a2 > maxLat || l2 < minLon || l2 > maxLon) respawn(p);
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    };

    const reduced =
      typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = 0;
    let pageVisible = typeof document === "undefined" || !document.hidden;
    let onScreen = true;
    const loop = (now: number) => {
      if (!last) last = now;
      const f = Math.max(0.1, Math.min(3, (now - last) / (1000 / 60)));
      last = now;
      step(f);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (reduced || !pageVisible || !onScreen) return;
      last = 0;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    if (reduced) {
      // Reduced motion: render a short static streak snapshot, then stop. A few
      // more warm-up frames than the animated path needs, so the one-shot
      // texture is clearly legible without ever starting a rAF loop.
      for (let i = 0; i < 40; i++) step(1);
    } else {
      start();
    }

    const onVis = () => {
      pageVisible = !document.hidden;
      if (pageVisible) start();
      else stop();
    };
    document.addEventListener("visibilitychange", onVis);
    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        ([e]) => {
          onScreen = e.intersectionRatio > 0;
          if (onScreen) start();
          else stop();
        },
        { threshold: 0 },
      );
      io.observe(cv);
    }

    // devicePixelRatio can change without w/h changing (panel dragged to a
    // different-density monitor, or browser zoom), and the effect deps wouldn't
    // re-fire — leaving the backing store at a stale ratio (soft / over-sampled
    // streaks). A one-shot media listener per captured ratio re-rasterises and
    // redraws, then re-arms against the new ratio. matchMedia is already used
    // above for prefers-reduced-motion.
    let dprMql: MediaQueryList | null = null;
    const onDprChange = () => {
      dprMql?.removeEventListener("change", onDprChange);
      sizeCanvas();
      ctx.clearRect(0, 0, w, h);
      if (reduced) {
        for (let i = 0; i < 40; i++) step(1);
      } else {
        last = 0;
        start();
      }
      watchDpr();
    };
    function watchDpr() {
      if (typeof window === "undefined" || !window.matchMedia) return;
      // Query the ACTUAL (uncapped) ratio so the listener fires on any density
      // change, even above the dpr=2 sizing cap.
      dprMql = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
      dprMql.addEventListener("change", onDprChange);
    }
    watchDpr();

    return () => {
      stop();
      dprMql?.removeEventListener("change", onDprChange);
      document.removeEventListener("visibilitychange", onVis);
      io?.disconnect();
    };
  }, [grid, gridN, projector, path, w, h, frame]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
      aria-hidden
      style={{ width: w, height: h }}
    />
  );
}
