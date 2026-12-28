import { ALL_LOCALE_CODES, localePath } from "./seo-url";
import type { GeoPlace } from "./types";

type WarningLocation = { lat: number; lon: number; countryCode: string; name: string };

export function warningLocationHref(location: WarningLocation, lang: string, admin1: string): string {
  const { lat, lon, name, countryCode } = location;
  const params = new URLSearchParams({ lat: String(lat), lon: String(lon), country: countryCode, name, admin1 });
  return `${localePath("/severe-weather", ALL_LOCALE_CODES.has(lang) ? lang : "en")}?${params}#local-warnings`;
}

export function readWarningLocation(params: Pick<URLSearchParams, "get">): GeoPlace | null {
  const lat = params.get("lat");
  const lon = params.get("lon");
  if (!lat?.trim() || !lon?.trim()) return null;
  const latitude = Number(lat);
  const longitude = Number(lon);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;
  const country = params.get("country") ?? "";
  const countryCode = /^[a-z]{2}$/i.test(country) ? country.toUpperCase() : "";
  return {
    id: 0,
    latitude,
    longitude,
    countryCode,
    name: params.get("name")?.trim().slice(0, 120) || `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`,
    admin1: params.get("admin1")?.trim().slice(0, 120) ?? "",
    country: "",
    timezone: "auto",
  };
}
