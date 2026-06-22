// SERVER-ONLY: direct Open-Meteo forecast fetch for the SSR/ISR SEO weather
// pages. Unlike the client getForecast() (which self-hops through /api/forecast,
// unreachable at build time and origin-dependent), this hits Open-Meteo directly
// and lets Next cache the result via `next.revalidate` (ISR). Reuses the shared
// field lists + mapRawForecast so it can't drift from the rest of the app.
import { OM, applyOpenMeteoKey } from "@/app/api/_upstream";
import { FORECAST_CURRENT_VARS, FORECAST_HOURLY_VARS, FORECAST_DAILY_VARS, AIR_CURRENT_VARS } from "@/lib/open-meteo-fields";
import { mapRawForecast, mapRawAir, type RawForecast, type RawAir } from "@/lib/open-meteo";
import type { Forecast, AirQuality } from "@/lib/types";

/** Fetch + map the 15-day forecast for a coordinate, server-side, ISR-cached for
 *  `revalidate` seconds. Throws on a non-ok upstream so the page can render a
 *  graceful fallback / 404. */
export async function getForecastDirect(lat: number, lon: number, revalidate = 1800): Promise<Forecast> {
  const url = applyOpenMeteoKey(
    `${OM.forecast}?latitude=${lat}&longitude=${lon}` +
      `&current=${FORECAST_CURRENT_VARS}&hourly=${FORECAST_HOURLY_VARS}&daily=${FORECAST_DAILY_VARS}` +
      `&timezone=auto&forecast_days=15`,
  );
  const res = await fetch(url, { next: { revalidate }, headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`forecast_${res.status}`);
  const d = (await res.json()) as RawForecast;
  return mapRawForecast(d);
}

/** Fetch + map the current air-quality (AQI, pollutants, pollen) for a coordinate,
 *  server-side, ISR-cached. Throws on a non-ok upstream. */
export async function getAirQualityDirect(lat: number, lon: number, revalidate = 1800): Promise<AirQuality> {
  const url = applyOpenMeteoKey(`${OM.air}?latitude=${lat}&longitude=${lon}&current=${AIR_CURRENT_VARS}&timezone=auto`);
  const res = await fetch(url, { next: { revalidate }, headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`air_${res.status}`);
  const d = (await res.json()) as RawAir;
  return mapRawAir(d);
}
