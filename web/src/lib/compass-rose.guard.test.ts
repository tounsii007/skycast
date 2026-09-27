import { describe, it, expect } from "vitest";
import { compass, compassRose, COMPASS_BY_LANG, COMPASS_ENGLISH_BY_CHOICE } from "./units";
import { LOCALES } from "./i18n";

/**
 * Die Kompassrose ist eine Liste je Sprache — und genau diese Bauform ist im Projekt dreimal
 * schiefgegangen (SEPARATORS, TAIL_BREAKS zweimal): jemand füllt sie für die zwei, drei Sprachen,
 * die er gerade braucht, und die übrigen einunddreißig fallen STILL durch. Kein Fehler, keine
 * fehlende Übersetzung, keine Lücke, die ein Abdeckungstest sieht — die Funktion tut einfach
 * nichts. `COMPASS_BY_LANG` stand ein Jahr mit fünf Einträgen da (fr, cs, sk, sl, hr), und die
 * deutsche Hero-Kachel zeigte „Wind 12 km/h ESE", die Meta-Description „Wind 12 km/h aus ESE".
 *
 * Dieser Wächter macht die Entscheidung deshalb ZWEISEITIG: jede Sprache aus LOCALES steht
 * entweder in `COMPASS_BY_LANG` (eigene Rose) oder in `COMPASS_ENGLISH_BY_CHOICE` (englische Rose,
 * mit Begründung im Code). Fehlt eine in beiden, ist dieser Test rot. „Englisch" ist damit eine
 * eingetragene Entscheidung und nie mehr eine Abwesenheit.
 *
 * Gemessen am 27.09.2026, geprüft von je zwei unabhängigen Muttersprachler-Lesern pro Sprache.
 * Das zweite Tor hat sich bezahlt: es hat die lettische Rose verworfen, deren sechzehn Werte alle
 * paarweise verschieden waren — ein Distinktheitstest hätte sie durchgelassen, der Fehler war
 * semantisch (siehe die `lv`-Begründung in units.ts).
 */

/** Wie `compassRose()` selbst nachschlägt: „de-AT" und „de" sind dieselbe Sprache. */
const prefix = (code: string) => code.slice(0, 2);

describe("Kompassrose: Abdeckung über alle LOCALES", () => {
  it("trägt JEDE Sprache entweder als eigene Rose oder ausdrücklich als englische ein", () => {
    const fehlt = LOCALES.filter(
      (l) =>
        !(prefix(l.code) in COMPASS_BY_LANG) &&
        !(l.code in COMPASS_ENGLISH_BY_CHOICE) &&
        !(prefix(l.code) in COMPASS_ENGLISH_BY_CHOICE),
    ).map((l) => `${l.code} (${l.name})`);

    expect(
      fehlt,
      "Diese Sprachen fallen still auf die englische Rose zurück. Entweder eine eigene Rose in " +
        "COMPASS_BY_LANG eintragen (mit zwei Muttersprachler-Lesern, nicht geraten) oder " +
        "ausdrücklich in COMPASS_ENGLISH_BY_CHOICE mit Begründung — halb gefüllt ist schlechter " +
        "als leer, weil es aussieht, als wäre die Sache erledigt",
    ).toEqual([]);
  });

  it("trägt keine Sprache in BEIDEN Tabellen", () => {
    const doppelt = Object.keys(COMPASS_BY_LANG).filter((k) => k in COMPASS_ENGLISH_BY_CHOICE);
    expect(doppelt, "eine Sprache hat eine eigene Rose ODER die englische, nicht beides").toEqual(
      [],
    );
  });

  it("trägt keine Sprache, die es in LOCALES nicht gibt", () => {
    const bekannt = new Set(LOCALES.flatMap((l) => [l.code, prefix(l.code)]));
    const verwaist = [
      ...Object.keys(COMPASS_BY_LANG),
      ...Object.keys(COMPASS_ENGLISH_BY_CHOICE),
    ].filter((k) => !bekannt.has(k));
    expect(verwaist, "toter Eintrag oder Tippfehler im Sprachschlüssel").toEqual([]);
  });

  it("begründet jede englische Rose mit einem echten Satz", () => {
    // Ohne das wird aus der Begründungspflicht ein `xx: ""` und die Tabelle ist wieder nur eine
    // Liste von Schlüsseln.
    for (const [lang, grund] of Object.entries(COMPASS_ENGLISH_BY_CHOICE)) {
      expect(grund.trim().length, `Begründung für ${lang}`).toBeGreaterThan(24);
    }
  });
});

