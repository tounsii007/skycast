import type { AirQuality } from "./types";

export const POLLEN_KEYS = ["alder", "birch", "grass", "mugwort", "olive", "ragweed"] as const;
const finite = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0;

export function currentAirAvailable(air: AirQuality | null | undefined): air is AirQuality {
  return !!air && air.provenance?.status !== "stale" && air.availability?.aqi !== false && finite(air.aqi);
}

export function currentPollenAvailable(air: AirQuality | null | undefined): air is AirQuality {
  return !!air && air.provenance?.status !== "stale" && POLLEN_KEYS.every(k => finite(air.pollen[k]));
}
