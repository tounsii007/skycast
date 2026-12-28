import { destinationId } from "./travel";
import type { Destination } from "./travel-data";
import type { GeoPlace } from "./types";

/** The destination coordinates determine the forecast zone. Keep its known route for immediate navigation. */
export function suggestedPlace(destination: Destination, seoPath: string): GeoPlace {
  return {
    id: destinationId(destination.name, destination.lat, destination.lon),
    name: destination.name,
    latitude: destination.lat,
    longitude: destination.lon,
    country: destination.country,
    countryCode: destination.countryCode,
    timezone: "auto",
    seoPath: seoPath || undefined,
  };
}
