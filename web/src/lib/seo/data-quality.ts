const record = (value: unknown): Record<string, unknown> | null =>
  value != null && typeof value === "object" ? (value as Record<string, unknown>) : null;
const finite = (value: unknown): boolean => typeof value === "number" && Number.isFinite(value);

/** A forecast must support current conditions, an hourly outlook and several daily rows.
 * A truthy provider shell is not enough for an indexable page. */
export function hasForecastData(value: unknown): boolean {
  const forecast = record(value);
  const current = record(forecast?.current);
  const hourly = forecast?.hourly;
  const daily = forecast?.daily;
  if (!current || !finite(current.temperature) || !finite(current.weatherCode)) return false;
  if (!Array.isArray(hourly) || !Array.isArray(daily)) return false;
  const validHours = hourly.filter((item) => {
    const hour = record(item);
    return !!hour && typeof hour.time === "string" && finite(hour.temperature) && finite(hour.weatherCode);
  }).length;
  const validDays = daily.filter((item) => {
    const day = record(item);
    return !!day && typeof day.date === "string" && finite(day.tempMax) && finite(day.tempMin) && finite(day.weatherCode);
  }).length;
  return validHours >= 6 && validDays >= 3;
}

/** AQI detail pages need a real current index plus a usable multi-hour pollutant trend. */
export function hasAirQualityData(value: unknown): boolean {
  const ext = record(value);
  const current = record(ext?.current);
  const hours = ext?.hours;
  if (!current || !finite(current.aqi) || !Array.isArray(hours)) return false;
  const currentPollutants = [current.pm25, current.pm10, current.ozone, current.no2, current.so2, current.co]
    .filter(finite).length;
  const validHours = hours.filter((item) => {
    const hour = record(item);
    return !!hour && typeof hour.t === "string" &&
      [hour.usAqi, hour.pm25, hour.pm10, hour.ozone, hour.no2].some(finite);
  }).length;
  return currentPollutants >= 2 && validHours >= 6;
}

/** A history page needs at least a week of valid daily observations. */
export function hasHistoryData(value: unknown): boolean {
  const history = record(value);
  const days = history?.days;
  if (!Array.isArray(days)) return false;
  return days.filter((item) => {
    const day = record(item);
    return !!day && typeof day.date === "string" && finite(day.tempMax) && finite(day.tempMin) && finite(day.weatherCode);
  }).length >= 7;
}

/** A solar (PV) page needs a real clear-sky reference plus a usable daytime irradiance series —
 *  enough daylight hours carrying both observed and clear-sky GHI that the cloud-loss and
 *  yield figures are meaningful, not a sliver of night-time zeros. Keyed on the raw SolarData
 *  (from getSolarDirect) so metadata's index gate and the render agree. */
export function hasSolarData(value: unknown): boolean {
  const solar = record(value);
  const hours = solar?.hours;
  const days = solar?.days;
  if (!Array.isArray(hours) || !Array.isArray(days) || days.length < 3) return false;
  // Daytime hours that carry BOTH a clear-sky reference and an actual GHI reading.
  const usableDaylight = hours.filter((item) => {
    const h = record(item);
    return !!h && h.isDay === true && finite(h.ghiClear) && finite(h.ghi);
  }).length;
  // A day's worth of daylight samples clears the bar (well over a single day's ~8–14 h).
  return usableDaylight >= 6;
}

/** Ski detail pages remain useful off-season, but still require a multi-day mountain forecast. */
export function hasSnowData(value: unknown): boolean {
  const snow = record(value);
  const days = snow?.days;
  if (!snow || !finite(snow.weatherCode) || !Array.isArray(days)) return false;
  return days.filter((item) => {
    const day = record(item);
    return !!day && typeof day.date === "string" && finite(day.tempMax) && finite(day.tempMin) && finite(day.weatherCode);
  }).length >= 3;
}
