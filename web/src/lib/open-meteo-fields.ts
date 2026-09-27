// The Open-Meteo forecast variable lists — ONE source of truth, shared by the
// /api/forecast proxy route and the server-side SEO-page loader (forecast-server)
// so the two upstream queries can never drift from what mapRawForecast() expects.

export const FORECAST_CURRENT_VARS = [
  "temperature_2m",
  "relative_humidity_2m",
  "apparent_temperature",
  "is_day",
  "precipitation",
  "weather_code",
  "cloud_cover",
  "pressure_msl",
  "wind_speed_10m",
  "wind_direction_10m",
  "wind_gusts_10m",
].join(",");

export const FORECAST_HOURLY_VARS = [
  "temperature_2m",
  "weather_code",
  "precipitation_probability",
  "is_day",
  "wind_speed_10m",
  "wind_direction_10m",
  "uv_index",
  "visibility",
  "apparent_temperature",
  "relative_humidity_2m",
  "wind_gusts_10m",
  "precipitation",
  "cloud_cover",
  "pressure_msl",
].join(",");

export const FORECAST_DAILY_VARS = [
  "weather_code",
  "temperature_2m_max",
  "temperature_2m_min",
  "sunrise",
  "sunset",
  "uv_index_max",
  "precipitation_probability_max",
  "precipitation_sum",
  "wind_speed_10m_max",
  "wind_gusts_10m_max",
].join(",");

// Brief vars (current + 1-day) — shared by the /api/brief(s) proxies + the
// server-side batched loader (getBriefsDirect). Exactly the superset mapBrief reads.
export const BRIEF_CURRENT_VARS = "temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m,relative_humidity_2m,cloud_cover";
export const BRIEF_DAILY_VARS = "uv_index_max,precipitation_probability_max,temperature_2m_max,temperature_2m_min";

// History daily-aggregate vars — shared by the /api/history proxy + the server
// loader (getHistoryDirect). past_days look-back on the forecast endpoint.
export const HISTORY_DAILY_VARS = [
  "weather_code",
  "temperature_2m_max",
  "temperature_2m_min",
  "temperature_2m_mean",
  "apparent_temperature_max",
  "apparent_temperature_min",
  "precipitation_sum",
  "rain_sum",
  "snowfall_sum",
  "precipitation_hours",
  "wind_speed_10m_max",
  "wind_gusts_10m_max",
  "wind_direction_10m_dominant",
  "sunshine_duration",
].join(",");

// Air-quality `current` vars — shared by the /api/air proxy + the server loader.
export const AIR_CURRENT_VARS = [
  "us_aqi",
  // Der europaeische Index, seit v1.35.33. Er kommt WELTWEIT (gemessen: Tokio 77, New York
  // 23), nicht nur in Europa — welcher Index wo gilt, entscheidet lib/weather/aqi-standard,
  // nicht das Vorhandensein des Wertes.
  "european_aqi",
  "pm2_5",
  "pm10",
  "ozone",
  "nitrogen_dioxide",
  "sulphur_dioxide",
  "carbon_monoxide",
  "dust",
  "alder_pollen",
  "birch_pollen",
  "grass_pollen",
  "mugwort_pollen",
  "olive_pollen",
  "ragweed_pollen",
].join(",");

// Hourly air-quality variables for the SEO air-quality + pollen pages (24-hour trend
// chart, per-pollutant peaks, multi-day pollen outlook). us_aqi + european_aqi give the
// dual-standard reading; the 6 pollen fields drive the pollen forecast. Fetched with
// forecast_days so the pollen page can render a several-day outlook.
export const AIR_HOURLY_VARS = [
  "us_aqi",
  "european_aqi",
  "pm2_5",
  "pm10",
  "ozone",
  "nitrogen_dioxide",
  "sulphur_dioxide",
  "carbon_monoxide",
  "alder_pollen",
  "birch_pollen",
  "grass_pollen",
  "mugwort_pollen",
  "olive_pollen",
  "ragweed_pollen",
].join(",");
