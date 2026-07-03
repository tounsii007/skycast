import { describe, expect, it } from "vitest";
import { cleanRegionName, namesLooselyMatch } from "./utils";

describe("namesLooselyMatch — accepts a geosearch article as being ABOUT the place", () => {
  it("bridges accent/spacing variants (Rafrāf ↔ Raf Raf)", () => {
    expect(namesLooselyMatch("Rafrāf", "Raf Raf")).toBe(true);
    expect(namesLooselyMatch("Ksar-Hellal", "Ksar Hellal")).toBe(true);
  });
  it("ignores a leading article (Chebba ↔ La Chebba) and title disambiguators", () => {
    expect(namesLooselyMatch("Chebba", "La Chebba")).toBe(true);
    expect(namesLooselyMatch("Beja", "Beja (Tunesien)")).toBe(true);
  });
  it("rejects a DIFFERENT nearby town's article", () => {
    expect(namesLooselyMatch("Rafrāf", "Ras Jebel")).toBe(false);
    expect(namesLooselyMatch("Chebba", "Ksour Essef")).toBe(false);
  });
  it("rejects degenerate short names", () => {
    expect(namesLooselyMatch("Al", "Alexandria")).toBe(false);
  });
});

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
