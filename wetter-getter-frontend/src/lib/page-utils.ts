import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDict, type Dict } from "@/i18n/dictionaries";
import { DEFAULT_CITY } from "./cities";
import { regionName } from "./utils";
import type { CityRef } from "./types";

// Shared resolver for section pages: validates locale, returns dict + the active city.
// A ?lat=&lon=&name= query (from search navigation) overrides the default city.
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
  const cc = typeof sp.cc === "string" ? sp.cc : undefined;

  let city: CityRef = DEFAULT_CITY;
  if (lat != null && lon != null && !Number.isNaN(lat) && !Number.isNaN(lon)) {
    city = { ...DEFAULT_CITY, name: name ?? DEFAULT_CITY.name, lat, lon, countryCode: cc ?? "", slug: "", countrySlug: "", country: cc ? regionName(cc, locale) : "" };
  }
  return { locale: locale as Locale, dict: getDict(locale as Locale), city };
}
