import { expect, it } from "vitest";
import { readWarningLocation, warningLocationHref } from "./warning-location";

it("preserves the subscribed coordinates, country and spelling in a localized warning link", () => {
  const href = warningLocationHref({ lat: 48.14, lon: 11.57, name: "München & Umgebung", countryCode: "DE" }, "de", "Bayern");
  const target = new URL(href, "https://example.test");
  expect(target.pathname).toBe("/de/severe-weather");
  expect(target.hash).toBe("#local-warnings");
  expect(readWarningLocation(target.searchParams)).toMatchObject({
    latitude: 48.14, longitude: 11.57, name: "München & Umgebung", countryCode: "DE", admin1: "Bayern",
  });
});

it.each(["", "lat=&lon=1", "lat=91&lon=0", "lat=0&lon=181", "lat=NaN&lon=0"])("rejects malformed notification coordinates (%s)", (query) => {
  expect(readWarningLocation(new URLSearchParams(query))).toBeNull();
});