describe("Kompassrose: Bauform jeder einzelnen Rose", () => {
  const alle: [string, readonly string[]][] = [
    ["(englisch, Vorgabe)", compassRose(undefined)],
    ...Object.keys(COMPASS_BY_LANG).map(
      (l) => [l, compassRose(l)] as [string, readonly string[]],
    ),
  ];

  it("hat sechzehn paarweise verschiedene Punkte", () => {
    for (const [lang, rose] of alle) {
      expect(rose, `${lang}: Länge`).toHaveLength(16);
      expect(new Set(rose).size, `${lang}: doppelter Wert in der Rose`).toBe(16);
    }
  });

  it("lässt keinen Wert leer", () => {
    for (const [lang, rose] of alle) {
      for (const [i, token] of rose.entries()) {
        expect(token?.trim() ?? "", `${lang} Index ${i}`).not.toBe("");
      }
    }
  });

  /**
   * Die Homoglyphen-Ratsche. Kyrillisch С (U+0421) sieht wie lateinisch C aus, В wie B, З wie die
   * Ziffer 3; griechisch Β (U+0392) wie B, Α wie A — und griechisch Ν (U+039D) ist von
   * lateinisch N nicht zu unterscheiden, bedeutet aber SÜDEN, nicht Norden.
   *
   * Das ist kein theoretisches Risiko. Zwei ausgelieferte Produkte machen es vor:
   *   - eine russische Wetterseite schreibt Norden als LATEINISCHES C (U+0043), während СВ und
   *     ССЗ korrekt mit kyrillischem С (U+0421) beginnen — dieselbe Tabelle, zwei Schriften;
   *   - die Seite des griechischen Nationalobservatoriums schreibt Norden als lateinisches B und
   *     Nordwesten als griechisches ΒΔ.
   * Ein Leser merkt das nie. Screenreader, Suche, Sortierung und jeder Zeichenkettenvergleich
   * brechen daran.
   *
   * Die Regel ist absichtlich schriftAGNOSTISCH formuliert — „alle Buchstaben einer Rose gehören
   * zu EINER Schrift" — damit sie auch für jede später hinzugefügte Rose gilt und nicht nur für
   * die, die es heute gibt.
   */
  const SCHRIFT: [string, RegExp][] = [
    // Latein einschließlich É (hu), Ø (da/nb), Š (lt), Đ (vi), Ä/Ö/Å usw.
    ["Latein", /[A-Za-zÀ-ɏ]/],
    ["Griechisch", /[Ͱ-Ͽἀ-῿]/],
    ["Kyrillisch", /[Ѐ-ӿԀ-ԯ]/],
    ["CJK", /[㐀-䶿一-鿿豈-﫿]/],
    ["Hangul", /[가-힣ᄀ-ᇿ㄰-㆏]/],
  ];

  it("mischt in einer Rose keine zwei Schriften", () => {
    for (const [lang, rose] of alle) {
      const gefunden = new Map<string, string[]>();
      for (const token of rose) {
        for (const zeichen of token) {
          const treffer = SCHRIFT.find(([, re]) => re.test(zeichen));
          if (!treffer) continue; // Bindestrich, Punkt, Leerzeichen: keine Schrift
          const liste = gefunden.get(treffer[0]) ?? [];
          if (!liste.includes(token)) liste.push(token);
          gefunden.set(treffer[0], liste);
        }
      }
      const schriften = [...gefunden.keys()];
      expect(
        schriften.length,
        `${lang}: die Rose mischt ${schriften.join(" + ")} — ` +
          schriften
            .map((s) => `${s} in ${gefunden.get(s)!.slice(0, 4).join("/")}`)
            .join(", ") +
          ". Optisch gleiche Zeichen aus verschiedenen Schriften sind für den Leser unsichtbar " +
          "und brechen Screenreader, Suche und jeden Stringvergleich",
      ).toBe(1);
    }
  });

  it("enthält keine Ziffer — З ist nicht 3 und O ist nicht 0", () => {
    for (const [lang, rose] of alle) {
      for (const token of rose) {
        expect(/[0-9]/.test(token), `${lang}: „${token}" enthält eine Ziffer`).toBe(false);
      }
    }
  });

  it("ist auf NFC normalisiert und trägt keinen unsichtbaren Leerraum", () => {
    // É kann U+00C9 sein oder E + U+0301 — optisch gleich, als Zeichenkette verschieden. Die
    // zerlegte Form rutscht durch die Schriftprüfung (das kombinierende Akut gehört zu keiner der
    // Schriften) und bricht danach jeden Vergleich. Ebenso U+00A0, U+200B, U+FEFF.
    for (const [lang, rose] of alle) {
      for (const token of rose) {
        expect(token, `${lang}: „${token}" ist nicht NFC-normalisiert`).toBe(token.normalize("NFC"));
        expect(
          /[\s ​﻿]/.test(token),
          `${lang}: „${token}" enthält Leerraum oder ein unsichtbares Zeichen`,
        ).toBe(false);
        expect(token.length, `${lang}: „${token}" ist unplausibel lang`).toBeLessThanOrEqual(5);
      }
    }
  });

  it("hält die englische Rose rein bei N/E/S/W — der Spiegelfehler", () => {
    // Der symmetrische und mindestens gleich wahrscheinliche Fehler: ein kyrillisches С oder ein
    // griechisches Β, das in die ENGLISCHE Rose gerät. Optisch unsichtbar, inhaltlich fatal.
    for (const token of compassRose("en")) {
      expect(/^[NESW]+$/.test(token), `englisches Token „${token}" ist nicht reines ASCII-NESW`)
        .toBe(true);
    }
  });
});

