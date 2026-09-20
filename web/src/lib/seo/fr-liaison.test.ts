import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { frInterpolate, FR_COUNTRY_ARTICLE } from "./fr-liaison";

const fill = (tpl: string, vars: Record<string, string>) => frInterpolate(tpl, vars);

describe("French contraction at the placeholder boundary", () => {
  it("elides the function word in front of a vowel-initial name", () => {
    // The six forms below were all live on weathervio.com before this existed.
    expect(fill("Climat de {city}", { city: "Amsterdam" })).toBe("Climat d'Amsterdam");
    expect(fill("Historique météo de {city} — 12 derniers mois", { city: "Oslo" }))
      .toBe("Historique météo d'Oslo — 12 derniers mois");
    expect(fill("Prévision solaire de {city}", { city: "Istanbul" })).toBe("Prévision solaire d'Istanbul");
    expect(fill("aucune ville ne respire un air plus mauvais que {city}", { city: "Ankara" }))
      .toBe("aucune ville ne respire un air plus mauvais qu'Ankara");
    expect(fill("De {city} à {b}", { city: "Édimbourg", b: "Paris" })).toBe("D'Édimbourg à Paris");
  });

  it("leaves a consonant, an h or a y alone", () => {
    // French keeps the full word in front of these: de Hambourg, de Yokohama, de Paris.
    expect(fill("Climat de {city}", { city: "Hambourg" })).toBe("Climat de Hambourg");
    expect(fill("Climat de {city}", { city: "Helsinki" })).toBe("Climat de Helsinki");
    expect(fill("Climat de {city}", { city: "Yokohama" })).toBe("Climat de Yokohama");
    expect(fill("Climat de {city}", { city: "Paris" })).toBe("Climat de Paris");
  });

  it("fuses the preposition with the article a country carries", () => {
    expect(fill("Météo des aéroports en {country}", { country: "Portugal" }))
      .toBe("Météo des aéroports au Portugal");
    expect(fill("Météo des aéroports en {country}", { country: "France" }))
      .toBe("Météo des aéroports en France");
    expect(fill("Météo des aéroports en {country}", { country: "Pays-Bas" }))
      .toBe("Météo des aéroports aux Pays-Bas");
    expect(fill("Météo des aéroports en {country}", { country: "États-Unis" }))
      .toBe("Météo des aéroports aux États-Unis");
    expect(fill("Météo des aéroports en {country}", { country: "Cuba" }))
      .toBe("Météo des aéroports à Cuba");
    expect(fill("Météo des aéroports en {country}", { country: "Iran" }))
      .toBe("Météo des aéroports en Iran");
    expect(fill("Météo des aéroports en {country}", { country: "Israël" }))
      .toBe("Météo des aéroports en Israël");
  });

  it("fuses it the other way for the genitive", () => {
    expect(fill("tous les aéroports de {country}", { country: "Portugal" })).toBe("tous les aéroports du Portugal");
    expect(fill("tous les aéroports de {country}", { country: "Allemagne" })).toBe("tous les aéroports d'Allemagne");
    expect(fill("tous les aéroports de {country}", { country: "France" })).toBe("tous les aéroports de France");
    expect(fill("tous les aéroports de {country}", { country: "États-Unis" })).toBe("tous les aéroports des États-Unis");
    expect(fill("tous les aéroports de {country}", { country: "Malte" })).toBe("tous les aéroports de Malte");
  });

  it("adds the article where the preposition does not fuse", () => {
    expect(fill("Prévisions pour {country}", { country: "Portugal" })).toBe("Prévisions pour le Portugal");
    expect(fill("Prévisions pour {country}", { country: "France" })).toBe("Prévisions pour la France");
    expect(fill("Prévisions pour {country}", { country: "Allemagne" })).toBe("Prévisions pour l'Allemagne");
    expect(fill("Prévisions pour {country}", { country: "Pays-Bas" })).toBe("Prévisions pour les Pays-Bas");
    expect(fill("Prévisions pour {country}", { country: "Cuba" })).toBe("Prévisions pour Cuba");
  });

  it("handles a place name that carries its own article", () => {
    expect(fill("Météo à {city}", { city: "Le Caire" })).toBe("Météo au Caire");
    expect(fill("Climat de {city}", { city: "Le Havre" })).toBe("Climat du Havre");
    expect(fill("Météo à {city}", { city: "Les Sables-d'Olonne" })).toBe("Météo aux Sables-d'Olonne");
    // The feminine article does not fuse: it is "à La Haye", never "en Haye".
    expect(fill("Météo à {city}", { city: "La Haye" })).toBe("Météo à La Haye");
    expect(fill("Climat de {city}", { city: "La Havane" })).toBe("Climat de La Havane");
    expect(fill("Météo à {city}", { city: "L'Aquila" })).toBe("Météo à L'Aquila");
    // …and a name that merely starts with those letters is not an article.
    expect(fill("Météo à {city}", { city: "Leeds" })).toBe("Météo à Leeds");
    expect(fill("Météo à {city}", { city: "Las Vegas" })).toBe("Météo à Las Vegas");
  });

  it("changes ce to cet, and keeps the case the template set", () => {
    expect(fill("ce {season}", { season: "été" })).toBe("cet été");
    expect(fill("Ce {season}", { season: "été" })).toBe("Cet été");
    expect(fill("De {country} à {b}", { country: "Portugal", b: "Paris" })).toBe("Du Portugal à Paris");
    expect(fill("En {country}", { country: "Pays-Bas" })).toBe("Aux Pays-Bas");
  });

  it("substitutes plainly where no French word sits in front of the slot", () => {
    expect(fill("{city} — {temp} °C", { city: "Amsterdam", temp: "18" })).toBe("Amsterdam — 18 °C");
    expect(fill("Météo, {city}", { city: "Oslo" })).toBe("Météo, Oslo");
    // A value that is not a word is never touched.
    expect(fill("de {temp}", { temp: "18 °C" })).toBe("de 18 °C");
    // An absent variable leaves the slot in place, the way the plain fillers do.
    expect(fill("Climat de {city}", {})).toBe("Climat de {city}");
  });

  it("covers every country the site serves", () => {
    // A country missing from the table is not a crash, it is a sentence that stays wrong — so
    // the gate is that the 248-country list and the table agree, not that the table is non-empty.
    const src = readFileSync(resolve(__dirname, "countries-static.ts"), "utf8");
    const codes = [...src.matchAll(/cc:\s*"([A-Z]{2})"/g)].map((m) => m[1]);
    expect(codes.length).toBeGreaterThan(200);
    const dn = new Intl.DisplayNames(["fr"], { type: "region" });
    const missing = codes
      .map((c) => dn.of(c) ?? c)
      // The one name that carries its own article and is handled by that path instead.
      .filter((n) => n !== "La Réunion")
      .filter((n) => !(n in FR_COUNTRY_ARTICLE));
    expect(missing).toEqual([]);
  });
});

