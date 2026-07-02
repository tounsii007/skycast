import { NextRequest, NextResponse } from "next/server";
import { reverseGeocode, flagEmoji } from "@/lib/db";
import { slugify } from "@/lib/utils";

// Reverse-geocode GPS coords (from the browser Geolocation API) to the nearest real
// place, so "detect my location" resolves to the actual town (e.g. Marburg an der Lahn).
export async function GET(req: NextRequest) {
  const lat = Number(req.nextUrl.searchParams.get("lat"));
  const lon = Number(req.nextUrl.searchParams.get("lon"));
  if (Number.isNaN(lat) || Number.isNaN(lon)) return NextResponse.json({ place: null }, { status: 400 });
  const p = await reverseGeocode(lat, lon);
  if (!p) return NextResponse.json({ place: null });
  return NextResponse.json({
    place: {
      name: p.name,
      slug: p.slug,
      country: p.country,
      countryCode: p.countryCode,
      countrySlug: slugify(p.country),
      flag: flagEmoji(p.countryCode),
      lat: p.latitude,
      lon: p.longitude,
      timezone: p.timezone,
      parent: p.parent ?? null, // city this district belongs to (e.g. Wehrda → Marburg)
    },
  });
}
