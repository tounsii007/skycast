import { describe, expect, it } from "vitest";
import { cleanRegionName } from "./utils";

describe("cleanRegionName — region context reads like an address", () => {
  it("strips the Governorate suffix (TN/EG convention)", () => {
    expect(cleanRegionName("Mahdia Governorate")).toBe("Mahdia");
    expect(cleanRegionName("Monastir Governorate")).toBe("Monastir");
    expect(cleanRegionName("Sidi Bouzid Governorate")).toBe("Sidi Bouzid");
    expect(cleanRegionName("Ben Arous Governorate")).toBe("Ben Arous");
  });

  it("strips French governorate prefixes", () => {
    expect(cleanRegionName("Gouvernorat de Monastir")).toBe("Monastir");
    expect(cleanRegionName("Gouvernorat d'Ariana")).toBe("Ariana");
    expect(cleanRegionName("Gouvernement de Mahdia")).toBe("Mahdia");
    expect(cleanRegionName("Governorate of Cairo")).toBe("Cairo");
  });

  it("leaves plain region names untouched (DE/FR/US …)", () => {
    expect(cleanRegionName("Hessen")).toBe("Hessen");
    expect(cleanRegionName("Bavaria")).toBe("Bavaria");
    expect(cleanRegionName("Île-de-France")).toBe("Île-de-France");
    expect(cleanRegionName("Ohio")).toBe("Ohio");
    expect(cleanRegionName("Kairouan")).toBe("Kairouan"); // TN region already plain
  });

  it("never returns an empty string", () => {
    expect(cleanRegionName("Governorate")).toBe("Governorate"); // degenerate → keep original
  });
});
