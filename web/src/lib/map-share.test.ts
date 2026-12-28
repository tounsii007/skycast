import { describe, expect, it } from "vitest";
import { DEFAULT_BASEMAP } from "./map-styles";
import { readMapViewport, sharedMapUrl } from "./map-share";

describe("shared weather map", () => {
  it("round trips the viewport and includes every axis even at defaults", () => {
    const link = sharedMapUrl("https://example.test/de/weather-map?other=1#map",
      { lat: 52.52, lon: 373.405, zoom: 8.5 },
      { basemap: DEFAULT_BASEMAP, overlay: "precip", showCities: true });

    expect(readMapViewport(link.searchParams.get("view"))).toEqual({ lat: 52.52, lon: 13.405, zoom: 8.5 });
    expect(Object.fromEntries(link.searchParams)).toMatchObject({ style: DEFAULT_BASEMAP, overlay: "precip", cities: "on", other: "1" });
    expect(link.hash).toBe("#map");
  });

  it.each([null, "1,2", "1,,3", "91,2,3", "1,181,3", "1,2,NaN", "1,2,100"])("ignores an invalid saved view %s", (value) => {
    expect(readMapViewport(value)).toBeNull();
  });
});
