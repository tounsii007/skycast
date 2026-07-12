import { renderOktoberfestOg } from "@/lib/seo/og-oktoberfest";

// Fest-specific social card for /event-weather/oktoberfest. Referenced explicitly from the
// page's generateMetadata (not the opengraph-image file convention, which the framework
// forbids here). Params: y = edition year, d = pre-formatted English date range, v = venue.
//   /og/oktoberfest?y=2026&d=Sep+19+%E2%80%93+Oct+4%2C+2026&v=Theresienwiese+%C2%B7+Munich
export function GET(req: Request): Response {
  const { searchParams } = new URL(req.url);
  const y = Number(searchParams.get("y"));
  const year = Number.isFinite(y) && y >= 2000 && y <= 2100 ? y : new Date().getUTCFullYear();
  const dates = (searchParams.get("d") || "").slice(0, 60) || `${year}`;
  const venue = (searchParams.get("v") || "").slice(0, 80) || "Theresienwiese · Munich, Germany";
  return renderOktoberfestOg({ year, dates, venue });
}
