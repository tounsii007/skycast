import { renderWeatherOg } from "@/lib/seo/og-weather";

// DYNAMIC social card (Open Graph + Twitter) for the app-VIEW pages (/pro, /map,
// /aviation, …) — the tool surfaces that aren't per-city. Referenced from
// viewMetadata() via query params rather than the file convention, mirroring
// /og/city, so every view can share a branded 1200×630 card without shipping a
// static image per page. Stays crawlable (robots only disallows /api/).
//   /og/view?eyebrow=<kicker>&title=<headline>&subtitle=<feature line>
export function GET(req: Request): Response {
  const { searchParams } = new URL(req.url);
  const eyebrow = searchParams.get("eyebrow") || "Weathervio";
  const title = searchParams.get("title") || "Weathervio";
  const subtitle = searchParams.get("subtitle") || "";
  return renderWeatherOg({ cityName: title, country: "", eyebrow, subtitle });
}
