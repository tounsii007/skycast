import { describe, it, expect } from "vitest";
import { regionIfNotCity, placeContext, localizedRegion } from "./place-i18n";

describe("localizedRegion — German states incl. city-states", () => {
  it("localizes federal states to German", () => {
    expect(localizedRegion("Hesse", "de")).toBe("Hessen");
    expect(localizedRegion("Bavaria", "de")).toBe("Bayern");
    expect(localizedRegion("Lower Saxony", "de")).toBe("Niedersachsen");
  });
  it("collapses Berlin's admin1 variants to 'Berlin'", () => {
    expect(localizedRegion("State of Berlin", "de")).toBe("Berlin");
    expect(localizedRegion("Land Berlin", "de")).toBe("Berlin");
    expect(localizedRegion("Berlin", "de")).toBe("Berlin");
  });
});

describe("regionIfNotCity — drop the region when it repeats the city", () => {
  it("returns '' for a city-state (region == city)", () => {
    expect(regionIfNotCity("State of Berlin", "Berlin", "de")).toBe("");
    expect(regionIfNotCity("Hamburg", "Hamburg", "de")).toBe("");
    expect(regionIfNotCity("Bremen", "Bremen", "de")).toBe("");
  });
  it("keeps the region for a normal city", () => {
    expect(regionIfNotCity("Hesse", "Marburg an der Lahn", "de")).toBe("Hessen");
    expect(regionIfNotCity("Bavaria", "München", "de")).toBe("Bayern");
  });
  it("returns '' when there is no region", () => {
    expect(regionIfNotCity(undefined, "Berlin", "de")).toBe("");
    expect(regionIfNotCity("", "Berlin", "de")).toBe("");
  });
});

describe("placeContext — skip a redundant admin value", () => {
  it("skips Berlin's 'Berlin, Stadt' (first segment == city)", () => {
    expect(placeContext({ name: "Berlin", admin1: "State of Berlin", admin2: "Berlin, Stadt", countryCode: "DE" })).toBeUndefined();
  });
  it("still surfaces a genuine parent locality for a district", () => {
    expect(placeContext({ name: "Enkheim", admin1: "Hesse", admin3: "Frankfurt am Main", countryCode: "DE" })).toBe("Frankfurt am Main");
  });
  it("skips a value equal to the city or state name", () => {
    expect(placeContext({ name: "Marburg", admin1: "Hesse", admin2: "Hesse", countryCode: "DE" })).toBeUndefined();
  });

  it("strips a German admin qualifier: 'Kreisfreie Stadt <city>' / 'Stadt <city>' → skipped", () => {
    expect(placeContext({ name: "München", admin1: "Bavaria", admin2: "Kreisfreie Stadt München", countryCode: "DE" })).toBeUndefined();
    expect(placeContext({ name: "Köln", admin1: "North Rhine-Westphalia", admin2: "Kreisfreie Stadt Köln", countryCode: "DE" })).toBeUndefined();
    expect(placeContext({ name: "Bonn", admin1: "North Rhine-Westphalia", admin2: "Kreisfreie Stadt Bonn", countryCode: "DE" })).toBeUndefined();
    expect(placeContext({ name: "Stuttgart", admin1: "Baden-Württemberg", admin2: "Stadtkreis Stuttgart", countryCode: "DE" })).toBeUndefined();
  });

  it("matches the city's SHORT form too ('Kreisfreie Stadt Marburg' vs 'Marburg an der Lahn')", () => {
    expect(placeContext({ name: "Marburg an der Lahn", admin1: "Hesse", admin2: "Kreisfreie Stadt Marburg", countryCode: "DE" })).toBeUndefined();
  });

  it("keeps a genuine parent district (Landkreis of a different town)", () => {
    // Garching sits in the rural district of Munich — the Landkreis is useful context.
    expect(placeContext({ name: "Garching", admin1: "Bavaria", admin2: "Landkreis München", countryCode: "DE" })).toBe("Landkreis München");
  });
});
