import "server-only";

type Temperature = { time: string; temperatureC: number | null };
type Day = { date: string; minC: number | null; maxC: number | null };

export type ControlledWeather = {
  source: { name: string; url: string; license: string | null; licenseUrl: string | null };
  checkedAt: string;
  validUntil: string;
  stale: boolean;
  current: Temperature | null;
  forecast: { timezone: string | null; samples: Temperature[]; days: Day[] };
};

export const controlledWeather = process.env.NODE_ENV === "production" || process.env.WETTERGETTER_CONTROLLED_WEATHER === "true";

export async function readControlledWeather(
  place: { lat: number; lon: number; countryCode: string },
  { cacheOnly = false, days = 5, current = true }: { cacheOnly?: boolean; days?: number; current?: boolean } = {},
): Promise<ControlledWeather | null> {
  const origin = process.env.BACKEND_URL?.trim().replace(/\/+$/, "");
  const token = process.env.SKYCAST_INTERNAL_API_TOKEN?.trim();
  if (!origin || !token) return null;
  try {
    const response = await fetch(`${origin}/controlled-weather/forecast`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-skycast-internal-token": token },
      body: JSON.stringify({ lat: place.lat, lon: place.lon, country: place.countryCode, days, current, cacheOnly }),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(5800),
    });
    if (response.status !== 200) return null;
    const data = await response.json() as ControlledWeather;
    if (!(Date.parse(data.validUntil) > Date.now()) || !Array.isArray(data.forecast?.samples)
      || !Array.isArray(data.forecast?.days) || new URL(data.source.url).protocol !== "https:") return null;
    return data;
  } catch {
    return null;
  }
}
