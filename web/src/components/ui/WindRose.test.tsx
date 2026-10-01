// @vitest-environment jsdom
//
// Die Windrose hat am 30.09.2026 acht statt vier Himmelsrichtungen und eine Ringbeschriftung
// bekommen. Beides sind Ablesehilfen, und beide haengen an Annahmen, die man leicht bricht:
//
//  - die Beschriftungen kommen aus `compassRose(lang)` an den Positionen 0/4/8/12 (Kardinale)
//    und 2/6/10/14 (Zwischenrichtungen). Greift jemand wieder auf feste Buchstaben zurueck,
//    sagt die Achse „W", waehrend die Sprechblase derselben Rose „З" sagt — genau der Befund,
//    der [[kompassrose-je-sprache]] ausgeloest hat.
//  - die Ringzahl steht AUFRECHT an einer gedrehten Stelle. Sie mitzudrehen waere der
//    naheliegende Fehler und haette die Zahl schraeg gestellt.
import { render, cleanup } from "@testing-library/react";
import { afterEach, describe, it, expect } from "vitest";
import { WindRose } from "./WindRose";
import { compassRose } from "@/lib/units";

afterEach(cleanup);

/** Sechzehn Sektoren, alle gleich haeufig — die Form ist hier egal, nur die Beschriftung zaehlt. */
const gleich = Array.from({ length: 16 }, () => ({ freq: 1, speed: 10 }));
const grau = () => "#888";

const texte = (c: HTMLElement) => [...c.querySelectorAll("text")].map((t) => t.textContent);

describe("WindRose", () => {
  it("beschriftet acht Richtungen, nicht vier", () => {
    const { container } = render(<WindRose rose={gleich} colorFor={grau} />);
    expect(texte(container)).toHaveLength(8);
  });

  it("nimmt die Buchstaben aus der Rose der SPRACHE, nicht aus einer festen Liste", () => {
    const { container } = render(<WindRose rose={gleich} colorFor={grau} lang="ru" />);
    const ru = compassRose("ru");
    // Kardinale und Zwischenrichtungen stammen aus denselben Indizes wie die Sprechblase.
    for (const i of [0, 4, 8, 12, 2, 6, 10, 14]) {
      expect(texte(container), `Index ${i}`).toContain(ru[i]);
    }
  });

  it("faellt ohne Sprache auf die englische Rose zurueck", () => {
    const { container } = render(<WindRose rose={gleich} colorFor={grau} />);
    expect(texte(container)).toContain("N");
    expect(texte(container)).toContain("NE");
  });

  it("zeigt die Ringbeschriftung nur, wenn sie uebergeben wird", () => {
    const ohne = render(<WindRose rose={gleich} colorFor={grau} />);
    expect(ohne.container.textContent).not.toContain("25");
    ohne.unmount();
    const mit = render(<WindRose rose={gleich} colorFor={grau} ringLabel="25 %" />);
    expect(mit.container.textContent).toContain("25 %");
  });

  it("laesst die Ringzahl AUFRECHT stehen", () => {
    // Sie sitzt an einer polar bestimmten Stelle; den Text mitzudrehen haette die Zahl schraeg
    // gestellt, und eine schraege Zahl liest sich schlechter als gar keine.
    const { container } = render(<WindRose rose={gleich} colorFor={grau} ringLabel="25 %" />);
    const zahl = [...container.querySelectorAll("text")].find((t) => t.textContent === "25 %")!;
    expect(zahl.getAttribute("transform")).toBeNull();
  });

  it("laesst einen Sektor ohne Haeufigkeit ganz weg", () => {
    const rose = gleich.map((r, i) => (i === 3 ? { ...r, freq: 0 } : r));
    const { container } = render(<WindRose rose={rose} colorFor={grau} />);
    expect(container.querySelectorAll("path")).toHaveLength(15);
  });
});
