import { describe, it, expect } from "vitest";
import { isBasemapKey, baseTilesFor, DEFAULT_BASEMAP, BASEMAPS } from "./map-styles";

// isBasemapKey gates a basemap key arriving from a URL/localStorage param; baseTilesFor
// resolves the upstream tiles (livesat is dynamic — yesterday's GIBS pass via the proxy).
describe("isBasemapKey", () => {
  it("accepts known keys, including the default", () => {
    expect(isBasemapKey(DEFAULT_BASEMAP)).toBe(true);
    for (const k of Object.keys(BASEMAPS)) expect(isBasemapKey(k)).toBe(true);
  });

  it("rejects unknown / empty / null / undefined and prototype keys", () => {
    expect(isBasemapKey("not-a-basemap")).toBe(false);
    expect(isBasemapKey("")).toBe(false);
    expect(isBasemapKey(null)).toBe(false);
    expect(isBasemapKey(undefined)).toBe(false);
    expect(isBasemapKey("toString")).toBe(false); // not an own property
  });
});

describe("baseTilesFor", () => {
  it("returns the static tile list for a normal basemap", () => {
    const tiles = baseTilesFor(DEFAULT_BASEMAP);
    expect(Array.isArray(tiles)).toBe(true);
    expect(tiles.length).toBeGreaterThan(0);
    expect(typeof tiles[0]).toBe("string");
  });

  it("builds yesterday's GIBS proxy URL for the dynamic livesat layer", () => {
    const tiles = baseTilesFor("livesat");
    expect(tiles).toHaveLength(1);
    expect(tiles[0]).toMatch(/^\/api\/tiles\/gibs\/\d{4}-\d{2}-\d{2}\/\{z\}\/\{y\}\/\{x\}\.jpg$/);
  });
});
