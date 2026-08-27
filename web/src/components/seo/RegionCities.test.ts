import { describe, it, expect } from "vitest";
import { foldSearch, matchesCity } from "./RegionCities";

/**
 * Die Suche des Region-Hubs laeuft ueber die bereits geladene Liste — sie muss deshalb genau das
 * treffen, was jemand tippt, und nicht das, was in der Datenbank steht. Beides faellt auseinander,
 * sobald Diakritika im Spiel sind, und das sind sie in den meisten Sprachen.
 */
describe("foldSearch", () => {
  it("entfernt Diakritika und normalisiert Gross-/Kleinschreibung", () => {
    expect(foldSearch("Würzburg")).toBe("wurzburg");
    expect(foldSearch("MÜNCHEN")).toBe("munchen");
    expect(foldSearch("Sakiet Eddaïer")).toBe("sakiet eddaier");
    expect(foldSearch("  Köln  ")).toBe("koln");
  });

  it("laesst Schriften ohne Diakritika unveraendert", () => {
    expect(foldSearch("東京")).toBe("東京");
    expect(foldSearch("القاهرة")).toBe("القاهرة");
    expect(foldSearch("Москва")).toBe("москва");
  });

  it("faltet auch den griechischen Akzent — absichtlich", () => {
    // Im Griechischen wird der Tonos beim Tippen haeufig weggelassen. Wer "αθηνα" eingibt, muss
    // "Αθήνα" finden; die Faltung ist hier also KEIN Verlust, sondern der Zweck der Uebung.
    expect(foldSearch("Αθήνα")).toBe("αθηνα");
    expect(matchesCity("Αθήνα", "Athens", "αθηνα")).toBe(true);
  });
});

describe("matchesCity", () => {
  it("leerer Suchbegriff trifft alles — das ist der SSR-Zustand", () => {
    // Entscheidend fuer SEO: ohne Eingabe wird JEDE Stadt gerendert, der Crawler sieht die
    // vollstaendige Linkliste.
    expect(matchesCity("München", "Munich", "")).toBe(true);
    expect(matchesCity("München", "Munich", "   ")).toBe(true);
  });

  it("findet ueber den ANGEZEIGTEN Namen", () => {
    expect(matchesCity("München", "Munich", "münch")).toBe(true);
    expect(matchesCity("München", "Munich", "MÜNCH")).toBe(true);
  });

  it("findet auch ohne Umlaut getippt", () => {
    // Der haeufigste Fall auf einer deutschen Tastatur-freien Umgebung.
    expect(matchesCity("München", "Munich", "munchen")).toBe(true);
    expect(matchesCity("Würzburg", "Wuerzburg", "wurzburg")).toBe(true);
  });

  it("findet ueber den ROHEN Namen der Datenbank", () => {
    // Wer auf der deutschen Seite "Munich" tippt, meint München — die englische Schreibung
    // steht in der Ortsdatenbank und muss deshalb ebenfalls treffen.
    expect(matchesCity("München", "Munich", "munich")).toBe(true);
    expect(matchesCity("Kopenhagen", "Copenhagen", "copen")).toBe(true);
  });

  it("trifft auch mitten im Namen", () => {
    expect(matchesCity("Villingen-Schwenningen", "Villingen-Schwenningen", "schwenn")).toBe(true);
  });

  it("schliesst aus, was nicht passt", () => {
    expect(matchesCity("München", "Munich", "berlin")).toBe(false);
    expect(matchesCity("Passau", "Passau", "xyz")).toBe(false);
  });

  it("funktioniert in nicht-lateinischen Schriften", () => {
    expect(matchesCity("東京", "Tokyo", "東")).toBe(true);
    expect(matchesCity("東京", "Tokyo", "tokyo")).toBe(true);
    expect(matchesCity("القاهرة", "Cairo", "القاه")).toBe(true);
  });
});