describe("Kompassrose: die Fallen, die einzeln festgenagelt sind", () => {
  it("behält das kleine y im ungarischen Digraph Ny", () => {
    // Ungarisch schreibt bei einem Digraph nur den ERSTEN Buchstaben groß. `text-transform:
    // uppercase` oder .toUpperCase() macht aus DNy das falsch geschriebene DNY. Heute trägt keine
    // Kompass-Fläche eine uppercase-Klasse; diese Zusage hält die Absicht fest.
    expect(compass(270, "hu")).toBe("Ny");
    expect(compass(225, "hu")).toBe("DNy");
    expect(compass(247.5, "hu")).toBe("NyDNy");
    // Nur die Ny-Token tragen überhaupt einen Kleinbuchstaben; É und K sind schon groß, für die
    // wäre `!== toUpperCase()` trivial falsch. Geprüft wird also genau die empfindliche Stelle.
    const mitDigraph = compassRose("hu").filter((t) => /Ny/.test(t));
    expect(mitDigraph.length, "die ungarische Rose muss Ny-Token haben").toBe(7);
    for (const token of mitDigraph) {
      expect(token, `„${token}" wurde großgeschrieben — Ny ist zu NY geworden`).not.toBe(
        token.toUpperCase(),
      );
      expect(token, `„${token}" hat das kleine y verloren`).toContain("Ny");
    }
  });

  it("schreibt Nord als S, wo die Sprache es so will — und nicht nach Augenmaß", () => {
    // Die gefährlichste Klasse: ein Buchstabe, der in einer anderen Sprache das GEGENTEIL
    // bedeutet. Je Sprache bei 0°, 90°, 180° und 270° festgenagelt, damit ein Copy-Paste zwischen
    // Nachbarsprachen (lt/lv, cs/ro) sofort auffällt statt 180° falsch zu zeigen.
    const kardinal: Record<string, [string, string, string, string]> = {
      en: ["N", "E", "S", "W"],
      de: ["N", "O", "S", "W"],
      nl: ["N", "O", "Z", "W"],
      sv: ["N", "O", "S", "V"],
      da: ["N", "Ø", "S", "V"],
      nb: ["N", "Ø", "S", "V"],
      is: ["N", "A", "S", "V"],
      fr: ["N", "E", "S", "O"],
      es: ["N", "E", "S", "O"],
      ro: ["N", "E", "S", "V"],
      cs: ["S", "V", "J", "Z"],
      sk: ["S", "V", "J", "Z"],
      sl: ["S", "V", "J", "Z"],
      hr: ["S", "I", "J", "Z"],
      hu: ["É", "K", "D", "Ny"],
      lt: ["Š", "R", "P", "V"],
      ru: ["С", "В", "Ю", "З"],
      el: ["Β", "Α", "Ν", "Δ"],
      tr: ["K", "D", "G", "B"],
      ja: ["北", "東", "南", "西"],
      ko: ["북", "동", "남", "서"],
    };
    for (const [lang, [n, e, s, w]] of Object.entries(kardinal)) {
      expect(compass(0, lang), `${lang} Nord`).toBe(n);
      expect(compass(90, lang), `${lang} Ost`).toBe(e);
      expect(compass(180, lang), `${lang} Süd`).toBe(s);
      expect(compass(270, lang), `${lang} West`).toBe(w);
    }
    // Und die Inversionen ausdrücklich, damit sie dokumentiert bleiben:
    expect(compass(90, "lt")).toBe("R"); // rytai = OST
    expect(compass(270, "ro")).toBe("V"); // vest = WEST
    expect(compass(90, "cs")).toBe("V"); // východ = OST — dasselbe V, andere Richtung
    expect(compass(0, "cs")).toBe("S"); // sever = NORD — dasselbe S wie ro „Süd"
    expect(compass(180, "ro")).toBe("S");
  });

  it("schreibt Nord und Süd im Griechischen mit den GRIECHISCHEN Codepoints", () => {
    // Die beiden Stellen, an denen ein Homoglyph keinen sichtbaren Schriftbruch erzeugt, sondern
    // einen stillen Richtungsfehler. Griechisch Ν (U+039D) heißt SÜD und ist von lateinisch N
    // (U+004E, Nord) nicht zu unterscheiden — 180°. Das Nationalobservatorium Athen liefert
    // genau diesen Fehler aus: neunzig Vorkommen von lateinisch B (U+0042) für Nord neben
    // griechisch ΒΔ für Nordwest, auf einer Seite. Deshalb je Codepoint festgenagelt.
    const norden = compass(0, "el");
    const sueden = compass(180, "el");
    expect(norden.codePointAt(0), "el Nord muss Β U+0392 sein, nicht lateinisch B U+0042").toBe(
      0x0392,
    );
    expect(sueden.codePointAt(0), "el Süd muss Ν U+039D sein, nicht lateinisch N U+004E").toBe(
      0x039d,
    );
    expect(compass(90, "el").codePointAt(0), "el Ost muss Α U+0391 sein").toBe(0x0391);
    // West ist Δ, nicht Ζ — Ζέφυρος (Ζ) ist die klassische Form und eine Quellensuche landet
    // leicht dort, aber sie gehört nicht in eine Wetteranzeige.
    expect(compass(270, "el")).toBe("Δ");
    expect(compassRose("el")).not.toContain("Ζ");
    // Und die vier erlaubten Codepoints, abschließend — eine Positivliste, keine Verbotsliste.
    const erlaubt = new Set([0x0391, 0x0392, 0x0394, 0x039d]);
    for (const token of compassRose("el")) {
      for (const zeichen of token) {
        expect(
          erlaubt.has(zeichen.codePointAt(0)!),
          `el: „${token}" enthält U+${zeichen.codePointAt(0)!.toString(16).toUpperCase()}, ` +
            "erlaubt sind nur Α U+0391, Β U+0392, Δ U+0394, Ν U+039D",
        ).toBe(true);
      }
    }
  });

  it("nimmt einen BCP-47-Tag wie eine nackte Sprache", () => {
    for (const [tag, bar] of [
      ["de-DE", "de"],
      ["de-AT", "de"],
      ["fr-FR", "fr"],
      ["pt-BR", "pt"],
      ["ja-JP", "ja"],
    ]) {
      expect(compassRose(tag), `${tag} soll wie ${bar} aufgelöst werden`).toEqual(
        compassRose(bar),
      );
    }
  });

  it("gibt Englisch für en, en-US und für Unbekanntes", () => {
    const en = compassRose("en");
    expect(compassRose(undefined)).toEqual(en);
    expect(compassRose("en-US")).toEqual(en);
    expect(compassRose("")).toEqual(en);
    expect(compassRose("zz")).toEqual(en);
    expect(en[4]).toBe("E");
  });

  it("bleibt bei einer negativen Peilung in der Rose", () => {
    // Der Grund, warum die Copilot-Route ihre private Rose verloren hat: ihr blankes `% 16` gab
    // für eine negative Peilung einen negativen Index und damit „undefined" in die Antwort.
    for (const lang of [undefined, ...Object.keys(COMPASS_BY_LANG)]) {
      const rose = compassRose(lang);
      for (const deg of [-0.0001, -1, -22.5, -90, -180, -359, -721, 720, 1080]) {
        expect(rose, `${lang ?? "(englisch)"} bei ${deg}°`).toContain(compass(deg, lang));
      }
    }
  });
});
