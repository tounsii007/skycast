import { ImageResponse } from "next/og";
import { LANG_COUNT } from "@/lib/seo/i18n-seo";

// Branded PWA install-promo "screenshots" referenced from the web manifest. Chrome /
// Android render a richer install dialog (title + preview) when a manifest ships
// screenshots for both form factors. Generated on the fly (ImageResponse) so no static
// PNGs need to live in the repo; palette mirrors the app shell + OG cards.
export const SHOT_WIDE = { width: 1280, height: 720 };
export const SHOT_NARROW = { width: 720, height: 1280 };

export function renderAppShot(wide: boolean): ImageResponse {
  const size = wide ? SHOT_WIDE : SHOT_NARROW;
  const res = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: wide ? "88px" : "72px",
          backgroundColor: "#060914",
          backgroundImage:
            "radial-gradient(1100px 700px at 82% -8%, rgba(76,201,255,0.22), transparent 60%), radial-gradient(900px 600px at 6% 118%, rgba(139,123,255,0.20), transparent 60%)",
          fontFamily: "sans-serif",
          color: "#e6edf7",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px", fontSize: 34, fontWeight: 700 }}>
          <div style={{ width: 22, height: 22, borderRadius: 11, backgroundImage: "linear-gradient(135deg, #4cc9ff, #8b7bff)" }} />
          <span style={{ color: "#4cc9ff" }}>Weather</span>
          <span style={{ color: "#8b7bff", marginLeft: -10 }}>vio</span>
        </div>

        <div style={{ display: "flex", alignItems: "flex-end", gap: "18px", marginTop: 56 }}>
          <div style={{ display: "flex", fontSize: wide ? 150 : 128, fontWeight: 700, letterSpacing: "-4px", color: "#ffffff", lineHeight: 1 }}>21°</div>
          <div style={{ display: "flex", flexDirection: "column", marginBottom: 18 }}>
            <div style={{ display: "flex", fontSize: 40, fontWeight: 500 }}>Partly cloudy</div>
            <div style={{ display: "flex", fontSize: 28, color: "#7d8aa3" }}>Feels like 20° · Wind 12 km/h</div>
          </div>
        </div>

        <div style={{ display: "flex", gap: "14px", marginTop: 44, flexWrap: "wrap" }}>
          {["Hourly", "16-day", "Radar", "Air quality", "Pollen"].map((chip) => (
            <div
              key={chip}
              style={{
                display: "flex",
                fontSize: 26,
                color: "#cdd8ea",
                padding: "12px 22px",
                borderRadius: 999,
                border: "1px solid rgba(255,255,255,0.12)",
                backgroundColor: "rgba(255,255,255,0.04)",
              }}
            >
              {chip}
            </div>
          ))}
        </div>

        <div style={{ display: "flex", marginTop: 52, fontSize: 30, color: "#9fb2d0", maxWidth: wide ? 900 : 560, lineHeight: 1.4 }}>
          Live forecasts, radar, air quality and an AI weather copilot — for a million places, in {LANG_COUNT} languages.
        </div>
      </div>
    ),
    size,
  );
  res.headers.set("Cache-Control", "public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800");
  return res;
}
