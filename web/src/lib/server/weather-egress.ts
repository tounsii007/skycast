const PROVIDERS = [
  "open-meteo.com", "met.no", "openweathermap.org", "weatherapi.com", "visualcrossing.com",
  "brightsky.dev", "weatherunlocked.com", "tomorrow.io", "meteosource.com", "pirateweather.net",
  "weatherbit.io", "weatherstack.com", "weather.metoffice.gov.uk", "datahub.metoffice.gov.uk",
  "weatherkit.apple.com", "weather.googleapis.com", "weather.gov", "weather.gc.ca", "geosphere.at",
  "aemet.es", "fmi.fi", "hko.gov.hk", "weather.gov.hk", "noaa.gov", "opendata.dwd.de", "maps.dwd.de", "bom.gov.au",
  "meteoalarm.org", "wmo.int", "ecmwf.int", "alerts.metservice.com",
];

export function legacyWeatherTarget(target: string | URL | Request): boolean {
  try {
    const url = new URL(target instanceof Request ? target.url : target);
    const host = url.hostname.toLowerCase().replace(/\.$/, "");
    return PROVIDERS.some(domain => host === domain || host.endsWith(`.${domain}`));
  } catch {
    return false;
  }
}

export function legacyWeatherProxy(target: string | URL | Request): boolean {
  if (legacyWeatherTarget(target)) return true;
  try {
    const url = new URL(target instanceof Request ? target.url : target);
    if (/^\/api\/v1\/(?:om\/|ext\/(?:met-no|meteoalarm)|alerts(?:\/|$))/.test(url.pathname)) return true;
    const nested = url.pathname === "/api/v1/ext/data" ? url.searchParams.get("url") : null;
    return nested !== null && legacyWeatherTarget(nested);
  } catch {
    return false;
  }
}

const guarded = Symbol.for("weathervio.weather-egress-guard");

export function installWeatherEgressGuard(): void {
  const existing = globalThis.fetch as typeof fetch & Record<symbol, boolean>;
  if (existing[guarded]) return;
  const wrapped: typeof fetch = async (target, options) => {
    if (legacyWeatherProxy(target)) throw new Error("weather_egress_requires_budget");
    return existing(target, options);
  };
  // Next's internal patched fetch properties are preserved when instrumentation runs after patching.
  globalThis.fetch = Object.assign(wrapped, existing, { [guarded]: true });
}
