import { describe, it, expect } from "vitest";
import { firstRowCount } from "./single-row";

// Die Chip-Streifen der Uebersicht (Umgebung, Staedte in der Naehe, Weltweit) duerfen auf
// grossen Ansichten so viele Orte zeigen, wie in EINE Zeile passen — und keinen mehr. Welche
// das sind, entscheidet allein diese Funktion; der Rest des Hakens ist Verkabelung.
describe("firstRowCount", () => {
  it("nimmt alles, solange nichts umbricht", () => {
    expect(firstRowCount([0, 0, 0, 0, 0, 0, 0])).toBe(7);
  });

  it("schneidet beim ersten Umbruch ab", () => {
    expect(firstRowCount([0, 0, 0, 0, 44, 44, 44])).toBe(4);
  });

  it("laesst gebrochene Geraetepixel durchgehen", () => {
    // Eine skalierte Anzeige rundet offsetTop nicht auf jedem Kind gleich. Ein Pixel
    // Unterschied ist noch dieselbe Zeile — 44 sind eine neue.
    expect(firstRowCount([0, 1, 0, 1])).toBe(4);
    expect(firstRowCount([0, 1, 44, 44])).toBe(2);
  });

  it("gibt nie null zurueck, wenn es Kinder gibt", () => {
    // Bricht schon das zweite Kind um, bleibt eines stehen — lieber ein Chip, der
    // ueberhaengt, als eine leere Kategorie.
    expect(firstRowCount([0, 44])).toBe(1);
  });

  it("misst gegen das erste Kind, nicht gegen null", () => {
    // Die Zeile muss nicht bei 0 anfangen: der Streifen hat eine Ueberschrift ueber sich,
    // und je nach offsetParent beginnt das erste Kind weiter unten.
    expect(firstRowCount([44, 44, 44, 88])).toBe(3);
  });

  it("kommt mit dem leeren Streifen klar", () => {
    expect(firstRowCount([])).toBe(0);
  });
});
