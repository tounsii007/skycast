import { describe, it, expect } from "vitest";
import { sunGeometry, solsticeMonthName, windBelt, AXIAL_TILT } from "./place-sun-geometry";

describe("sun geometry", () => {
  it("puts the sun overhead at the tropics on their solstice", () => {
    expect(sunGeometry(AXIAL_TILT).maxNoonElevation).toBeCloseTo(90, 5);
    expect(sunGeometry(-AXIAL_TILT).maxNoonElevation).toBeCloseTo(90, 5);
  });

  it("gives the equator a 12-hour day all year and a 90° equinox sun", () => {
    const g = sunGeometry(0);
    expect(g.maxDaylightHours).toBeCloseTo(12, 1);
    expect(g.minDaylightHours).toBeCloseTo(12, 1);
    expect(g.equinoxNoonElevation).toBeCloseTo(90, 5);
  });

  it("matches published daylight extremes for real cities", () => {
    // London 51.51°N: ~16h39m longest, ~7h50m shortest.
    const london = sunGeometry(51.51);
    expect(london.maxDaylightHours).toBeGreaterThan(16.4);
    expect(london.maxDaylightHours).toBeLessThan(16.9);
    expect(london.minDaylightHours).toBeGreaterThan(7.5);
    expect(london.minDaylightHours).toBeLessThan(8.2);
    // Singapore 1.35°N: essentially 12h year-round.
    const sg = sunGeometry(1.35);
    expect(sg.maxDaylightHours - sg.minDaylightHours).toBeLessThan(0.5);
    // Sydney -33.87: longest day around the December solstice, ~14h25m.
    const sydney = sunGeometry(-33.87);
    expect(sydney.maxDaylightHours).toBeGreaterThan(14.1);
    expect(sydney.maxDaylightHours).toBeLessThan(14.8);
    expect(sydney.summerSolsticeMonth).toBe(12);
  });

  it("flags midnight sun and polar night above the circles", () => {
    const tromso = sunGeometry(69.65);
    expect(tromso.hasMidnightSun).toBe(true);
    expect(tromso.maxDaylightHours).toBe(24);
    expect(tromso.minDaylightHours).toBe(0);
    expect(sunGeometry(60).hasMidnightSun).toBe(false);
  });

  it("keeps the winter sun below the horizon inside the polar night", () => {
    expect(sunGeometry(80).minNoonElevation).toBeLessThan(0);
    expect(sunGeometry(45).minNoonElevation).toBeGreaterThan(0);
  });

  it("picks the hemisphere's own solstice months", () => {
    expect(sunGeometry(52).summerSolsticeMonth).toBe(6);
    expect(sunGeometry(52).winterSolsticeMonth).toBe(12);
    expect(sunGeometry(-23).summerSolsticeMonth).toBe(12);
    expect(sunGeometry(-23).winterSolsticeMonth).toBe(6);
  });

  it("localizes the solstice month name", () => {
    expect(solsticeMonthName(6, "en").toLowerCase()).toBe("june");
    expect(solsticeMonthName(12, "de").toLowerCase()).toBe("dezember");
    expect(solsticeMonthName(6, "fr").toLowerCase()).toBe("juin");
  });

  it("keeps the two months and the languages apart, however the cache is warmed", () => {
    // The name is memoized (see monthNameCache) because building the Intl.DateTimeFormat, not
    // formatting with it, was costing 116 µs a call on the render path. A cache keyed on the
    // month alone — or on the language alone — would still pass the three checks above, because
    // each of those asks for a cold key. Interleaving the SAME language across both months and
    // the same month across languages is what a wrong key gets wrong.
    expect(solsticeMonthName(6, "de").toLowerCase()).toBe("juni");
    expect(solsticeMonthName(12, "de").toLowerCase()).toBe("dezember");
    expect(solsticeMonthName(6, "de").toLowerCase()).toBe("juni");
    expect(solsticeMonthName(12, "fr").toLowerCase()).toBe("décembre");
    expect(solsticeMonthName(12, "en").toLowerCase()).toBe("december");
    expect(solsticeMonthName(12, "de").toLowerCase()).toBe("dezember");
  });

  it("is defined for every latitude, poles included", () => {
    for (let lat = -90; lat <= 90; lat += 0.5) {
      const g = sunGeometry(lat);
      for (const v of [g.maxNoonElevation, g.minNoonElevation, g.equinoxNoonElevation, g.maxDaylightHours, g.minDaylightHours]) {
        expect(Number.isFinite(v), `lat ${lat} produced ${v}`).toBe(true);
      }
      expect(g.maxNoonElevation).toBeLessThanOrEqual(90);
      expect(g.maxDaylightHours).toBeGreaterThanOrEqual(g.minDaylightHours);
    }
  });

  it("places latitudes in the right prevailing-wind belt", () => {
    expect(windBelt(0)).toBe("doldrums");
    expect(windBelt(-3.2)).toBe("doldrums");
    expect(windBelt(15)).toBe("trades");
    expect(windBelt(-25)).toBe("trades");
    expect(windBelt(35)).toBe("westerlies");
    expect(windBelt(-52)).toBe("westerlies");
    expect(windBelt(70)).toBe("polar");
    // Boundaries belong to the belt above them.
    expect(windBelt(5)).toBe("trades");
    expect(windBelt(30)).toBe("westerlies");
    expect(windBelt(60)).toBe("polar");
  });
});
