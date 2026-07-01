import { NextRequest, NextResponse } from "next/server";
import { nearbyCities } from "@/lib/db";

// Nearby cities for map labels around ?lat=&lon=. Cached briefly.
export const revalidate = 3600;

export async function GET(req: NextRequest) {
  const lat = Number(req.nextUrl.searchParams.get("lat"));
  const lon = Number(req.nextUrl.searchParams.get("lon"));
  if (Number.isNaN(lat) || Number.isNaN(lon)) return NextResponse.json({ cities: [] });
  const cities = await nearbyCities(lat, lon, 14);
  return NextResponse.json({ cities }, { headers: { "Cache-Control": "public, max-age=3600" } });
}
