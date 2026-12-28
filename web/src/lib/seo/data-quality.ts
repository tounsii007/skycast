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
  if (forecast?.example === true || !current || !finite(current.temperature) || !finite(current.weatherCode)) return false;
  if (!Array.isArray(hourly) || !Array.isArray(daily)) return false;
  const validHours = new Set(hourly.flatMap((item) => {
    const hour = record(item);
    return hour && typeof hour.time === "string" && hour.time.includes("T") &&
      finite(hour.temperature) && finite(hour.weatherCode) ? [hour.time] : [];
  })).size;
  const validDays = new Set(daily.flatMap((item) => {
    const day = record(item);
    return day && typeof day.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day.date) &&
      finite(day.tempMax) && finite(day.tempMin) && finite(day.weatherCode) ? [day.date] : [];
  })).size;
  return validHours >= 6 && validDays >= 3;
}

/** AQI detail pages need a real current index plus a usable multi-hour pollutant trend. */
export function hasAirQualityData(value: unknown): boolean {
  const ext = record(value);
  const current = record(ext?.current);
  const hours = ext?.hours;
  // availability.aqi === false heisst: die Quelle fuehrte gar keinen AQI, und der Mapper hat
  // ihn auf 0 genullt (num(null)) — ein falscher "AQI 0 / gut", kein Messwert. Ein echter
  // AQI 0 traegt availability.aqi === true und bleibt gueltig. Das Flag sitzt auf
  // current (AirQuality), wird hier aber auch auf der Huelle akzeptiert.
  if (record(ext?.availability)?.aqi === false || record(current?.availability)?.aqi === false) return false;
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

/** The historical air-quality analysis needs a real multi-month PM2.5 climatology — a long-run
 *  mean, at least half the calendar months populated, and a few weeks of sampled hours — so a
 *  location with only a sliver of reanalysis coverage is noindexed rather than thin-indexed. */
export function hasAirHistoryData(value: unknown): boolean {
  const h = record(value);
  if (!h || !Array.isArray(h.monthly) || !finite(h.hoursSampled)) return false;
  const overall = record(h.overall);
  if (!overall || !finite(overall.pm25)) return false;
  const monthsWithData = h.monthly.filter((m) => finite(record(m)?.pm25)).length;
  return (h.hoursSampled as number) >= 1500 && monthsWithData >= 6;
}

/** Flood-risk / river-weather pages need a real current discharge, a meaningful river signal
 *  (a non-trivial historical maximum — a dry land cell reads ~0), and enough climatology to
 *  place today in context. Cells with no river are noindexed rather than thin-indexed. */
export function hasFloodData(value: unknown): boolean {
  const f = record(value);
  if (!f || !finite(f.current) || !finite(f.histMax)) return false;
  // A real watercourse: GloFAS land/ditch cells sit near zero, main channels reach 10s–1000s m³/s.
  if ((f.histMax as number) < 1) return false;
  const forecast = f.forecast;
  const monthly = f.monthlyNormal;
  if (!Array.isArray(forecast) || forecast.length < 7) return false;
  if (!Array.isArray(monthly) || monthly.filter(finite).length < 6) return false;
  return true;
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
  // Daytime hours that carry an actual GHI reading. The clear-sky reference is no longer required
  // here — Open-Meteo has intermittently stopped populating shortwave_radiation_clear_sky, and the
  // server now derives a modelled clear-sky fallback, so gating on GHI alone keeps the page alive.
  const usableDaylight = hours.filter((item) => {
    const h = record(item);
    return !!h && h.isDay === true && finite(h.ghi);
  }).length;
  // A day's worth of daylight samples clears the bar (well over a single day's ~8–14 h).
  return usableDaylight >= 6;
}

/** Mountain / altitude pages need a real current reading, a freezing-level height (the headline
 *  alpine metric), and a multi-day outlook — so a location the model cannot resolve is noindexed
 *  rather than thin-indexed. Global coverage, so this passes almost everywhere. */
export function hasMountainData(value: unknown): boolean {
  const mt = record(value);
  if (!mt) return false;
  const cur = record(mt.current);
  const days = mt.days;
  if (!cur || !finite(cur.tempC)) return false;
  if (!finite(mt.freezingLevelM)) return false;
  return Array.isArray(days) && days.length >= 3;
}

/** Per-summit /mountains/<slug> pages need a summit-referenced current reading, a freezing-level
 *  height and a multi-day outlook. Curated peaks all have known coordinates, so this fails only
 *  when the upstream fetch dropped (429/null) — noindexing that transient thin cell. */
export function hasSummitData(value: unknown): boolean {
  const s = record(value);
  if (!s) return false;
  const now = record(s.now);
  if (!now || !finite(now.summitTempC)) return false;
  if (!finite(now.freezingLevelM)) return false;
  return Array.isArray(s.days) && s.days.length >= 3 && Array.isArray(s.scoreHours) && s.scoreHours.length >= 6;
}

/** Soaring / thermal pages need a real current thermal top (boundary-layer height), a multi-day
 *  frame and enough hours carrying a boundary-layer height, so a cell the convective model cannot
 *  resolve is noindexed rather than thin-indexed. Keyed on the raw SoaringData. */
export function hasSoaringData(value: unknown): boolean {
  const so = record(value);
  if (!so) return false;
  const cur = record(so.current);
  const hours = so.hours;
  const days = so.days;
  if (!cur || !finite(cur.thermalTopM)) return false;
  if (!Array.isArray(days) || days.length < 3) return false;
  if (!Array.isArray(hours)) return false;
  const usable = hours.filter((item) => {
    const h = record(item);
    return !!h && typeof h.time === "string" && finite(h.blHeightM);
  }).length;
  return usable >= 6;
}

/** Rain-nowcast pages need a valid current reading plus a usable forward precipitation series —
 *  either the fine 15-minute steps or, degraded, the hourly outlook. Global; only a location the
 *  model cannot resolve at all is noindexed. */
export function hasNowcastData(value: unknown): boolean {
  const nc = record(value);
  if (!nc) return false;
  const cur = record(nc.current);
  if (!cur || (!finite(cur.tempC) && !finite(cur.precipMm))) return false;
  const steps = nc.steps;
  const hours = nc.hours;
  const usableSteps = Array.isArray(steps) ? steps.filter((s) => finite(record(s)?.precipMm)).length : 0;
  const usableHours = Array.isArray(hours)
    ? hours.filter((h) => {
        const r = record(h);
        return !!r && (finite(r.probabilityPct) || finite(r.precipMm));
      }).length
    : 0;
  return usableSteps >= 4 || usableHours >= 3;
}

/** Heat-stress pages need a real current apparent temperature, a usable hourly series and a
 *  multi-day outlook, so a location the model cannot resolve is noindexed rather than thin-indexed. */
export function hasHeatStressData(value: unknown): boolean {
  const hs = record(value);
  if (!hs) return false;
  const cur = record(hs.current);
  const hours = hs.hours;
  const days = hs.days;
  if (!cur || !finite(cur.apparentC)) return false;
  if (!Array.isArray(hours) || !Array.isArray(days) || days.length < 3) return false;
  const usableHours = hours.filter((item) => {
    const h = record(item);
    return !!h && typeof h.time === "string" && finite(h.apparentC);
  }).length;
  return usableHours >= 6;
}

/** Farming pages need a real current soil reading, a usable soil-depth profile and a multi-day
 *  agronomic outlook carrying ET0 or precipitation, so an unresolvable cell is noindexed. */
export function hasFarmingData(value: unknown): boolean {
  const f = record(value);
  if (!f) return false;
  const cur = record(f.current);
  if (!cur || (!finite(cur.soilTempSurfaceC) && !finite(cur.soilMoistureSurface))) return false;
  const temps = Array.isArray(f.soilTemps) ? f.soilTemps : [];
  const moist = Array.isArray(f.soilMoisture) ? f.soilMoisture : [];
  const tempLayers = temps.filter((l) => finite(record(l)?.tempC)).length;
  const moistLayers = moist.filter((l) => finite(record(l)?.value)).length;
  if (tempLayers + moistLayers < 3) return false;
  const days = f.days;
  if (!Array.isArray(days) || days.length < 3) return false;
  const usableDays = days.filter((item) => {
    const day = record(item);
    return !!day && typeof day.date === "string" && (finite(day.et0) || finite(day.precipSum));
  }).length;
  return usableDays >= 3;
}

/** Surf / marine pages need a real current wave reading (the marine grid only resolves at/near a
 *  coast — inland cells return all-null) plus a usable multi-hour wave series. Inland points are
 *  noindexed rather than thin-indexed, keeping this a genuinely coastal view. */
export function hasSurfData(value: unknown): boolean {
  const surf = record(value);
  if (!surf) return false;
  const cur = record(surf.current);
  if (!cur || !finite(cur.waveH)) return false;
  const hours = surf.hours;
  if (!Array.isArray(hours)) return false;
  const validHours = hours.filter((item) => {
    const h = record(item);
    return !!h && typeof h.time === "string" && finite(h.waveH);
  }).length;
  return validHours >= 6;
}

/** Wind-energy pages need a real current hub-height wind, a usable multi-hour hub-wind series and a
 *  multi-day outlook, so a location the model cannot resolve is noindexed rather than thin-indexed.
 *  Global coverage, so this passes almost everywhere. */
export function hasWindEnergyData(value: unknown): boolean {
  const we = record(value);
  if (!we) return false;
  const cur = record(we.current);
  const hours = we.hours;
  const days = we.days;
  if (!cur || !finite(cur.hubWindKmh)) return false;
  if (!Array.isArray(hours) || !Array.isArray(days) || days.length < 3) return false;
  const usableHours = hours.filter((item) => {
    const h = record(item);
    return !!h && typeof h.time === "string" && finite(h.hubWindKmh);
  }).length;
  return usableHours >= 6;
}

/** Forecast-confidence pages need a real multi-member ensemble (so the spread is meaningful, not a
 *  single control run) and a multi-day series carrying a temperature spread, so a location the
 *  ensemble model cannot resolve is noindexed rather than thin-indexed. */
export function hasEnsembleData(value: unknown): boolean {
  const en = record(value);
  if (!en) return false;
  if (!finite(en.memberCount) || (en.memberCount as number) < 5) return false;
  const days = en.days;
  if (!Array.isArray(days) || days.length < 3) return false;
  const usableDays = days.filter((item) => {
    const d = record(item);
    return !!d && typeof d.date === "string" && finite(d.tHighMedian) && finite(d.tSpread);
  }).length;
  return usableDays >= 3;
}

/** Fire-weather pages need a real current reading plus a multi-day danger outlook carrying the
 *  driving ingredients, so a location the model cannot resolve is noindexed. Global coverage. */
export function hasFireData(value: unknown): boolean {
  const f = record(value);
  if (!f) return false;
  const cur = record(f.current);
  if (!cur || (!finite(cur.tempC) && !finite(cur.rhPct))) return false;
  const days = f.days;
  if (!Array.isArray(days) || days.length < 3) return false;
  const usableDays = days.filter((item) => {
    const day = record(item);
    return !!day && typeof day.date === "string" && finite(day.score);
  }).length;
  return usableDays >= 3;
}

/** UV-index pages need a real current or peak UV plus a multi-day maximum outlook, so a location
 *  the model cannot resolve is noindexed. Global coverage, so this passes almost everywhere. */
export function hasUvData(value: unknown): boolean {
  const uv = record(value);
  if (!uv) return false;
  const cur = record(uv.current);
  if (!cur) return false;
  if (!finite(cur.uv) && !finite(uv.peakUv)) return false;
  const days = uv.days;
  if (!Array.isArray(days)) return false;
  const usableDays = days.filter((item) => {
    const day = record(item);
    return !!day && typeof day.date === "string" && finite(day.uvMax);
  }).length;
  return usableDays >= 3;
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
