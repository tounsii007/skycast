import { ImageResponse } from "next/og";
import { OG_SIZE } from "@/lib/seo/og-weather";

// Dedicated social card for the Oktoberfest page — a Bavarian blue-and-white design
// (distinct from the generic dark weather card) that leads with the edition year, the
// exact dates and the Theresienwiese venue, so a shared /event-weather/oktoberfest link
// previews as its own festival thing. Pure view: the route resolves the strings and
// passes them in. Text stays English (matches the page's English JSON-LD/metadata that a
// default-'en' crawler sees).
export function renderOktoberfestOg({
  year,
  dates,
  venue,
}: {
  year: number;
  /** Pre-formatted English date range, e.g. "Sep 19 – Oct 4, 2026". */
  dates: string;
  /** Venue line, e.g. "Theresienwiese · Munich, Germany". */
  venue: string;
}): ImageResponse {
  // A row of Bavarian lozenges (blue/white rhombi) as a decorative band.
  const lozenges = Array.from({ length: 16 }).map((_, i) => (
    <div
      key={i}
      style={{
        width: 54,
        height: 54,
        transform: "rotate(45deg)",
        backgroundColor: i % 2 === 0 ? "#2f6fd6" : "#eaf1ff",
      }}
    />
  ));

  const res = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "96px",
          backgroundColor: "#0b2a63",
          backgroundImage:
            "radial-gradient(1100px 700px at 82% -10%, rgba(120,170,255,0.45), transparent 60%), radial-gradient(900px 620px at 6% 120%, rgba(255,255,255,0.16), transparent 60%)",
          fontFamily: "sans-serif",
          color: "#eaf1ff",
        }}
      >
        {/* Eyebrow */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "18px",
            fontSize: 30,
            letterSpacing: "8px",
            textTransform: "uppercase",
            color: "#bcd2ff",
          }}
        >
          <div style={{ width: 22, height: 22, transform: "rotate(45deg)", backgroundColor: "#ffd24a" }} />
          Volksfest · Munich
        </div>

        {/* Headline — sized to stay on one line at 1200px wide (96px padding each side). */}
        <div style={{ display: "flex", marginTop: 26, fontSize: 92, fontWeight: 800, letterSpacing: "-2px", lineHeight: 1.05, color: "#ffffff" }}>
          Oktoberfest {year}
        </div>

        {/* Dates */}
        <div style={{ display: "flex", marginTop: 24, fontSize: 48, fontWeight: 600, color: "#ffd24a" }}>{dates}</div>

        {/* Venue */}
        <div style={{ display: "flex", marginTop: 14, fontSize: 34, color: "#bcd2ff" }}>{venue}</div>

        {/* Lozenge band */}
        <div style={{ display: "flex", gap: "26px", marginTop: 40, overflow: "hidden", height: 60, alignItems: "center" }}>{lozenges}</div>

        {/* Footer: feature + brand */}
        <div style={{ display: "flex", marginTop: "auto", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 28, color: "#9fc0ff" }}>Day-by-day weather · what to pack</div>
          <div style={{ display: "flex", alignItems: "center", fontSize: 34, fontWeight: 700 }}>
            <span style={{ color: "#7fb0ff" }}>Weather</span>
            <span style={{ color: "#ffd24a", marginLeft: -14 }}>vio</span>
          </div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
  // The card only changes once a year (new edition) — cache it hard.
  res.headers.set("Cache-Control", "public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800");
  return res;
}
