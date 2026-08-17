import type { ReactElement } from "react";

// ── Social-card pictograms ───────────────────────────────────────────────────────────────────
// The emblem drawn on every dynamic OG card (og-weather.tsx). Satori — the renderer behind
// next/og — has no SVG-path support (see brand-icon.tsx, which hit the same wall), and the
// bundled font carries no weather symbols: a ☀/❄ literal renders as tofu or throws. So every
// glyph here is composed from absolutely-positioned divs, gradients and rotations, exactly like
// the app icon.
//
// Geometry is authored on a 100×100 grid and scaled to the requested pixel size, so one icon
// serves both the small kind-pill (40 px) and the big emblem (150 px) without a second drawing.
// Each icon takes the kind's two accent colours so the SAME shape reads differently per vertical
// (a droplet is blue for flood, green for farming) — see OG_KINDS in og-kind.ts.

export type OgIconName =
  | "sun"
  | "rain"
  | "flame"
  | "thermometer"
  | "mountain"
  | "snowflake"
  | "droplet"
  | "wave"
  | "wind"
  | "leaf"
  | "gauge"
  | "plane"
  | "haze"
  | "globe"
  | "calendar"
  | "pin"
  | "chart"
  | "alert"
  | "radar";

/** A absolutely-positioned rectangle on the 100×100 authoring grid. */
function box(
  u: (n: number) => number,
  x: number,
  y: number,
  w: number,
  h: number,
  style: Record<string, string | number> = {},
): ReactElement {
  return (
    <div
      key={`${x}-${y}-${w}-${h}-${JSON.stringify(style)}`}
      style={{ position: "absolute", left: u(x), top: u(y), width: u(w), height: u(h), display: "flex", ...style }}
    />
  );
}

/** Rounded rectangle / capsule. `r` is the corner radius on the authoring grid. */
const bar = (u: (n: number) => number, x: number, y: number, w: number, h: number, r: number, style: Record<string, string | number> = {}) =>
  box(u, x, y, w, h, { borderRadius: u(r), ...style });

/**
 * Teardrop: a square with three fully-rounded corners and one sharp one, rotated 45° so the
 * sharp corner points up (`"up"`) or down (`"down"`). Satori parses the four-value
 * border-radius shorthand, which is the only way to get a real drop/flame silhouette without
 * SVG paths — a circle plus a rotated square leaves visible shoulders.
 */
function drop(
  u: (n: number) => number,
  cx: number,
  cy: number,
  d: number,
  dir: "up" | "down",
  style: Record<string, string | number> = {},
  /** Extra rotation on top of the 45° that makes the sharp corner point up/down. */
  spin = 0,
): ReactElement {
  const r = u(d / 2);
  // rotate(45deg) sends the top-left corner to the top and the bottom-right corner to the bottom.
  const radius = dir === "up" ? `${u(4)}px ${r}px ${r}px ${r}px` : `${r}px ${r}px ${u(4)}px ${r}px`;
  return box(u, cx - d / 2, cy - d / 2, d, d, { borderRadius: radius, ...style, transform: `rotate(${45 + spin}deg)` });
}

/** Circle of diameter `d` centred on (cx, cy). */
const dot = (u: (n: number) => number, cx: number, cy: number, d: number, style: Record<string, string | number> = {}) =>
  box(u, cx - d / 2, cy - d / 2, d, d, { borderRadius: u(d / 2), ...style });

/**
 * One pictogram, sized to `size` px and tinted with the kind's accent pair.
 * `c1` carries the shape, `c2` the highlight/secondary parts.
 */
