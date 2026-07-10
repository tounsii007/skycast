import type { ReactElement } from "react";

// The Weathervio brand mark — sun behind a cloud rising over Earth's blue horizon —
// rebuilt from plain divs + gradients (Satori/next-og has no SVG-path support). Shared
// by app/apple-icon.tsx (180) and the raster manifest icons (192/512) so all three stay
// pixel-identical. Coordinates are authored at a 180px reference and scaled to `s`.
export function brandIconElement(s: number): ReactElement {
  const u = (px: number) => (px / 180) * s;
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        borderRadius: u(40),
        overflow: "hidden",
        background: "radial-gradient(120% 100% at 50% 26%, #2f74d6 0%, #123a74 46%, #07152f 100%)",
      }}
    >
      {/* sun glow */}
      <div style={{ position: "absolute", left: u(12), top: u(18), width: u(156), height: u(156), borderRadius: u(78), background: "radial-gradient(circle, rgba(255,210,74,0.55) 0%, rgba(255,210,74,0) 70%)" }} />
      {/* sun */}
      <div style={{ position: "absolute", left: u(40), top: u(42), width: u(80), height: u(80), borderRadius: u(40), background: "radial-gradient(circle at 45% 42%, #ffefb3 0%, #ffc93c 55%, #ff9c2b 100%)" }} />
      {/* earth: big sphere rising from the bottom, cyan atmosphere rim */}
      <div style={{ position: "absolute", left: u(-30), top: u(118), width: u(240), height: u(240), borderRadius: u(120), background: "radial-gradient(circle at 50% 12%, #43a6ff 0%, #1663b8 55%, #0a2f66 100%)", boxShadow: `0 0 0 ${u(2)}px rgba(159,228,255,0.85)` }} />
      {/* continents */}
      <div style={{ position: "absolute", left: u(26), top: u(150), width: u(36), height: u(21), borderRadius: u(11), background: "#0d2c5c", opacity: 0.8 }} />
      <div style={{ position: "absolute", left: u(74), top: u(188), width: u(32), height: u(18), borderRadius: u(10), background: "#0d2c5c", opacity: 0.8 }} />
      <div style={{ position: "absolute", left: u(120), top: u(156), width: u(30), height: u(18), borderRadius: u(10), background: "#0d2c5c", opacity: 0.8 }} />
      {/* cloud in front of the sun */}
      <div style={{ position: "absolute", left: u(94), top: u(92), width: u(36), height: u(36), borderRadius: u(18), background: "#ffffff" }} />
      <div style={{ position: "absolute", left: u(116), top: u(78), width: u(48), height: u(48), borderRadius: u(24), background: "#ffffff" }} />
      <div style={{ position: "absolute", left: u(150), top: u(96), width: u(30), height: u(30), borderRadius: u(15), background: "#eef4fb" }} />
      <div style={{ position: "absolute", left: u(90), top: u(104), width: u(94), height: u(27), borderRadius: u(14), background: "#ffffff" }} />
    </div>
  );
}
