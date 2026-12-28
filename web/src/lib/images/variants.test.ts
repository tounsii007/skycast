import { describe, expect, it } from "vitest";
import {
  HERO_WIDTHS,
  formatFor,
  heroSrcSet,
  heroWidthsFor,
  isHeroWidth,
  nearestWidth,
  negotiateFormat,
  widthVariant,
} from "./variants";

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
    // `qlow-` steht seit dem 12.10.2026 immer davor; es ist der groesste Einzelposten am
    // LCP-Byte (−56 bis −62 %, Messung im Kopf von variants.ts).
    expect(widthVariant("wikimedia", THUMB, 640)).toBe(
      "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Marburg_Schloss.jpg/qlow-960px-Marburg_Schloss.jpg",
    );
  });

  it("baut aus einer Originaladresse die Vorschauadresse", () => {
    // Die API reicht das Original durch ("thumbnail_unscaled"), wenn es schmaler ist als die
    // gewuenschte Breite. Unveraendert weitergereicht laege auf einem 390-px-Telefon die
    // Originaldatei — genau das, was §35 verbietet.
    const orig = "https://upload.wikimedia.org/wikipedia/commons/a/ab/Marburg_Schloss.jpg";
    expect(widthVariant("wikimedia", orig, 960)).toBe(
      "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Marburg_Schloss.jpg/qlow-960px-Marburg_Schloss.jpg",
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
    expect(u).toContain("/qlow-960px-X.jpg");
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

describe("negotiateFormat — was der Client zusagt, bekommt er", () => {
  it("nimmt AVIF, wenn der Browser es anbietet", () => {
    expect(negotiateFormat("image/avif,image/webp,image/apng,*/*")).toBe("avif");
  });

  it("nimmt WebP, wenn AVIF fehlt", () => {
    expect(negotiateFormat("image/webp,image/apng,image/*,*/*")).toBe("webp");
  });

  it("faellt auf JPEG zurueck, wenn der Client nichts Modernes zusagt", () => {
    // DER WICHTIGSTE FALL. Ein alter Browser schickt `image/*` oder gar nichts — und bekommt
    // dann genau den Weg, den es vor dem 12.10.2026 fuer alle gab. Es gibt keine
    // Browserkennung und kein Raten: wer AVIF anzeigen kann, sagt es selbst.
    expect(negotiateFormat("image/png,image/jpeg,*/*")).toBe("jpeg");
    expect(negotiateFormat("*/*")).toBe("jpeg");
    expect(negotiateFormat("")).toBe("jpeg");
    expect(negotiateFormat(null)).toBe("jpeg");
    expect(negotiateFormat(undefined)).toBe("jpeg");
  });

  it("liest den Kopf unabhaengig von der Schreibweise", () => {
    expect(negotiateFormat("IMAGE/AVIF,image/webp")).toBe("avif");
  });
});

describe("formatFor — was der Anbieter davon kann", () => {
  it("stuft AVIF bei Commons auf WebP zurueck", () => {
    // Gemessen 12.10.2026: `…jpg.avif` beantwortet Commons mit HTTP 400. Die Rueckstufung ist
    // verlustfrei — ein Client, der AVIF zusagt, kann WebP immer auch.
    expect(formatFor("wikimedia", "avif")).toBe("webp");
    expect(formatFor("wikimedia", "webp")).toBe("webp");
    expect(formatFor("wikimedia", "jpeg")).toBe("jpeg");
  });

  it("laesst Pexels alle drei Stufen", () => {
    for (const f of ["avif", "webp", "jpeg"] as const) expect(formatFor("pexels", f)).toBe(f);
  });
});

describe("widthVariant — Format", () => {
  const THUMB =
    "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Marburg_Schloss.jpg/1880px-Marburg_Schloss.jpg";

  it("haengt bei Commons fuer WebP ein `.webp` an — und fuer AVIF ebenso, weil zurueckgestuft wird", () => {
    expect(widthVariant("wikimedia", THUMB, 960, "webp")).toMatch(/\/qlow-960px-Marburg_Schloss\.jpg\.webp$/);
    expect(widthVariant("wikimedia", THUMB, 960, "avif")).toMatch(/\/qlow-960px-Marburg_Schloss\.jpg\.webp$/);
  });

  it("haengt fuer JPEG nichts an, behaelt aber `qlow-`", () => {
    // Die Guetestufe haengt NICHT am Format: sie ist der grosse Posten und gilt fuer jeden
    // Client, auch den aeltesten.
    expect(widthVariant("wikimedia", THUMB, 960, "jpeg")).toMatch(/\/qlow-960px-Marburg_Schloss\.jpg$/);
  });

  it("baut aus einer bereits umgeschriebenen Adresse keine zweite Schicht", () => {
    // Sonst entstuende `qlow-960px-qlow-1880px-….jpg.webp.webp`, sobald eine Adresse zweimal
    // durch diese Funktion laeuft — und Commons kennt das nicht.
    const einmal = widthVariant("wikimedia", THUMB, 1280, "webp");
    const zweimal = widthVariant("wikimedia", einmal, 1280, "webp");
    expect(zweimal).toBe(einmal);
    expect(zweimal).not.toContain("qlow-960px-qlow");
    expect(zweimal).not.toContain(".webp.webp");
  });

  it("setzt bei Pexels `fm`, und fuer JPEG gar keins", () => {
    const SRC = "https://images.pexels.com/photos/1234/pexels-photo-1234.jpeg?auto=compress&w=940";
    expect(new URL(widthVariant("pexels", SRC, 640, "avif")).searchParams.get("fm")).toBe("avif");
    expect(new URL(widthVariant("pexels", SRC, 640, "webp")).searchParams.get("fm")).toBe("webp");
    expect(new URL(widthVariant("pexels", SRC, 640, "jpeg")).searchParams.has("fm")).toBe(false);
  });

  it("raeumt ein `fm` des Anbieters weg, wenn JPEG verlangt ist", () => {
    const SRC = "https://images.pexels.com/photos/1/a.jpeg?fm=avif&w=940";
    expect(new URL(widthVariant("pexels", SRC, 960, "jpeg")).searchParams.has("fm")).toBe(false);
  });

  it("liefert ohne Formatangabe JPEG — der Boden, auf den sich alles zurueckziehen kann", () => {
    expect(widthVariant("wikimedia", THUMB, 960)).not.toContain(".webp");
    expect(new URL(widthVariant("pexels", "https://images.pexels.com/photos/1/a.jpeg", 960)).searchParams.has("fm")).toBe(
      false,
    );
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
