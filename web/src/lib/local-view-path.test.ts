import { expect, it } from "vitest";
import { localViewPath } from "./local-view-path";
import type { GeoPlace } from "./types";

const place = { latitude: 52.52, longitude: 13.4, seoPath: "/weather/germany/berlin" } as GeoPlace;
it("takes the canonical city into supported specialist views", () => {
  expect(localViewPath("/uv-index", place)).toBe("/uv-index/germany/berlin");
  expect(localViewPath("/air-quality", place)).toBe("/air-quality/germany/berlin");
  expect(localViewPath("/weather-map", place)).toBe("/weather-map");
});
it("never constructs a city slug from a name or links pollen outside coverage", () => {
  expect(localViewPath("/uv-index", { ...place, seoPath: undefined })).toBe("/uv-index");
  expect(localViewPath("/pollen", { ...place, latitude: -33.8, longitude: 151.2 })).toBe("/pollen");
});
