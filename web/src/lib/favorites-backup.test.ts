import { describe, expect, it } from "vitest";
import { mergeFavorites, readFavoritesBackup, writeFavoritesBackup } from "./favorites-backup";
import type { GeoPlace } from "./types";

const paris: GeoPlace = { id: 1, name: "Paris", country: "France", countryCode: "FR", latitude: 48.86, longitude: 2.35, timezone: "Europe/Paris", seoPath: "/weather/france/paris" };
const cairo: GeoPlace = { id: 2, name: "القاهرة", country: "مصر", countryCode: "EG", latitude: 30.04, longitude: 31.24, timezone: "Africa/Cairo" };

describe("favorites backup", () => {
  it("round-trips saved places and merges in order without overwriting duplicate IDs", () => {
    const imported = readFavoritesBackup(writeFavoritesBackup([{ ...paris, name: "Other" }, cairo, cairo]));
    expect(mergeFavorites([paris], imported)).toEqual([paris, cairo]);
  });

  it("rejects malformed entries and drops unsafe paths from valid places", () => {
    const backup = (entry: unknown) => JSON.stringify({ format: "weathervio-favorites", version: 1, favorites: [entry] });
    expect(() => readFavoritesBackup(backup({ ...paris, longitude: 200 }))).toThrow();
    expect(() => readFavoritesBackup("[]")).toThrow();
    expect(readFavoritesBackup(backup({ ...paris, seoPath: "//elsewhere.test/" }))[0].seoPath).toBeUndefined();
  });
});
