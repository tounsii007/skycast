import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";

export const runtime = "edge";

// Dynamic OpenGraph card for city pages (1200×630). Branded dark-navy gradient with
// the city name, temperature and condition — used in social/link previews.
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const city = sp.get("city") ?? "WetterGetter";
  const temp = sp.get("temp") ?? "";
  const cond = sp.get("cond") ?? "";
  const country = sp.get("country") ?? "";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          background: "linear-gradient(135deg, #07111f 0%, #020817 55%, #0b1628 100%)",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -120,
            right: -80,
            width: 520,
            height: 520,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(37,99,235,0.45), transparent 60%)",
          }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: "linear-gradient(135deg,#2563eb,#38bdf8)" }} />
          <div style={{ display: "flex", fontSize: 34, fontWeight: 700 }}>
            WetterGetter<span style={{ color: "#38bdf8" }}>.de</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 40, color: "#94a3b8" }}>{country}</div>
          <div style={{ fontSize: 92, fontWeight: 800, lineHeight: 1.05 }}>{city}</div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 24, marginTop: 8 }}>
            {temp && <div style={{ display: "flex", fontSize: 140, fontWeight: 800, color: "#facc15" }}>{`${temp}°`}</div>}
            {cond && <div style={{ fontSize: 44, color: "#e2e8f0", paddingBottom: 28 }}>{cond}</div>}
          </div>
        </div>

        <div style={{ fontSize: 28, color: "#64748b" }}>
          Wetter · Regenradar · Luftqualität · 16-Tage-Prognose
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
