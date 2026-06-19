"use client";

import { useEffect, useRef } from "react";
import type { WeatherKind } from "@/lib/types";
import { kindAccent } from "@/lib/weather-codes";

/**
 * A panel-scoped animated weather overlay for the city map, driven by the
 * condition at the map's focused center. It mirrors the look of the global
 * WeatherBackground (rain/snow canvas + drifting clouds/fog/lightning/glow) but
 * is sized to its container (ResizeObserver, not the window) and sits between the
 * basemap and the markers, kept subtle so labels stay readable.
 *
 * Performance: the particle loop is triple-gated — it never runs under
 * prefers-reduced-motion, pauses when the tab is hidden, and pauses when the map
 * scrolls out of view (IntersectionObserver).
 */
export function MapWeatherFx({ kind, isDay }: { kind: WeatherKind; isDay: boolean }) {
  const precip = kind === "rain" || kind === "drizzle" || kind === "thunder";
  const snow = kind === "snow";
  const heavy = kind === "rain" || kind === "thunder";
  const cloudy =
    kind === "cloudy" || kind === "partly" || kind === "rain" || kind === "drizzle" || kind === "thunder";
  const glow = kind === "clear" || kind === "partly";
  const accent = kindAccent(kind, isDay);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
      {/* Condition tint — gives the panel a live, weather-reactive cast */}
      <div
        className="absolute inset-0 opacity-[0.06] transition-opacity duration-700"
        style={{ background: `radial-gradient(120% 90% at 70% -10%, ${accent}, transparent 60%)` }}
      />
      {glow && (
        <div
          className="absolute animate-float"
          style={{
            top: "-12%",
            right: "12%",
            width: 240,
            height: 240,
            borderRadius: "50%",
            background: isDay
              ? "radial-gradient(circle, rgba(255,214,120,0.28) 0%, rgba(255,184,90,0.10) 40%, transparent 66%)"
              : "radial-gradient(circle, rgba(186,206,255,0.22) 0%, rgba(140,170,255,0.07) 42%, transparent 68%)",
            filter: "blur(6px)",
          }}
        />
      )}
      {cloudy && <Clouds dense={kind !== "partly"} />}
      {kind === "fog" && <Fog />}
      {kind === "thunder" && <Lightning />}
      {(precip || snow) && <Precipitation snow={snow} heavy={heavy} />}
    </div>
  );
}

/* ------------------------------ Clouds ----------------------------- */
function Clouds({ dense }: { dense: boolean }) {
  const blobs = [
    { top: "6%", size: 260, dur: "70s", op: 0.32, dir: 1 },
    { top: "30%", size: 200, dur: "95s", op: 0.26, dir: -1 },
    { top: "0%", size: 320, dur: "120s", op: dense ? 0.28 : 0.16, dir: 1 },
  ];
  return (
    <div className="absolute inset-0 overflow-hidden">
      {blobs.map((b, i) => (
        <div
          key={i}
          className="absolute"
          style={{
            top: b.top,
            left: i % 2 ? "auto" : "-14%",
            right: i % 2 ? "-14%" : "auto",
            width: b.size,
            height: b.size * 0.5,
            opacity: b.op,
            borderRadius: "50%",
            background:
              "radial-gradient(closest-side, rgba(190,205,235,0.85), rgba(150,170,210,0.3) 60%, transparent 75%)",
            filter: "blur(22px)",
            animation: `drift ${b.dur} ease-in-out ${i * 3}s infinite alternate`,
          }}
        />
      ))}
    </div>
  );
}

/* ------------------------------- Fog ------------------------------- */
function Fog() {
  return (
    <div className="absolute inset-0">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="absolute left-0 right-0"
          style={{
            top: `${18 + i * 26}%`,
            height: 140,
            background: "linear-gradient(180deg, transparent, rgba(190,200,220,0.14), transparent)",
            filter: "blur(16px)",
            animation: `drift ${48 + i * 16}s ease-in-out ${i * 4}s infinite alternate`,
          }}
        />
      ))}
    </div>
  );
}

/* --------------------------- Lightning ----------------------------- */
function Lightning() {
  return (
    <div
      className="absolute inset-0"
      style={{
        background: "radial-gradient(60% 50% at 68% 18%, rgba(200,210,255,0.7), transparent 60%)",
        animation: "flash 7s linear infinite",
        mixBlendMode: "screen",
      }}
    />
  );
}

/* ------------------------ Rain / Snow canvas ----------------------- */
function Precipitation({ snow, heavy }: { snow: boolean; heavy: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    // Faint dark halo so the light, thin streaks/flakes stay legible over a
    // BRIGHT satellite basemap as well as a dark one (the temp field carries a
    // similar legibility cut in WeatherCanvas). Set once on the context — it
    // persists across clearRect and applies to every subsequent fill/stroke.
    ctx.shadowColor = "rgba(10,16,30,0.45)";
    ctx.shadowBlur = snow ? 2 : 1.5;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const count = snow ? 60 : heavy ? 180 : 110;
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;

    type P = { x: number; y: number; len: number; vy: number; vx: number; r: number };
    let parts: P[] = [];
    const spawn = (): P =>
      snow
        ? {
            x: Math.random() * w,
            y: Math.random() * h,
            len: 0,
            vy: 16 + Math.random() * 24,
            vx: -8 + Math.random() * 16,
            r: 1 + Math.random() * 2.2,
          }
        : {
            x: Math.random() * w,
            y: Math.random() * h,
            len: 8 + Math.random() * (heavy ? 20 : 12),
            vy: heavy ? 600 + Math.random() * 240 : 440 + Math.random() * 180,
            vx: heavy ? 80 : 54,
            r: 0,
          };
    const seed = () => {
      parts = Array.from({ length: count }, spawn);
    };

    const resize = () => {
      w = parent.clientWidth;
      h = parent.clientHeight;
      if (!w || !h) return;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(parent);

    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, w, h);
      if (snow) {
        ctx.fillStyle = "rgba(225,238,255,0.8)";
        for (const p of parts) {
          p.y += p.vy * dt;
          p.x += Math.sin(now / 900 + p.r) * 0.5 + p.vx * dt;
          if (p.y > h + 4) {
            p.y = -4;
            p.x = Math.random() * w;
          }
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.strokeStyle = "rgba(150,190,255,0.42)";
        ctx.lineWidth = 1.1;
        ctx.lineCap = "round";
        for (const p of parts) {
          p.y += p.vy * dt;
          p.x += p.vx * dt;
          if (p.y > h + p.len) {
            p.y = -p.len;
            p.x = Math.random() * w;
          }
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 0.02, p.y - p.len);
          ctx.stroke();
        }
      }
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      cancelAnimationFrame(raf); // idempotent — the IntersectionObserver's initial
      last = performance.now(); // callback also calls start(); never stack two loops
      raf = requestAnimationFrame(frame);
    };
    const stop = () => cancelAnimationFrame(raf);
    start();

    const onVis = () => {
      if (document.hidden || !visible) stop();
      else start();
    };
    document.addEventListener("visibilitychange", onVis);

    // Pause when the map scrolls out of view.
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        onVis();
      },
      { threshold: 0 },
    );
    io.observe(parent);

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [snow, heavy]);

  return <canvas ref={ref} className="absolute inset-0 h-full w-full opacity-90" />;
}
