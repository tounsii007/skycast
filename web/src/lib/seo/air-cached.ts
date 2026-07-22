import { cache } from "react";
import { getAirQualityExtended, getForecastDirect, getHistoryDirect, getSnowDirect } from "@/lib/forecast-server";

// Per-request-memoised upstream fetches (React cache), shared by a page's generateMetadata
// (to decide indexability) and its render, so a single request fetches the upstream at most
// once even though both need the result. Each returns null on failure so both call sites see
// the same "unavailable" state and the metadata can noindex a transient thin fallback instead
// of letting an Open-Meteo 429 land it in the index. Recovers to indexable on the next good ISR pass.

/** AQI/pollen extended reading (air-quality + pollen pages). */
export const getAirExtCached = cache(async (lat: number, lon: number) => {
  try {
    return await getAirQualityExtended(lat, lon);
  } catch {
    return null;
  }
});

/** Live forecast (airport / faq / outdoor pages), null on failure. */
export const getForecastCached = cache(async (lat: number, lon: number, tz?: string) => {
  try {
    // tz = the place's IANA zone; keeps the local clock right when the MET Norway fallback
    // (which has no zone of its own) stands in for a throttled Open-Meteo.
    return await getForecastDirect(lat, lon, 1800, tz);
  } catch {
    return null;
  }
});

/** Recent history (history-city page), null on failure. */
export const getHistoryCached = cache(async (lat: number, lon: number, days: number) => {
  try {
    return await getHistoryDirect(lat, lon, days);
  } catch {
    return null;
  }
});

/** Snow/ski reading (ski-resort page), null on failure — shared by generateMetadata's
 *  index gate and the render so a resort with no live snow data is noindexed, not thin-indexed. */
export const getSnowCached = cache(async (lat: number, lon: number) => {
  try {
    return await getSnowDirect(lat, lon);
  } catch {
    return null;
  }
});
