import "server-only";
import { INTERNAL_ACCEPT_HEADERS, INTERNAL_API_CONFIGURED } from "@/lib/api/internal-auth";
import type { WeatherResult } from "@/lib/controlled-weather-data";

const origin = (process.env.WEATHERVIO_BACKEND_ORIGIN ?? "").trim().replace(/\/+$/, "");
const controlledWeatherConfigured = Boolean(origin && INTERNAL_API_CONFIGURED);
// Docker builds the production HTML before runtime backend secrets are available.
export const controlledWeatherUi = process.env.NODE_ENV === "production" || controlledWeatherConfigured;

export async function fetchControlledWeather(
  request: { lat: number; lon: number; country?: string; timezone?: string; days: number; current: boolean; cacheOnly: boolean },
  signal?: AbortSignal,
): Promise<{ result: WeatherResult; renderedAt: number } | null> {
  if (!controlledWeatherConfigured) return null;
  try {
    const deadline = AbortSignal.timeout(5800);
    const response = await fetch(`${origin}/api/v1/controlled-weather/forecast`, {
      method: "POST",
      cache: "no-store",
      redirect: "error",
      headers: { ...INTERNAL_ACCEPT_HEADERS, "content-type": "application/json" },
      signal: signal ? AbortSignal.any([signal, deadline]) : deadline,
      body: JSON.stringify(request),
    });
    if (response.status !== 200) return null;
    const result = await response.json() as WeatherResult;
    const renderedAt = Date.now();
    return Date.parse(result.validUntil) > renderedAt ? { result, renderedAt } : null;
  } catch {
    return null;
  }
}
