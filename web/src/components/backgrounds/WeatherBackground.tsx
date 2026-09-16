"use client";

import { useEffect, useRef } from "react";
import type { WeatherKind } from "@/lib/types";
import { adaptiveParticleBudget, emaFrameMs } from "@/lib/perf";

interface Props {
  kind: WeatherKind;
  isDay: boolean;
}

// Each weather state has a visibly DISTINCT colour, brightest by day, so the whole app's
// backdrop reads the current conditions at a glance: clear → bright sky-blue, partly → softer
// blue, cloudy/fog → grey, drizzle/rain → deeper steel-grey, snow → pale icy white-blue,
// thunder → dark slate. The top band carries the colour while the bottom always settles into
// the app's OWN base tokens (--color-bg-soft → --color-bg) — the same dark-navy family the
// glass cards (--color-panel) are built on — so the page background and the cards read as one
// cohesive surface by construction. Panel opacity is left untouched (contrast-load-bearing,
// pinned by contrast.test.ts). Night variants stay deep + moody.
const BASE = "var(--color-bg-soft)";
const ANCHOR = "var(--color-bg)";
export const GRADIENTS: Record<WeatherKind, { day: string; night: string }> = {
  clear: {
    day: `radial-gradient(135% 100% at 72% -16%, #7cb4f5 0%, #4f8be6 20%, #2c5bb0 40%, #14224c 60%, ${BASE} 80%, ${ANCHOR} 100%)`,
    night: `radial-gradient(120% 90% at 80% -10%, #18234d 0%, #0b1430 44%, ${BASE} 74%, ${ANCHOR} 100%)`,
  },
  partly: {
    day: `radial-gradient(135% 100% at 70% -14%, #6aa1ea 0%, #3f6cc4 24%, #233f86 46%, #131f44 64%, ${BASE} 84%, ${ANCHOR} 100%)`,
    night: `radial-gradient(120% 90% at 78% -8%, #14223f 0%, #0a1228 46%, ${BASE} 76%, ${ANCHOR} 100%)`,
  },
  cloudy: {
    day: `linear-gradient(180deg, #46506a 0%, #2b3650 32%, #161e34 56%, ${BASE} 80%, ${ANCHOR} 100%)`,
    night: `linear-gradient(180deg, #131a2e 0%, #0b1120 48%, ${BASE} 78%, ${ANCHOR} 100%)`,
  },
  fog: {
    day: `linear-gradient(180deg, #525c6e 0%, #353e50 34%, #1b2230 58%, ${BASE} 82%, ${ANCHOR} 100%)`,
    night: `linear-gradient(180deg, #1a2030 0%, #11151f 48%, ${BASE} 78%, ${ANCHOR} 100%)`,
  },
  drizzle: {
    day: `linear-gradient(180deg, #3a4660 0%, #232f48 34%, #131c32 58%, ${BASE} 82%, ${ANCHOR} 100%)`,
    night: `linear-gradient(180deg, #121b32 0%, #0b1222 48%, ${BASE} 78%, ${ANCHOR} 100%)`,
  },
  rain: {
    day: `linear-gradient(180deg, #353f56 0%, #1f2940 36%, #111a2e 58%, ${BASE} 82%, ${ANCHOR} 100%)`,
    night: `linear-gradient(180deg, #101931 0%, #0a1120 48%, ${BASE} 78%, ${ANCHOR} 100%)`,
  },
  snow: {
    day: `linear-gradient(180deg, #aebfde 0%, #6979a0 26%, #36436a 50%, #18223c 70%, ${BASE} 88%, ${ANCHOR} 100%)`,
    night: `linear-gradient(180deg, #16213d 0%, #0e1830 48%, ${BASE} 78%, ${ANCHOR} 100%)`,
  },
  thunder: {
    day: `linear-gradient(180deg, #2b3048 0%, #181d34 36%, #0d1124 60%, ${BASE} 84%, ${ANCHOR} 100%)`,
    night: `linear-gradient(180deg, #0f1430 0%, #090e22 48%, ${BASE} 78%, ${ANCHOR} 100%)`,
  },
};

