import { NextRequest, NextResponse } from "next/server";
import { getAlerts } from "@/lib/api";
import type { WeatherAlert } from "@/lib/types";

// Typed alerts API. Returns official warnings for a point (DWD/NWS/MeteoAlarm via the
// resolver cascade) or, where no authority covers it, forecast-derived advisories.
//   GET /api/alerts?lat=..&lon=..&locale=de → { alerts: WeatherAlert[] }
export interface AlertsApiResponse { alerts: WeatherAlert[] }

export async function GET(req: NextRequest) {
  const lat = Number(req.nextUrl.searchParams.get("lat"));
  const lon = Number(req.nextUrl.searchParams.get("lon"));
  const locale = req.nextUrl.searchParams.get("locale") ?? "de";
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return NextResponse.json({ error: "valid lat/lon required" }, { status: 400 });
  }
  const alerts = await getAlerts(lat, lon, undefined, locale);
  const body: AlertsApiResponse = { alerts };
  return NextResponse.json(body, {
    headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" },
  });
}
