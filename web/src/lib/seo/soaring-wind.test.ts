import { describe, it, expect } from "vitest";
import { flightWindVerdict, strongShear } from "./soaring-wind";

describe("flightWindVerdict", () => {
  it("trennt an den Faustwerten der Ausbildung", () => {
    expect(flightWindVerdict(0)).toBe("ok");
    expect(flightWindVerdict(14)).toBe("ok");
    expect(flightWindVerdict(15)).toBe("limit");
    expect(flightWindVerdict(24)).toBe("limit");
    expect(flightWindVerdict(25)).toBe("avoid");
    expect(flightWindVerdict(60)).toBe("avoid");
  });

  it("schweigt ohne Messwert", () => {
    expect(flightWindVerdict(null)).toBeNull();
    expect(flightWindVerdict(Number.NaN)).toBeNull();
  });
});

describe("strongShear", () => {
  it("meldet die Verdopplung nur, wenn oben auch wirklich Wind steht", () => {
    expect(strongShear(3, 6), "6 km/h zerreisst nichts").toBe(false);
    expect(strongShear(10, 28)).toBe(true);
  });

  it("meldet nichts, wenn der Wind mit der Hoehe kaum zunimmt", () => {
    expect(strongShear(20, 28)).toBe(false);
  });

  it("kommt mit Windstille und fehlenden Werten zurecht", () => {
    expect(strongShear(0, 30)).toBe(true);
    expect(strongShear(null, 30)).toBe(false);
    expect(strongShear(5, null)).toBe(false);
  });
});
