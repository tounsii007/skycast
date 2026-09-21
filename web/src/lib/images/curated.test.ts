/**
 * DIE KURATIERTE LISTE BLEIBT EHRLICH.
 *
 * Jeder Eintrag ist ein angesehenes Commons-Foto mit Fotograf und Lizenz (CC BY-SA verlangt
 * ihre Nennung), und seine Adresse muss durch den eigenen Bildproxy gehen — ein Host, den der
 * Proxy nicht kennt, waere ein Hero, der mit 502 endet.
 */
import { describe, it, expect } from "vitest";
import { CURATED_HERO_IMAGES, curatedHero } from "./curated";
import { resolveLocationHero } from "./resolver";

const eintraege = Object.entries(CURATED_HERO_IMAGES);

describe("kuratierte Ortsbilder", () => {
  it("es gibt welche — die Tabelle ist nicht mehr nur ein Beispiel", () => {
    expect(eintraege.length).toBeGreaterThanOrEqual(8);
  });

  it.each(eintraege)("%s: Schluessel, Quelle, Lizenz, Groesse", (key, img) => {
    expect(img.placeKey).toBe(key);
    expect(key).toMatch(/^[a-z]{2}:[a-z0-9-]+$/);
    const u = new URL(img.imageUrl);
    expect(u.protocol).toBe("https:");
    expect(u.hostname).toBe("upload.wikimedia.org");
    // Keine Verfolgungsparameter der API in der gespeicherten Adresse.
    expect(u.search).toBe("");
    expect(img.provider).toBe("wikimedia");
    expect(img.photographer.trim()).not.toBe("");
    expect(img.providerUrl).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    expect(img.license).toMatch(/^CC /);
    expect(img.licenseUrl).toMatch(/^https:\/\/creativecommons\.org\//);
    expect(img.width).toBeGreaterThanOrEqual(1920);
    expect(img.width / img.height).toBeGreaterThanOrEqual(1.2);
    expect(img.verified).toBe(true);
    expect(img.objectPosition).toMatch(/^\d+% \d+%$/);
  });

  it("der Resolver nimmt den kuratierten Eintrag und reicht die Lizenz an die Quellenangabe", async () => {
    const hero = await resolveLocationHero({ placeKey: "us:washington-dc", name: "Washington D.C.", country: "United States", countryCode: "US", lat: 38.9, lon: -77.04 });
    expect(hero.type).toBe("photo");
    expect(hero.src).toBe("/api/photo/us/washington-dc?w=1280");
    expect(hero.attribution?.license).toBe("CC BY-SA 3.0");
    expect(hero.attribution?.photographer).toBe("Martin Falbisoner");
  });

  it("greift auch unter dem Schluessel der Produktions-Ortsdatenbank (Alias)", () => {
    // Live am 21.09.2026: "Marburg an der Lahn" und "Washington" statt der lokalen Namen.
    expect(curatedHero("de:marburg-an-der-lahn")?.providerImageId).toBe(curatedHero("de:marburg")?.providerImageId);
    expect(curatedHero("us:washington")?.photographer).toBe("Martin Falbisoner");
  });

  it("ein nicht gepflegter Ort hat keinen Eintrag", () => {
    expect(curatedHero("cn:dazhou")).toBeNull();
  });
});
