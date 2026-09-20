import { describe, expect, it } from "vitest";
import { HERO_WIDTHS, heroSrcSet, heroWidthsFor, isHeroWidth, nearestWidth, widthVariant } from "./variants";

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

  it("schreibt die Breite im letzten Pfadsegment um — auf eine LIEFERBARE Stufe", () => {
    // 640 verlangt, 960 bekommen: Commons liefert 640 nicht (siehe nearestWidth).
    expect(widthVariant("wikimedia", THUMB, 640)).toBe(
      "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Marburg_Schloss.jpg/960px-Marburg_Schloss.jpg",
    );
  });

  it("baut aus einer Originaladresse die Vorschauadresse", () => {
    // Die API reicht das Original durch ("thumbnail_unscaled"), wenn es schmaler ist als die
    // gewuenschte Breite. Unveraendert weitergereicht laege auf einem 390-px-Telefon die
    // Originaldatei — genau das, was §35 verbietet.
    const orig = "https://upload.wikimedia.org/wikipedia/commons/a/ab/Marburg_Schloss.jpg";
    expect(widthVariant("wikimedia", orig, 960)).toBe(
      "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Marburg_Schloss.jpg/960px-Marburg_Schloss.jpg",
    );
  });

  it("laesst die Anhaengsel der API stehen, statt an ihnen zu scheitern", () => {
    // Commons haengt an jede Adresse utm-Parameter. Sie stoeren nicht — die Breite steht im
    // PFAD —, aber eine Umrechnung, die daran zerbricht, faellt erst live auf.
    const u = widthVariant(
      "wikimedia",
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/30/X.jpg/1920px-X.jpg?utm_source=commons.wikimedia.org",
      960,
    );
    expect(u).toContain("/960px-X.jpg");
    expect(u).toContain("utm_source=commons.wikimedia.org");
  });

  it("laesst eine Adresse mit unerwartetem Pfad unveraendert, statt eine zu erfinden", () => {
    const seltsam = "https://upload.wikimedia.org/wikipedia/commons/zz/Name.jpg";
    expect(widthVariant("wikimedia", seltsam, 640)).toBe(seltsam);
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
    const set = heroSrcSet("/api/photo/de/marburg", "pexels");
    for (const part of set.split(", ")) {
      expect(part).toMatch(/^\/api\/photo\/de\/marburg\?w=\d+ \d+w$/);
    }
    expect(set.split(", ")).toHaveLength(heroWidthsFor("pexels").length);
  });

  it("bietet fuer Commons nur die Breiten an, die Commons auch liefert", () => {
    // Gemessen am 20.09.2026: Wikimedia beantwortet jede Breite ausser 960/1280/1920 mit
    // HTTP 400. Ein srcset mit 640 waere ein Versprechen, das der Anbieter nicht einloest —
    // und zwar ausgerechnet fuer die Telefonbreite.
    expect(heroWidthsFor("wikimedia")).toEqual([960, 1280, 1920]);
    expect(heroSrcSet("/api/photo/de/marburg", "wikimedia")).not.toContain("w=640");
  });
});

describe("nearestWidth", () => {
  it("rundet bei Commons auf die naechste LIEFERBARE Stufe hoch, nie herunter", () => {
    // Hoch, nicht runter: ein zu grosses Bild ist in keiner Richtung unscharf, ein zu
    // kleines schon.
    expect(nearestWidth("wikimedia", 640)).toBe(960);
    expect(nearestWidth("wikimedia", 1000)).toBe(1280);
    expect(nearestWidth("wikimedia", 1600)).toBe(1920);
  });

  it("gibt die groesste Stufe zurueck, wenn nichts mehr darueber liegt", () => {
    expect(nearestWidth("wikimedia", 4000)).toBe(1920);
    expect(nearestWidth("pexels", 4000)).toBe(1920);
  });

  it("laesst Pexels-Breiten unangetastet — dort ist jede Breite lieferbar", () => {
    for (const w of HERO_WIDTHS) expect(nearestWidth("pexels", w)).toBe(w);
  });
});
