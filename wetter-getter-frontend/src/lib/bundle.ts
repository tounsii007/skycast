import "server-only";
import { getForecast, getAir, getAlerts } from "./api";
import { worldGrid, DEFAULT_CITY } from "./cities";
import type { CityRef, ForecastResponse } from "./types";

// Aggregate loaders for pages that need several cities/aspects at once. All upstream
// calls fan out in parallel and share Next's fetch cache.

export async function loadWorldGrid(count = 8): Promise<{ city: CityRef; forecast: ForecastResponse }[]> {
  // Rotate the shown window through the curated world pool: advance one window (`count` cities)
  // every 3 hours, so over a day the grid cycles through all capitals/metropolises. Only the
  // shown subset has its weather fetched → stays performant regardless of pool size.
  const step = Math.floor(Date.now() / (3 * 3_600_000));
  const cities = worldGrid(count, step * count);
  const forecasts = await Promise.all(
    cities.map((c) => getForecast(c.lat, c.lon).catch(() => null))
  );
  return cities
    .map((city, i) => ({ city, forecast: forecasts[i]! }))
    .filter((x) => x.forecast);
}

export async function loadDashboard(city = DEFAULT_CITY, locale: string = "de") {
  const forecast = await getForecast(city.lat, city.lon);
  const [air, alerts, grid] = await Promise.all([
    getAir(city.lat, city.lon),
    getAlerts(city.lat, city.lon, forecast, locale),
    loadWorldGrid(),
  ]);
  return { city, forecast, air, alerts, grid };
}