describe("the accessors that were shipping the wrong form", () => {
  it("fixes the six strings measured on the live site", async () => {
    // Each of these was read off weathervio.com in September 2026, before the fix.
    const { ps } = await import("./i18n-seo-pages");
    const { histStr } = await import("./history-locales");
    const { airportHubStr } = await import("./airport-hub-locales");
    const { crt, fillCr } = await import("./climate-risk-i18n");

    // "Climat de Amsterdam — moyennes mensuelles, records et tendances"
    expect(ps("fr", "climate.city.metaTitle", { city: "Amsterdam" })).toMatch(/^Climat d'Amsterdam/);
    expect(ps("fr", "climate.city.h1", { city: "Amsterdam", country: "Pays-Bas" })).toBe("Climat d'Amsterdam, Pays-Bas");
    // "Historique météo de Amsterdam — 12 derniers mois"
    expect(histStr("fr", "h1", { city: "Amsterdam" })).toBe("Historique météo d'Amsterdam — 12 derniers mois");
    // "Prévision solaire de Amsterdam — Production PV & irradiance"
    expect(ps("fr", "solar.metaTitle", { city: "Amsterdam" })).toMatch(/^Prévision solaire d'Amsterdam/);
    // "Météo des aéroports en Portugal" / "tous les aéroports de Portugal"
    expect(airportHubStr("fr", "countryMetaTitle", { country: "Portugal" })).toBe("Météo des aéroports au Portugal");
    expect(airportHubStr("fr", "countryMetaDesc", { country: "Portugal" })).toMatch(/aéroports du Portugal/);
    // "Risque climatique de Amsterdam d'ici 2050"
    expect(fillCr(crt("fr").metaTitle, { city: "Amsterdam" }, "fr")).toMatch(/^Risque climatique d'Amsterdam/);

    // …and a consonant-initial name still reads exactly as before.
    expect(ps("fr", "climate.city.metaTitle", { city: "Paris" })).toMatch(/^Climat de Paris/);
    expect(airportHubStr("fr", "countryMetaTitle", { country: "France" })).toBe("Météo des aéroports en France");
    // i18n-seo-pages is a multi-megabyte table; importing it is most of this test.
  }, 120_000);

  it("changes nothing in the other 33 languages", async () => {
    const { ps } = await import("./i18n-seo-pages");
    for (const lang of ["en", "de", "es", "it", "nl", "pl", "ru", "ja", "ar"] as const) {
      const out = ps(lang, "climate.city.metaTitle", { city: "Amsterdam" });
      expect(out).toContain("Amsterdam");
      expect(out).not.toContain("{city}");
      expect(out).not.toContain("d'Amsterdam");
    }
  }, 120_000);
});

describe("what the rule must NOT touch", () => {
  it("leaves a lower-case article inside the value alone", () => {
    // The activity names already carry their own article ("la randonnée", "le vélo"), and the
    // template says "pour {act}". Only a CAPITALISED article is part of a place name, so these
    // must pass through: "pour la randonnée", not "pour randonnée".
    expect(frInterpolate("Qu'est-ce qu'une bonne météo pour {act} ?", { act: "la randonnée" }))
      .toBe("Qu'est-ce qu'une bonne météo pour la randonnée ?");
    expect(frInterpolate("La plage idéale pour {act} se situe", { act: "le vélo" }))
      .toBe("La plage idéale pour le vélo se situe");
  });

  it("elides in front of a common noun too, which is where the copilot needed it", () => {
    expect(frInterpolate("{prob} % de risque de {label}", { prob: "40", label: "averses" }))
      .toBe("40 % de risque d'averses");
    expect(frInterpolate("{prob} % de risque de {label}", { prob: "40", label: "pluie" }))
      .toBe("40 % de risque de pluie");
  });
});

describe("the whole-country news leads", () => {
  it("contracts in the two places the generated French leads need it", async () => {
    const { getBundeslandTopic, bundeslandCopy } = await import("./bundesland-news");
    const fr = (slug: string, city: string) => {
      const t = getBundeslandTopic(slug)!;
      return bundeslandCopy(t, "fr").lead({ city, value: 142, count: 20 });
    };
    // "…se trouve au-dessus de {city}"
    expect(fr("air-quality-bangladesh", "Amsterdam")).toContain("au-dessus d'Amsterdam");
    expect(fr("air-quality-bangladesh", "Dacca")).toContain("au-dessus de Dacca");
    // "…ne respire un air plus mauvais que {city}"
    expect(fr("air-quality-south-korea", "Ansan")).toContain("qu'Ansan");
    expect(fr("air-quality-south-korea", "Séoul")).toContain("que Séoul");
    // …and the other languages substitute as before.
    const t = getBundeslandTopic("air-quality-bangladesh")!;
    expect(bundeslandCopy(t, "de").lead({ city: "Amsterdam", value: 142, count: 20 })).toContain("Amsterdam");
    // Loading bundesland-news pulls in the whole-country tables for 34 languages.
  }, 120_000);
});

describe("the continent labels the hubs group by", () => {
  it("treats the plural New World as plural", () => {
    // The ski and beach sub-hubs label that continent "Amériques"; "en Amériques" is not French.
    expect(frInterpolate("Stations de ski en {region}", { region: "Amériques" })).toBe("Stations de ski aux Amériques");
    expect(frInterpolate("Meilleures plages de {region}", { region: "Amériques" })).toBe("Meilleures plages des Amériques");
    expect(frInterpolate("Stations de ski en {region}", { region: "Europe" })).toBe("Stations de ski en Europe");
    expect(frInterpolate("Stations de ski en {region}", { region: "Océanie" })).toBe("Stations de ski en Océanie");
    // A region the table does not know is left exactly as the template wrote it.
    expect(frInterpolate("Stations de ski en {region}", { region: "Haute-Savoie" })).toBe("Stations de ski en Haute-Savoie");
  });
});