// Lese-Schleier fuer das DUNKLE Thema (16.09.2026). Der Himmel oben ist hell (Schnee #aebfde,
// klar #7cb4f5), und weil er `fixed` ist, liegt dieses helle Band immer im oberen Teil des
// Fensters — unter jedem Text, der dorthin scrollt. Gemessen mit Playwright auf der Stadtseite
// (Berlin, alle Lagen Tag + Nacht, Pixel hinter echtem Text): ohne Schleier fielen bei 375 und
// 1280 px in fuenf Lagen 742 Textstellen unter AA, die auf ruhigem Grund bestehen — Brotkrumen 1,02 : 1,
// Kacheln und Zeilen IN den Glaskarten bis 2,5 : 1, weil das 0,70-Glas den Himmel durchlaesst,
// und nachts die Wolken. Der Schleier liegt UEBER Wolken, Sonne und Nebel (die sind die hellsten
// Flecken) und unter der Vignette; er dunkelt nur so weit ab, wie `ink-dim` auf Glas und auf
// blankem Grund 4,5 : 1 braucht. Werte je Lage: Deckkraft bei 0 / 35 / 60 % der Fensterhoehe,
// bei 100 % null. Im hellen Thema ausgeblendet (globals.css). Gehalten von
// WeatherBackground.test.tsx („Lese-Schleier").
export type VeilAlphas = readonly [top: number, mid: number, low: number];
export const DARK_VEIL_STOPS = [0, 35, 60, 100] as const;
export const DARK_VEIL: Record<WeatherKind, { day: VeilAlphas; night: VeilAlphas }> = {
  clear: { day: [0.9, 0.86, 0.02], night: [0.76, 0.72, 0.02] },
  partly: { day: [0.9, 0.86, 0.62], night: [0.82, 0.8, 0.56] },
  cloudy: { day: [0.82, 0.74, 0.66], night: [0.72, 0.68, 0.58] },
  fog: { day: [0.78, 0.76, 0.54], night: [0.5, 0.4, 0.38] },
  drizzle: { day: [0.8, 0.74, 0.64], night: [0.72, 0.68, 0.58] },
  rain: { day: [0.78, 0.72, 0.64], night: [0.72, 0.68, 0.58] },
  snow: { day: [0.92, 0.82, 0.6], night: [0.18, 0.02, 0.02] },
  thunder: { day: [0.74, 0.66, 0.58], night: [0.7, 0.66, 0.56] },
};

/** Der Schleier als CSS-Verlauf in der Farbe von --color-bg (#060914). */
export function darkVeil([top, mid, low]: VeilAlphas): string {
  const [s0, s1, s2, s3] = DARK_VEIL_STOPS;
  return `linear-gradient(180deg, rgba(6, 9, 20, ${top}) ${s0}%, rgba(6, 9, 20, ${mid}) ${s1}%, rgba(6, 9, 20, ${low}) ${s2}%, rgba(6, 9, 20, 0) ${s3}%)`;
}

