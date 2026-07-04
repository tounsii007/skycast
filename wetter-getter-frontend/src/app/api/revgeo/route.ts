import { NextRequest, NextResponse } from "next/server";
import { reverseGeocode, reverseGeocodeAddress, flagEmoji } from "@/lib/db";
import { slugify } from "@/lib/utils";

// Reverse-geocode GPS coords (from the browser Geolocation API) to the nearest real
// place, so "detect my location" resolves to the actual town (e.g. Marburg an der Lahn).
// Additionally resolves the exact STREET (Nominatim, cached) so the detected location is
// street-precise ("Neue Kasseler Straße · Marburg"), not just the district ("Waldtal").
export async function GET(req: NextRequest) {
  const lat = Number(req.nextUrl.searchParams.get("lat"));
  const lon = Number(req.nextUrl.searchParams.get("lon"));
  if (Number.isNaN(lat) || Number.isNaN(lon)) return NextResponse.json({ place: null }, { status: 400 });
  // Independent lookups → run together so the street costs no extra latency on the chain.
  const [p, address] = await Promise.all([reverseGeocode(lat, lon), reverseGeocodeAddress(lat, lon)]);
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
      address, // exact street name, or null (caller falls back to the district label)
    },
  });
}
