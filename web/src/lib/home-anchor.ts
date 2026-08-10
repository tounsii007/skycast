import "server-only";
import { getForecastDirect } from "@/lib/forecast-server";
import { timezoneForCoords } from "@/lib/seo/air-cached";
import { hasForecastData } from "@/lib/seo/data-quality";
import { DEFAULT_ANCHOR } from "@/lib/weather/anchor-cities";
import type { GeoPlace, Forecast } from "@/lib/types";

/**
 * Server-fetch the default anchor city's forecast so the homepage can SSR its hero + board — the LCP
 * element (the big temperature) then paints server-side instead of waiting on hydrate → geolocation →
 * client fetch. Shared by `/` and `/<lang>` so the two routes can't drift. Returns `null` on any
 * failure (upstream down / thin data) → the page falls back to today's fully client-gated dashboard,
 * so this is a pure enhancement with no regression path.
 *
 * The seed `place` deliberately carries the FORECAST's (grid-snapped) lat/lon, not the requested
 * anchor centre, so `place.latitude === forecast.latitude` exactly — the coordinate match that the
 * ForecastProvider seed gate and useForecast's `seedMatches` both rely on.
 */
export async function homeAnchorSeed(): Promise<{ place: GeoPlace; forecast: Forecast } | null> {
  const a = DEFAULT_ANCHOR;
  try {
    const tz = await timezoneForCoords(a.lat, a.lon);
    const forecast = await getForecastDirect(a.lat, a.lon, 1800, tz);
    if (!forecast || !hasForecastData(forecast)) return null;
    const place: GeoPlace = {
      id: Math.round(a.lat * 1000 + a.lon),
      name: a.name,
      latitude: forecast.latitude,
      longitude: forecast.longitude,
      country: a.country,
      countryCode: a.countryCode,
      timezone: tz || forecast.timezone,
    };
    return { place, forecast };
  } catch {
    return null;
  }
}
