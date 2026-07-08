import { ImageResponse } from "next/og";

// Apple touch icon (Add-to-Home-Screen on iOS). iOS needs an opaque raster PNG, so the
// Weathervio scene — sun behind a cloud rising over the Earth's blue horizon — is rebuilt
// here from plain divs + gradients (Satori has no SVG-path support), matching icon.svg /
// icon-maskable.svg. Continents are simplified blobs, enough to read as "Earth" at 180px.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          borderRadius: 40,
          overflow: "hidden",
          background: "radial-gradient(120% 100% at 50% 26%, #2f74d6 0%, #123a74 46%, #07152f 100%)",
        }}
      >
        {/* sun glow */}
        <div style={{ position: "absolute", left: 12, top: 18, width: 156, height: 156, borderRadius: 78, background: "radial-gradient(circle, rgba(255,210,74,0.55) 0%, rgba(255,210,74,0) 70%)" }} />
        {/* sun */}
        <div style={{ position: "absolute", left: 40, top: 42, width: 80, height: 80, borderRadius: 40, background: "radial-gradient(circle at 45% 42%, #ffefb3 0%, #ffc93c 55%, #ff9c2b 100%)" }} />
        {/* earth: big sphere rising from the bottom, cyan atmosphere rim */}
        <div style={{ position: "absolute", left: -30, top: 118, width: 240, height: 240, borderRadius: 120, background: "radial-gradient(circle at 50% 12%, #43a6ff 0%, #1663b8 55%, #0a2f66 100%)", boxShadow: "0 0 0 2px rgba(159,228,255,0.85)" }} />
        {/* continents */}
        <div style={{ position: "absolute", left: 26, top: 150, width: 36, height: 21, borderRadius: 11, background: "#0d2c5c", opacity: 0.8 }} />
        <div style={{ position: "absolute", left: 74, top: 188, width: 32, height: 18, borderRadius: 10, background: "#0d2c5c", opacity: 0.8 }} />
        <div style={{ position: "absolute", left: 120, top: 156, width: 30, height: 18, borderRadius: 10, background: "#0d2c5c", opacity: 0.8 }} />
        {/* cloud in front of the sun */}
        <div style={{ position: "absolute", left: 94, top: 92, width: 36, height: 36, borderRadius: 18, background: "#ffffff" }} />
        <div style={{ position: "absolute", left: 116, top: 78, width: 48, height: 48, borderRadius: 24, background: "#ffffff" }} />
        <div style={{ position: "absolute", left: 150, top: 96, width: 30, height: 30, borderRadius: 15, background: "#eef4fb" }} />
        <div style={{ position: "absolute", left: 90, top: 104, width: 94, height: 27, borderRadius: 14, background: "#ffffff" }} />
      </div>
    ),
    size,
  );
}
