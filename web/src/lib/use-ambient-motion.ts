"use client";

import { useEffect, type RefObject } from "react";

interface AmbientMotionOpts {
  /** CSS width / height of the canvas (the backing store is sized at dpr). */
  w: number;
  h: number;
  /** Master gate — only the ACTIVE layer's overlay should enable its loop. */
  enabled: boolean;
  /** Per-frame painter. `dt` is in 60 fps-frame units (clamped 0.1–3), `t` ms.
   *  MUST be memoised by the caller (useCallback) — its identity drives the
   *  effect, so an inline function would rebuild the loop every render. */
  draw: (ctx: CanvasRenderingContext2D, dt: number, t: number) => void;
}

/**
 * Shared triple-guarded rAF driver for the outlook ambient overlays — the same
 * accessibility contract WindStreaks established, lifted out so every animated
 * outlook canvas behaves identically:
 *   • prefers-reduced-motion → paint ONE static frame, never start a loop;
 *   • document.hidden (background tab) → stop; resume on return;
 *   • IntersectionObserver → stop when the panel scrolls off-screen;
 *   • devicePixelRatio change (monitor move / browser zoom) → re-rasterise the
 *     backing store at the new ratio and repaint, then re-arm;
 *   • dt clamped so a long stall can't teleport the animation.
 * The caller owns clearing + clipping inside `draw`; the hook owns sizing,
 * lifecycle and the guards.
 */
export function useAmbientMotion(canvasRef: RefObject<HTMLCanvasElement | null>, { w, h, enabled, draw }: AmbientMotionOpts) {
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv || !enabled || !w || !h) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();

    const reduced =
      typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = 0;
    let pageVisible = typeof document === "undefined" || !document.hidden;
    let onScreen = true;

    const loop = (now: number) => {
      if (!last) last = now;
      const dt = Math.max(0.1, Math.min(3, (now - last) / (1000 / 60)));
      last = now;
      draw(ctx, dt, now);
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

    // Always paint at least one frame so the overlay is never blank — including
    // reduced-motion (its one-and-only frame) and a backgrounded tab.
    draw(ctx, 1, 0);
    if (!reduced) start();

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

    let dprMql: MediaQueryList | null = null;
    const onDpr = () => {
      dprMql?.removeEventListener("change", onDpr);
      size();
      draw(ctx, 1, 0);
      if (!reduced) {
        last = 0;
        start();
      }
      watchDpr();
    };
    function watchDpr() {
      if (typeof window === "undefined" || !window.matchMedia) return;
      dprMql = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
      dprMql.addEventListener("change", onDpr);
    }
    watchDpr();

    return () => {
      stop();
      dprMql?.removeEventListener("change", onDpr);
      document.removeEventListener("visibilitychange", onVis);
      io?.disconnect();
    };
  }, [canvasRef, w, h, enabled, draw]);
}
