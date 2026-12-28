import type { GeoPlace } from "./types";

export const MAX_FAVORITES_BACKUP_BYTES = 8 * 1024 * 1024;
const FORMAT = "weathervio-favorites";

export function readSavedPlace(value: unknown): GeoPlace | null {
  if (!value || typeof value !== "object") return null;
  const { id, name, latitude, longitude, country, countryCode, timezone, admin1, admin2, admin3, admin4, population, featureCode, seoPath } = value as GeoPlace;
  if (!Number.isSafeInteger(id) || typeof name !== "string" || !name.trim() ||
    !Number.isFinite(latitude) || Math.abs(latitude) > 90 || !Number.isFinite(longitude) || Math.abs(longitude) > 180 ||
    typeof country !== "string" || typeof countryCode !== "string" || !/^(?:[A-Z]{2})?$/.test(countryCode) || typeof timezone !== "string") {
    return null;
  }
  return {
    id, name, latitude, longitude, country, countryCode, timezone,
    admin1: typeof admin1 === "string" ? admin1 : undefined,
    admin2: typeof admin2 === "string" ? admin2 : undefined,
    admin3: typeof admin3 === "string" ? admin3 : undefined,
    admin4: typeof admin4 === "string" ? admin4 : undefined,
    population: typeof population === "number" && Number.isSafeInteger(population) && population >= 0 ? population : undefined,
    featureCode: typeof featureCode === "string" ? featureCode : undefined,
    seoPath: typeof seoPath === "string" && /^\/weather\/[a-z\d][a-z\d-]*(?:\/[a-z\d][a-z\d-]*)+$/i.test(seoPath) ? seoPath : undefined,
  };
}

function parsePlace(value: unknown): GeoPlace {
  const place = readSavedPlace(value);
  if (!place) throw new Error("Invalid favorite");
  return place;
}

export function writeFavoritesBackup(favorites: readonly GeoPlace[]): string {
  return JSON.stringify({ format: FORMAT, version: 1, favorites: favorites.map(parsePlace) }, null, 2);
}

export function readFavoritesBackup(text: string): GeoPlace[] {
  const backup = JSON.parse(text.replace(/^\uFEFF/, ""));
  if (backup?.format !== FORMAT || backup.version !== 1 || !Array.isArray(backup.favorites)) {
    throw new Error("Invalid favorites backup");
  }
  return backup.favorites.map(parsePlace);
}

export function mergeFavorites(saved: GeoPlace[], imported: GeoPlace[]): GeoPlace[] {
  const ids = new Set(saved.map(({ id }) => id));
  return [...saved, ...imported.filter(({ id }) => {
    if (ids.has(id)) return false;
    ids.add(id);
    return true;
  })];
}
