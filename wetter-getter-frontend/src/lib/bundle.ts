import "server-only";
import { getForecast, getAir, getAlerts } from "./api";
import { worldGrid, DEFAULT_CITY } from "./cities";
import type { CityRef, ForecastResponse } from "./types";

// Aggregate loaders for pages that need several cities/aspects at once. All upstream
// calls fan out in parallel and share Next's fetch cache.

export async function loadWorldGrid(): Promise<{ city: CityRef; forecast: ForecastResponse }[]> {
  const cities = worldGrid();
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
