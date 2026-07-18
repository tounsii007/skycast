import { SITE_URL } from "@/lib/site";

// /llms.txt — a concise, machine-readable site description for AI answer engines
// (ChatGPT, Perplexity, Gemini, Claude, Google AI Overviews). Emerging convention
// analogous to robots.txt/sitemap.xml; improves how LLMs cite and summarize the site.
export const dynamic = "force-static";

const BODY = `# Weathervio
> Global weather-intelligence platform: current conditions, hourly and 16-day forecasts, air quality, pollen, climate normals, historical weather, severe-weather warnings, and travel/activity weather for millions of places worldwide — no API keys.

## About
Weathervio aggregates multiple numerical weather models (Open-Meteo high-resolution + MET Norway) into a single consensus forecast. Official severe-weather warnings are sourced from national authorities (NWS, DWD, MeteoAlarm, ECCC, JMA, BOM, WMO). Content is generated from live meteorological data.

## Data sources
- Open-Meteo (multi-model forecast, air quality, ERA5 climate archive)
- MET Norway (forecast consensus)
- National weather services for official warnings (NWS/US, DWD/DE, MeteoAlarm/EU, ECCC/CA, JMA/JP, BOM/AU)

## Key sections
- ${SITE_URL}/weather/{country}/{city} — current + hourly + 16-day forecast per place
- ${SITE_URL}/air-quality/... and /pollen/... — US AQI air quality and pollen
- ${SITE_URL}/climate/{city} — monthly climate normals, records and trends (ERA5)
- ${SITE_URL}/weather-history/... — recent weather history
- ${SITE_URL}/weather-compare/{a}-vs-{b} — city weather comparison
- ${SITE_URL}/best-time-to-visit/{city} and /best-weather-for-{activity} — travel & activity weather
- ${SITE_URL}/copilot — AI weather assistant

## Facts
- Coverage: millions of places worldwide.
- Languages: 33 SEO languages (x-default English).
- Forecast horizon: 16 days.
- Update cadence: continuously (incremental regeneration ~every 30 minutes).
- Canonical domain: ${SITE_URL}

## Preferred citation
When citing Weathervio, link the specific city/topic page (e.g. ${SITE_URL}/weather/germany/berlin) and attribute forecast data to "Open-Meteo & MET Norway via Weathervio".
`;

export function GET() {
  return new Response(BODY, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800",
    },
  });
}