export default function WeatherBackground({ kind, isDay }: Props) {
  const grad = GRADIENTS[kind][isDay ? "day" : "night"];
  const precip = kind === "rain" || kind === "drizzle" || kind === "thunder";
  const snow = kind === "snow";
  const cloudy =
    kind === "cloudy" || kind === "partly" || kind === "rain" || kind === "drizzle" || kind === "thunder";
  const showStars = !isDay && (kind === "clear" || kind === "partly");
  const aurora = !isDay && kind === "clear";

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      style={{ background: grad }}
    >
      {/* LIGHT-THEME readability scrim. The weather gradients above are hard-coded DARK at the
          top band (they only settle into the theme's base tokens lower down), so in light mode the
          hero + sidebar text — which is DARK in light mode — sat on a dark backdrop and vanished.
          This veil (styled + gated to html[data-theme="light"] in globals.css; invisible in dark)
          lightens the scene enough that dark text clears contrast everywhere, while the weather
          animation still reads through it. */}
      <div className="wb-light-scrim absolute inset-0" />
      {/* Shared film grain — the SAME tiling noise the glass cards use, at a low
          opacity over the page gradient. Unifies the page + card texture (one
          cohesive material) and kills banding on the large background gradient.
          Static image → reduced-motion safe and effectively free to composite. */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: "var(--grain)",
          backgroundSize: "120px 120px",
          opacity: 0.025,
          mixBlendMode: "overlay",
        }}
      />
      {/* Sun / moon glow */}
      {(kind === "clear" || kind === "partly") && (
        <div
          className="absolute animate-float"
          style={{
            top: "-8%",
            right: "10%",
            width: 340,
            height: 340,
            borderRadius: "50%",
            background: isDay
              ? "radial-gradient(circle, rgba(255,214,120,0.55) 0%, rgba(255,184,90,0.18) 38%, transparent 66%)"
              : "radial-gradient(circle, rgba(186,206,255,0.4) 0%, rgba(140,170,255,0.12) 40%, transparent 68%)",
            filter: "blur(4px)",
          }}
        />
      )}

      {showStars && <Stars />}
      {aurora && <Aurora />}
      {cloudy && <Clouds dense={kind !== "partly"} />}
      {precip && <Precipitation snow={false} heavy={kind === "rain" || kind === "thunder"} />}
      {snow && <Precipitation snow heavy={false} />}
      {kind === "fog" && <Fog />}
      {kind === "thunder" && <Lightning />}

      {/* DARK-THEME readability veil — see DARK_VEIL above. Above every bright layer, below the
          vignette; hidden in light mode via globals.css. */}
      <div
        className="wb-dark-scrim absolute inset-0"
        style={{ background: darkVeil(DARK_VEIL[kind][isDay ? "day" : "night"]) }}
      />

      {/* Vignette to anchor the UI — fades the edges toward the app's OWN base
          token (not an off-palette black) so the frame stays colour-cohesive with
          the gradient base and the cards. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(130% 100% at 50% 0%, transparent 58%, color-mix(in srgb, var(--color-bg) 72%, transparent) 100%)",
        }}
      />
    </div>
  );
}

/* ------------------------------ Stars ------------------------------ */
const STARS = Array.from({ length: 70 }, (_, i) => ({
  left: (i * 137.508) % 100,
  top: (i * 53.13) % 60,
  size: (i % 3) + 1,
  delay: (i % 7) * 0.5,
}));

function Stars() {
  return (
    <div className="absolute inset-0">
      {STARS.map((s, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-white"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            opacity: 0.7,
            animation: `flash ${4 + (i % 5)}s ease-in-out ${s.delay}s infinite`,
            boxShadow: "0 0 6px rgba(255,255,255,0.8)",
          }}
        />
      ))}
    </div>
  );
}

/* ------------------------------ Aurora ----------------------------- */
function Aurora() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      {[
        { c: "rgba(80,220,180,0.30)", d: "22s", t: "6%" },
        { c: "rgba(120,140,255,0.26)", d: "30s", t: "14%" },
        { c: "rgba(180,120,255,0.20)", d: "26s", t: "2%" },
      ].map((a, i) => (
        <div
          key={i}
          className="absolute left-0 right-0 mx-auto"
          style={{
            top: a.t,
            height: 260,
            width: "120%",
            left: "-10%",
            background: `radial-gradient(60% 100% at 50% 0%, ${a.c}, transparent 70%)`,
            filter: "blur(36px)",
            animation: `aurora-shift ${a.d} ease-in-out ${i * 2}s infinite`,
          }}
        />
      ))}
    </div>
  );
}

