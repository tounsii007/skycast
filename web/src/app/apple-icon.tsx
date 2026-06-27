import { ImageResponse } from "next/og";

// Apple touch icon (Add-to-Home-Screen on iOS). iOS needs a real raster PNG with an
// opaque background, so the Weathervio sun-and-cloud mark is rebuilt here from plain
// divs (Satori has no full SVG path support) over the brand cyan→violet gradient —
// the same palette as icon.svg, the OG card and the app shell.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const cloud = "#ffffff";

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
          background: "linear-gradient(135deg, #4cc9ff 0%, #5aa6ff 55%, #8b7bff 100%)",
        }}
      >
        {/* sun rays */}
        <div style={{ position: "absolute", left: 63, top: 20, width: 7, height: 16, borderRadius: 4, background: "#ffe39a" }} />
        <div style={{ position: "absolute", left: 22, top: 64, width: 16, height: 7, borderRadius: 4, background: "#ffe39a" }} />
        <div style={{ position: "absolute", left: 33, top: 33, width: 7, height: 16, borderRadius: 4, background: "#ffe39a", transform: "rotate(-45deg)" }} />
        {/* sun disc */}
        <div style={{ position: "absolute", left: 40, top: 44, width: 54, height: 54, borderRadius: 27, background: "#ffd567" }} />
        {/* cloud */}
        <div style={{ position: "absolute", left: 60, top: 92, width: 44, height: 44, borderRadius: 22, background: cloud }} />
        <div style={{ position: "absolute", left: 88, top: 80, width: 58, height: 58, borderRadius: 29, background: cloud }} />
        <div style={{ position: "absolute", left: 120, top: 96, width: 40, height: 40, borderRadius: 20, background: cloud }} />
        <div style={{ position: "absolute", left: 56, top: 116, width: 84, height: 28, borderRadius: 14, background: cloud }} />
      </div>
    ),
    size,
  );
}
