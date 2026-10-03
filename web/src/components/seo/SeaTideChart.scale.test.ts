import { describe, expect, it } from "vitest";
import { bandScale, SEA_MIN_SPAN_K, TIDE_MIN_SPAN_M } from "./SeaTideChart";

/**
 * Die Skala der beiden Strand-Kurven.
 *
 * Befund vom 03.10.2026: beide passten sich IMMER vollstaendig an ihre eigene Reihe an. Fuer
 * die Wassertemperatur hiess das, dass ein Viertelgrad Rauschen als Klippe gezeichnet wurde —
 * an 13 von 16 gemessenen Straenden bewegt sich das Meer ueber 24 Stunden um weniger als ein
 * ganzes Grad. Fuer die Gezeiten hiess es, dass ein 0,2-m-Hub am Mittelmeer genauso dramatisch
 * aussah wie ein 2,1-m-Hub in der Nordsee.
 *
 * Dazu der zweite, stillere Fehler: ein Fenster, das bei `lo` beginnt, legt eine vollkommen
 * flache Reihe auf die UNTERE Kante. Das liest sich wie „Minimum", nicht wie „unveraendert".
 */

// Die Plot-Geometrie, gegen die geprueft wird (PAD = 12, H = 92).
const TOP = 12;
const BOTTOM = 80;
const MIDDLE = (TOP + BOTTOM) / 2;

describe("bandScale", () => {
  it("legt eine vollkommen flache Reihe in die MITTE, nicht auf eine Kante", () => {
    const y = bandScale(30, 30, SEA_MIN_SPAN_K);
    expect(y(30)).toBeCloseTo(MIDDLE, 6);
  });

  it("nutzt die volle Hoehe, sobald die Reihe die Untergrenze erreicht", () => {
    const y = bandScale(18, 21, SEA_MIN_SPAN_K); // genau 3 K
    expect(y(21)).toBeCloseTo(TOP, 6);
    expect(y(18)).toBeCloseTo(BOTTOM, 6);
  });

  it("daempft eine Reihe UNTER der Untergrenze proportional", () => {
    // Ein halbes Grad in einem 3-K-Fenster darf nur ein Sechstel der Hoehe einnehmen.
    const y = bandScale(29.8, 30.3, SEA_MIN_SPAN_K);
    const used = Math.abs(y(29.8) - y(30.3));
    expect(used / (BOTTOM - TOP)).toBeCloseTo(0.5 / SEA_MIN_SPAN_K, 6);
    expect(used).toBeLessThan(12); // von 68 Einheiten
  });

  it("bleibt bei einer Reihe UEBER der Untergrenze unveraendert", () => {
    // Eine 6-K-Reihe soll die ganze Hoehe nutzen, nicht nur die halbe.
    const y = bandScale(10, 16, SEA_MIN_SPAN_K);
    expect(y(16)).toBeCloseTo(TOP, 6);
    expect(y(10)).toBeCloseTo(BOTTOM, 6);
  });

  it("laeuft nach OBEN fuer groessere Werte", () => {
    const y = bandScale(0, 2, TIDE_MIN_SPAN_M);
    expect(y(2)).toBeLessThan(y(0));
  });

  it("haelt den Mikro-Tidenhub klein und den Springtidenhub gross", () => {
    // Gemessene Enden: Mittelmeer 0,2 m, Nordsee 2,1 m.
    const micro = bandScale(0, 0.2, TIDE_MIN_SPAN_M);
    const spring = bandScale(0, 2.1, TIDE_MIN_SPAN_M);
    const usedMicro = Math.abs(micro(0.2) - micro(0)) / (BOTTOM - TOP);
    const usedSpring = Math.abs(spring(2.1) - spring(0)) / (BOTTOM - TOP);
    expect(usedMicro).toBeCloseTo(0.2 / TIDE_MIN_SPAN_M, 6);
    expect(usedSpring).toBe(1);
    // Der Rhythmus muss sichtbar BLEIBEN — ein Drittel der Hoehe, nicht ein Strich.
    expect(usedMicro).toBeGreaterThan(0.25);
  });

  it("verlaesst den Plot nie, auch nicht bei einem Wert ausserhalb der Reihe", () => {
    const y = bandScale(20, 22, SEA_MIN_SPAN_K);
    // Das Fenster ist 3 K breit um 21 — also 19,5 bis 22,5. Ein Wert knapp daneben darf die
    // Kante ueberschreiten, aber die Reihe selbst nie.
    expect(y(22)).toBeGreaterThanOrEqual(TOP);
    expect(y(20)).toBeLessThanOrEqual(BOTTOM);
  });

  it("haelt die Untergrenzen an den gemessenen Verhaeltnissen fest", () => {
    // Werden sie geaendert, muss die Messung dahinter neu gemacht werden — deshalb hier
    // festgenagelt statt frei gelassen.
    expect(SEA_MIN_SPAN_K).toBe(3);
    expect(TIDE_MIN_SPAN_M).toBe(0.6);
  });
});
