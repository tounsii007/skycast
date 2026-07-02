import { ImageResponse } from "next/og";

// Brand app icon rendered as PNG at any size (manifest 192/512, apple-touch 180).
// Full-bleed gradient + glyph centered in the maskable safe zone, so one artwork
// serves both purpose "any" and "maskable".
export function brandIcon(size: number): ImageResponse {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg,#2563eb 0%,#38bdf8 100%)",
        }}
      >
        {/* Sun disc behind the W */}
        <div
          style={{
            position: "absolute",
            top: size * 0.14,
            right: size * 0.14,
            width: size * 0.2,
            height: size * 0.2,
            borderRadius: "50%",
            background: "#facc15",
          }}
        />
        <div
          style={{
            display: "flex",
            fontSize: size * 0.52,
            fontWeight: 800,
            color: "#ffffff",
            fontFamily: "sans-serif",
          }}
        >
          W
        </div>
      </div>
    ),
    { width: size, height: size }
  );
}
