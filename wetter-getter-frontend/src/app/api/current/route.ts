import { NextRequest, NextResponse } from "next/server";
import { getForecast } from "@/lib/api";
import { codeToLabel, fmtTemp } from "@/lib/weather";
import { isLocale } from "@/i18n/config";

// Current conditions for a point — used by the sidebar "My location" card to show live
// data for the detected/active city (client-fetched, since the layout is cached).
export async function GET(req: NextRequest) {
  const lat = Number(req.nextUrl.searchParams.get("lat"));
  const lon = Number(req.nextUrl.searchParams.get("lon"));
  const l = req.nextUrl.searchParams.get("locale") || "de";
  const locale = isLocale(l) ? l : "de";
  if (Number.isNaN(lat) || Number.isNaN(lon)) return NextResponse.json({ current: null }, { status: 400 });
  try {
    const f = await getForecast(lat, lon);
    return NextResponse.json({
      current: {
        temp: fmtTemp(f.current.temperature),
        code: f.current.weatherCode,
        isDay: f.current.isDay,
        condition: codeToLabel(f.current.weatherCode, locale, f.current.isDay),
      },
    });
  } catch {
    return NextResponse.json({ current: null });
  }
}
