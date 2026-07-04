import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDict, type Dict } from "@/i18n/dictionaries";
import { DEFAULT_CITY } from "./cities";
import { regionName } from "./utils";
import { resolveCoordPlace } from "./db";
import type { CityRef } from "./types";

// Shared resolver for section pages: validates locale, returns dict + the active city.
// A ?lat=&lon=&name= query (from geolocation / a shared link) overrides the default city — but
// the name/cc are UNTRUSTED, so they're validated against the real place store; a made-up place
// 404s instead of rendering the client text as a city, and the display uses DB truth.
export async function resolvePage(
  params: Promise<{ locale: string }>,
  searchParams?: Promise<Record<string, string | string[] | undefined>>
): Promise<{ locale: Locale; dict: Dict; city: CityRef }> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const sp = searchParams ? await searchParams : {};
  const lat = typeof sp.lat === "string" ? Number(sp.lat) : undefined;
  const lon = typeof sp.lon === "string" ? Number(sp.lon) : undefined;
  const name = typeof sp.name === "string" ? sp.name : undefined;
  const addr = typeof sp.addr === "string" ? sp.addr : undefined;

  let city: CityRef = DEFAULT_CITY;
  if (lat != null && lon != null && !Number.isNaN(lat) && !Number.isNaN(lon)) {
    const place = await resolveCoordPlace(lat, lon, name);
    if (!place) notFound();
    city = {
      // Keep the EXACT request coords (map/weather follow the real GPS point, not the
      // district centroid); the validated DB place supplies name/slug/parent/country.
      ...DEFAULT_CITY, name: place.name, lat, lon,
      countryCode: place.countryCode, slug: place.slug, countrySlug: place.countrySlug ?? "",
      country: regionName(place.countryCode, locale as Locale), parent: place.parent ?? null,
      address: addr ?? null,
    };
  }
  return { locale: locale as Locale, dict: getDict(locale as Locale), city };
}
