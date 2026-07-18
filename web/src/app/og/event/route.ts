import { renderEventOg } from "@/lib/seo/og-event";

// Generic themed social card for /event-weather/<slug> (all events except Oktoberfest).
// Referenced explicitly from the page's generateMetadata. Params:
//   n = event name, d = English date range, v = venue, a = accent hex, e = eyebrow.
//   /og/event?n=Formula+1+Australian+Grand+Prix&d=6+%E2%80%93+8+March+2026&v=Melbourne%2C+Australia&a=%23ef4444&e=Sport+%C2%B7+Melbourne
export function GET(req: Request): Response {
  const { searchParams } = new URL(req.url);
  const name = (searchParams.get("n") || "").slice(0, 80) || "Event weather";
  const dates = (searchParams.get("d") || "").slice(0, 60) || "";
  const venue = (searchParams.get("v") || "").slice(0, 80) || "";
  const eyebrow = (searchParams.get("e") || "Event weather").slice(0, 48);
  // Only accept a plain #rrggbb accent (defends against style injection); else a brand blue.
  const aRaw = searchParams.get("a") || "";
  const accent = /^#[0-9a-fA-F]{6}$/.test(aRaw) ? aRaw : "#5b9bff";
  return renderEventOg({ name, dates, venue, accent, eyebrow });
}
