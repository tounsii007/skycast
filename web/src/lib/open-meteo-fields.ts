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
  "uv_index",
  "visibility",
  "apparent_temperature",
  "relative_humidity_2m",
  "wind_gusts_10m",
  "precipitation",
  "cloud_cover",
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
