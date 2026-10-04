import { describe, expect, it } from "vitest";
import { beachCountLabel, hubStrings } from "./hub-i18n";
import { SEO_LANGS } from "./i18n-seo";

/**
 * Die Zahl im Abzeichen der Laenderkarte bekommt ihren Gegenstand aus der Zeile, die auf
 * DERSELBEN Seite schon steht: `beach.countCountries`. Das geht nur, solange in jeder Sprache
 * ein Mittelpunkt zwei fuer sich stehende Haelften trennt. Diese Pruefung haelt genau das fest —
 * wer die Zeile irgendwann umformuliert, erfaehrt hier, dass eine zweite Stelle daran haengt.
 * Dieselbe Klasse wie [[wc-locales-label-is-faq-topic]]: ein Schluessel mit zwei Lesern.
 */
describe("beachCountLabel", () => {
  it("findet in JEDER Sprache genau eine Haelfte mit {beaches}", () => {
    const bad: string[] = [];
    for (const lang of SEO_LANGS) {
      const raw = hubStrings(lang)("beach.countCountries");
      const halves = raw.split("·").map((s) => s.trim());
      const withBeaches = halves.filter((s) => s.includes("{beaches}"));
      if (halves.length !== 2 || withBeaches.length !== 1) bad.push(`${lang}: ${raw}`);
      // Die Haelfte muss mehr tragen als den Platzhalter, sonst ist die Zahl weiter nackt.
      else if (withBeaches[0].replace("{beaches}", "").trim().length < 2) bad.push(`${lang}: zu duenn — ${raw}`);
    }
    expect(bad).toEqual([]);
  });

  it("setzt die Zahl ein und laesst keinen Platzhalter stehen", () => {
    for (const lang of SEO_LANGS) {
      const s = beachCountLabel(lang, 25);
      expect(s).toContain("25");
      expect(s).not.toContain("{");
      expect(s).not.toContain("·");
    }
  });

  it("nennt die Sache, nicht nur die Zahl", () => {
    expect(beachCountLabel("de", 25)).toBe("25 Strände");
    expect(beachCountLabel("en", 25)).toBe("25 beaches");
    expect(beachCountLabel("fr", 25)).toBe("25 plages");
    // Sprachen, die das Etikett VORANSTELLEN, behalten ihre Form.
    expect(beachCountLabel("cs", 25)).toBe("pláže: 25");
    expect(beachCountLabel("ar", 25)).toBe("الشواطئ: 25");
    // Und die ohne Leerzeichen.
    expect(beachCountLabel("ja", 25)).toBe("25ビーチ");
  });

  it("faellt auf die blosse Zahl zurueck, statt einen halben Satz zu zeigen", () => {
    // Nicht leerlaufen: eine Sprache ohne den Schluessel gibt es nicht, aber der Zweig muss
    // trotzdem belegt sein — sonst stuende hier eine Zusicherung ueber ungelaufenen Code.
    expect(beachCountLabel("xx-nonexistent", 7)).toBe("7 beaches");
  });
});