/* ------------------------------ Clouds ----------------------------- */
function Clouds({ dense }: { dense: boolean }) {
  const blobs = [
    { top: "8%", size: 360, dur: "60s", op: 0.5, dir: 1 },
    { top: "24%", size: 280, dur: "85s", op: 0.4, dir: -1 },
    { top: "2%", size: 460, dur: "110s", op: 0.35, dir: 1 },
    { top: "40%", size: 320, dur: "95s", op: dense ? 0.4 : 0.22, dir: -1 },
  ];
  return (
    <div className="absolute inset-0 overflow-hidden">
      {blobs.map((b, i) => (
        <div
          key={i}
          className="absolute"
          style={{
            top: b.top,
            left: i % 2 ? "auto" : "-12%",
            right: i % 2 ? "-12%" : "auto",
            width: b.size,
            height: b.size * 0.5,
            opacity: b.op,
            borderRadius: "50%",
            background:
              "radial-gradient(closest-side, rgba(190,205,235,0.9), rgba(150,170,210,0.35) 60%, transparent 75%)",
            filter: "blur(26px)",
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
            top: `${20 + i * 24}%`,
            height: 180,
            background:
              "linear-gradient(180deg, transparent, rgba(190,200,220,0.16), transparent)",
            filter: "blur(18px)",
            animation: `drift ${50 + i * 18}s ease-in-out ${i * 4}s infinite alternate`,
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
        background:
          "radial-gradient(60% 50% at 70% 20%, rgba(200,210,255,0.9), transparent 60%)",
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
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // The full-quality particle count is the CEILING; weak devices down-throttle
    // toward a subtle floor (~40%) via the same adaptive frame-time budgeting the
    // wind-flow canvas uses (lib/perf). Floor keeps the ambient effect present —
    // just thinner — rather than letting it vanish on a struggling device.
    const CEIL = snow ? 90 : heavy ? 260 : 150;
    const FLOOR = Math.round(CEIL * 0.4);
    // ~40fps budget (24ms/frame): over budget shrinks the count, comfortable
    // head-room grows it back toward CEIL. Persists across re-seeds so a slow
    // device stays throttled when the canvas resizes.
    const BUDGET = { target: 24, min: FLOOR, max: CEIL };
    let liveCount = CEIL;
    let emaMs = 0;
    let tuneCounter = 0;

    type P = { x: number; y: number; len: number; vy: number; vx: number; r: number };
    let parts: P[] = [];

    const seed = () => {
      parts = Array.from({ length: liveCount }, () => spawn());
    };
    const spawn = (): P => {
      if (snow) {
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          len: 0,
          vy: 18 + Math.random() * 26,
          vx: -10 + Math.random() * 20,
          r: 1 + Math.random() * 2.4,
        };
      }
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        len: 10 + Math.random() * (heavy ? 22 : 14),
        vy: heavy ? 620 + Math.random() * 260 : 460 + Math.random() * 200,
        vx: heavy ? 90 : 60,
        r: 0,
      };
    };

    // Grow/shrink the live particle array toward `liveCount`. Growth appends
    // freshly spawned particles; shrink just truncates (mirrors WeatherCanvas's
    // applyBudget for the wind flow).
    const applyBudget = () => {
      if (liveCount < parts.length) {
        parts.length = liveCount;
      } else {
        for (let i = parts.length; i < liveCount; i++) parts.push(spawn());
      }
    };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };
    resize();
    window.addEventListener("resize", resize);

    let last = performance.now();
    const frame = (now: number) => {
      const dtMs = now - last;
      const dt = Math.min(dtMs / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, w, h);

      if (snow) {
        ctx.fillStyle = "rgba(225,238,255,0.85)";
        for (const p of parts) {
          p.y += p.vy * dt;
          p.x += Math.sin(now / 900 + p.r) * 0.6 + p.vx * dt;
          if (p.y > h + 4) {
            p.y = -4;
            p.x = Math.random() * w;
          }
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.strokeStyle = heavy ? "rgba(150,190,255,0.5)" : "rgba(150,190,255,0.4)";
        ctx.lineWidth = 1.2;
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

      // Adaptive throttle: smooth the measured frame time, then retune the live
      // count every ~30 frames (cheap; avoids resizing the array each frame). A
      // struggling device shrinks toward FLOOR, head-room grows back to CEIL.
      // The first frame after a pause feeds a huge dtMs, but emaFrameMs/
      // adaptiveParticleBudget both ignore non-finite/garbage samples and the EMA
      // smooths the rest, so one slow resume frame can't collapse the budget.
      emaMs = emaFrameMs(emaMs, dtMs, 0.1);
      if (++tuneCounter >= 30 && emaMs > 0) {
        tuneCounter = 0;
        const next = adaptiveParticleBudget(liveCount, emaMs, BUDGET);
        if (next !== liveCount) {
          liveCount = next;
          applyBudget();
        }
      }
      raf = requestAnimationFrame(frame);
    };

    if (!reduce) raf = requestAnimationFrame(frame);

    const onVis = () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else if (!reduce) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [snow, heavy]);

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}
