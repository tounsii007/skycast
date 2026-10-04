"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, m as motion, useReducedMotion } from "framer-motion";
import type { GridPoint, PointNow } from "@/lib/open-meteo";
import type { City } from "@/lib/world-cities";
import type { UnitSystem } from "@/lib/types";
import type { CountryShape } from "@/lib/geo/topojson";
import { buildPath2D, buildPathD, makeProjector } from "@/lib/geo/project";
import { fmtTemp } from "@/lib/units";
import { layerSpec, type OutlookLayer } from "@/lib/outlook-layers";
import { localizedCondition } from "@/lib/weather-codes";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { useLocale } from "@/lib/i18n";
import { wideRange, labelSep } from "@/lib/i18n-punctuation";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { WindStreaks } from "./WindStreaks";
import { AmbientFx } from "./AmbientFx";

interface Props {
  shape: CountryShape;
  grid: GridPoint[];
  gridN: number;
  cities: City[];
  /** Per-pill conditions for the SELECTED day (index-aligned with `cities`). */
  pills: PointNow[];
  /** Per-pill VALUE for the active layer (°, %, km/h) — index-aligned with `cities`. */
  pillValues: number[];
  /** Per-grid value for the active LAYER + selected day (index-aligned with `grid`). */
  field: number[];
  /** Which weather field the heatmap paints (drives the colour ramp + units). */
  layer: OutlookLayer;
  selectedDay: number;
  units: UnitSystem;
  cc: string;
}

/** Shared inverse-distance-weighted interpolation in PIXEL space — identical
 *  math to the raster fill so the hover tooltip reads the same value the heatmap
 *  paints. Exact-hit when within 1px of a sample. */
function idwAt(cx: number, cy: number, pts: { x: number; y: number; t: number }[]): number {
  let wsum = 0;
  let tsum = 0;
  for (let k = 0; k < pts.length; k++) {
    const dx = pts[k].x - cx;
    const dy = pts[k].y - cy;
    const d2 = dx * dx + dy * dy;
    if (d2 < 1) return pts[k].t;
    const w = 1 / d2;
    wsum += w;
    tsum += w * pts[k].t;
  }
  return wsum ? tsum / wsum : 0;
}

/** 4 °C band-edge thresholds strictly inside the field's range (capped at ~8 so
 *  the contour set stays legible on a busy map). Empty when the spread is tiny. */
function tempThresholds(raw: Float32Array): number[] {
  let lo = Infinity;
  let hi = -Infinity;
  for (let i = 0; i < raw.length; i++) {
    const v = raw[i];
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  }
  if (!Number.isFinite(lo) || hi - lo < 2) return [];
  const step = 4;
  const out: number[] = [];
  for (let t = Math.ceil((lo + 0.5) / step) * step; t < hi - 0.5 && out.length < 8; t += step) out.push(t);
  return out;
}

/** Marching-squares isolines over a rw×rh lattice of RAW values, emitted as one
 *  Path2D per threshold in CSS-px space (a cell centre sits at
 *  ((x+0.5)*sx, (y+0.5)*sy) — the same mapping the raster fill uses). Saddles
 *  (cases 5 & 10) are split into two segments; flat cells (0/15) skipped. */
function buildIsolines(values: Float32Array, rw: number, rh: number, sx: number, sy: number, thresholds: number[]): Path2D[] {
  const X = (cx: number) => (cx + 0.5) * sx;
  const Y = (cy: number) => (cy + 0.5) * sy;
  const out: Path2D[] = [];
  for (const T of thresholds) {
    const p = new Path2D();
    for (let y = 0; y < rh - 1; y++) {
      for (let x = 0; x < rw - 1; x++) {
        const tl = values[y * rw + x];
        const tr = values[y * rw + x + 1];
        const br = values[(y + 1) * rw + x + 1];
        const bl = values[(y + 1) * rw + x];
        let idx = 0;
        if (tl > T) idx |= 8;
        if (tr > T) idx |= 4;
        if (br > T) idx |= 2;
        if (bl > T) idx |= 1;
        if (idx === 0 || idx === 15) continue;
        const top = (): [number, number] => [X(x + (T - tl) / (tr - tl)), Y(y)];
        const bot = (): [number, number] => [X(x + (T - bl) / (br - bl)), Y(y + 1)];
        const lft = (): [number, number] => [X(x), Y(y + (T - tl) / (bl - tl))];
        const rgt = (): [number, number] => [X(x + 1), Y(y + (T - tr) / (br - tr))];
        const seg = (a: [number, number], b: [number, number]) => {
          p.moveTo(a[0], a[1]);
          p.lineTo(b[0], b[1]);
        };
        switch (idx) {
          case 1:
          case 14:
            seg(lft(), bot());
            break;
          case 2:
          case 13:
            seg(bot(), rgt());
            break;
          case 3:
          case 12:
            seg(lft(), rgt());
            break;
          case 4:
          case 11:
            seg(top(), rgt());
            break;
          case 5:
            seg(lft(), top());
            seg(bot(), rgt());
            break;
          case 6:
          case 9:
            seg(top(), bot());
            break;
          case 7:
          case 8:
            seg(lft(), top());
            break;
          case 10:
            seg(lft(), bot());
            seg(top(), rgt());
            break;
        }
      }
    }
    out.push(p);
  }
  return out;
}

