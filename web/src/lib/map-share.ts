import type { BasemapKey } from "./map-styles";

export type MapViewport = { lat: number; lon: number; zoom: number };
const MAX_LAT = 85.05113;

export function readMapViewport(value: string | null | undefined): MapViewport | null {
  const parts = value?.split(",") ?? [];
  if (parts.length !== 3 || parts.some((part) => !/^-?\d+(?:\.\d+)?$/.test(part))) return null;
  const [lat, lon, zoom] = parts.map(Number);
  if (Math.abs(lat) > MAX_LAT || Math.abs(lon) > 180 || zoom < 0 || zoom > 22) return null;
  return { lat, lon, zoom };
}

export function sharedMapUrl(
  current: string,
  { lat, lon, zoom }: MapViewport,
  { basemap, overlay, showCities }: { basemap: BasemapKey; overlay: string; showCities: boolean },
): URL {
  const url = new URL(current);
  const wrappedLongitude = (lon + 180) % 360;
  const longitude = (wrappedLongitude + 360) % 360 - 180;
  url.searchParams.set("view", [lat.toFixed(5), longitude.toFixed(5), zoom.toFixed(2)].join(","));
  url.searchParams.set("style", basemap);
  url.searchParams.set("overlay", overlay);
  url.searchParams.set("cities", showCities ? "on" : "off");
  return url;
}
