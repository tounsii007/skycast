import { conditionLabel, weatherKind } from "@/lib/weather-codes";
import type { WeatherKind } from "@/lib/types";

const weatherApiGroups: ReadonlyArray<readonly [WeatherKind, readonly number[]]> = [
  ["clear", [1000]],
  ["partly", [1003]],
  ["cloudy", [1006, 1009]],
  ["fog", [1030, 1135, 1147]],
  ["drizzle", [1072, 1150, 1153, 1168, 1171]],
  ["rain", [1180, 1183, 1186, 1189, 1192, 1195, 1198, 1201, 1240, 1243, 1246]],
  ["snow", [1114, 1117, 1204, 1207, 1210, 1213, 1216, 1219, 1222, 1225, 1237, 1249, 1252, 1255, 1258, 1261, 1264]],
  ["thunder", [1273, 1276, 1279, 1282]],
];
const weatherApiKinds = new Map(weatherApiGroups.flatMap(([kind, codes]) => codes.map(code => [code, kind] as const)));

const icons = new Map<string, WeatherKind>([
  ["clear", "clear"], ["clear-day", "clear"], ["clear-night", "clear"],
  ["partly-cloudy-day", "partly"], ["partly-cloudy-night", "partly"],
  ["cloudy", "cloudy"], ["fog", "fog"], ["rain", "rain"], ["snow", "snow"], ["thunderstorm", "thunder"],
]);

export function controlledCondition(source: string, value: string | null, locale: string,
                                    metSymbols: Readonly<Record<string, number>>): string | null {
  if (!value) return null;
  let kind: WeatherKind | undefined;
  const code = /^\d+$/.test(value) ? Number(value) : -1;
  if (source === "WeatherAPI.com") {
    kind = weatherApiKinds.get(code);
  } else if (source === "MET Norway") {
    const wmo = metSymbols[value.replace(/_(day|night|polartwilight)$/, "")];
    if (typeof wmo === "number") kind = weatherKind(wmo);
  } else if (source === "Bright Sky / DWD" || source === "Visual Crossing") {
    kind = icons.get(value);
  } else if (source === "OpenWeather") {
    if (code >= 200 && code <= 232) kind = "thunder";
    else if (code >= 300 && code <= 321) kind = "drizzle";
    else if (code >= 500 && code <= 531) kind = "rain";
    else if (code >= 600 && code <= 622) kind = "snow";
    else if (code === 701 || code === 741) kind = "fog";
    else if (code === 800) kind = "clear";
    else if (code === 801 || code === 802) kind = "partly";
    else if (code === 803 || code === 804) kind = "cloudy";
  }
  return kind ? conditionLabel(kind, locale) : null;
}