/**
 * The broadcast-style panel: a country silhouette filled with a temperature
 * heatmap (clipped canvas raster) for the selected day, an outline glow,
 * animated wind streaks, a temperature legend, and animated city pills with a
 * wind arrow. Everything is positioned through ONE shared projector
 * built from the country's mainland frame, so silhouette + heatmap + streaks +
 * pills line up exactly.
 */
export function CountryMap({
  shape,
  grid,
  gridN,
  cities,
  pills,
  pillValues,
  field,
  layer,
  selectedDay,
  units,
  cc,
}: Props) {
  const { code, t, tag } = useLocale();
  // Colour ramp + value formatter for the active layer (temp / precip / clouds / wind).
  const spec = layerSpec(layer);
  // Gate the framer-motion pill springs on reduced-motion. The global CSS
  // reduced-motion block can't neutralise JS-driven transform springs, so
  // without this, reduced-motion users still get springy pops on mount and on
  // each day-switch / rotation swap. (The rotation interval + heatmap crossfade
  // already honour the same preference via matchMedia.)
  const reduceMotion = useReducedMotion() ?? false;
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // The previous run's upscaled raster, held so a day/layer switch can cross-fade
  // the outgoing field into the incoming one (see the heatmap effect).
  const prevRasterRef = useRef<{ canvas: HTMLCanvasElement; rw: number; rh: number } | null>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () =>
      setSize((prev) => {
        const w = el.clientWidth;
        const h = el.clientHeight;
        return prev.w === w && prev.h === h ? prev : { w, h };
      });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { w, h } = size;
  const projector = useMemo(() => (w && h ? makeProjector(shape.frame, w, h, 22) : null), [shape, w, h]);
  const path = useMemo(() => (projector ? buildPath2D(shape.rings, projector) : null), [shape, projector]);
  const pathD = useMemo(() => (projector ? buildPathD(shape.rings, projector) : ""), [shape, projector]);

  // Projected grid points carrying the SELECTED day's + layer's value — shared by
  // the heatmap raster AND the hover tooltip so they stay pixel-identical.
  const projPts = useMemo(() => {
    if (!projector) return [];
    return grid.map((g, k) => {
      const [x, y] = projector.project([g.lon, g.lat]);
      return { x, y, t: field[k] ?? 0 };
    });
  }, [projector, grid, field]);

  // Legend range from the selected-day field (guarded — grid can be empty mid-switch).
  const [tMin, tMax] = useMemo(() => {
    let lo = Infinity;
    let hi = -Infinity;
    for (let k = 0; k < grid.length; k++) {
      const v = field[k] ?? 0;
      if (v < lo) lo = v;
      if (v > hi) hi = v;
    }
    return [lo, hi] as const;
  }, [grid, field]);

  // Legend gradient for the active layer — HARD-STOP swatches so the bar reads as
  // discrete bands, matching the quantized raster (each ramp colour holds its
  // slice with no blend), rather than a smooth blend that the field no longer is.
  const rampCss = useMemo(() => {
    const hex = spec.rampHex;
    const n = hex.length;
    const stops: string[] = [];
    hex.forEach((c, i) => {
      stops.push(`${c} ${Math.round((i / n) * 100)}%`, `${c} ${Math.round(((i + 1) / n) * 100)}%`);
    });
    return `linear-gradient(90deg, ${stops.join(", ")})`;
  }, [spec]);

  // National heatmap field statistics (min / mean / max) over the selected-day
  // grid — the spoken equivalent of what the colour ramp shows the sighted user.
  const fieldStats = useMemo(() => {
    let lo = Infinity;
    let hi = -Infinity;
    let sum = 0;
    let n = 0;
    for (let k = 0; k < grid.length; k++) {
      const v = field[k] ?? 0;
      if (!Number.isFinite(v)) continue;
      if (v < lo) lo = v;
      if (v > hi) hi = v;
      sum += v;
      n += 1;
    }
    return n ? { min: lo, max: hi, mean: sum / n } : null;
  }, [grid, field]);

  // Coldest / warmest city across the FULL set (not just the overlap-pruned
  // pills) so the spoken summary names the true extremes a sighted user infers
  // from the heatmap, even when those cities' pills were dropped to avoid clutter.
  const cityExtremes = useMemo(() => {
    let warm: { name: string; t: number } | null = null;
    let cold: { name: string; t: number } | null = null;
    cities.forEach((city, i) => {
      const now = pills[i];
      if (!now || !Number.isFinite(now.temperature)) return;
      const name = localizedCity(city.name, code, city.countryCode);
      if (!warm || now.temperature > warm.t) warm = { name, t: now.temperature };
      if (!cold || now.temperature < cold.t) cold = { name, t: now.temperature };
    });
    return { warm, cold } as {
      warm: { name: string; t: number } | null;
      cold: { name: string; t: number } | null;
    };
  }, [cities, pills, code]);

  // Localized day label for the selected day, reusing the DaySelector keys so no
  // new i18n string is introduced.
  const dayLabel = t(
    ["outlook.today", "outlook.tomorrow", "outlook.dayAfter"][selectedDay] ?? "outlook.today",
  );

  // Spoken heatmap summary: country · day · national min/mean/max · warmest /
  // coldest city. Composed entirely from existing localized keys + live values
  // (mirrors the RadarMap sr-only pattern — no new translation strings).
  const fieldSummary = useMemo(() => {
    const parts: string[] = [`${localizedCountry(cc, code, cc)} — ${dayLabel}`];
    if (fieldStats) {
      parts.push(
        // min – Mittel – max: zweimal geschachtelt, damit die Kette im Japanischen die enge
        // Wellenlinie bekommt und lateinisch den Strich mit Luft auf beiden Seiten.
        `${t(spec.labelKey)}${labelSep(tag)}${wideRange(spec.fmt(fieldStats.min, units, tag), wideRange(spec.fmt(fieldStats.mean, units, tag), spec.fmt(fieldStats.max, units, tag), tag), tag)}`,
      );
    }
    // Warmest/coldest CITY only frames the temperature layer (the others already
    // read their own value in the per-city list below).
    if (layer === "temp" && cityExtremes.warm) {
      parts.push(
        `${t("outlook.hottest")}${labelSep(tag)}${cityExtremes.warm.name} ${fmtTemp(cityExtremes.warm.t, units, true, tag)}`,
      );
    }
    if (layer === "temp" && cityExtremes.cold) {
      parts.push(
        `${t("outlook.coldest")}${labelSep(tag)}${cityExtremes.cold.name} ${fmtTemp(cityExtremes.cold.t, units, true, tag)}`,
      );
    }
    return parts.join(". ");
  }, [cc, code, dayLabel, fieldStats, cityExtremes, units, tag, t, spec, layer]);

  /* ---- heatmap: low-res IDW raster, 1px-blurred, upscaled, clipped, crossfaded ---- */
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv || !projector || !path || !projPts.length || !w || !h) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const RES = 84;
    const rw = w >= h ? RES : Math.max(8, Math.round((RES * w) / h));
    const rh = w >= h ? Math.max(8, Math.round((RES * h) / w)) : RES;
    const off = document.createElement("canvas");
    off.width = rw;
    off.height = rh;
    const octx = off.getContext("2d");
    if (!octx) return;
    const img = octx.createImageData(rw, rh);
    const data = img.data;
    const sx = w / rw;
    const sy = h / rh;
    const isTemp = layer === "temp";
    // precip / clouds encode QUANTITY in the alpha channel (0 % ≈ see-through, a
    // full deck ≈ opaque), so a dry/clear country shows the silhouette through
    // it instead of a flat slab. temp / wind stay fully opaque.
    const isAlpha = layer === "precip" || layer === "clouds";
    // RAW (un-quantized) IDW value per cell, lifted into a typed array so the
    // temp isotherms contour the SAME lattice the fill used — no second IDW pass.
    const raw = new Float32Array(rw * rh);
    for (let py = 0; py < rh; py++) {
      for (let px = 0; px < rw; px++) {
        const v = idwAt((px + 0.5) * sx, (py + 0.5) * sy, projPts);
        raw[py * rw + px] = v;
        // BANDED fill: snap to the layer's band before colouring (the hover chip
        // stays continuous, so tooltip parity is automatic).
        const [r, g, b] = spec.rgb(spec.quantize(v));
        const o = (py * rw + px) * 4;
        data[o] = r;
        data[o + 1] = g;
        data[o + 2] = b;
        const f = Math.min(1, Math.max(0, v / 100));
        data[o + 3] = isAlpha ? Math.round(255 * (layer === "precip" ? 0.12 + 0.8 * f : 0.1 + 0.7 * f)) : 255;
      }
    }
    octx.putImageData(img, 0, 0);

    // Temp gets a hair of blur to melt residual band stair-steps beneath its
    // isotherms; precip/clouds/wind stay crisp — their banding IS the signal.
    let src: HTMLCanvasElement = off;
    if (isTemp) {
      const blurred = document.createElement("canvas");
      blurred.width = rw;
      blurred.height = rh;
      const bctx = blurred.getContext("2d");
      if (bctx) {
        bctx.filter = "blur(0.6px)";
        bctx.drawImage(off, 0, 0);
        src = blurred;
      }
    }

    // Temp isotherms: marching-squares contours at each 4 °C band edge in the
    // day's range, pre-built once (scaled to CSS px) and stroked each crossfade
    // frame so they fade in with the raster.
    const isolines = isTemp ? buildIsolines(raw, rw, rh, sx, sy, tempThresholds(raw)) : [];

    // TRUE crossfade: hold the PREVIOUS raster and dissolve to the new one, so a
    // day/layer switch reads as one field morphing into the next instead of the
    // map dimming to empty and refilling. Only when the dims match (same w/h —
    // i.e. a field/layer/day change, NOT a resize); on a resize or first paint we
    // fall back to the single fade-in. The previous raster is a persisted canvas,
    // so this is one extra drawImage per frame.
    const prevRaster = prevRasterRef.current;
    const canCross = !!prevRaster && prevRaster.rw === rw && prevRaster.rh === rh;

    // Reuse the component's reactive reduced-motion flag (in the deps below), so
    // a runtime preference change re-runs this effect and re-gates the crossfade
    // — a bare matchMedia read here would freeze on its first value.
    const reduced = reduceMotion;
    let fadeRaf = 0;
    const t0 = performance.now();
    const DUR = 320;
    const paint = (a: number) => {
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.clip(path);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      // Outgoing raster underneath, fading out as the new one fades in.
      if (canCross && prevRaster && a < 1) {
        ctx.globalAlpha = 0.92 * (1 - a);
        ctx.drawImage(prevRaster.canvas, 0, 0, prevRaster.rw, prevRaster.rh, 0, 0, w, h);
      }
      ctx.globalAlpha = 0.92 * a;
      ctx.drawImage(src, 0, 0, rw, rh, 0, 0, w, h);
      // Isotherms over the temp fill — thin white contours, fading in with it.
      if (isolines.length) {
        ctx.globalAlpha = 0.34 * a;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1;
        ctx.lineJoin = "round";
        for (const iso of isolines) ctx.stroke(iso);
      }
      ctx.restore();
    };
    // This run's raster becomes NEXT run's outgoing frame (read into a local
    // above, so reassigning here can't disturb the current crossfade).
    prevRasterRef.current = { canvas: src, rw, rh };
    // Paint the final frame immediately so the heatmap is never blank — even in
    // a backgrounded tab where requestAnimationFrame is fully paused (the
    // crossfade below would otherwise never get its first tick).
    paint(1);
    if (!reduced) {
      const tick = (now: number) => {
        const a = Math.min(1, (now - t0) / DUR);
        paint(a);
        if (a < 1) fadeRaf = requestAnimationFrame(tick);
      };
      fadeRaf = requestAnimationFrame(tick);
    }
    return () => cancelAnimationFrame(fadeRaf);
    // selectedDay is in the deps so a day-switch always retriggers the crossfade
    // even if two days happen to share an identical field; `spec`/`layer` so the
    // raster recolours + re-bands when the layer changes.
  }, [projPts, path, w, h, projector, selectedDay, spec, layer, reduceMotion]);

  /* ---- city pills: project, prune overlaps, attach nearest-grid wind ---- */
  // City rotation: only a non-overlapping SUBSET of the (now larger) city pool is
  // labelled at once; this offset rotates which cities win the slots, so crowded
  // regions cycle through different cities every few seconds instead of showing a
  // fixed handful. Paused under reduced-motion and while the tab is hidden.
  const [rot, setRot] = useState(0);
  useEffect(() => {
    if (cities.length <= 10 || typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (!document.hidden) setRot((r) => r + 1);
    }, 6000);
    return () => clearInterval(id);
  }, [cities.length]);

  const { list: placed, hotI, coldI } = useMemo(() => {
    if (!projector) return { list: [], hotI: -1, coldI: -1 };
    const out: { city: City; now: PointNow; val: number; x: number; y: number; wind: GridPoint | null; flipDown: boolean }[] = [];
    // Collisions are tested against each placed pill's CAPSULE rectangle (CSS px)
    // — NOT its pin point. The label capsule is horizontally centred on the pin
    // but floats ABOVE it (or just below, near the top edge) and is sized to its
    // name. The old pin-distance test let two stacked capsules overlap whenever
    // their pins sat ~38–44px apart (e.g. Husum's label clipping Hannover's) and
    // ignored flip direction entirely; a real axis-aligned box test keeps every
    // labelled city clear of the others in EVERY rotation phase, for any country.
    const rects: { x0: number; y0: number; x1: number; y1: number }[] = [];
    const GAP = 5; // min breathing space between capsules
    const CAP_H = 44; // rendered capsule height (~36px) + headroom for the hot/cold badge
    // Capsule width ≈ icon + paddings + inter-child gaps + the wind arrow, plus
    // the temperature/name text. Deliberately OVER-estimates the real rendered
    // width (cross-checked in-browser: actual ≤ this for every German city name,
    // incl. wide-glyph ones like München/Regensburg) and is NOT length-capped, so
    // long names (Kaiserslautern…) reserve their true footprint. An over-estimate
    // can only DROP a borderline pill — never let two capsules actually overlap.
    const capWidth = (name: string) => 64 + Math.max(34, name.length * 8);
    const hits = (a: { x0: number; y0: number; x1: number; y1: number }, b: typeof a) =>
      a.x0 < b.x1 + GAP && a.x1 + GAP > b.x0 && a.y0 < b.y1 + GAP && a.y1 + GAP > b.y0;
    // Iterate in a partially-ROTATED order: the first PIN cities (the largest,
    // listed first) always lead so the big anchors stay put, while the rest
    // rotate each tick so crowded regions cycle through different smaller cities.
    const n = cities.length;
    const PIN = Math.min(5, n);
    const rotN = n - PIN;
    const off = rotN > 0 ? (rot * 3) % rotN : 0;
    for (let k = 0; k < n; k++) {
      const i = k < PIN ? k : PIN + ((k - PIN + off) % rotN);
      const city = cities[i];
      const now = pills[i];
      if (!now) continue;
      const [x, y] = projector.project([city.lon, city.lat]);
      if (x < -10 || y < -10 || x > w + 10 || y > h + 10) continue;
      // Flip the label BELOW the pin when it would otherwise clip the panel top
      // edge (the capsule floats above the pin). Computed BEFORE the overlap test
      // so the rectangle reflects where the capsule actually lands. Across every country.
      const flipDown = y < 52;
      const cw = capWidth(localizedCity(city.name, code, city.countryCode));
      const rect = {
        x0: x - cw / 2,
        x1: x + cw / 2,
        y0: flipDown ? y + 9 : y - 7 - CAP_H,
        y1: flipDown ? y + 9 + CAP_H : y - 7,
      };
      // Drop a pill whose capsule would overlap one already placed; pinned cities
      // (the largest, fed first) win the slot.
      if (rects.some((r) => hits(rect, r))) continue;
      rects.push(rect);
      let wind: GridPoint | null = null;
      let best = Infinity;
      for (const g of grid) {
        const dd = (g.lat - city.lat) ** 2 + (g.lon - city.lon) ** 2;
        if (dd < best) {
          best = dd;
          wind = g;
        }
      }
      out.push({ city, now, val: pillValues[i] ?? 0, x, y, wind, flipDown });
    }
    // Highest / lowest among the PLACED pills FOR THE ACTIVE LAYER (so the accent
    // badges mark the warmest/coldest, windiest/calmest, wettest/driest… visible
    // city — matching the value each pill now prints).
    let hot = -1;
    let cold = -1;
    let hi = -Infinity;
    let lo = Infinity;
    out.forEach((p, i) => {
      const tv = p.val;
      if (tv > hi) {
        hi = tv;
        hot = i;
      }
      if (tv < lo) {
        lo = tv;
        cold = i;
      }
    });
    return { list: out, hotI: hot, coldI: cold };
  }, [projector, cities, pills, pillValues, grid, w, h, rot, code]);

  // Identity-transform context for the inside-country hit-test. The heatmap
  // canvas carries a dpr transform (for clip/draw), but isPointInPath treats its
  // point as UNtransformed device space — testing CSS-px cursor coords against
  // it would be wrong at dpr≠1. A dedicated identity context keeps the test in
  // the same CSS-px space the Path2D was built in.
  const hitCtxRef = useRef<CanvasRenderingContext2D | null>(null);
  useEffect(() => {
    hitCtxRef.current = document.createElement("canvas").getContext("2d");
    return () => {
      hitCtxRef.current = null;
    };
  }, []);

  /* ---- hover/tap inspect: pixel-space IDW, inside-country gate, imperative tooltip ---- */
  const inspect = (clientX: number, clientY: number) => {
    const el = wrapRef.current;
    const tip = tipRef.current;
    const ctx = hitCtxRef.current;
    if (!el || !tip || !path || !ctx || !projector) return;
    const r = el.getBoundingClientRect();
    const x = clientX - r.left;
    const y = clientY - r.top;
    if (!ctx.isPointInPath(path, x, y)) {
      tip.style.opacity = "0";
      return;
    }
    const tC = idwAt(x, y, projPts);
    // Nearest projected city for an optional place name.
    let name = "";
    let bestD = Infinity;
    for (const c of cities) {
      const [px, py] = projector.project([c.lon, c.lat]);
      const dd = (px - x) ** 2 + (py - y) ** 2;
      if (dd < bestD) {
        bestD = dd;
        name = localizedCity(c.name, code, c.countryCode);
      }
    }
    tip.style.transform = `translate(${x}px, ${y}px)`;
    tip.style.opacity = "1";
    const chip = tip.querySelector<HTMLElement>("[data-chip]");
    const temp = tip.querySelector<HTMLElement>("[data-temp]");
    const nm = tip.querySelector<HTMLElement>("[data-name]");
    if (chip) {
      const [cr, cg, cb] = spec.rgb(tC);
      chip.style.background = `rgb(${cr},${cg},${cb})`;
    }
    if (temp) temp.textContent = spec.fmt(tC, units, tag);
    if (nm) nm.textContent = bestD < 60 * 60 ? name : "";
  };
  const hideTip = () => {
    if (tipRef.current) tipRef.current.style.opacity = "0";
  };

  // sr-only label backing the role="img" heatmap. Names the ACTIVE layer (the map
  // paints temp / precip / clouds / wind) — not always "temperature" — so AT
  // announces what's actually shown. Reuses the layer-name keys (no new i18n).
  const ariaLabel = `${t(spec.labelKey)} — ${localizedCountry(cc, code, cc)}`;

  // Per-layer accent hue from the active ramp's mid stop — tints the coastline
  // glow so each layer (temp / precip / clouds / wind) reads with its own colour.
  const accentHex = spec.rampHex[Math.min(spec.rampHex.length - 1, Math.floor(spec.rampHex.length / 2))] ?? "#78aaff";

  return (
    <div ref={wrapRef} className="absolute inset-0 overflow-hidden rounded-3xl">
      {/* Cast shadow beneath the landmass — BELOW the heatmap (z-0) so it only
          shows in the transparent margin around the silhouette, reading as the
          country lifting off the panel floor. */}
      {pathD && (
        <svg className="pointer-events-none absolute inset-0 z-0" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden>
          <path d={pathD} fill="rgba(3,6,14,0.6)" style={{ filter: "blur(9px)", transform: "translateY(7px)" }} />
        </svg>
      )}

      <canvas
        ref={canvasRef}
        className="absolute inset-0 z-[1] h-full w-full"
        role="img"
        aria-label={ariaLabel}
      />

      {/* Accessible text equivalent for the canvas heatmap. The canvas above
          carries role="img" + a short aria-label; this region gives the FULL
          picture a sighted user gets: a spoken summary of the temperature field
          (country, day, national min/mean/max, warmest & coldest city) followed
          by EVERY city's temperature + condition — not just the overlap-pruned
          pills that fit on screen. */}
      <div className="sr-only">
        <p>{fieldSummary}</p>
        <ul>
          {cities.map((city, i) => {
            const now = pills[i];
            if (!now) return null;
            return (
              <li key={`${city.name}|${city.lat}|${city.lon}`}>
                {localizedCity(city.name, code, city.countryCode)}{labelSep(tag)}{spec.fmt(pillValues[i] ?? 0, units, tag)}, {localizedCondition(now.weatherCode, code)}
              </li>
            );
          })}
        </ul>
      </div>

      {/* Ambient layer motion — rain veil (precip) / drifting overcast (clouds),
          above the heatmap, below the pills. Active layer only; null otherwise. */}
      {path && (
        <AmbientFx layer={layer} grid={grid} field={field} path={path} w={w} h={h} />
      )}

      {/* Animated wind streaks — above heatmap (z-1), below pills (z-3) */}
      {projector && path && grid.length > 0 && (
        <WindStreaks
          grid={grid}
          gridN={gridN}
          projector={projector}
          path={path}
          w={w}
          h={h}
          frame={shape.frame}
        />
      )}

      {/* Depth: radial sheen + a SOFTENED inner vignette (lighter than before so
          it no longer fights the isotherm contrast) + a 1px top specular line. */}
      <div
        className="pointer-events-none absolute inset-0 z-[2]"
        aria-hidden
        style={{
          background:
            "radial-gradient(120% 80% at 50% 0%, rgba(255,255,255,0.09), transparent 46%), linear-gradient(180deg, rgba(255,255,255,0.10), transparent 3%)",
          boxShadow: "inset 0 0 90px 8px rgba(6,9,20,0.34)",
        }}
      />

      {/* Lit coastline rim — a layer-tinted outer glow under a crisp white edge. */}
      {pathD && (
        <svg
          className="pointer-events-none absolute inset-0 z-[2]"
          width={w}
          height={h}
          viewBox={`0 0 ${w} ${h}`}
          aria-hidden
        >
          <path
            d={pathD}
            fill="none"
            stroke={accentHex}
            strokeOpacity={0.42}
            strokeWidth={5}
            strokeLinejoin="round"
            style={{ filter: "blur(5px)" }}
          />
          <path
            d={pathD}
            fill="none"
            stroke="rgba(255,255,255,0.72)"
            strokeWidth={1.25}
            strokeLinejoin="round"
          />
        </svg>
      )}

      {/* Inspect overlay — interactive, sits above heatmap/streaks, below pills */}
      <div
        className="absolute inset-0 z-[3]"
        role="presentation"
        onPointerMove={(e) => inspect(e.clientX, e.clientY)}
        onPointerDown={(e) => inspect(e.clientX, e.clientY)}
        onPointerLeave={hideTip}
      />

      {/* Imperative tooltip (no per-move React state) */}
      <div
        ref={tipRef}
        className="pointer-events-none absolute left-0 top-0 z-[5] flex -translate-x-1/2 -translate-y-[150%] items-center gap-1.5 rounded-full bg-bg-soft/90 px-2.5 py-1 text-xs opacity-0 shadow-lg ring-1 ring-white/15 backdrop-blur transition-opacity duration-150"
        aria-hidden
      >
        <span data-chip className="size-3 rounded-full" />
        <span data-temp className="font-bold tnum text-ink" />
        <span data-name className="text-ink-soft" />
      </div>

      {/* Active-layer legend (min → mean → max of the painted field) */}
      {grid.length > 0 && Number.isFinite(tMin) && (
        <div
          className="pointer-events-none absolute bottom-3 left-3 z-[4] flex items-center gap-2 rounded-xl glass px-2.5 py-1.5"
          role="img"
          aria-label={`${t(spec.labelKey)}${labelSep(tag)}${fieldStats
            ? wideRange(spec.fmt(tMin, units, tag), wideRange(spec.fmt(fieldStats.mean, units, tag), spec.fmt(tMax, units, tag), tag), tag)
            : wideRange(spec.fmt(tMin, units, tag), spec.fmt(tMax, units, tag), tag)}`}
        >
          <span className="on-glass text-[11px] font-bold tnum text-ink">{spec.fmt(tMin, units, tag)}</span>
          {/* Gradient with a dot marking where the national MEAN sits on the ramp,
              so the legend reads as min → average → max, not just the extremes. */}
          <span className="relative h-2 w-24 rounded-full ring-1 ring-white/15" style={{ background: rampCss }}>
            {fieldStats && Number.isFinite(fieldStats.mean) && tMax > tMin && (
              <span
                className="absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white ring-2 ring-bg"
                style={{ left: `${Math.max(4, Math.min(96, ((fieldStats.mean - tMin) / (tMax - tMin)) * 100))}%` }}
                aria-hidden="true"
              />
            )}
          </span>
          <span className="on-glass text-[11px] font-bold tnum text-ink">{spec.fmt(tMax, units, tag)}</span>
        </div>
      )}

      {/* Animated city pills — refined glass capsule: an animated condition icon
          on the leading edge, the temperature given top billing (.tnum) with the
          localized city beneath it, and the wind arrow tucked on the trailing
          edge. The hottest / coldest placed cities carry an accent halo + a small
          corner badge. RTL-aware (ms-/me-, -start/-end). */}
      <div className="pointer-events-none absolute inset-0 z-[4]">
        <AnimatePresence>
        {placed.map((p, i) => {
          const isHot = i === hotI;
          const isCold = i === coldI;
          const accent = isHot ? "var(--color-hot)" : isCold ? "var(--color-cold)" : null;
          const flipDown = p.flipDown;
          return (
            <motion.div
              key={`${p.city.name}|${p.city.lat}|${p.city.lon}`}
              className="absolute"
              style={{ left: p.x, top: p.y }}
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
            >
              {/* Exact location: a precise dot at the city's coordinate; the
                  label capsule floats just above it (or below near the top edge). */}
              <span
                className="absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white"
                style={{ boxShadow: `0 0 0 2px ${accent ?? "rgba(11,18,32,0.9)"}, 0 0 7px rgba(0,0,0,0.6)` }}
                aria-hidden="true"
              />
              <motion.div
                initial={reduceMotion ? false : { scale: 0.6, y: flipDown ? -6 : 6 }}
                animate={{ scale: 1, y: 0 }}
                transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 440, damping: 28, delay: Math.min(i * 0.035, 0.4) }}
                className={`absolute left-0 top-0 flex -translate-x-1/2 ${flipDown ? "translate-y-[9px]" : "-translate-y-[calc(100%+7px)]"} ${isHot ? "sc-hot-pulse" : ""} items-center gap-1.5 rounded-2xl bg-bg-soft/85 py-1 ps-1 pe-2 shadow-[0_8px_22px_-8px_rgba(6,9,20,0.85)] ring-1 ring-white/15 backdrop-blur-md`}
                style={{
                  backgroundImage:
                    "linear-gradient(160deg, rgba(255,255,255,0.10), rgba(255,255,255,0) 55%)",
                  ...(accent
                    ? { boxShadow: `0 0 0 1.5px ${accent}, 0 0 18px -2px ${accent}, 0 8px 22px -8px rgba(6,9,20,0.85)` }
                    : {}),
                }}
              >
              {accent && (
                <span
                  className="absolute -top-1.5 -end-1.5 grid size-4 place-items-center rounded-full text-[10px] font-black leading-none text-on-brand shadow-sm"
                  style={{ background: accent }}
                  title={isHot ? t("outlook.hottest") : t("outlook.coldest")}
                  aria-hidden
                >
                  {isHot ? "▲" : "▼"}
                </span>
              )}
              <span className="grid size-7 shrink-0 place-items-center rounded-xl bg-veil ring-1 ring-white/10">
                <AnimatedWeatherIcon
                  code={p.now.weatherCode}
                  isDay={p.now.isDay}
                  temp={p.now.temperature}
                  windSpeed={p.wind?.windSpeed}
                  label={localizedCondition(p.now.weatherCode, code)}
                  className="size-5"
                />
              </span>
              <span className="flex flex-col leading-none">
                <span className="on-glass text-[15px] font-extrabold tracking-tight tnum text-ink">
                  {spec.fmt(p.val, units, tag)}
                </span>
                <span className="on-glass mt-0.5 whitespace-nowrap text-[11px] font-medium text-ink-soft">
                  {localizedCity(p.city.name, code, p.city.countryCode)}
                </span>
              </span>
              {p.wind && (
                // The bob (animate-float = a translateY keyframe) lives on the
                // WRAPPER; the inner SVG keeps the bearing rotate. Splitting them
                // is essential: a running CSS transform animation fully overrides
                // an inline transform, so with both on one element the arrow would
                // bob but lose its bearing (pinned pointing up) while aria still
                // reported the true degrees.
                <span className="ms-0.5 inline-flex shrink-0 animate-float drop-shadow-[0_1px_2px_rgba(6,9,20,0.8)]">
                  <svg
                    viewBox="0 0 16 16"
                    className="size-3.5 text-brand"
                    // Arrow points in the direction the wind FLOWS TO (radar
                    // convention): meteorological "from" + 180°.
                    style={{ transform: `rotate(${p.wind.windDirection + 180}deg)` }}
                    role="img"
                    aria-label={`${t("aria.windFrom")} ${Math.round(p.wind.windDirection)}°`}
                  >
                    <path d="M8 1 L12 14 L8 11 L4 14 Z" fill="currentColor" />
                  </svg>
                </span>
              )}
              </motion.div>
            </motion.div>
          );
        })}
        </AnimatePresence>
      </div>
    </div>
  );
}
