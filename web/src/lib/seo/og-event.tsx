import { ImageResponse } from "next/og";
import { OG_SIZE, ogSafe } from "@/lib/seo/og-weather";

// Generic themed social card for /event-weather/<slug> (everything except Oktoberfest, which
// has its own Bavarian card). A dark weather card tinted by the event's theme accent, leading
// with the event name, the exact dates and the venue, so a shared link previews as its own
// event — not the generic city card. Pure view: the route resolves the strings + accent and
// passes them in. Text stays English (matches the page's English JSON-LD/metadata).
export function renderEventOg({
  name,
  dates,
  venue,
  accent,
  eyebrow,
}: {
  name: string;
  /** Pre-formatted English date range, e.g. "6 – 8 March 2026". */
  dates: string;
  /** Venue line, e.g. "Melbourne, Australia". */
  venue: string;
  /** Theme accent hex (already validated by the route). */
  accent: string;
  /** Small uppercase eyebrow, e.g. "Sport · Melbourne". */
  eyebrow: string;
}): ImageResponse {
  // next/og (Satori) has no Arabic-script/Hebrew font, so a localized ar/fa/ur/he name/venue/eyebrow
  // would make the render throw (502). Strip unsupported-script runs to a safe fallback — same guard
  // as og-weather's renderWeatherOg. Dates are the route's pre-formatted English range (Latin digits).
  const safeName = ogSafe(name, "Event weather");
  const safeVenue = ogSafe(venue);
  const safeEyebrow = ogSafe(eyebrow);
  const safeDates = ogSafe(dates);
  // Scale the headline down for long names so it stays inside the 1008px content width.
  const headlineSize = safeName.length > 40 ? 58 : safeName.length > 30 ? 68 : safeName.length > 22 ? 80 : 92;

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
          backgroundColor: "#0a1020",
          backgroundImage: `radial-gradient(1100px 700px at 82% -12%, ${accent}66, transparent 60%), radial-gradient(900px 620px at 4% 118%, rgba(255,255,255,0.10), transparent 60%)`,
          fontFamily: "sans-serif",
          color: "#e8eefc",
        }}
      >
        {/* Eyebrow */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "18px",
            fontSize: 30,
            letterSpacing: "6px",
            textTransform: "uppercase",
            color: "#aebfe0",
          }}
        >
          <div style={{ width: 20, height: 20, transform: "rotate(45deg)", backgroundColor: accent }} />
          {safeEyebrow}
        </div>

        {/* Headline */}
        <div style={{ display: "flex", marginTop: 26, fontSize: headlineSize, fontWeight: 800, letterSpacing: "-2px", lineHeight: 1.05, color: "#ffffff" }}>
          {safeName}
        </div>

        {/* Dates */}
        <div style={{ display: "flex", marginTop: 24, fontSize: 46, fontWeight: 600, color: accent }}>{safeDates}</div>

        {/* Venue */}
        <div style={{ display: "flex", marginTop: 14, fontSize: 34, color: "#aebfe0" }}>{safeVenue}</div>

        {/* Accent band */}
        <div style={{ display: "flex", marginTop: 40, height: 10, width: 320, borderRadius: 8, backgroundColor: accent }} />

        {/* Footer: feature + brand */}
        <div style={{ display: "flex", marginTop: "auto", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 28, color: "#8ea6d6" }}>Day-by-day weather · what to expect</div>
          <div style={{ display: "flex", alignItems: "center", fontSize: 34, fontWeight: 700 }}>
            <span style={{ color: "#7fb0ff" }}>Weather</span>
            <span style={{ color: accent, marginLeft: -14 }}>vio</span>
          </div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
  // The card changes only when the edition dates roll over — cache hard.
  res.headers.set("Cache-Control", "public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800");
  return res;
}