export function ogIcon(name: OgIconName, size: number, c1: string, c2: string): ReactElement {
  const u = (n: number) => (n / 100) * size;
  const fill = { backgroundColor: c1 };
  const fill2 = { backgroundColor: c2 };
  const grad = { backgroundImage: `linear-gradient(135deg, ${c1}, ${c2})` };
  const parts: ReactElement[] = [];

  switch (name) {
    case "sun": {
      parts.push(dot(u, 50, 50, 92, { backgroundImage: `radial-gradient(circle, ${c1}55 0%, ${c1}00 70%)` }));
      parts.push(dot(u, 50, 50, 44, grad));
      for (let i = 0; i < 8; i++) {
        parts.push(
          box(u, 47, 41, 6, 18, { borderRadius: u(3), ...fill, transform: `rotate(${i * 45}deg) translateY(${u(-32)}px)` }),
        );
      }
      break;
    }
    case "haze": {
      // Sun behind horizontal haze layers — air quality / smog.
      parts.push(dot(u, 50, 34, 44, grad));
      parts.push(bar(u, 8, 56, 84, 11, 6, { ...fill, opacity: 0.9 }));
      parts.push(bar(u, 18, 74, 64, 11, 6, { ...fill2, opacity: 0.75 }));
      parts.push(bar(u, 30, 90, 40, 9, 5, { ...fill, opacity: 0.5 }));
      break;
    }
    case "rain": {
      parts.push(dot(u, 36, 40, 34, fill2));
      parts.push(dot(u, 56, 32, 46, fill2));
      parts.push(dot(u, 76, 44, 28, fill2));
      parts.push(bar(u, 22, 44, 58, 22, 11, fill2));
      for (const x of [30, 48, 66]) {
        parts.push(bar(u, x, 74, 7, 20, 4, { ...fill, transform: "rotate(16deg)" }));
      }
      break;
    }
    case "flame": {
      // A drop alone reads as water; the flame gets a wider, rounder base and a tilted inner
      // tongue so the two silhouettes stay apart even at pill size.
      parts.push(drop(u, 50, 52, 66, "up", grad, -10));
      parts.push(dot(u, 50, 66, 56, grad));
      parts.push(drop(u, 50, 70, 34, "up", { backgroundColor: c2, opacity: 0.9 }, 10));
      break;
    }
    case "thermometer": {
      parts.push(bar(u, 40, 6, 20, 62, 10, { ...fill2, opacity: 0.55 }));
      parts.push(dot(u, 50, 76, 38, { ...fill2, opacity: 0.55 }));
      parts.push(bar(u, 45, 22, 10, 46, 5, fill));
      parts.push(dot(u, 50, 76, 26, fill));
      break;
    }
    case "mountain": {
      // Two chevrons — a near peak and a smaller one behind it.
      parts.push(bar(u, 20, 40, 11, 42, 6, { ...fill2, transform: "rotate(34deg)" }));
      parts.push(bar(u, 38, 40, 11, 42, 6, { ...fill2, transform: "rotate(-34deg)" }));
      parts.push(bar(u, 50, 26, 12, 54, 6, { ...fill, transform: "rotate(32deg)" }));
      parts.push(bar(u, 70, 26, 12, 54, 6, { ...fill, transform: "rotate(-32deg)" }));
      break;
    }
    case "snowflake": {
      for (let i = 0; i < 3; i++) {
        parts.push(bar(u, 46, 8, 8, 84, 4, { ...fill, transform: `rotate(${i * 60}deg)` }));
      }
      parts.push(dot(u, 50, 50, 22, fill2));
      break;
    }
    case "droplet": {
      parts.push(drop(u, 50, 54, 72, "up", grad));
      parts.push(dot(u, 38, 64, 14, { backgroundColor: "#ffffff", opacity: 0.3 }));
      break;
    }
    case "wave": {
      // Each swell is two capsules tilted against each other — a straight bar stack would be
      // indistinguishable from the `wind` glyph.
      const swell = (y: number, style: Record<string, string | number>) => {
        parts.push(bar(u, 6, y, 46, 13, 7, { ...style, transform: "rotate(-11deg)" }));
        parts.push(bar(u, 48, y, 46, 13, 7, { ...style, transform: "rotate(11deg)" }));
      };
      swell(20, { ...fill2, opacity: 0.55 });
      swell(46, fill);
      swell(72, { ...fill2, opacity: 0.85 });
      break;
    }
    case "wind": {
      parts.push(bar(u, 8, 28, 58, 11, 6, { ...fill2, opacity: 0.7 }));
      parts.push(bar(u, 8, 48, 78, 11, 6, fill));
      parts.push(bar(u, 8, 68, 44, 11, 6, { ...fill2, opacity: 0.7 }));
      parts.push(dot(u, 76, 72, 18, { border: `${u(6)}px solid ${c1}`, borderRadius: u(9) }));
      break;
    }
    case "leaf": {
      parts.push(bar(u, 47, 34, 8, 60, 4, { ...fill2, opacity: 0.85, transform: "rotate(-8deg)" }));
      parts.push(drop(u, 38, 36, 52, "up", grad, -55));
      parts.push(drop(u, 68, 58, 34, "up", { backgroundColor: c2, opacity: 0.9 }, 125));
      break;
    }
    case "gauge": {
      parts.push(dot(u, 50, 52, 88, { border: `${u(10)}px solid ${c1}`, borderRadius: u(44), opacity: 0.35 }));
      parts.push(bar(u, 45, 22, 10, 40, 5, { ...grad, transform: "rotate(-38deg)" }));
      parts.push(dot(u, 50, 52, 20, fill));
      break;
    }
    case "plane": {
      // Drawn nose-up, then the whole airframe is rotated as ONE group: rotating each capsule
      // on its own centre (the earlier attempt) just scattered them into an X.
      parts.push(
        <div key="plane" style={{ position: "absolute", left: 0, top: 0, width: size, height: size, display: "flex", transform: "rotate(42deg)" }}>
          {drop(u, 50, 16, 30, "up", grad)}
          {bar(u, 43, 14, 14, 72, 7, grad)}
          {bar(u, 12, 44, 42, 13, 7, { ...fill, transform: "rotate(-20deg)" })}
          {bar(u, 46, 44, 42, 13, 7, { ...fill, transform: "rotate(20deg)" })}
          {bar(u, 26, 74, 24, 11, 6, { ...fill2, transform: "rotate(-20deg)" })}
          {bar(u, 50, 74, 24, 11, 6, { ...fill2, transform: "rotate(20deg)" })}
        </div>,
      );
      break;
    }
    case "globe": {
      parts.push(dot(u, 50, 50, 88, { border: `${u(8)}px solid ${c1}`, borderRadius: u(44) }));
      parts.push(box(u, 28, 6, 44, 88, { border: `${u(7)}px solid ${c2}`, borderRadius: u(44), opacity: 0.85 }));
      parts.push(bar(u, 10, 36, 80, 7, 4, { ...fill2, opacity: 0.85 }));
      parts.push(bar(u, 10, 60, 80, 7, 4, { ...fill2, opacity: 0.85 }));
      break;
    }
    case "calendar": {
      parts.push(bar(u, 10, 22, 80, 72, 12, { border: `${u(8)}px solid ${c1}` }));
      parts.push(bar(u, 10, 22, 80, 18, 6, fill));
      parts.push(bar(u, 28, 8, 10, 22, 5, fill2));
      parts.push(bar(u, 62, 8, 10, 22, 5, fill2));
      parts.push(bar(u, 26, 54, 16, 12, 3, { ...fill2, opacity: 0.9 }));
      parts.push(bar(u, 52, 54, 16, 12, 3, { ...fill2, opacity: 0.5 }));
      parts.push(bar(u, 26, 72, 16, 12, 3, { ...fill2, opacity: 0.5 }));
      break;
    }
    case "pin": {
      parts.push(drop(u, 50, 46, 72, "down", grad));
      parts.push(dot(u, 50, 40, 24, { backgroundColor: "#0b1020" }));
      break;
    }
    case "chart": {
      parts.push(bar(u, 8, 60, 17, 34, 5, { ...fill2, opacity: 0.65 }));
      parts.push(bar(u, 31, 42, 17, 52, 5, { ...fill2, opacity: 0.85 }));
      parts.push(bar(u, 54, 24, 17, 70, 5, fill));
      parts.push(bar(u, 77, 8, 15, 86, 5, grad));
      break;
    }
    case "alert": {
      parts.push(box(u, 16, 16, 68, 68, { borderRadius: u(14), ...grad, transform: "rotate(45deg)" }));
      parts.push(bar(u, 45, 26, 10, 32, 5, { backgroundColor: "#0b1020" }));
      parts.push(dot(u, 50, 68, 12, { backgroundColor: "#0b1020" }));
      break;
    }
    case "radar": {
      parts.push(dot(u, 50, 50, 92, { border: `${u(6)}px solid ${c1}`, borderRadius: u(46), opacity: 0.35 }));
      parts.push(dot(u, 50, 50, 62, { border: `${u(6)}px solid ${c1}`, borderRadius: u(31), opacity: 0.6 }));
      parts.push(dot(u, 50, 50, 30, grad));
      parts.push(bar(u, 48, 12, 8, 40, 4, { ...fill2, transform: "rotate(38deg)" }));
      break;
    }
  }

  return (
    <div style={{ position: "relative", display: "flex", width: size, height: size }}>{parts}</div>
  );
}
