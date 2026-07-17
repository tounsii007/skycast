import { ImageResponse } from "next/og";
import { LANG_COUNT } from "@/lib/seo/i18n-seo";
export const dynamic = "force-dynamic"; // on-demand: satori-Bildgenerierung nicht beim Build prerendern

// Branded 1200×630 social card used for Open Graph + Twitter link previews.
// Generated at build time (static) and auto-wired into <head> by Next's
// file-convention metadata — absolute URLs are resolved by the framework, so no
// metadataBase guess is needed. Mirrors the app shell palette (--color-bg
// #060914, brand #4cc9ff, accent #8b7bff) so a shared link looks like the app.
export const alt = "Weathervio — Weather Intelligence";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "center",
          padding: "96px",
          backgroundColor: "#060914",
          backgroundImage:
            "radial-gradient(1100px 700px at 82% -8%, rgba(76,201,255,0.22), transparent 60%), radial-gradient(900px 600px at 6% 118%, rgba(139,123,255,0.20), transparent 60%)",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "20px",
            fontSize: 30,
            letterSpacing: "6px",
            textTransform: "uppercase",
            color: "#9fb2d0",
          }}
        >
          <div
            style={{
              width: 18,
              height: 18,
              borderRadius: 9,
              backgroundImage: "linear-gradient(135deg, #4cc9ff, #8b7bff)",
            }}
          />
          Global Weather Intelligence
        </div>

        <div style={{ display: "flex", marginTop: 34, fontSize: 132, fontWeight: 700, letterSpacing: "-3px" }}>
          <span style={{ color: "#4cc9ff" }}>Weather</span>
          <span style={{ color: "#8b7bff" }}>vio</span>
        </div>

        <div style={{ display: "flex", marginTop: 24, fontSize: 46, color: "#e6edf7", fontWeight: 500 }}>
          Radar · AI Copilot · Travel · Pro forecasts
        </div>

        <div
          style={{
            display: "flex",
            marginTop: 40,
            fontSize: 30,
            color: "#7d8aa3",
            maxWidth: 900,
            lineHeight: 1.4,
          }}
        >
          A world-class weather platform — global radar, an AI copilot, travel mode and
          professional-grade forecasts in {LANG_COUNT} languages.
        </div>
      </div>
    ),
    size,
  );
}
