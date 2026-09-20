import { describe, expect, it } from "vitest";
import { HERO_WIDTHS, heroSrcSet, isHeroWidth, widthVariant } from "./variants";

describe("widthVariant — Pexels", () => {
  const SRC = "https://images.pexels.com/photos/1234/pexels-photo-1234.jpeg?auto=compress&cs=tinysrgb&h=650&w=940";

  it("setzt die Breite und wirft die HOEHE weg", () => {
    // Bliebe `h` stehen, schnitte der Anbieter auf das alte Format — aus einem 16:9-Foto
    // wuerde bei 640 px ein verzerrter Ausschnitt.
    const u = new URL(widthVariant("pexels", SRC, 640));
    expect(u.searchParams.get("w")).toBe("640");
    expect(u.searchParams.has("h")).toBe(false);
  });

  it("setzt dpr fest auf 1, sonst multipliziert der Anbieter die Breite noch einmal", () => {
    const u = new URL(widthVariant("pexels", `${SRC}&dpr=2`, 1280));
    expect(u.searchParams.get("dpr")).toBe("1");
  });

  it("ergaenzt die Kompressionsparameter, wenn sie fehlen", () => {
    const u = new URL(widthVariant("pexels", "https://images.pexels.com/photos/1/a.jpeg", 960));
    expect(u.searchParams.get("auto")).toBe("compress");
    expect(u.searchParams.get("cs")).toBe("tinysrgb");
  });
});

describe("widthVariant — Wikimedia Commons", () => {
  const THUMB =
    "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Marburg_Schloss.jpg/1880px-Marburg_Schloss.jpg";

  it("schreibt die Breite im letzten Pfadsegment um", () => {
    expect(widthVariant("wikimedia", THUMB, 640)).toBe(
      "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Marburg_Schloss.jpg/640px-Marburg_Schloss.jpg",
    );
  });

  it("laesst eine Originaladresse (ohne /thumb/) unveraendert", () => {
    const orig = "https://upload.wikimedia.org/wikipedia/commons/a/ab/Marburg_Schloss.jpg";
    expect(widthVariant("wikimedia", orig, 640)).toBe(orig);
  });

  it("laesst eine Vorschauadresse ohne Breitenpraefix unveraendert, statt sie zu zerstoeren", () => {
    const odd = "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/X.jpg/lossy-page1-X.jpg";
    expect(widthVariant("wikimedia", odd, 640)).toBe(odd);
  });
});

describe("widthVariant — Randfaelle", () => {
  it("gibt eine kaputte Adresse unveraendert zurueck, statt zu werfen", () => {
    expect(widthVariant("pexels", "nicht-mal-eine-url", 640)).toBe("nicht-mal-eine-url");
  });

  it("kennt fuer kuratierte Bilder keine Umrechnung — die Adresse bleibt", () => {
    const u = "https://example.test/hero.jpg";
    expect(widthVariant("curated", u, 640)).toBe(u);
  });
});

describe("isHeroWidth", () => {
  it("laesst nur die angebotenen Stufen durch", () => {
    for (const w of HERO_WIDTHS) expect(isHeroWidth(w)).toBe(true);
    for (const w of [0, 1, 641, 3000, -640, NaN]) expect(isHeroWidth(w)).toBe(false);
  });
});

describe("heroSrcSet", () => {
  it("zeigt fuer JEDE Breite auf den eigenen Proxy, nie auf den Anbieter", () => {
    const set = heroSrcSet("/api/photo/2874225");
    for (const part of set.split(", ")) {
      expect(part).toMatch(/^\/api\/photo\/2874225\?w=\d+ \d+w$/);
    }
    expect(set.split(", ")).toHaveLength(HERO_WIDTHS.length);
  });
});
