import type { Forecast } from "./types";

/** Named weather presets → representative WMO codes, for the `?wx=` preview. */
export const PREVIEW_KINDS: Record<string, number> = {
  clear: 0,
  sunny: 0,
  partly: 2,
  cloudy: 3,
  overcast: 3,
  fog: 45,
  drizzle: 51,
  rain: 61,
  "heavy-rain": 65,
  showers: 80,
  sleet: 66,
  snow: 71,
  "heavy-snow": 75,
  flurries: 85,
  thunder: 95,
  storm: 95,
};

export interface PreviewParams {
  wx: string | null;
  night: string | null;
  temp: string | null;
}

export const EMPTY_PREVIEW: PreviewParams = { wx: null, night: null, temp: null };

/**
 * Dev / demo / QA override of the *current* conditions, driven by URL params:
 *   ?wx=rain   a named preset (see PREVIEW_KINDS) or a raw WMO code (`?wx=95`)
 *   ?night=1   force night (sun → moon variants); `?night=0` forces day
 *   ?temp=34   override the temperature (drives the "hot sun" variant, etc.)
 *
 * Returns the forecast unchanged (same reference) when no param is set, so
 * normal usage is completely untouched. Never mutates the input.
 */
export function applyWeatherPreview(
  forecast: Forecast | null,
  { wx, night, temp }: PreviewParams,
): Forecast | null {
  const hasTemp = temp != null && temp !== "";
  if (!forecast || (!wx && night == null && !hasTemp)) return forecast;

  const current = { ...forecast.current };

  if (wx) {
    const key = wx.trim();
    const code = /^\d+$/.test(key) ? Number(key) : PREVIEW_KINDS[key.toLowerCase()];
    if (code != null && Number.isFinite(code)) current.weatherCode = code;
  }
  if (night === "1" || night === "true" || night === "night") current.isDay = false;
  else if (night === "0" || night === "false" || night === "day") current.isDay = true;
  if (hasTemp) {
    const t = Number(temp);
    if (Number.isFinite(t)) {
      current.temperature = t;
      current.apparentTemperature = t;
    }
  }
  return { ...forecast, current };
}
